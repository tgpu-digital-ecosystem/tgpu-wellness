type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

function json(data: object, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path === '/firebase-applet-config.json') {
      return json({ error: 'Wellness cloud accounts are not enabled' }, 503);
    }
    if (/^\/assets\/aistudio(?:\/|$)/i.test(path)) return json({ error: 'Not found' }, 404);
    if (path === '/api/health' && request.method === 'GET') {
      return json({ ok: true, service: 'tgpu-wellness', accountMode: 'guest-preview', clinicalExchange: false });
    }
    if (path === '/api' || path.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    const asset = await env.ASSETS.fetch(request);
    if (path !== '/sw.js' && path !== '/registerSW.js') return asset;
    const headers = new Headers(asset.headers);
    headers.set('Cache-Control', 'no-cache, max-age=0, must-revalidate');
    return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers });
  },
};
