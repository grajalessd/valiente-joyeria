/* VALIENTTE — Panel "Mi vitrina": piezas, orden y cambios. Los datos vienen de /api/admin (ver servidor/index.js). */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const pesos = (n) => '$' + Number(n).toLocaleString('es-CO');
const ref = (n) => 'VL-' + String(n).padStart(3, '0');
const TIPOS = { anillos: ['Anillos', 'Anillo'], aretes: ['Aretes', 'Aretes'], cadenas: ['Cadenas y dijes', 'Cadena o dije'], pulseras: ['Pulseras', 'Pulsera'], juegos: ['Sets', 'Set'], relojes: ['Relojes', 'Reloj'] };
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

let piezas = [], historial = [];
const filtro = { estado: 'vitrina', tipo: 'todo', texto: '' };
const estadoDe = (p) => (p.papelera ? 'papelera' : p.agotada ? 'agotada' : 'vitrina');
const buscarPieza = (n) => piezas.find((p) => p.n === n);
const rotuloDe = (p) => p.tipo === 'relojes' ? [p.marca || 'Marca', p.para].filter(Boolean).join(' · ')
  : p.material === 'esmeraldas' ? 'Plata 925 · Esmeralda natural'
  : p.material ? (p.material === 'oro' ? 'Oro laminado 18k' : 'Plata 925') + (p.piedra ? ' · Circones' : '') : 'Material';

/* ---------- Hablar con el servidor ---------- */
async function pedir(metodo, ruta, cuerpo) {
  let r;
  const headers = { 'X-Requested-With': 'XMLHttpRequest', 'X-Panel': 'valientte' };
  if (cuerpo && !(cuerpo instanceof FormData)) { headers['Content-Type'] = 'application/json'; cuerpo = JSON.stringify(cuerpo); }
  // sin contenido se manda un objeto vacío, para que siempre viaje el tamaño de la petición
  if (metodo !== 'GET' && !cuerpo) { headers['Content-Type'] = 'application/json'; cuerpo = '{}'; }
  try { r = await fetch('/api/admin/' + ruta, { method: metodo, headers, body: cuerpo, redirect: 'manual' }); }
  catch { throw new Error('No hay conexión. Revisa el internet e intenta otra vez.'); }
  if (r.type === 'opaqueredirect' || r.status === 401) {
    if (await preguntar('Tu sesión terminó', 'Por seguridad, vuelve a entrar con tu contraseña. Lo que escribiste queda guardado, menos las fotos.', 'Volver a entrar', 'Ahora no')) { sucio = false; location.reload(); }
    throw new Error('Tu sesión terminó. Vuelve a entrar para guardar.');
  }
  let d;
  try { d = await r.json(); } catch { throw new Error('El servidor no respondió bien. Intenta otra vez en un momento.'); }
  if (!r.ok) throw new Error(d.error || 'No se pudo guardar. Intenta otra vez.');
  if (d.piezas) { piezas = d.piezas; historial = d.historial; }
  return d;
}

/* ---------- Avisos y preguntas ---------- */
let tAviso;
function avisar(texto, deshacer) {
  const a = $('[data-aviso]'), b = $('[data-aviso-boton]');
  $('[data-aviso-texto]').textContent = texto;
  b.hidden = !deshacer;
  b.onclick = () => { a.hidePopover(); deshacer(); };
  if (a.matches(':popover-open')) a.hidePopover();
  a.showPopover(); // queda por encima de cualquier ventana abierta
  clearTimeout(tAviso);
  tAviso = setTimeout(() => a.matches(':popover-open') && a.hidePopover(), deshacer ? 8000 : 4000);
}
function preguntar(titulo, texto, si, no) {
  const d = $('[data-pregunta]');
  if (d.open) return Promise.resolve(false);
  $('[data-p-titulo]').textContent = titulo; $('[data-p-texto]').textContent = texto;
  $('[data-p-si]').textContent = si; $('[data-p-no]').textContent = no;
  d.returnValue = '';
  d.showModal();
  return new Promise((ok) => d.addEventListener('close', () => ok(d.returnValue === 'si'), { once: true }));
}
$('[data-p-si]').onclick = () => $('[data-pregunta]').close('si');
$('[data-p-no]').onclick = () => $('[data-pregunta]').close('no');
async function copiar(n) {
  const enlace = `https://valientte.com/p/${n}`;
  try { await navigator.clipboard.writeText(enlace); avisar('Enlace copiado. Pégalo en el chat y saldrá con la foto.'); } catch { avisar(enlace); }
}

