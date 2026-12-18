/* The accounts of AutoCourse: sign-in with Google and the learner's graph kept on the server.
   Runs as a Cloudflare Pages Function on /api/*, with the D1 database bound as DB (see wrangler.toml and server/schema.sql).

   GET  /api/me                 who is signed in, and the Google client id the page needs for its button
   POST /api/session            {credential}: a Google ID token; checks it, makes the user and a session cookie
   POST /api/logout             ends the session
   GET  /api/graph?store=zh     the learner's graph and progress in one course
   POST /api/graph?store=zh     {inc, best, days, pos}: adds answers counted since the last call, returns the whole

   No password is kept: Google says who the person is, and the session is a random token whose hash is stored. */

const DAY = 86400, SESSION_DAYS = 180;
const KINDS = new Set(['skill', 'word', 'concept', 'lesson']), SKILLS = new Set(['oir', 'leer', 'escribir', 'hablar']);
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {status, headers: {'content-type': 'application/json', 'cache-control': 'no-store', ...headers}});
const b64url = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const cookieOf = (request, name) => (request.headers.get('cookie') || '').split(/;\s*/).map(c => c.split('=')).find(c => c[0] === name)?.[1];
const cookie = (token, age) => `ac_s=${token}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;

/* Google's public keys, kept for as long as their Cache-Control says */
let keys = null, keysUntil = 0;
async function googleKeys(env) {
  if (keys && Date.now() < keysUntil) return keys;
  const r = await fetch(env.GOOGLE_CERTS_URL || 'https://www.googleapis.com/oauth2/v3/certs');
  if (!r.ok) throw new Error('keys ' + r.status);
  const age = +(/max-age=(\d+)/.exec(r.headers.get('cache-control') || '') || [0, 3600])[1];
  keys = (await r.json()).keys; keysUntil = Date.now() + age * 1000;
  return keys;
}
/* The checks Google asks of a server: the signature with its keys, aud, iss and exp */
async function verifyGoogle(token, env) {
  const [h, p, s] = String(token).split('.');
  if (!h || !p || !s) return null;
  const dec = x => JSON.parse(new TextDecoder().decode(b64url(x)));
  const head = dec(h), claims = dec(p);
  if (head.alg !== 'RS256') return null;
  const jwk = (await googleKeys(env)).find(k => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(s), new TextEncoder().encode(h + '.' + p))) return null;
  if (claims.aud !== env.GOOGLE_CLIENT_ID) return null;
  if (claims.iss !== 'accounts.google.com' && claims.iss !== 'https://accounts.google.com') return null;
  if (!(claims.exp > Date.now() / 1000) || !claims.sub) return null;
  return claims;
}

async function userOf(request, env) {
  const token = cookieOf(request, 'ac_s');
  if (!token) return null;
  return env.DB.prepare('SELECT u.id, u.name, u.picture FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?')
    .bind(await sha256(token), Math.floor(Date.now() / 1000)).first();
}

/* the whole of one learner's course: the graph in the shape the page keeps, the best rounds, the days and the place */
async function courseOf(env, uid, store) {
  const rows = (await env.DB.prepare('SELECT kind, element, skill, ok, ko, last_day FROM user_element WHERE user_id = ? AND store = ?').bind(uid, store).run()).results;
  const graph = {v: 1, skills: {}, words: {}, concepts: {}, lessons: {}};
  for (const r of rows) {
    if (r.kind === 'skill') { graph.skills[r.skill] = [r.ok, r.ko]; continue; }
    const e = graph[r.kind + 's'][r.element] ||= {};
    e[r.skill] = [r.ok, r.ko];
    if (!e.t || r.last_day > e.t) e.t = r.last_day;
  }
  const c = await env.DB.prepare('SELECT best, days, pos FROM user_course WHERE user_id = ? AND store = ?').bind(uid, store).first();
  return {graph, best: JSON.parse(c?.best || '{}'), days: JSON.parse(c?.days || '[]'), pos: c?.pos ? JSON.parse(c.pos) : null};
}

const pair = v => Array.isArray(v) && v.length === 2 && v.every(n => Number.isInteger(n) && n >= 0 && n <= 100000);
const dayOk = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const better = (a, b) => !b || a[0] / a[1] > b[0] / b[1] || (a[0] / a[1] === b[0] / b[1] && a[1] > b[1]);

async function addToCourse(env, uid, store, body) {
  const inc = body.inc || {}, stmts = [];
  const up = env.DB.prepare('INSERT INTO user_element (user_id, store, kind, element, skill, ok, ko, last_day) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ' +
    'ON CONFLICT (user_id, store, kind, element, skill) DO UPDATE SET ok = ok + excluded.ok, ko = ko + excluded.ko, last_day = max(coalesce(last_day, \'\'), excluded.last_day)');
  const today = new Date().toISOString().slice(0, 10);
  for (const [skill, v] of Object.entries(inc.skills || {})) if (SKILLS.has(skill) && pair(v)) stmts.push(up.bind(uid, store, 'skill', '', skill, v[0], v[1], today));
  for (const kind of ['word', 'concept', 'lesson']) for (const [element, e] of Object.entries(inc[kind + 's'] || {})) {
    if (typeof element !== 'string' || !element || element.length > 120 || !e || typeof e !== 'object') continue;
    for (const [skill, v] of Object.entries(e)) if (SKILLS.has(skill) && pair(v)) stmts.push(up.bind(uid, store, kind, element, skill, v[0], v[1], dayOk(e.t) ? e.t : today));
  }
  if (stmts.length > 900) return false;
  const old = await env.DB.prepare('SELECT best, days, pos FROM user_course WHERE user_id = ? AND store = ?').bind(uid, store).first();
  const best = JSON.parse(old?.best || '{}');
  for (const [k, v] of Object.entries(body.best || {})) if (k.length <= 120 && pair(v) && v[1] > 0 && v[0] <= v[1] && better(v, best[k])) best[k] = v;
  const days = [...new Set([...JSON.parse(old?.days || '[]'), ...(Array.isArray(body.days) ? body.days.filter(dayOk) : [])])].sort().slice(-400);
  const p = body.pos, pos = p && typeof p.h === 'string' && p.h.length <= 120 && Number.isInteger(p.s) ? JSON.stringify({h: p.h, s: p.s}) : old?.pos || null;
  stmts.push(env.DB.prepare('INSERT INTO user_course (user_id, store, best, days, pos, updated_at) VALUES (?, ?, ?, ?, ?, ?) ' +
    'ON CONFLICT (user_id, store) DO UPDATE SET best = excluded.best, days = excluded.days, pos = excluded.pos, updated_at = excluded.updated_at')
    .bind(uid, store, JSON.stringify(best), JSON.stringify(days), pos, new Date().toISOString()));
  await env.DB.batch(stmts);
  return true;
}

export async function onRequest({request, env, params}) {
  const url = new URL(request.url), path = (params.path || []).join('/'), post = request.method === 'POST';
  if (!env.DB || !env.GOOGLE_CLIENT_ID) return json({error: 'accounts are not set up'}, 503);
  /* a POST must come from this site's own pages */
  if (post && request.headers.get('origin') !== url.origin) return json({error: 'origin'}, 403);
  if (!post && request.method !== 'GET') return json({error: 'method'}, 405);
  try {
    if (path === 'me' && !post) {
      const u = await userOf(request, env);
      return json({user: u && {id: u.id, name: u.name, picture: u.picture}, client_id: env.GOOGLE_CLIENT_ID});
    }
    if (path === 'session' && post) {
      const claims = await verifyGoogle((await request.json()).credential, env);
      if (!claims) return json({error: 'credential'}, 401);
      const name = String(claims.given_name || claims.name || '').slice(0, 80), picture = String(claims.picture || '').slice(0, 300);
      await env.DB.prepare('INSERT INTO users (google_sub, name, picture, created_at) VALUES (?, ?, ?, ?) ON CONFLICT (google_sub) DO UPDATE SET name = excluded.name, picture = excluded.picture')
        .bind(claims.sub, name, picture, new Date().toISOString()).run();
      const u = await env.DB.prepare('SELECT id, name, picture FROM users WHERE google_sub = ?').bind(claims.sub).first();
      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      await env.DB.batch([
        env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(Math.floor(Date.now() / 1000)),
        env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), u.id, Math.floor(Date.now() / 1000) + SESSION_DAYS * DAY)]);
      return json({user: u}, 200, {'set-cookie': cookie(token, SESSION_DAYS * DAY)});
    }
    if (path === 'logout' && post) {
      const token = cookieOf(request, 'ac_s');
      if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
      return json({ok: true}, 200, {'set-cookie': cookie('', 0)});
    }
    if (path === 'graph') {
      const u = await userOf(request, env), store = url.searchParams.get('store') || '';
      if (!u) return json({error: 'sign in'}, 401);
      if (!/^[a-z0-9-]{1,20}$/.test(store)) return json({error: 'store'}, 400);
      if (post && !await addToCourse(env, u.id, store, await request.json())) return json({error: 'too much at once'}, 413);
      return json(await courseOf(env, u.id, store));
    }
    return json({error: 'not found'}, 404);
  } catch (e) {
    return json({error: 'server', detail: String(e && e.message || e).slice(0, 200)}, 500);
  }
}
