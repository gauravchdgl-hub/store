// Start file for Hostinger (works when the host loads it with require() or with node server.js).
// It loads the real app; if the app cannot start, it shows the reason in the browser instead of a blank 503.
const http = require('http');
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
import('./server/index.js').catch((e) => {
  console.error('START-UP FAILED:', e);
  const msg = String((e && (e.code ? `${e.code}: ${e.message}` : e.message)) || e).replace(/:[^:@/\s]*@/, ':****@').replace(/</g, '&lt;');
  http.createServer((req, res) => {
    res.writeHead(503, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(`<!doctype html><body style="font-family:system-ui;max-width:720px;margin:60px auto;padding:0 20px"><h1>Store setup problem</h1><pre style="background:#fee;padding:14px;border-radius:8px;white-space:pre-wrap">${msg}</pre></body>`);
  }).listen(process.env.PORT || 3000);
});