/* ---------- Piezas ---------- */
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
function pintarFrase() {
  const c = { vitrina: 0, agotada: 0, papelera: 0 };
  piezas.forEach((p) => c[estadoDe(p)]++);
  const partes = [['vitrina', plural(c.vitrina, 'pieza en la vitrina', 'piezas en la vitrina')]];
  if (c.agotada) partes.push(['agotada', plural(c.agotada, 'agotada', 'agotadas')]);
  if (c.papelera) partes.push(['papelera', plural(c.papelera, 'retirada', 'retiradas')]);
  const u = partes.length - 1;
  // la coma o el punto van pegados a su botón para que no queden solos en otro renglón
  $('[data-frase]').innerHTML = 'Tienes ' + partes.map(([e, t], k) => `${k && k === u ? 'y ' : ''}<span><button type="button" data-ver="${e}" aria-pressed="${filtro.estado === e}">${t}</button>${k === u ? '.' : k < u - 1 ? ',' : ''}</span>`).join(' ');
}
// Un pedido pegado de WhatsApp trae "Ref. VL-096" o el enlace /p/96; también sirve el número solo
function referencias(t) {
  const v = [...t.matchAll(/VL\s*-?\s*0*(\d{1,4})\b/gi), ...t.matchAll(/\/p\/(\d{1,4})\b/gi)].map((m) => Number(m[1]));
  if (!v.length && /^[\d\s,;]+$/.test(t)) (t.match(/\d{1,4}/g) || []).forEach((x) => v.push(Number(x)));
  return new Set(v);
}
function visibles() {
  const t = filtro.texto.trim();
  if (t) { // buscar mira en todas, también en agotadas y retiradas
    const r = referencias(t);
    if (r.size) return piezas.filter((p) => r.has(p.n));
    const w = normal(t).split(/\s+/);
    return piezas.filter((p) => { const s = normal(`${p.nombre} ${rotuloDe(p)} ${TIPOS[p.tipo][0]} ${ref(p.n)}`); return w.every((x) => s.includes(x)); });
  }
  return piezas.filter((p) => estadoDe(p) === filtro.estado && (filtro.tipo === 'todo' || p.tipo === filtro.tipo));
}
const ACCION = { vitrina: ['Marcar agotada', 'agotada'], agotada: ['Volver a vender', 'vitrina'], papelera: ['Recuperar', 'vitrina'] };
function tarjeta(p, i) {
  const e = estadoDe(p);
  return `<li class="joya ${e === 'vitrina' ? '' : 'fuera'}" data-n="${p.n}">
    <button type="button" class="joya__foto" data-abrir aria-label="Editar ${esc(p.nombre)}"><img src="/${esc(p.foto)}" width="800" height="1000" alt="" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async"></button>
    <div class="etiqueta">
      <span class="etiqueta__cara"><span class="rotulo">${ref(p.n)}</span><b>${esc(p.nombre)}</b><span class="etiqueta__precio">${pesos(p.precio)}</span></span>
      <span class="etiqueta__cara etiqueta__reves"><span class="rotulo">${ref(p.n)} · ${e === 'papelera' ? 'Retirada' : 'Agotada'}</span><b>${esc(p.nombre)}</b><span class="etiqueta__precio">${pesos(p.precio)}</span></span>
    </div>
    <button type="button" class="joya__accion" data-voltear aria-label="${ACCION[e][0]}: ${esc(p.nombre)}">${ACCION[e][0]}</button></li>`;
}
function pintarPiezas() {
  pintarFrase();
  const buscando = !!filtro.texto.trim();
  $('[data-cajones]').hidden = buscando;
  const hay = new Set(piezas.filter((p) => estadoDe(p) === filtro.estado).map((p) => p.tipo));
  if (filtro.tipo !== 'todo' && !hay.has(filtro.tipo)) filtro.tipo = 'todo';
  $('[data-cajones]').innerHTML = [['todo', 'Todas'], ...Object.entries(TIPOS).filter(([k]) => hay.has(k)).map(([k, v]) => [k, v[0]])]
    .map(([k, t]) => `<button type="button" class="cajon" data-tipo="${k}" aria-pressed="${filtro.tipo === k}">${t}</button>`).join('');
  const v = visibles();
  $('[data-bandeja]').innerHTML = v.map(tarjeta).join('');
  const vacio = $('[data-vacio]');
  vacio.hidden = v.length > 0;
  vacio.textContent = buscando ? 'No encontré esa pieza. Prueba con otra palabra o con el número de la referencia.'
    : { vitrina: 'Tu vitrina está vacía. Toca “Nueva pieza” para poner la primera.', agotada: 'No tienes nada agotado.', papelera: 'No has retirado ninguna pieza.' }[filtro.estado];
}
$('[data-frase]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ver]');
  if (!b) return;
  filtro.estado = b.dataset.ver; filtro.tipo = 'todo'; filtro.texto = $('#buscar').value = '';
  pintarPiezas();
  $(`[data-ver="${filtro.estado}"]`).focus({ preventScroll: true });
});
$('[data-cajones]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tipo]');
  if (!b) return;
  const x = e.currentTarget.scrollLeft;
  filtro.tipo = b.dataset.tipo;
  pintarPiezas();
  $('[data-cajones]').scrollLeft = x;
  $(`[data-cajones] [data-tipo="${filtro.tipo}"]`).focus({ preventScroll: true });
});
let tBuscar;
$('#buscar').addEventListener('input', (e) => { clearTimeout(tBuscar); tBuscar = setTimeout(() => { filtro.texto = e.target.value; pintarPiezas(); }, 160); });

