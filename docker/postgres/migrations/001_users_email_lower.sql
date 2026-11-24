-- =====================================================
-- Migrasi 001 — email unik tanpa membedakan huruf besar/kecil
-- Jalankan sekali pada database yang volume-nya dibuat sebelum
-- init.sql memakai indeks lower(email):
--   docker exec -i detoxnet-db psql -U detoxnet -d detoxnet_db < docker/postgres/migrations/001_users_email_lower.sql
-- Idempoten: aman dijalankan berulang.
-- =====================================================

-- Pastikan tidak ada duplikat sebelum membuat indeks unik.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.users GROUP BY lower(email) HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Ada email duplikat (tanpa beda huruf besar/kecil). Bereskan dulu sebelum migrasi.';
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON public.users (lower(email));

-- Ganti constraint lama yang case-sensitive agar aturannya tunggal.
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_email_key;

ALTER TABLE public.users ALTER COLUMN full_name SET DEFAULT '';
