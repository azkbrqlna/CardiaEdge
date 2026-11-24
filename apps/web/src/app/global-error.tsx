'use client';

/**
 * Batas error global. Diperlukan agar Next.js tidak memakai batas bawaan
 * yang gagal saat prerender (`useContext` pada React 19.3).
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg, #D4C3A3)',
          color: 'var(--ink, #241D17)',
          fontFamily: 'system-ui, sans-serif',
          padding: '24px',
        }}
      >
        <div style={{ maxWidth: 420, textAlign: 'center' }}>
          <h1 style={{ fontSize: 20, marginBottom: 8 }}>Terjadi kendala pada halaman ini</h1>
          <p style={{ fontSize: 14, lineHeight: 1.6, opacity: 0.8 }}>
            Muat ulang halaman untuk melanjutkan. Data yang sudah tersimpan tidak terpengaruh.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 20,
              minHeight: 44,
              padding: '10px 20px',
              borderRadius: 12,
              border: 'none',
              backgroundColor: 'var(--primary, #184635)',
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Muat Ulang
          </button>
          {error.digest && (
            <p style={{ marginTop: 16, fontSize: 11, opacity: 0.6 }}>Kode: {error.digest}</p>
          )}
        </div>
      </body>
    </html>
  );
}
