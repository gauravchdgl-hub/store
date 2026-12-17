// Downloads a picture from another website – used by "Copy all pictures" and by the /img proxy.
// Tries hard (browser headers, Referer, retries, time-out) but never reaches private/internal addresses.
import dns from 'node:dns/promises';
import net from 'node:net';

const MAX = 15 * 1024 * 1024;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const x = ip.toLowerCase();
  if (x.startsWith('::ffff:')) return privateIp(x.slice(7));
  return x === '::1' || x === '::' || x.startsWith('fc') || x.startsWith('fd') || x.startsWith('fe80');
}

async function safeHost(u) {
  if (!/^https?:$/.test(u.protocol)) throw new Error('only http(s) pictures');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((r) => r.address);
  if (!ips.length || ips.some(privateIp)) throw new Error('address not allowed');
}

async function once(url, referer, signal) {
  let u = new URL(url.startsWith('//') ? `https:${url}` : url);
  for (let hop = 0; hop < 5; hop++) {
    await safeHost(u);
    const r = await fetch(u, {
      redirect: 'manual', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30000)]) : AbortSignal.timeout(30000),
      headers: { 'User-Agent': UA, Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9', ...(referer ? { Referer: `${u.origin}/` } : {}) },
    });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location'), u); continue; }
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
    if (Number(r.headers.get('content-length') || 0) > MAX) throw new Error('picture too big');
    const data = Buffer.from(await r.arrayBuffer());
    if (data.length > MAX) throw new Error('picture too big');
    if (!data.length) throw new Error('empty file');
    return { data, name: decodeURIComponent(u.pathname.split('/').pop() || 'image').slice(0, 200) };
  }
  throw new Error('too many redirects');
}

/** returns { data, name }; retries 3× and switches Referer on/off (hot-link protection) */
export async function fetchImage(url, { signal } = {}) {
  let err;
  for (let i = 0; i < 3; i++) {
    if (signal?.aborted) throw new Error('stopped');
    try { return await once(url, i !== 1, signal); } catch (e) {
      err = e;
      if (signal?.aborted) throw new Error('stopped');
      if (e.status === 404 || e.status === 410 || /not allowed|only http|too big/.test(e.message)) break;
      await new Promise((r) => setTimeout(r, 600 * (i + 1)));
    }
  }
  throw err;
}
