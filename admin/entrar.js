/* Entrada al panel. La contraseña no sale de este navegador: se convierte en una llave y se manda la llave. */
const $ = (s) => document.querySelector(s);
const form = $('[data-form]'), boton = $('[data-boton]'), clave = form.elements.clave, usuario = form.elements.usuario;
const enlace = location.hash.match(/^#crear-([a-z0-9]{3,20})-([a-f0-9]{64})$/);
if (enlace) {
  history.replaceState(null, '', '/admin/'); // el enlace no queda en el historial
  $('[data-titulo]').textContent = 'Crea tu contraseña';
  $('[data-texto]').hidden = false;
  $('[data-texto]').textContent = 'Mínimo 10 letras o números. Tres palabras que solo tú juntarías funcionan muy bien.';
  usuario.value = enlace[1]; usuario.readOnly = true;
  clave.autocomplete = 'new-password';
  boton.textContent = 'Guardar y entrar';
  $('[data-ayuda]').textContent = 'Nadie más la puede ver, ni nosotros. Guárdala en tu celular cuando te lo ofrezca.';
}
const error = (t) => { $('[data-error]').textContent = t; if (t) clave.setAttribute('aria-invalid', 'true'); else clave.removeAttribute('aria-invalid'); };
form.addEventListener('input', () => error(''));
$('[data-ver]').onclick = (e) => {
  const ver = clave.type === 'password';
  clave.type = ver ? 'text' : 'password';
  e.currentTarget.textContent = ver ? 'Ocultar' : 'Ver';
  e.currentTarget.setAttribute('aria-pressed', String(ver));
  e.currentTarget.setAttribute('aria-label', ver ? 'Ocultar la contraseña' : 'Ver la contraseña');
};
async function llave(u, c) {
  const t = new TextEncoder(), k = await crypto.subtle.importKey('raw', t.encode(c.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: t.encode('valientte.com/admin:' + u), iterations: 600000 }, k, 256);
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const facil = (u, c) => new Set(c.toLowerCase()).size < 5 || c.toLowerCase().replace(/\d+$/, '') === u
  || /^(1234567890?|0123456789|qwertyuiop|contrase[ñn]a|password|valient+e|joyeria|joyería)[\d.!*]*$/i.test(c);
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (boton.disabled) return;
  const u = usuario.value.trim().toLowerCase(), c = clave.value;
  if (!u) { error('Escribe tu usuario.'); return usuario.focus(); }
  if (!c) { error('Escribe tu contraseña.'); return clave.focus(); }
  if (enlace && c.length < 10) { error('Es muy corta: usa mínimo 10 letras o números.'); return clave.focus(); }
  if (enlace && facil(u, c)) { error('Esa es muy fácil de adivinar. Prueba con tres palabras.'); return clave.focus(); }
  const texto = boton.textContent;
  boton.disabled = true; boton.textContent = 'Un momento…';
  try {
    const r = await fetch('/api/admin/' + (enlace ? 'activar' : 'entrar'), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Panel': 'valientte' }, body: JSON.stringify({ usuario: u, llave: await llave(u, c), ...(enlace ? { enlace: enlace[2] } : {}) }) });
    if (r.ok) return location.replace('/admin/' + (/^#(piezas|ordenar|cambios|nueva|pieza-\d+)$/.test(location.hash) ? '?' + Date.now() + location.hash : ''));
    error((await r.json().catch(() => ({}))).error || 'No se pudo entrar. Intenta otra vez.');
  } catch { error('No hay conexión. Revisa el internet e intenta otra vez.'); }
  boton.disabled = false; boton.textContent = texto;
  clave.focus();
});