const DICHO = { vitrina: 'vuelve a la vitrina', agotada: 'quedó agotada y ya no sale en la página', papelera: 'se retiró de la joyería' };
async function mover(n, estado) {
  const antes = estadoDe(buscarPieza(n));
  await pedir('POST', `piezas/${n}/estado`, { estado });
  avisar(`${buscarPieza(n).nombre} ${DICHO[estado]}.`, () => mover(n, antes).then(pintarTodo).catch((e) => avisar(e.message)));
}
$('[data-bandeja]').addEventListener('click', async (e) => {
  const li = e.target.closest('[data-n]');
  if (!li) return;
  const n = Number(li.dataset.n);
  if (e.target.closest('[data-abrir]')) { location.hash = `pieza-${n}`; return; }
  const b = e.target.closest('[data-voltear]');
  if (!b) return;
  const p = buscarPieza(n), nuevo = ACCION[estadoDe(p)][1];
  b.disabled = true;
  // la etiqueta se voltea de una vez; si el servidor no guarda, vuelve a su lado
  if (nuevo === 'agotada') $('.etiqueta__reves .rotulo', li).textContent = `${ref(n)} · Agotada`;
  li.classList.toggle('fuera', nuevo !== 'vitrina');
  try {
    await Promise.all([mover(n, nuevo), new Promise((ok) => setTimeout(ok, quieto.matches ? 0 : 750))]);
    const sig = li.nextElementSibling || li.previousElementSibling;
    const sigN = sig && sig.dataset.n, conFoco = document.activeElement === b || document.activeElement === document.body;
    if (vistaActual === 'piezas') pintarPiezas();
    // quien usa teclado sigue donde iba
    if (conFoco) ($(`[data-n="${n}"] [data-voltear]`) || (sigN && $(`[data-n="${sigN}"] [data-voltear]`)) || $('#buscar')).focus({ preventScroll: true });
  } catch (er) {
    li.classList.toggle('fuera', estadoDe(p) !== 'vitrina');
    b.disabled = false;
    avisar(er.message);
  }
});

