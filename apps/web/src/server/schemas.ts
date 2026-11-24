import { z } from 'zod';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, { error: 'Alamat email wajib diisi.' })
  .max(254, { error: 'Alamat email terlalu panjang.' })
  .pipe(z.email({ error: 'Format alamat email tidak valid.' }));

// bcrypt hanya membaca 72 byte pertama; batasi agar tidak menipu pengguna.
export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(8, { error: 'Kata sandi minimal 8 karakter.' })
    .max(72, { error: 'Kata sandi maksimal 72 karakter.' }),
  full_name: z
    .string()
    .trim()
    .min(2, { error: 'Nama minimal 2 karakter.' })
    .max(80, { error: 'Nama maksimal 80 karakter.' }),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: 'Kata sandi wajib diisi.' }).max(72),
});

export type RegisterPayload = z.infer<typeof registerSchema>;
export type LoginPayload = z.infer<typeof loginSchema>;
