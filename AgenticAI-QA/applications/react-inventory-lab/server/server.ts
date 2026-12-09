import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase, createOrder, resetDatabase, BusinessError, dbPath } from './database.ts';
const root = fileURLToPath(new URL('../', import.meta.url));
const base = new URL(process.env.APP_BASE_URL || 'http://127.0.0.1:3000');
if (base.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(base.hostname) || base.pathname !== '/' || base.username || base.password || base.search || base.hash) throw Error('Use a loopback HTTP origin only');
const db = openDatabase();
const sessions = new Map<string, number>();
const resetKey = process.env.DEMO_RESET_KEY || '';
const MAX_AGE = 8 * 60 * 60;
const mime: Record<string,string> = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon' };
function json(res: ServerResponse, status: number, body: unknown, headers: Record<string,string> = {}) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', ...headers }); res.end(JSON.stringify(body));
}
async function body(req: IncomingMessage): Promise<Record<string,unknown>> {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new BusinessError('JSON request required', 415);
  let input = ''; for await (const chunk of req) { input += String(chunk); if (Buffer.byteLength(input) > 8192) throw new BusinessError('Request too large', 413); }
  try { const value: unknown = JSON.parse(input); if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(); return value as Record<string,unknown>; } catch { throw new BusinessError('Invalid JSON request', 400); }
}
function keyMatches(candidate: unknown) {
  if (!resetKey || typeof candidate !== 'string') return false;
  const a = Buffer.from(candidate), b = Buffer.from(resetKey); return a.length === b.length && timingSafeEqual(a,b);
}
const server = createServer(async (req,res) => {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  try {
    if (req.headers.host !== base.host && req.headers.host !== `localhost:${base.port || 80}` && req.headers.host !== `127.0.0.1:${base.port || 80}`) return json(res,403,{error:'Invalid host'});
    const url = new URL(req.url || '/',base); const path = url.pathname, method = req.method;
    if (method === 'POST' && req.headers.origin && ![base.origin,`http://localhost:${base.port || 80}`,`http://127.0.0.1:${base.port || 80}`].includes(req.headers.origin)) return json(res,403,{error:'Cross-origin request blocked'});
    const sid = (req.headers.cookie || '').match(/(?:^|;\s*)sid=([^;]+)/)?.[1] || '';
    const expiry = sessions.get(sid) || 0; const auth = expiry > Date.now(); if (!auth) sessions.delete(sid);
    if (path === '/health' && method === 'GET') return json(res,200,{status:'ok'});
    if (path === '/__reset' && method === 'POST') { if (!keyMatches(req.headers['x-demo-key'])) return json(res,403,{error:'Reset disabled or invalid key'}); resetDatabase(db); return json(res,200,{status:'reset'}); }
    if (path === '/api/login' && method === 'POST') {
      const data = await body(req);
      if (data.username !== 'demo' || data.password !== 'demo-password') return json(res,401,{error:'Invalid credentials'});
      for (const [id, expiration] of sessions) if (expiration <= Date.now()) sessions.delete(id);
      if (sessions.size >= 1000) return json(res,503,{error:'Too many demo sessions'});
      sessions.delete(sid); const id = randomUUID(); sessions.set(id, Date.now() + MAX_AGE * 1000);
      return json(res,200,{authenticated:true},{'Set-Cookie':`sid=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${MAX_AGE}`});
    }
    if (path === '/api/session' && method === 'GET') return json(res,200,{authenticated:auth});
    if (path === '/api/logout' && method === 'POST') { sessions.delete(sid); return json(res,200,{authenticated:false},{'Set-Cookie':'sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'}); }
    if (path.startsWith('/api/')) {
      if (!auth) return json(res,401,{error:'Please sign in'});
      if (path === '/api/products' && method === 'GET') { const q = (url.searchParams.get('q') || '').slice(0,100); return json(res,200,db.prepare('SELECT * FROM products WHERE instr(lower(name), lower(?)) > 0 OR instr(lower(id), lower(?)) > 0 ORDER BY id').all(q,q)); }
      if (path === '/api/orders' && method === 'GET') return json(res,200,db.prepare('SELECT o.*, p.name AS product_name FROM orders o JOIN products p ON p.id=o.product_id ORDER BY o.id DESC').all());
      if (path === '/api/orders' && method === 'POST') { const data = await body(req); return json(res,201,createOrder(db,data.productId,data.quantity)); }
      return json(res,404,{error:'Unknown API endpoint'});
    }
    if (method !== 'GET' && method !== 'HEAD') return json(res,405,{error:'Method not allowed'});
    const dist = resolve(root,'dist');
    const file = path.startsWith('/assets/') ? resolve(dist,'.'+path) : resolve(dist,'index.html');
    if (!file.startsWith(dist+sep)) return json(res,403,{error:'Invalid path'});
    try { if (!statSync(file).isFile()) throw Error(); const contents = readFileSync(file); res.writeHead(200,{'Content-Type':mime[extname(file)] || 'application/octet-stream','Cache-Control':file.endsWith('index.html')?'no-store':'public, max-age=3600'}); res.end(method === 'HEAD' ? undefined : contents); }
    catch { json(res,404,{error:'Application build or asset not found. Run npm start.'}); }
  } catch (e) { if (e instanceof BusinessError) json(res,e.status,{error:e.message}); else { console.error('Application error:',e); json(res,500,{error:'Application error'}); } }
});
server.listen(Number(base.port || 80),base.hostname,()=>{console.log(`Inventory Lab: ${base.origin}`); console.log(`SQLite: ${dbPath}`);});
for (const sig of ['SIGINT','SIGTERM'] as const) process.on(sig,()=>server.close(()=>{db.close();process.exit(0);}));
