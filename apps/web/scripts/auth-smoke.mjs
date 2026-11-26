const BASE = 'http://127.0.0.1:3000';
const email = `node.${Date.now()}@cardiaedge.test`;

const post = (path, body, headers = {}) =>
  fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const show = async (label, res) => {
  const text = await res.text();
  console.log(`${label} -> ${res.status} ${text.slice(0, 180)}`);
  return { res, text };
};

const reg = await show('register', await post('/api/auth/register', {
  email: `  ${email.toUpperCase()}  `,
  password: 'rahasia-kuat-123',
  full_name: 'Node Uji',
}));

console.log('set-cookie:', reg.res.headers.get('set-cookie'));
console.log('cache-control:', reg.res.headers.get('cache-control'));

const cookie = (reg.res.headers.get('set-cookie') || '').split(';')[0];

await show('register duplikat (beda kapital)', await post('/api/auth/register', {
  email: email.toLowerCase(),
  password: 'rahasia-kuat-123',
  full_name: 'Dup',
}));

await show('login salah', await post('/api/auth/login', { email, password: 'salah-banget' }));

await show('origin asing', await post('/api/auth/register', {
  email: `evil.${email}`,
  password: 'rahasia-kuat-123',
  full_name: 'Evil',
}, { Origin: 'https://evil.example.com' }));

await show('origin sama', await post('/api/auth/login', { email, password: 'rahasia-kuat-123' }, {
  Origin: 'http://127.0.0.1:3000',
  Host: '127.0.0.1:3000',
}));

await show('validasi email', await post('/api/auth/register', {
  email: 'bukan-email', password: 'pendek123', full_name: 'A B',
}));

await show('validasi password', await post('/api/auth/register', {
  email: `v.${email}`, password: 'pendek', full_name: 'A B',
}));

await show('json rusak', await post('/api/auth/login', '{bukan json'));

const me = await show('me (cookie)', await fetch(BASE + '/api/auth/me', { headers: { cookie } }));
console.log('me email lowercased:', JSON.parse(me.text).user.email === email.toLowerCase());

const out = await show('logout', await post('/api/auth/logout', {}, { cookie }));
console.log('logout set-cookie:', out.res.headers.get('set-cookie'));

await show('me setelah logout', await fetch(BASE + '/api/auth/me', { headers: { cookie } }));

// Rate limit: 12 percobaan login gagal dari IP yang sama
const codes = [];
for (let i = 0; i < 12; i += 1) {
  const res = await post('/api/auth/login', { email: `rl.${email}`, password: 'salah-terus' }, {
    'X-Forwarded-For': '203.0.113.99',
  });
  codes.push(res.status);
}
console.log('rate limit 12x ->', codes.join(','));
