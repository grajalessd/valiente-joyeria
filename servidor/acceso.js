/* Quién puede entrar al panel: usuario y contraseña.
   - La contraseña nunca llega aquí: el navegador la convierte en una llave (PBKDF2, 600.000 vueltas) y manda esa llave.
     En la base solo se guarda la huella (SHA-256) de la llave.
   - La sesión es un código al azar en una cookie que JavaScript no puede leer; en la base solo está su huella.
   - Muchos intentos seguidos se frenan, por conexión y por usuario.
   - La contraseña la crea cada persona con un enlace de un solo uso (herramientas/clave-panel.mjs). */
import { Aviso } from './reglas.js';

const DIAS = 14, COOKIE = '__Host-valientte';
const ahora = () => Math.floor(Date.now() / 1000);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const huella = async (t) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const galleta = (valor, segundos) => `${COOKIE}=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; Secure; SameSite=Lax`;
const leerCookie = (req) => (req.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})(?:;|$)`))?.[1];

// Devuelve el usuario de la sesión, o null
export async function quienEntra(req, env) {
  const codigo = leerCookie(req);
  if (!codigo) return null;
  try {
    const s = await env.DB.prepare('SELECT usuario FROM sesiones WHERE huella = ? AND vence > ?').bind(await huella(codigo), ahora()).first();
    return s ? s.usuario : null;
  } catch { return null; }
}

// Suma un intento y dice si ya son demasiados. Se cuenta ANTES de revisar, para que no sirva intentar muchas a la vez.
async function frenar(env, quien, maximo, minutos) {
  const t = ahora();
  const r = await env.DB.prepare(`INSERT INTO intentos (quien, cuenta, vence) VALUES (?1, 1, ?2) ON CONFLICT (quien) DO UPDATE SET
    cuenta = CASE WHEN vence <= ?3 THEN 1 ELSE cuenta + 1 END, vence = CASE WHEN vence <= ?3 THEN ?2 ELSE vence END RETURNING cuenta, vence`)
    .bind(quien, t + minutos * 60, t).first();
  if (r.cuenta > maximo) throw new Aviso(`Demasiados intentos. Espera ${Math.max(1, Math.ceil((r.vence - t) / 60))} minutos y vuelve a probar.`, 429);
}
async function conexion(req) {
  const ip = req.headers.get('CF-Connecting-IP') || 'local';
  // en IPv6 una sola casa tiene millones de direcciones: se cuenta el bloque completo
  return 'ip:' + (await huella(ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip)).slice(0, 32);
}

const revisar = (d) => {
  const usuario = String(d.usuario || '').trim().toLowerCase(), llave = String(d.llave || '');
  if (!/^[a-z0-9]{3,20}$/.test(usuario) || !/^[a-f0-9]{64}$/.test(llave)) throw new Aviso('El usuario o la contraseña no coinciden.', 403);
  return { usuario, llave };
};

async function abrirSesion(env, usuario) {
  const codigo = hex(crypto.getRandomValues(new Uint8Array(32))), t = ahora();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sesiones WHERE vence <= ?').bind(t),
    env.DB.prepare('DELETE FROM intentos WHERE vence <= ?').bind(t),
    env.DB.prepare('INSERT INTO sesiones (huella, usuario, vence) VALUES (?, ?, ?)').bind(await huella(codigo), usuario, t + DIAS * 86400)
  ]);
  return galleta(codigo, DIAS * 86400);
}

export async function entrar(req, env, d) {
  const ip = await conexion(req);
  await frenar(env, ip, 8, 15);
  const { usuario, llave } = revisar(d);
  await frenar(env, 'u:' + usuario, 60, 60);
  const u = await env.DB.prepare('SELECT clave FROM usuarios WHERE usuario = ?').bind(usuario).first();
  // la misma respuesta si el usuario no existe: no se puede averiguar quién tiene cuenta
  if ((await huella(llave)) !== (u?.clave || 'x')) throw new Aviso('El usuario o la contraseña no coinciden.', 403);
  await env.DB.prepare('DELETE FROM intentos WHERE quien IN (?, ?)').bind(ip, 'u:' + usuario).run();
  return abrirSesion(env, usuario);
}

// Crear la contraseña con el enlace de un solo uso
export async function activar(req, env, d) {
  await frenar(env, await conexion(req), 8, 15);
  const { usuario, llave } = revisar(d), enlace = String(d.enlace || '');
  const mal = () => new Aviso('Este enlace ya se usó o venció. Pide uno nuevo.', 403);
  if (!/^[a-f0-9]{64}$/.test(enlace)) throw mal();
  const r = await env.DB.prepare('UPDATE usuarios SET clave = ?, enlace = NULL, enlace_vence = 0 WHERE usuario = ? AND enlace = ? AND enlace_vence > ?')
    .bind(await huella(llave), usuario, await huella(enlace), ahora()).run();
  if (!r.meta.changes) throw mal();
  await env.DB.prepare('DELETE FROM sesiones WHERE usuario = ?').bind(usuario).run(); // cierra las sesiones viejas
  return abrirSesion(env, usuario);
}

export async function salir(req, env) {
  const codigo = leerCookie(req);
  if (codigo) await env.DB.prepare('DELETE FROM sesiones WHERE huella = ?').bind(await huella(codigo)).run();
  return galleta('', 0);
}
