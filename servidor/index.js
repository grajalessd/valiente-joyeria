/* =========================================================
   VALIENTTE — Servidor (Cloudflare Worker)
   La tienda sigue siendo estática. Aquí solo pasan:
     /js/datos.js   el catálogo al día (si la base falla, responde la copia js/datos.js)
     /p/96          página corta para WhatsApp, con la foto de la pieza
     /fotos/...     fotos subidas desde el panel
     /admin         el panel · /api/admin/... sus datos (solo con sesión, ver acceso.js)
   ========================================================= */
import { quienEntra, entrar, activar, salir } from './acceso.js';
import { Aviso, revisarPieza, revisarFoto, enlaceDe } from './reglas.js';

const SEGURIDAD = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin'
};
const PRIVADO = {
  ...SEGURIDAD,
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' blob: data:; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};
const json = (d, status = 200, mas = {}) => new Response(JSON.stringify(d), { status, headers: { ...PRIVADO, 'Content-Type': 'application/json; charset=utf-8', ...mas } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url), ruta = url.pathname;
    if (ruta === '/js/datos.js') return datos(req, env);
    if (ruta.startsWith('/fotos/')) return foto(req, env, ruta);
    if (ruta.startsWith('/p/')) return corta(req, env, ruta);
    if (ruta.startsWith('/api/')) return api(req, env, url);
    if (/^\/admin(\/|$)/.test(ruta)) return panel(req, env);
    return env.ASSETS.fetch(req);
  }
};

/* ---------- La tienda ---------- */
const leerPublicado = (env) => env.DB.prepare('SELECT version, json FROM publicado WHERE uno = 1').first();