/* ---------- Ordenar: tocar una pieza la levanta, tocar otra la pone ahí ---------- */
let orden = [], levantada = null, ordenSucio = false, grupo = 'joyas';
const delGrupo = () => piezas.filter((p) => estadoDe(p) === 'vitrina' && (p.tipo === 'relojes') === (grupo === 'relojes')).map((p) => p.n);
function pintarOrden(foco) {
  const lista = $('[data-orden]');
  const antes = new Map($$('[data-n]', lista).map((b) => [Number(b.dataset.n), b.getBoundingClientRect()]));
  lista.classList.toggle('eligiendo', !!levantada);
  lista.innerHTML = orden.map((n, i) => { const p = buscarPieza(n); return `<li><button type="button" data-n="${n}" class="${n === levantada ? 'levantada' : ''}" aria-pressed="${n === levantada}" aria-label="${i + 1}. ${esc(p.nombre)}"><img src="/${esc(p.foto)}" width="800" height="1000" alt="" loading="lazy"></button></li>`; }).join('');
  if (!quieto.matches) $$('[data-n]', lista).forEach((b) => {
    const a = antes.get(Number(b.dataset.n)), d = b.parentElement.getBoundingClientRect();
    if (a && Math.abs(a.left - d.left) + Math.abs(a.top - d.top) > 12) b.parentElement.animate([{ transform: `translate(${a.left - d.left}px,${a.top - d.top}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
  $('[data-guia]').textContent = levantada ? `¿Dónde va ${buscarPieza(levantada).nombre}? Toca el lugar.` : ordenSucio ? 'Mueve otra o guarda el orden.' : orden.length ? 'Toca una pieza para levantarla.' : 'Aquí no hay piezas para ordenar.';
  $('[data-al-frente]').hidden = !levantada || orden[0] === levantada;
  $('[data-guardar-orden]').hidden = !ordenSucio || !!levantada;
  if (foco) $(`[data-orden] [data-n="${foco}"]`)?.focus({ preventScroll: true });
}
function colocar(destino) {
  const n = levantada, de = orden.indexOf(n), a = orden.indexOf(destino);
  levantada = null;
  if (de !== a) { orden.splice(de, 1); orden.splice(a, 0, n); ordenSucio = true; }
  pintarOrden(n);
}
$('[data-orden]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-n]');
  if (!b) return;
  const n = Number(b.dataset.n);
  if (levantada) colocar(n); else { levantada = n; pintarOrden(n); }
});
$('[data-al-frente]').onclick = () => { colocar(orden[0]); scrollTo({ top: 0, behavior: quieto.matches ? 'auto' : 'smooth' }); };
$('[data-guardar-orden]').onclick = async (e) => {
  const b = e.currentTarget;
  b.disabled = true;
  try { await pedir('POST', 'orden', { ns: orden }); ordenSucio = false; orden = delGrupo(); pintarOrden(); avisar('Orden guardado. Así se ve ahora en la página.'); }
  catch (er) { avisar(er.message); }
  b.disabled = false;
};
$('[data-grupos]').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-grupo]');
  if (!b || b.dataset.grupo === grupo || !(await puedeSalirDeOrden())) return;
  grupo = b.dataset.grupo; levantada = null; orden = delGrupo();
  $$('[data-grupo]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.grupo === grupo)));
  pintarOrden();
});
async function puedeSalirDeOrden() {
  if (!ordenSucio) return true;
  if (!(await preguntar('El orden no está guardado', 'Si sales ahora, las piezas quedan como estaban.', 'Salir sin guardar', 'Seguir ordenando'))) return false;
  ordenSucio = false;
  return true;
}

/* ---------- Cambios ---------- */
const NOMBRE_CAMPO = { nombre: 'el nombre', precio: 'el precio', tipo: 'el tipo', material: 'el material', piedra: 'los circones', descripcion: 'la descripción', foto: 'la foto', puesta: 'la foto puesta', nueva: 'el sello', para: 'para quién es', marca: 'la marca', garantia: 'la garantía' };
function contar(h) {
  const q = `<b>${esc(h.nombre)}</b>`, d = h.despues || {}, a = h.antes || {};
  if (h.accion === 'crear') return `Pieza nueva: ${q}, ${pesos(d.precio)}`;
  if (h.accion === 'orden') return `Cambió el orden de ${h.nombre === 'Relojes' ? 'los relojes' : 'la vitrina'}`;
  if (h.accion === 'estado') return 'papelera' in d ? `${q} ${d.papelera ? 'se retiró de la joyería' : 'se recuperó'}` : `${q} ${d.agotada ? 'quedó agotada' : 'volvió a la vitrina'}`;
  const campos = Object.keys(d).filter((k) => NOMBRE_CAMPO[k]);
  if (campos.length === 1 && campos[0] === 'precio') return `${q} pasó de ${pesos(a.precio)} a ${pesos(d.precio)}`;
  const l = campos.map((k) => NOMBRE_CAMPO[k]);
  return `${q}: cambió ${l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l.at(-1) : l[0] || 'la pieza'}`;
}
const cuando = (s) => {
  const d = new Date(s), dia = (x) => new Date(x).setHours(0, 0, 0, 0), hace = Math.round((dia(Date.now()) - dia(d)) / 864e5);
  return (hace === 0 ? 'Hoy' : hace === 1 ? 'Ayer' : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })) + ', ' + d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
};
function pintarCambios() {
  $('[data-cambios]').innerHTML = historial.map((h) => {
    const p = buscarPieza(h.n);
    return `<li class="cambio ${h.deshecho ? 'deshecho' : ''}">${p ? `<img src="/${esc(p.foto)}" width="52" height="65" alt="" loading="lazy">` : '<span class="cambio__sin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v9H4zM13 11h7v9h-7zM16.500 4v4M14.500 6l2-2 2 2M7.500 20v-4M5.500 18l2 2 2-2"/></svg></span>'}
      <div><p>${contar(h)}</p><small>${cuando(h.cuando)} · ${esc(h.quien[0].toUpperCase() + h.quien.slice(1))}</small></div>
      ${h.deshecho ? '<small>Deshecho</small>' : `<button type="button" class="enlace" data-deshacer="${h.id}" aria-label="Deshacer: ${esc(contar(h).replace(/<[^>]+>/g, '').replace(/&#\d+;/g, ''))}">Deshacer</button>`}</li>`;
  }).join('') || '<li class="cambio"><span class="cambio__sin"></span><p>Todavía no hay cambios.</p></li>';
}
$('[data-cambios]').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-deshacer]');
  if (!b) return;
  b.disabled = true;
  try { await pedir('POST', `historial/${b.dataset.deshacer}/deshacer`); pintarCambios(); avisar('Listo, quedó como estaba.'); $('#contenido').focus({ preventScroll: true }); }
  catch (er) { b.disabled = false; avisar(er.message); }
});

/* ---------- El taller: la etiqueta se escribe mientras ella llena ---------- */
const taller = $('[data-taller]'), form = $('[data-form]');
const BORRADOR = 'valientte-borrador';
let actual = null, fotos = {}, sucio = false, clave = '', guardando = false;
$('[data-tipos]').innerHTML = Object.entries(TIPOS).map(([k, v]) => `<label><input type="radio" name="tipo" value="${k}"><span>${v[1]}</span></label>`).join('');
const soloNumero = (s) => Number(String(s).replace(/\D/g, '')) || 0;

function leerForm() {
  const f = new FormData(form), t = (k) => String(f.get(k) || '').trim();
  return { nombre: t('nombre'), precio: soloNumero(t('precio')), tipo: t('tipo'), material: t('material'), piedra: f.has('piedra'), desc: t('desc'), nueva: f.has('nueva'), para: t('para'), marca: t('marca'), garantia: t('garantia') };
}
function llenarForm(d) {
  form.reset();
  for (const k of ['nombre', 'desc', 'marca', 'garantia']) form.elements[k].value = d[k] || '';
  form.elements.precio.value = d.precio ? Number(d.precio).toLocaleString('es-CO') : '';
  for (const k of ['tipo', 'material', 'para']) $$(`input[name=${k}]`, form).forEach((r) => { r.checked = r.value === d[k]; });
  form.elements.piedra.checked = !!d.piedra;
  form.elements.nueva.checked = !!d.nueva;
}
function verFoto(img, invita, src) { img.hidden = !src; invita.hidden = !!src; if (src) img.src = src; else img.removeAttribute('src'); }
function pintarMuestra() {
  const d = leerForm(), reloj = d.tipo === 'relojes';
  $$('[data-solo]').forEach((el) => { el.hidden = (el.dataset.solo === 'reloj') !== reloj; });
  $('[data-llave-piedra]').hidden = d.material === 'esmeraldas';
  $('[data-llave-nueva]').hidden = reloj || d.material === 'esmeraldas'; // esas ya llevan su propio sello en la tienda
  const pon = (sel, t, falta) => { const el = $(sel); el.textContent = t || falta; el.classList.toggle('falta', !t); };
  pon('[data-m-rotulo]', rotuloDe(d), '');
  pon('[data-m-nombre]', d.nombre, 'Nombre de la pieza');
  pon('[data-m-precio]', d.precio ? pesos(d.precio) : '', '$0');
  const foto = fotos.foto?.ver || (actual && '/' + actual.foto);
  verFoto($('[data-ver-foto]'), $('[data-invita]'), foto);
  $('[data-cambiar]').hidden = !foto;
  $('[data-elegir=foto]').setAttribute('aria-label', foto ? 'Cambiar la foto' : 'Poner la foto');
  const puesta = fotos.puesta?.ver || (actual && actual.puesta && !fotos.quitarPuesta ? '/' + actual.puesta : '');
  verFoto($('[data-ver-puesta]'), $('[data-invita-puesta]'), puesta);
  $('[data-elegir=puesta]').setAttribute('aria-label', puesta ? 'Cambiar la foto puesta' : 'Añadir foto puesta');
  $('[data-quitar-puesta]').hidden = !puesta;
  const s = $('[data-sugerencia]');
  s.hidden = !(d.precio > 0 && d.precio < 1000);
  s.textContent = `¿Son ${pesos(d.precio * 1000)}? Toca aquí`;
}
const errorEn = (k, t) => {
  $(`[data-error="${k}"]`).textContent = t;
  const c = form.elements[k];
  if (c && c.setAttribute) { if (t) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); }
};
const limpiarErrores = () => $$('[data-error]').forEach((e) => errorEn(e.dataset.error, ''));

function abrirTaller(p) {
  actual = p; sucio = false; guardando = false;
  Object.values(fotos).forEach((f) => f?.ver && URL.revokeObjectURL(f.ver));
  fotos = {};
  clave = crypto.randomUUID();
  limpiarErrores();
  let borrador = null;
  if (!p) try { borrador = JSON.parse(localStorage.getItem(BORRADOR)); } catch { /* sin borrador */ }
  llenarForm(p || { piedra: true, nueva: true, ...borrador });
  if (borrador?.nombre) { sucio = true; avisar('Seguimos con la pieza que dejaste empezada.'); }
  $('[data-titulo-taller]').textContent = p ? `${ref(p.n)} · ${p.nombre}` : 'Nueva pieza';
  const b = $('[data-guardar]');
  b.disabled = false; b.textContent = p ? 'Guardar cambios' : 'Poner en la vitrina';
  $('[data-mas]').hidden = !p;
  if (p) {
    const e = estadoDe(p);
    $('[data-copiar]').hidden = e !== 'vitrina';
    $('[data-estado]').textContent = ACCION[e][0];
    $('[data-quitar]').hidden = e === 'papelera';
  }
  $('[data-sellado]').hidden = true; form.hidden = false;
  pintarMuestra();
  if (!taller.open) taller.showModal();
  $('.taller__cuerpo').scrollTop = 0;
}
const guardarBorrador = () => { if (!actual) try { localStorage.setItem(BORRADOR, JSON.stringify(leerForm())); } catch { /* sin espacio */ } };
const borrarBorrador = () => { try { localStorage.removeItem(BORRADOR); } catch { /* nada */ } };

form.addEventListener('input', (e) => {
  sucio = true;
  const c = e.target;
  if (c.name === 'precio') { const v = soloNumero(c.value); c.value = v ? v.toLocaleString('es-CO') : ''; }
  if ($(`[data-error="${c.name}"]`)?.textContent) errorEn(c.name, '');
  errorEn('general', '');
  pintarMuestra();
  guardarBorrador();
});
$('[data-sugerencia]').onclick = () => { const c = form.elements.precio; c.value = (soloNumero(c.value) * 1000).toLocaleString('es-CO'); errorEn('precio', ''); sucio = true; pintarMuestra(); guardarBorrador(); c.focus(); };
$('[data-quitar-puesta]').onclick = () => { if (fotos.puesta) URL.revokeObjectURL(fotos.puesta.ver); fotos.puesta = null; fotos.quitarPuesta = true; sucio = true; pintarMuestra(); $('[data-elegir=puesta]').focus(); };

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (guardando) return;
  limpiarErrores();
  const d = leerForm(), reloj = d.tipo === 'relojes', faltas = [];
  if (!actual && !fotos.foto) faltas.push(['foto', 'Pon la foto de la pieza.']);
  if (!d.tipo) faltas.push(['tipo', 'Escoge qué es.']);
  if (d.tipo && !reloj && !d.material) faltas.push(['material', 'Escoge el material.']);
  if (reloj && !d.para) faltas.push(['para', 'Escoge para quién es.']);
  if (reloj && d.marca.length < 2) faltas.push(['marca', 'Escribe la marca.']);
  if (d.nombre.length < 3) faltas.push(['nombre', 'Escribe el nombre.']);
  if (d.precio < 1000) faltas.push(['precio', d.precio ? 'Escribe el precio completo, por ejemplo 84.000.' : 'Escribe el precio.']);
  if (faltas.length) {
    faltas.forEach(([k, t]) => errorEn(k, t));
    const k = faltas[0][0], el = k === 'foto' ? $('[data-elegir=foto]') : $(`[name="${k}"]`, form);
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: quieto.matches ? 'auto' : 'smooth' });
    return;
  }
  const f = new FormData();
  f.set('datos', JSON.stringify({ ...d, clave, rev: actual?.rev, quitarPuesta: !!fotos.quitarPuesta && !fotos.puesta }));
  if (fotos.foto) { f.set('foto', fotos.foto.chica, 'foto.jpg'); f.set('foto2x', fotos.foto.grande, 'foto2x.jpg'); }
  if (fotos.puesta) f.set('puesta', fotos.puesta.chica, 'puesta.jpg');
  const b = $('[data-guardar]'), texto = b.textContent, para = actual;
  guardando = true; b.disabled = true; b.textContent = 'Guardando…';
  try {
    const r = await pedir(para ? 'PUT' : 'POST', para ? `piezas/${para.n}` : 'piezas', f);
    sucio = false;
    if (!para) borrarBorrador();
    pintarTodo();
    sellar(buscarPieza(para ? para.n : r.n), !para);
  } catch (er) { errorEn('general', er.message); }
  guardando = false; b.disabled = false; b.textContent = texto;
});
function sellar(p, nueva) {
  const enVitrina = estadoDe(p) === 'vitrina';
  $('[data-s-foto]').src = '/' + p.foto;
  $('[data-s-titulo]').textContent = nueva ? `${p.nombre} ya está en la vitrina` : 'Cambios guardados';
  $('[data-s-texto]').textContent = nueva ? `Su referencia es ${ref(p.n)}. Quedó de primera para que todos la vean.` : enVitrina ? `${p.nombre} ya se ve así en la página.` : `${p.nombre} se verá así cuando vuelva a la vitrina.`;
  $('[data-s-otra]').hidden = !nueva;
  $('[data-s-copiar]').hidden = $('[data-s-ver]').hidden = !enVitrina;
  $('[data-s-copiar]').onclick = () => copiar(p.n);
  $('[data-s-ver]').href = `/producto?id=${encodeURIComponent(p.id)}`;
  form.hidden = true; $('[data-sellado]').hidden = false;
  $('[data-s-titulo]').focus({ preventScroll: true });
}
$('[data-s-otra]').onclick = () => { if (location.hash === '#nueva') abrirTaller(null); else location.hash = 'nueva'; };
$('[data-copiar]').onclick = () => copiar(actual.n);
$('[data-estado]').onclick = async (e) => {
  if (sucio && !(await preguntar('Tienes cambios sin guardar', 'Si sigues, se pierden.', 'Seguir', 'Volver a la pieza'))) return;
  cambiarDesdeTaller(ACCION[estadoDe(actual)][1], e.target);
};
$('[data-quitar]').onclick = async (e) => {
  if (await preguntar(`¿Quitar ${actual.nombre}?`, 'Deja de verse en la página. La puedes recuperar cuando quieras desde “retiradas”.', 'Quitar', 'Dejarla')) cambiarDesdeTaller('papelera', e.target);
};
async function cambiarDesdeTaller(estado, b) {
  b.disabled = true;
  try { await mover(actual.n, estado); sucio = false; pintarTodo(); location.hash = 'piezas'; } catch (er) { errorEn('general', er.message); }
  b.disabled = false;
}
$('[data-cerrar]').onclick = () => { location.hash = 'piezas'; };
taller.addEventListener('cancel', (e) => { if (e.target !== taller) return; e.preventDefault(); location.hash = 'piezas'; });
addEventListener('beforeunload', (e) => { if (sucio || ordenSucio) e.preventDefault(); });

/* ---------- Fotos: se encuadran, se achican y se les quitan los datos del celular (ubicación) antes de subir ---------- */
const archivo = $('[data-archivo]'), encuadre = $('[data-encuadre]'), marco = $('[data-marco]'), recorte = $('[data-recorte]'), zoom = $('[data-zoom]');
let cual = 'foto', v = null; // v: medidas de la foto y punto que queda al centro
$$('[data-elegir]').forEach((b) => { b.onclick = () => { cual = b.dataset.elegir; archivo.click(); }; });
archivo.addEventListener('change', () => {
  const a = archivo.files[0];
  archivo.value = '';
  if (!a) return;
  const url = URL.createObjectURL(a);
  recorte.onload = () => {
    const w = recorte.naturalWidth, h = recorte.naturalHeight;
    if (w < 200 || h < 250) return recorte.onerror();
    errorEn('foto', '');
    v = { url, w, h, cx: w / 2, cy: h / 2, k: 1 };
    zoom.value = 0;
    if (!encuadre.open) encuadre.showModal();
    pintarRecorte();
  };
  recorte.onerror = () => { URL.revokeObjectURL(url); (cual === 'foto' ? (t) => errorEn('foto', t) : avisar)('Esa foto no se pudo abrir. Prueba con otra, o tómala con la cámara.'); };
  recorte.src = url;
});
const base = () => Math.max(marco.clientWidth / v.w, marco.clientHeight / v.h); // la foto siempre llena el marco
function pintarRecorte() {
  const s = base() * v.k, mw = marco.clientWidth / s / 2, mh = marco.clientHeight / s / 2;
  v.cx = Math.min(v.w - mw, Math.max(mw, v.cx)); v.cy = Math.min(v.h - mh, Math.max(mh, v.cy));
  recorte.style.width = v.w + 'px';
  recorte.style.transform = `translate(${marco.clientWidth / 2 - v.cx * s}px,${marco.clientHeight / 2 - v.cy * s}px) scale(${s})`;
  $('[data-pequena]').hidden = mw * 2 >= 700;
}
const ponerZoom = (k) => { v.k = Math.min(5, Math.max(1, k)); zoom.value = (v.k - 1) * 25; pintarRecorte(); };
zoom.addEventListener('input', () => ponerZoom(1 + zoom.value / 25));
const dedos = new Map();
marco.addEventListener('pointerdown', (e) => { marco.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); });
marco.addEventListener('pointermove', (e) => {
  if (!dedos.has(e.pointerId) || !v) return;
  const lejos = () => { const [a, b] = [...dedos.values()]; return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; };
  const [x, y] = dedos.get(e.pointerId), d0 = lejos(), s = base() * v.k, m = dedos.size;
  dedos.set(e.pointerId, [e.clientX, e.clientY]);
  v.cx -= (e.clientX - x) / s / m; v.cy -= (e.clientY - y) / s / m;
  if (d0) ponerZoom(v.k * lejos() / d0); else pintarRecorte();
});
for (const t of ['pointerup', 'pointercancel']) marco.addEventListener(t, (e) => dedos.delete(e.pointerId));
marco.addEventListener('wheel', (e) => { e.preventDefault(); ponerZoom(v.k * Math.exp(-e.deltaY / 500)); }, { passive: false });
new ResizeObserver(() => { if (encuadre.open && v) pintarRecorte(); }).observe(marco);

function exportar(ancho) {
  const s = base() * v.k, w = marco.clientWidth / s, h = w * 1.25;
  const real = Math.round(Math.max(200, Math.min(ancho, w)) / 4) * 4; // nunca se estira más allá de su tamaño
  const c = document.createElement('canvas');
  c.width = real; c.height = real * 1.25;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high'; g.fillStyle = '#E6D4BE'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(recorte, v.cx - w / 2, v.cy - h / 2, w, h, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('sin foto'))), 'image/jpeg', 0.86));
}
$('[data-usar-foto]').onclick = async (e) => {
  const b = e.currentTarget;
  b.disabled = true;
  try {
    const chica = await exportar(800), grande = cual === 'foto' ? await exportar(1600) : null;
    if (fotos[cual]?.ver) URL.revokeObjectURL(fotos[cual].ver);
    fotos[cual] = { chica, grande, ver: URL.createObjectURL(grande || chica) };
    sucio = true;
    encuadre.close();
    pintarMuestra();
  } catch { avisar('No se pudo preparar la foto. Prueba con otra.'); }
  b.disabled = false;
};
$('[data-cancelar-foto]').onclick = () => archivo.click();
encuadre.addEventListener('close', () => { if (v) URL.revokeObjectURL(v.url); v = null; dedos.clear(); recorte.onload = recorte.onerror = null; recorte.removeAttribute('src'); });

/* ---------- Moverse por el panel (el botón "atrás" del celular también funciona) ---------- */
let vistaActual = '', hashActual = '';
function pintarTodo() {
  if (vistaActual === 'piezas') pintarPiezas();
  if (vistaActual === 'cambios') pintarCambios();
  if (vistaActual === 'ordenar') { orden = delGrupo(); levantada = null; ordenSucio = false; pintarOrden(); }
}
function irAVista(nombre) {
  if (nombre === vistaActual) return;
  vistaActual = nombre;
  $$('[data-vista]').forEach((s) => { s.hidden = s.dataset.vista !== nombre; });
  $$('[data-nav]').forEach((a) => (a.dataset.nav === nombre ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  pintarTodo();
  scrollTo(0, 0);
}
async function navegar() {
  const h = location.hash.slice(1);
  if (h === 'contenido') { history.replaceState(null, '', '#' + (hashActual || 'piezas')); return; }
  if (h === hashActual && hashActual) return;
  const volver = () => history.pushState(null, '', '#' + hashActual);
  if (taller.open && guardando) return volver();
  if (taller.open && sucio) {
    volver();
    if (!(await preguntar('¿Salir sin guardar?', actual ? 'Los cambios de esta pieza se pierden.' : 'La pieza no se ha puesto en la vitrina.', 'Salir', 'Seguir aquí'))) return;
    sucio = false; borrarBorrador();
    location.hash = h; return;
  }
  if (ordenSucio && h !== 'ordenar') { volver(); if (await puedeSalirDeOrden()) location.hash = h; return; }
  const m = h.match(/^pieza-(\d+)$/), p = m && buscarPieza(Number(m[1]));
  if (h === 'nueva' || p) { hashActual = h; irAVista(vistaActual || 'piezas'); abrirTaller(p || null); return; }
  if (taller.open) taller.close();
  hashActual = ['ordenar', 'cambios'].includes(h) ? h : 'piezas';
  irAVista(hashActual);
}
addEventListener('hashchange', navegar);

$('[data-salir]').onclick = async () => {
  if ((sucio || ordenSucio) && !(await preguntar('Tienes cambios sin guardar', 'Si sales ahora, se pierden.', 'Salir', 'Seguir aquí'))) return;
  try { await pedir('POST', 'salir'); sucio = ordenSucio = false; location.replace('/admin/'); } catch (e) { avisar(e.message); }
};

// un enlace para crear contraseña abierto con la sesión de otra persona: se cierra esa sesión y se muestra la entrada
if (/^#crear-/.test(location.hash)) { try { await pedir('POST', 'salir'); } catch { /* sin conexión */ } location.reload(); await new Promise(() => {}); }
try { await pedir('GET', 'estado'); navegar(); }
catch (e) { $('[data-frase]').textContent = e.message; }
