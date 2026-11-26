import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const require = createRequire(import.meta.url);
const { Pool } = require(path.join(ROOT_DIR, 'apps', 'web', 'node_modules', 'pg'));

const args = new Set(process.argv.slice(2));
const isFresh = args.has('--fresh');
const isForce = args.has('--force');

function parseEnvValue(filePath, key) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const k = line.slice(0, eqIndex).trim();
    if (k !== key) continue;
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    return val;
  }
  return null;
}

function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return { url: process.env.DATABASE_URL, source: 'process.env' };
  }
  const candidates = [
    path.join(ROOT_DIR, 'apps', 'web', '.env.local'),
    path.join(ROOT_DIR, 'apps', 'web', '.env'),
    path.join(ROOT_DIR, '.env'),
  ];
  for (const filePath of candidates) {
    const val = parseEnvValue(filePath, 'DATABASE_URL');
    if (val) {
      return { url: val, source: path.relative(ROOT_DIR, filePath) };
    }
  }
  return null;
}

function quoteIdent(identifier) {
  return `"${String(identifier).replace(/"/g, '""')}"`;
}

async function main() {
  if (isFresh && process.env.NODE_ENV === 'production' && !isForce) {
    console.error('[db:fresh] Ditolak di NODE_ENV=production. Tambahkan --force jika benar-benar yakin.');
    process.exit(1);
  }

  const resolved = resolveDatabaseUrl();
  if (!resolved) {
    console.error('[db] DATABASE_URL tidak ditemukan di env, apps/web/.env.local, maupun .env');
    process.exit(1);
  }

  const sqlPath = path.join(ROOT_DIR, 'docker', 'postgres', 'init.sql');
  if (!fs.existsSync(sqlPath)) {
    console.error(`[db] File skema tidak ditemukan: ${sqlPath}`);
    process.exit(1);
  }
  const initSql = fs.readFileSync(sqlPath, 'utf8');

  const pool = new Pool({
    connectionString: resolved.url,
    connectionTimeoutMillis: 5_000,
  });

  const client = await pool.connect().catch((err) => {
    if (err && (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND')) {
      console.error(
        `[db] Gagal terhubung ke database (${err.code}). Pastikan PostgreSQL dev aktif: npm run docker:db`,
      );
    } else {
      console.error(`[db] Gagal koneksi: ${err?.message ?? err}`);
    }
    process.exit(1);
  });

  try {
    console.log(`[db] Sumber DATABASE_URL: ${resolved.source}`);
    await client.query('BEGIN');

    if (isFresh) {
      const { rows: existingTables } = await client.query(
        `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`,
      );

      if (existingTables.length > 0) {
        const dropTargets = existingTables
          .map((row) => `public.${quoteIdent(row.tablename)}`)
          .join(', ');
        console.log(`[db:fresh] Menghapus tabel: ${existingTables.map((r) => r.tablename).join(', ')}`);
        await client.query(`DROP TABLE IF EXISTS ${dropTargets} CASCADE`);
      } else {
        console.log('[db:fresh] Schema public sudah kosong.');
      }
    }

    await client.query(initSql);
    await client.query('COMMIT');

    const { rows: finalTables } = await client.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`,
    );
    console.log(
      `[db:${isFresh ? 'fresh' : 'migrate'}] Sukses. Tabel aktif (${finalTables.length}): ${finalTables.map((r) => r.tablename).join(', ')}`,
    );
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(`[db] Migrasi gagal, transaksi di-rollback: ${err?.message ?? err}`);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
