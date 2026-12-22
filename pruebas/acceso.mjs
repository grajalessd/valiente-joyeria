// node pruebas/acceso.mjs — comprueba que solo entra un pase válido de Cloudflare Access (llaves de prueba)
import { quienEntra } from '../servidor/acceso.js';
import assert from 'node:assert/strict';
const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };
const buena = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']), ajena = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', buena.publicKey)), kid: 'k1' };
globalThis.fetch = async (u) => { assert.equal(u, 'https://equipo.cloudflareaccess.com/cdn-cgi/access/certs'); return Response.json({ keys: [jwk] }); };
const b64 = (x) => Buffer.from(x).toString('base64url'), ahora = Math.floor(Date.now() / 1000);
async function pase(cambios = {}, { llave = buena, cabeza = {} } = {}) {
  const c = b64(JSON.stringify({ alg: 'RS256', kid: 'k1', ...cabeza })), p = b64(JSON.stringify({ iss: 'https://equipo.cloudflareaccess.com', aud: ['panel'], exp: ahora + 600, email: 'Duena@Ejemplo.com', ...cambios }));
  return `${c}.${p}.${b64(await crypto.subtle.sign(alg.name, llave.privateKey, Buffer.from(`${c}.${p}`)))}`;
}
const env = { ACCESS_EQUIPO: 'equipo.cloudflareaccess.com', ACCESS_AUD: 'panel', CORREOS_PANEL: 'duena@ejemplo.com' };
const entrar = (t, e = env, host = 'valientte.com') => quienEntra(new Request(`https://${host}/admin`, { headers: t ? { 'Cf-Access-Jwt-Assertion': t } : {} }), e);
const t = await pase(), [c, , f] = t.split('.');
const casos = [
  ['pase válido', await entrar(t), 'duena@ejemplo.com'],
  ['sin pase', await entrar(), null],
  ['basura', await entrar('a.b.c'), null],
  ['firmado por otro', await entrar(await pase({}, { llave: ajena })), null],
  ['vencido', await entrar(await pase({ exp: ahora - 1 })), null],
  ['de otra aplicación', await entrar(await pase({ aud: ['otra'] })), null],
  ['de otro equipo', await entrar(await pase({ iss: 'https://malo.cloudflareaccess.com' })), null],
  ['correo no autorizado', await entrar(await pase({ email: 'otra@ejemplo.com' })), null],
  ['sin correo', await entrar(await pase({ email: undefined })), null],
  ['contenido alterado', await entrar(`${c}.${b64(JSON.stringify({ iss: 'https://equipo.cloudflareaccess.com', aud: ['panel'], exp: ahora + 999, email: 'duena@ejemplo.com' }))}.${f}`), null],
  ['alg none', await entrar(await pase({}, { cabeza: { alg: 'none' } })), null],
  ['llave desconocida', await entrar(await pase({}, { cabeza: { kid: 'x' } })), null],
  ['sin configurar', await entrar(t, {}), null],
  ['modo local fuera del computador', await entrar(null, { MODO_LOCAL: 'si' }), null]
];
for (const [n, r, e] of casos) { assert.equal(r, e, n); console.log('bien ·', n); }