async function datos(req, env) {
  try {
    const f = await leerPublicado(env);
    if (!f) throw new Error('sin publicar');
    const etag = `"v${f.version}"`;
    const h = { ...SEGURIDAD, 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate', ETag: etag };
    if ((req.headers.get('If-None-Match') || '').includes(etag)) return new Response(null, { status: 304, headers: h });
    return new Response(`window.VALIENTTE_DATOS=${f.json.replace(/</g, '\\u003c')};`, { headers: h });
  } catch (e) {
    console.error('datos', e.message);
    return env.ASSETS.fetch(req); // la copia guardada
  }
}

async function foto(req, env, ruta) {
  const nombre = ruta.slice(7);
  if (!/^\d+-[a-z0-9]{12}(-2x|-puesta)?\.jpg$/.test(nombre) || !['GET', 'HEAD'].includes(req.method)) return new Response('No existe', { status: 404, headers: SEGURIDAD });
  const f = await env.FOTOS.get(nombre, { type: 'stream', cacheTtl: 86400 });
  if (!f) return new Response('No existe', { status: 404, headers: SEGURIDAD });
  // cada foto nueva lleva un nombre nuevo: se puede guardar para siempre
  return new Response(f, { headers: { ...SEGURIDAD, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } });
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pesos = (n) => (n > 0 ? '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.') : 'Precio por WhatsApp');

async function corta(req, env, ruta) {
  const m = ruta.match(/^\/p\/(\d{1,4})(\.html)?$/);
  if (!m) return env.ASSETS.fetch(req);
  let p;
  try {
    const f = await leerPublicado(env);
    if (!f) throw new Error('sin publicar');
    p = JSON.parse(f.json).find((x) => x.n === Number(m[1]) && !x.agotada);
  } catch { return env.ASSETS.fetch(req); }
  const sitio = 'https://valientte.com';
  if (!p) return Response.redirect(new URL('/coleccion', req.url).href, 302);
  const material = p.material === 'reloj' ? `Reloj ${p.marca}` : p.material === 'esmeraldas' ? 'Plata 925 · Esmeralda natural'
    : (p.material === 'oro' ? 'Oro laminado 18k' : 'Plata 925') + (p.piedra ? ' · Circones' : '');
  const ficha = `/producto?id=${p.id}`, titulo = esc(`${p.nombre} · ${pesos(p.precio)}`);
  return new Response(`<!doctype html>
<html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo}</title><meta name="robots" content="noindex"><link rel="canonical" href="${sitio}${ficha}">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${esc(material)} · Ref. VL-${String(p.n).padStart(3, '0')} · Valientte Joyería">
<meta property="og:type" content="product"><meta property="og:url" content="${sitio}/p/${p.n}">
<meta property="og:image" content="${sitio}/${esc(p.foto)}"><meta property="og:image:width" content="800"><meta property="og:image:height" content="1000">
<meta property="og:image:alt" content="${esc(p.nombre)}"><meta property="og:site_name" content="Valientte Joyería"><meta property="og:locale" content="es_CO">
<meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0; url=${ficha}">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100svh;display:grid;place-items:center;background:#E6D4BE;color:#030303;font:18px/1.4 Georgia,serif;text-align:center}img{width:200px;height:auto;display:block;margin:0 auto 16px}a{color:#030303}</style>
</head><body><a href="${ficha}"><img src="/${esc(p.foto)}" width="800" height="1000" alt="">${esc(p.nombre)}</a></body></html>`, {
    headers: { ...SEGURIDAD, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate', 'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" }
  });
}

/* ---------- El panel ---------- */
async function panel(req, env) {
  const url = new URL(req.url);
  // sin sesión, la misma dirección muestra la entrada. Los demás archivos de /admin son solo diseño: no traen ningún dato.
  if (/^\/admin\/?$/.test(url.pathname) && !(await quienEntra(req, env))) req = new Request(new URL('/admin/entrar', url), { headers: { Accept: 'text/html' } });
  const r = await env.ASSETS.fetch(req);
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(PRIVADO)) h.set(k, v);
  return new Response(r.body, { status: r.status, headers: h });
}

async function api(req, env, url) {
  if (!url.pathname.startsWith('/api/admin/')) return json({ error: 'No existe.' }, 404);
  if (req.method !== 'GET') {
    // solo se aceptan cambios hechos desde el propio panel, no desde otra página
    if (req.headers.get('Origin') !== url.origin || req.headers.get('X-Panel') !== 'valientte') return json({ error: 'Petición rechazada.' }, 403);
    const peso = Number(req.headers.get('Content-Length'));
    if (!(peso >= 0) || peso > 10e6) return json({ error: 'Las fotos pesan demasiado.' }, 413);
  }
  try {
    const ruta = `${req.method} ${url.pathname.slice(11)}`;
    const puerta = { 'POST entrar': entrar, 'POST activar': activar, 'POST salir': salir }[ruta];
    if (puerta) {
      if (Number(req.headers.get('Content-Length')) > 2000) return json({ error: 'Petición rechazada.' }, 413);
      return json({ listo: true }, 200, { 'Set-Cookie': await puerta(req, env, await leerCuerpo(req)) });
    }
    const quien = await quienEntra(req, env);
    if (!quien) return json({ error: 'Tu sesión terminó. Vuelve a entrar.' }, 401);
    let m;
    if (ruta === 'GET estado') return json(await estado(env, quien));
    if (ruta === 'POST piezas') return json(await crear(req, env, quien), 201);
    if ((m = ruta.match(/^PUT piezas\/(\d{1,6})$/))) return json(await editar(req, env, quien, Number(m[1])));
    if ((m = ruta.match(/^POST piezas\/(\d{1,6})\/estado$/))) return json(await cambiarEstado(req, env, quien, Number(m[1])));
    if (ruta === 'POST orden') return json(await ordenar(req, env, quien));
    if ((m = ruta.match(/^POST historial\/(\d{1,9})\/deshacer$/))) return json(await deshacer(env, quien, Number(m[1])));
    return json({ error: 'No existe.' }, 404);
  } catch (e) {
    if (e instanceof Aviso) return json({ error: e.message }, e.codigo);
    console.error('api', e.stack || e.message);
    return json({ error: 'No se pudo guardar. Intenta otra vez en un momento.' }, 500);
  }
}

const COLS = 'n, id, nombre, precio, tipo, material, piedra, momentos, descripcion AS desc, agotada, nueva, estuche, orden, para, garantia, marca, foto, foto2x, puesta';
const una = (env, n) => env.DB.prepare('SELECT * FROM piezas WHERE n = ?').bind(n).first();
const anotar = (env, quien, accion, n, nombre, antes, despues, devuelve = null) => env.DB.prepare('INSERT INTO historial (quien, accion, n, nombre, antes, despues, devuelve) VALUES (?, ?, ?, ?, ?, ?, ?)')
  .bind(quien, accion, n, nombre, antes && JSON.stringify(antes), despues && JSON.stringify(despues), devuelve);

// Rehace el catálogo que lee la tienda y devuelve el estado completo al panel
async function publicar(env, quien) {
  const { results } = await env.DB.prepare(`SELECT ${COLS} FROM piezas WHERE papelera = 0 ORDER BY orden_col, n`).all();
  await env.DB.prepare('INSERT INTO publicado (uno, version, json) VALUES (1, 1, ?1) ON CONFLICT (uno) DO UPDATE SET version = version + 1, json = ?1').bind(JSON.stringify(results)).run();
  return estado(env, quien);
}

async function estado(env, quien) {
  const [piezas, historial, pub] = await env.DB.batch([
    env.DB.prepare(`SELECT ${COLS}, papelera, rev FROM piezas ORDER BY orden, n DESC`),
    env.DB.prepare('SELECT id, cuando, quien, accion, n, nombre, antes, despues, deshecho FROM historial WHERE devuelve IS NULL ORDER BY id DESC LIMIT 60'),
    env.DB.prepare('SELECT version FROM publicado WHERE uno = 1')
  ]);
  if (!pub.results.length && piezas.results.length) return publicar(env, quien);
  return { quien, piezas: piezas.results, historial: historial.results.map((h) => ({ ...h, antes: JSON.parse(h.antes), despues: JSON.parse(h.despues) })) };
}

async function formulario(req) {
  let f, d;
  try { f = await req.formData(); d = JSON.parse(f.get('datos')); } catch { throw new Aviso('No llegaron bien los datos. Intenta otra vez.'); }
  return { f, d };
}
const leerCuerpo = async (req) => { try { return (await req.json()) || {}; } catch { throw new Aviso('No llegaron bien los datos.'); } };

// Guarda las fotos que vengan; devuelve solo los campos que cambian
async function guardarFotos(env, f, n, obligatoria) {
  const r = {}, marca = crypto.randomUUID().replace(/-/g, '').slice(0, 12), subir = [];
  if (obligatoria || f.get('foto')) {
    const a = await revisarFoto(f.get('foto')), b = await revisarFoto(f.get('foto2x'));
    r.foto = `fotos/${n}-${marca}.jpg`; r.foto2x = `fotos/${n}-${marca}-2x.jpg`;
    subir.push([r.foto, a], [r.foto2x, b]);
  }
  if (f.get('puesta')) { const p = await revisarFoto(f.get('puesta')); r.puesta = `fotos/${n}-${marca}-puesta.jpg`; subir.push([r.puesta, p]); }
  await Promise.all(subir.map(([k, v]) => env.FOTOS.put(k.slice(6), v)));
  return r;
}

async function crear(req, env, quien) {
  const { f, d } = await formulario(req);
  const p = revisarPieza(d);
  const clave = String(d.clave || '');
  if (!/^[a-f0-9-]{36}$/.test(clave)) throw new Aviso('Vuelve a abrir la pieza nueva e intenta otra vez.');
  const ya = await env.DB.prepare('SELECT n FROM piezas WHERE clave = ?').bind(clave).first();
  if (ya) return { ...(await publicar(env, quien)), n: ya.n };
  const max = await env.DB.prepare('SELECT COALESCE(MAX(n), 0) AS n, COALESCE(MIN(orden), 0) AS o, COALESCE(MIN(orden_col), 0) AS c FROM piezas').first();
  const n = max.n + 1;
  let id = enlaceDe(p.nombre);
  if (await env.DB.prepare('SELECT 1 FROM piezas WHERE id = ?').bind(id).first()) id += `-${n}`;
  const fila = { n, id, ...p, momentos: 'ti', orden: max.o - 1, orden_col: max.c - 1, puesta: '', ...(await guardarFotos(env, f, n, true)), clave };
  const cols = Object.keys(fila);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO piezas (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`).bind(...Object.values(fila)),
    anotar(env, quien, 'crear', n, p.nombre, null, { precio: p.precio })
  ]);
  return { ...(await publicar(env, quien)), n };
}

// Cambia una fila solo si nadie más la tocó mientras tanto
async function aplicar(env, antes, cambios) {
  const claves = Object.keys(cambios);
  const r = await env.DB.prepare(`UPDATE piezas SET ${claves.map((c) => `${c} = ?`).join(', ')}, rev = rev + 1 WHERE n = ? AND rev = ?`)
    .bind(...claves.map((c) => cambios[c]), antes.n, antes.rev).run();
  if (!r.meta.changes) throw new Aviso('Esta pieza cambió desde otro equipo. Ábrela otra vez para ver lo último.', 409);
}
const soloCambios = (antes, nuevo) => {
  const a = {}, d = {};
  for (const k of Object.keys(nuevo)) if (antes[k] !== nuevo[k]) { a[k] = antes[k]; d[k] = nuevo[k]; }
  return [a, d];
};

async function editar(req, env, quien, n) {
  const { f, d } = await formulario(req);
  const antes = await una(env, n);
  if (!antes) throw new Aviso('Esa pieza ya no existe.', 404);
  if (antes.rev !== d.rev) throw new Aviso('Esta pieza cambió desde otro equipo. Ábrela otra vez para ver lo último.', 409);
  const nuevo = { ...revisarPieza(d), ...(d.quitarPuesta ? { puesta: '' } : {}), ...(await guardarFotos(env, f, n, false)) };
  const [a, c] = soloCambios(antes, nuevo);
  if (Object.keys(c).length) {
    await aplicar(env, antes, c);
    await anotar(env, quien, 'editar', n, nuevo.nombre, a, c).run();
  }
  return publicar(env, quien);
}

async function cambiarEstado(req, env, quien, n) {
  const d = await leerCuerpo(req);
  const nuevo = { vitrina: { agotada: 0, papelera: 0 }, agotada: { agotada: 1, papelera: 0 }, papelera: { papelera: 1 } }[d.estado];
  if (!nuevo) throw new Aviso('Ese estado no existe.');
  const antes = await una(env, n);
  if (!antes) throw new Aviso('Esa pieza ya no existe.', 404);
  const [a, c] = soloCambios(antes, nuevo);
  if (Object.keys(c).length) {
    await aplicar(env, antes, c);
    await anotar(env, quien, 'estado', n, antes.nombre, a, c).run();
  }
  return publicar(env, quien);
}

const ponerOrden = (env, ns) => env.DB.prepare('UPDATE piezas SET orden = (SELECT key FROM json_each(?1) WHERE value = n) WHERE n IN (SELECT value FROM json_each(?1))').bind(JSON.stringify(ns));

async function ordenar(req, env, quien) {
  const { ns } = await leerCuerpo(req);
  if (!Array.isArray(ns) || !ns.length || ns.length > 2000 || !ns.every(Number.isInteger) || new Set(ns).size !== ns.length) throw new Aviso('El orden no llegó completo.');
  const { results } = await env.DB.prepare('SELECT n, material FROM piezas ORDER BY orden, n DESC').all();
  const de = new Map(results.map((p) => [p.n, p.material === 'reloj']));
  const grupo = de.get(ns[0]);
  if (!ns.every((n) => de.has(n) && de.get(n) === grupo)) throw new Aviso('El orden no coincide con las piezas. Recarga el panel.', 409);
  const antes = results.filter((p) => (p.material === 'reloj') === grupo).map((p) => p.n);
  const pedidas = new Set(ns);
  const despues = [...ns, ...antes.filter((n) => !pedidas.has(n))]; // agotadas y papelera quedan al final
  await env.DB.batch([ponerOrden(env, despues), anotar(env, quien, 'orden', null, grupo ? 'Relojes' : 'Vitrina', { ns: antes }, { ns: despues })]);
  return publicar(env, quien);
}

async function deshacer(env, quien, id) {
  const h = await env.DB.prepare('SELECT * FROM historial WHERE id = ?').bind(id).first();
  if (!h) throw new Aviso('Ese cambio ya no está.', 404);
  if (h.deshecho) throw new Aviso('Ese cambio ya se deshizo.', 409);
  const antes = JSON.parse(h.antes);
  if (h.accion === 'orden') {
    await ponerOrden(env, antes.ns).run();
  } else {
    const p = await una(env, h.n);
    if (!p) throw new Aviso('Esa pieza ya no existe.', 404);
    await aplicar(env, p, h.accion === 'crear' ? { papelera: 1 } : antes);
  }
  await env.DB.batch([
    env.DB.prepare('UPDATE historial SET deshecho = 1 WHERE id = ?').bind(id),
    // queda registrado quién lo devolvió, pero no sale como un cambio nuevo en la lista
    anotar(env, quien, h.accion === 'orden' ? 'orden' : h.accion === 'crear' ? 'estado' : h.accion, h.n, h.nombre,
      h.accion === 'crear' ? { papelera: 0 } : JSON.parse(h.despues), h.accion === 'crear' ? { papelera: 1 } : antes, id)
  ]);
  return publicar(env, quien);
}
