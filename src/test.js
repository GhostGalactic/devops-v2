const http = require('http');

const checks = [
  { path: '/health', expect: 'ok' },
  { path: '/api/info', expect: 'devops-v2' },
];

let passed = 0;

function check(path, expect) {
  return new Promise((resolve) => {
    http.get(`http://localhost:${process.env.PORT || 3000}${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200 && data.includes(expect)) {
          console.log(`PASS  ${path}`);
          passed++;
        } else {
          console.log(`FAIL  ${path} — got ${res.statusCode}`);
        }
        resolve();
      });
    }).on('error', (e) => {
      console.log(`FAIL  ${path} — ${e.message}`);
      resolve();
    });
  });
}

// Start app temporarily for tests
process.env.NODE_ENV = 'test';
require('./index.js');

setTimeout(async () => {
  for (const c of checks) await check(c.path, c.expect);
  console.log(`\n${passed}/${checks.length} tests passed`);
  process.exit(passed === checks.length ? 0 : 1);
}, 1000);
