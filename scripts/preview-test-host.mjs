// Loopback fixture for environments where Wrangler's local network inspection
// is unavailable. CI exercises the real Wrangler asset adapter by default.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import worker from '../src/worker.ts';
const root = resolve('dist');
const headersFor = (filename) => ({
  'content-type': ({'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'})[extname(filename)] || 'application/octet-stream',
});
async function fetchAssets(req) {
  const p = decodeURIComponent(new URL(req.url).pathname);
  for (const name of [p, p.replace(/\/$/,'')+'/index.html', '/index.html']) {
    const f = resolve(root, '.'+name);
    if (!f.startsWith(root+sep)) continue;
    try { return new Response(await readFile(f),{headers:headersFor(f)}); } catch {}
  }
  return new Response('Not found', {status:404});
}
http.createServer(async (req,res) => {
  const url = 'http://127.0.0.1:8789'+req.url;
  try {
    const r = await worker.fetch(new Request(url,{method:req.method,headers:req.headers}),{ASSETS:{fetch:fetchAssets}});
    res.writeHead(r.status,Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
  } catch { res.writeHead(500);res.end(); }
}).listen(8789,'127.0.0.1');
