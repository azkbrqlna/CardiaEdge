import { getPool } from '../db';
import { ApiError } from '../errors';

export interface PublicUser {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  created_at: Date;
}

const PUBLIC_COLUMNS = 'id, email, full_name, created_at';

function toPublicUser(row: Omit<UserRow, 'password_hash'>): PublicUser {
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    created_at: row.created_at.toISOString(),
  };
}

export async function createUser(input: {
  email: string;
  passwordHash: string;
  fullName: string;
}): Promise<PublicUser> {
  try {
    const { rows } = await getPool().query<Omit<UserRow, 'password_hash'>>(
      `insert into public.users (email, password_hash, full_name)
       values ($1, $2, $3)
       returning ${PUBLIC_COLUMNS}`,
      [input.email, input.passwordHash, input.fullName],
    );
    return toPublicUser(rows[0]);
  } catch (error) {
    // 23505 = unique_violation; indeks unik pada lower(email) mencegah email ganda.
    if (isUniqueViolation(error)) {
      throw new ApiError(409, 'EMAIL_TAKEN', 'Email ini sudah terdaftar. Silakan masuk.');
    }
    throw error;
  }
}

/** Dipakai hanya untuk verifikasi kredensial; berisi password_hash. */
export async function findCredentialsByEmail(
  email: string,
): Promise<{ id: string; passwordHash: string } | null> {
  const { rows } = await getPool().query<Pick<UserRow, 'id' | 'password_hash'>>(
    `select id, password_hash from public.users where lower(email) = lower($1) limit 1`,
    [email],
  );

  const row = rows[0];
  return row ? { id: row.id, passwordHash: row.password_hash } : null;
}

export async function findPublicUserById(userId: string): Promise<PublicUser | null> {
  const { rows } = await getPool().query<Omit<UserRow, 'password_hash'>>(
    `select ${PUBLIC_COLUMNS} from public.users where id = $1 limit 1`,
    [userId],
  );

  return rows[0] ? toPublicUser(rows[0]) : null;
}

export async function deleteUser(userId: string): Promise<void> {
  await getPool().query('delete from public.users where id = $1', [userId]);
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}
