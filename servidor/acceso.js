/* Quién puede entrar al panel.
   Cloudflare Access pide el correo y un código de un solo uso, y firma un pase (JWT) en cada petición.
   Aquí se vuelve a comprobar ese pase: firma, emisor, destinatario, vencimiento y que el correo esté en la lista.
   Si falta cualquier dato de configuración, no entra nadie. */

let llaves = { equipo: '', cuando: 0, lista: [] };

const deBase64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const leerJson = (s) => JSON.parse(new TextDecoder().decode(deBase64(s)));

async function llave(equipo, kid) {
  const edad = Date.now() - llaves.cuando;
  const esta = () => llaves.equipo === equipo && llaves.lista.find((k) => k.kid === kid);
  // se renuevan cada hora, o antes si llega una llave desconocida (máximo una vez por minuto)
  if (!esta() ? (llaves.equipo !== equipo || edad > 60e3) : edad > 3600e3) {
    const r = await fetch(`https://${equipo}/cdn-cgi/access/certs`);
    if (!r.ok) throw new Error('sin llaves');
    llaves = { equipo, cuando: Date.now(), lista: (await r.json()).keys };
  }
  return esta();
}

export const correosPermitidos = (env) => String(env.CORREOS_PANEL || '').toLowerCase().split(/[\s,;]+/).filter((c) => c.includes('@'));

// Devuelve el correo de quien entra, o null
export async function quienEntra(req, env) {
  const host = new URL(req.url).hostname;
  // Pruebas en el computador: MODO_LOCAL solo existe en .dev.vars, que nunca se publica
  if (env.MODO_LOCAL === 'si' && (host === 'localhost' || host === '127.0.0.1')) return 'prueba@localhost';

  const equipo = env.ACCESS_EQUIPO, destino = env.ACCESS_AUD, permitidos = correosPermitidos(env);
  if (!equipo || !destino || !permitidos.length) return null;
  const pase = req.headers.get('Cf-Access-Jwt-Assertion');
  if (!pase || pase.length > 8192) return null;
  try {
    const [c, p, f] = pase.split('.');
    const cabeza = leerJson(c), datos = leerJson(p);
    if (cabeza.alg !== 'RS256') return null;
    const jwk = await llave(equipo, cabeza.kid);
    if (!jwk) return null;
    const clave = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', clave, deBase64(f), new TextEncoder().encode(`${c}.${p}`)))) return null;
    const ahora = Date.now() / 1000;
    if (datos.iss !== `https://${equipo}`) return null;
    if (![].concat(datos.aud).includes(destino)) return null;
    if (!(datos.exp > ahora) || (datos.nbf && datos.nbf > ahora + 60)) return null;
    const correo = String(datos.email || '').toLowerCase();
    return permitidos.includes(correo) ? correo : null;
  } catch { return null; }
}
