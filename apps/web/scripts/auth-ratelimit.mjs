const BASE = 'http://127.0.0.1:3000';

const post = (path, body, headers = {}) =>
  fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const email = `rl.${Date.now()}@cardiaedge.test`;
const ip = '203.0.113.' + Math.floor(Math.random() * 200);

await post('/api/auth/register', {
  email,
  password: 'rahasia-kuat-123',
  full_name: 'Rate Limit Uji',
}, { 'X-Forwarded-For': ip });

const codes = [];
for (let i = 0; i < 11; i += 1) {
  const res = await post('/api/auth/login', { email, password: 'salah-terus' }, {
    'X-Forwarded-For': ip,
  });
  codes.push(res.status);
}
console.log('11x login salah ->', codes.join(','));

// Login benar dari IP lain seharusnya tetap 200 (tidak ikut terkunci oleh IP tadi)
const otherIp = '198.51.100.' + Math.floor(Math.random() * 200);
const ok = await post('/api/auth/login', { email, password: 'rahasia-kuat-123' }, {
  'X-Forwarded-For': otherIp,
});
console.log('login benar dari IP lain ->', ok.status);

const wrongAfterOk = await post('/api/auth/login', { email, password: 'salah-terus' }, {
  'X-Forwarded-For': otherIp,
});
console.log('setelah login berhasil, salah lagi ->', wrongAfterOk.status, '(counter ter-reset)');

// Email yang sama dari IP lain yang masih bersih harus terkunci karena key email
const emailLocked = await post('/api/auth/login', { email, password: 'salah-terus' }, {
  'X-Forwarded-For': '192.0.2.' + Math.floor(Math.random() * 200),
});
console.log('email terkunci lintas IP ->', emailLocked.status);
