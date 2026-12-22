/* =========================================================
   VALIENTTE — CATÁLOGO
   Las piezas NO se escriben aquí: las maneja Valentina en valientte.com/admin y llegan en js/datos.js
   (se carga antes que este archivo). Aquí solo se arma cómo se ven: vitrina, colección, relojes y ficha.
   - tipo: anillos | aretes | cadenas | pulseras | juegos | relojes
   - material: plata | esmeraldas (plata con esmeraldas) | oro (oro laminado 18k) | reloj
   Se carga ANTES de main.js: pinta las piezas y main.js les conecta "agregar".
   ========================================================= */
(() => {
  const PLATA = 'Plata 925 · Circones';
  const ESM = 'Plata 925 · Esmeralda natural';
  const DATOS = window.VALIENTTE_DATOS || [];

  // Referencia y enlace corto de cada pieza: van en el mensaje de WhatsApp para que Valentina sepa cuál es.
  // valientte.com/p/96 es una página pequeña con la foto de la pieza (WhatsApp la muestra en el chat) que lleva a la ficha.
  // En valientte.com la arma el servidor (servidor/index.js); las de p/ son la copia de respaldo.
  const SITIO = 'https://valientte.com';
  const ref = (n) => 'VL-' + String(n).padStart(3, '0');
  const enlace = (n) => `${SITIO}/p/${n}`;
  const TODAS = DATOS.map((d) => {
    const { n, id, nombre, precio, tipo, momentos, desc } = d;
    const esm = d.material === 'esmeraldas';
    const oro = d.material === 'oro';
    const reloj = d.material === 'reloj' ? [d.para, d.garantia, d.marca] : null;
    const sinPiedra = !d.piedra;
    return {
      n, id, nombre, precio, tipo, ref: ref(n), enlace: enlace(n), agotada: !!d.agotada,
      material: reloj ? 'reloj' : esm ? 'esmeraldas' : oro ? 'oro' : 'plata',
      rotulo: reloj ? reloj[2] + ' · ' + reloj[0] : esm ? ESM : oro ? (sinPiedra ? 'Oro laminado 18k' : 'Oro laminado 18k · Circones') : sinPiedra ? 'Plata 925' : PLATA,
      variante: reloj ? 'Reloj ' + reloj[2] + ' · ' + reloj[0] : esm ? 'Plata 925 · Esmeralda natural' : oro ? 'Oro laminado 18k' : 'Plata 925',
      para: reloj ? reloj[0] : '',
      garantia: reloj ? reloj[1] : '',
      marca: reloj ? reloj[2] : '',
      momentos: momentos.split(' '),
      desc: desc || (reloj ? 'Reloj ' + reloj[2] + '.' : esm ? 'Esmeralda natural colombiana. Se entrega con garantía de por vida.' : `Pieza en ${oro ? 'oro laminado 18k' : 'plata 925'}${sinPiedra ? '' : ' con circones'}.`),
      sello: reloj ? 'Nuevo' : esm ? 'Esmeralda natural' : d.nueva ? 'Recién llegado' : '',
      foto: d.foto,
      foto2x: d.foto2x,  // versión grande
      puesta: d.puesta   // foto en la mano: aparece al pasar el mouse y como 2.ª foto en la ficha
    };
  });
  const CATALOGO = TODAS.filter((p) => !p.agotada);

  const porN = (n) => CATALOGO.find((p) => p.n === n);
  // Orden de la vitrina y del carrete de relojes: el que Valentina deja en el panel
  const lugar = new Map(DATOS.map((d) => [d.n, d]));
  const porOrden = (a, b) => lugar.get(a.n).orden - lugar.get(b.n).orden || b.n - a.n;
  const ORDENADAS = [...CATALOGO].sort(porOrden);
  // los relojes tienen su propia sección: no entran a la vitrina de joyas
  const ORDEN_INICIO = ORDENADAS.filter((p) => p.material !== 'reloj').map((p) => p.n);
  // El estuche del inicio muestra seis esmeraldas; si una se agota, su puesto lo toma la siguiente de la vitrina
  const ESMERALDAS = ORDENADAS.filter((p) => p.material === 'esmeraldas');
  const puesto = (p) => lugar.get(p.n).estuche;
  const ESTUCHE = [...ESMERALDAS.filter(puesto).sort((a, b) => puesto(a) - puesto(b)), ...ESMERALDAS.filter((p) => !puesto(p))].slice(0, 6).map((p) => p.n);

  const NOMBRE_TIPO = { anillos: 'Anillos', aretes: 'Aretes', cadenas: 'Cadenas y dijes', pulseras: 'Pulseras', juegos: 'Sets', relojes: 'Relojes' };
  // precio 0 = aún sin confirmar por la clienta
  const pesos = (n) => (n > 0 ? '$' + Math.round(n).toLocaleString('es-CO') : '(precio pendiente)');
  const porId = (id) => CATALOGO.find((p) => p.id === id);
  // si no queda ninguna pieza de ese grupo, dice "Por encargo"
  const desde = (filtro) => { const v = CATALOGO.filter((p) => p.precio > 0 && filtro(p)).map((p) => p.precio); return v.length ? 'Desde ' + pesos(Math.min(...v)) : 'Por encargo'; };

  // Tarjeta de una pieza (la misma en todas las páginas)
  function pieza(p, i = 0, carga = 'lazy') {
    return `
    <article class="pieza aparecer" data-id="${p.id}" data-tipo="${p.tipo}" data-material="${p.material}">
      <div class="pieza__foto">
        ${p.sello ? `<span class="pieza__sello ${p.material === 'esmeraldas' ? 'pieza__sello--verde' : 'pieza__sello--naranja'} rotulo">${p.sello}</span>` : ''}
        <img src="${p.foto}" srcset="${p.foto} 800w, ${p.foto2x} 1600w" sizes="(min-width: 1100px) 330px, (min-width: 700px) 33vw, 70vw" width="800" height="1000" loading="${carga}" alt="${p.nombre}, ${p.rotulo.toLowerCase()}">
        ${p.puesta ? `<img class="alterna" src="${p.puesta}" width="624" height="780" loading="lazy" alt="" aria-hidden="true">` : ''}
        <button class="pieza__agregar" type="button" aria-label="Agregar ${p.nombre} a la bolsa" data-agregar data-id="${p.id}" data-nombre="${p.nombre}" data-precio="${p.precio}" data-variante="${p.variante}" data-img="${p.foto}"><svg aria-hidden="true"><use href="#i-mas"/></svg></button>
      </div>
      <div class="tag" style="--giro:${[-3, 2, -1.5][i % 3]}deg"><span class="rotulo">${p.rotulo}</span><h3 class="tag__nombre"><a href="producto.html?id=${p.id}">${p.nombre}</a></h3><span class="tag__precio">${pesos(p.precio)}</span></div>
    </article>`;
  }

  window.Catalogo = { CATALOGO, TODAS, NOMBRE_TIPO, porId, porN, pieza, pesos, desde, ref, enlace };

  /* ---------- Vitrina del inicio ---------- */
  const pista = document.querySelector('[data-pista][data-grid-productos]');
  if (pista) {
    const mandos = pista.querySelector('.carrete__mandos');
    const html = ORDEN_INICIO.map((n, i) => pieza(porN(n), i, i < 3 ? 'eager' : 'lazy')).join('');
    if (mandos) mandos.insertAdjacentHTML('beforebegin', html); else pista.insertAdjacentHTML('afterbegin', html);
  }
  /* ---------- El estuche: las seis esmeraldas del catálogo (inicio) ---------- */
  const estuche = document.querySelector('[data-estuche]');
  if (estuche) {
    estuche.innerHTML = ESTUCHE.map(porN).filter(Boolean).map((p, i) => `
      <li class="hueco aparecer" style="--retraso:${i * 90}ms">
        <a class="hueco__enlace" href="producto.html?id=${p.id}">
          <span class="hueco__cama"><img src="${p.foto}" srcset="${p.foto} 800w, ${p.foto2x} 1600w" sizes="(min-width: 900px) 360px, 46vw" width="800" height="1000" loading="lazy" alt="${p.nombre}, ${p.rotulo.toLowerCase()}"></span>
          <span class="hueco__placa"><b>${p.nombre}</b><span>${pesos(p.precio)}</span></span>
        </a>
        <button class="hueco__agregar" type="button" aria-label="Agregar ${p.nombre} a la bolsa" data-agregar data-id="${p.id}" data-nombre="${p.nombre}" data-precio="${p.precio}" data-variante="${p.variante}" data-img="${p.foto}"><svg aria-hidden="true"><use href="#i-mas"/></svg></button>
      </li>`).join('');
  }

  /* ---------- Relojes (inicio): carrete + esfera que señala el reloj que estás viendo ---------- */
  const pistaRelojes = document.querySelector('[data-relojes]');
  const esfera = document.querySelector('[data-esfera]');
  const hayRelojes = CATALOGO.some((p) => p.material === 'reloj');
  // sin relojes a la venta no se muestra la sección ni lo que lleva a ella
  if (!hayRelojes) document.querySelectorAll('#relojes, a[href$="#relojes"]').forEach((el) => { (el.closest('li') || el).hidden = true; });
  if (pistaRelojes && esfera && hayRelojes) {
    const relojes = ORDENADAS.filter((p) => p.material === 'reloj');
    const N = relojes.length;
    const paso = 360 / N;
    pistaRelojes.innerHTML = relojes.map((p, i) => `
      <article class="reloj" data-i="${i}" aria-label="${p.nombre}, ${pesos(p.precio)}">
        <a class="reloj__foto" href="producto.html?id=${p.id}" tabindex="-1" aria-hidden="true">
          <span class="reloj__sello rotulo">Nuevo</span>
          <img src="${p.foto}" srcset="${p.foto} 800w, ${p.foto2x} 1086w" sizes="(min-width: 900px) 360px, 76vw" width="800" height="1000" loading="lazy" alt="">
          <span class="reloj__brillo"></span>
        </a>
        <div class="reloj__info">
          <p class="rotulo">${p.marca} · ${p.para}</p>
          <h3 class="reloj__nombre"><a href="producto.html?id=${p.id}">${p.nombre.replace(p.marca + ' ', '')}</a></h3>
          <p class="reloj__precio">${pesos(p.precio)}</p>
          <p class="reloj__datos">Resistente al agua${p.garantia ? ' · Garantía de ' + p.garantia : ''}</p>
          <button class="reloj__agregar" type="button" data-agregar data-id="${p.id}" data-nombre="${p.nombre}" data-precio="${p.precio}" data-variante="${p.variante}" data-img="${p.foto}" aria-label="Añadir a la bolsa: ${p.nombre}"><svg aria-hidden="true"><use href="#i-mas"/></svg><span>Añadir a la bolsa</span></button>
        </div>
      </article>`).join('');

    // La esfera: 60 marcas de minuto, una miniatura por reloj y una aguja que sigue al carrete
    const marcas = Array.from({ length: 60 }, (_, k) => `<line x1="100" y1="${k % 5 ? 7 : 4}" x2="100" y2="${k % 5 ? 11 : 15}" transform="rotate(${k * 6} 100 100)"/>`).join('');
    esfera.innerHTML = `
      <svg class="esfera__marcas" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98"/>${marcas}</svg>
      <span class="esfera__aguja" aria-hidden="true"></span>
      ${relojes.map((p, i) => `<button class="esfera__punto" type="button" style="--a:${i * paso}deg" data-ir-reloj="${i}" aria-label="Ver ${p.nombre}"><img src="${p.foto}" width="800" height="1000" alt="" loading="lazy"></button>`).join('')}
      <p class="esfera__lectura" aria-live="polite"><span class="rotulo" data-esfera-para></span><b data-esfera-nombre></b><span data-esfera-precio></span></p>
      <button class="corona corona--atras" type="button" data-corona="-1" aria-label="Reloj anterior"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M6.5 2 3.5 5l3 3"/></svg></button>
      <button class="corona corona--adelante" type="button" data-corona="1" aria-label="Reloj siguiente"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 2 6.5 5l-3 3"/></svg></button>
      <p class="esfera__ayuda rotulo" aria-hidden="true"><span class="con-dedo">Desliza o toca las coronas</span><span class="con-mouse">Gira la esfera o toca las coronas</span></p>`;
    const puntos = [...esfera.querySelectorAll('[data-ir-reloj]')];
    const tarjetas = [...pistaRelojes.querySelectorAll('.reloj')];
    let activo = -1;
    // Dónde queda el carrete cuando cada reloj está al frente (centrado en el celular, a la izquierda en computador)
    let cachePos = null;
    const posiciones = () => cachePos || (cachePos = medir());
    const medir = () => {
      const max = pistaRelojes.scrollWidth - pistaRelojes.clientWidth;
      const cs = getComputedStyle(pistaRelojes);
      const centrado = getComputedStyle(tarjetas[0]).scrollSnapAlign.includes('center');
      const margen = parseFloat(cs.scrollPaddingLeft) || 0;
      return tarjetas.map((t) => {
        const x = centrado ? t.offsetLeft - (pistaRelojes.clientWidth - t.offsetWidth) / 2 : t.offsetLeft - margen;
        return Math.max(0, Math.min(max, x));
      });
    };
    const pintarEsfera = () => {
      const pos = posiciones();
      const x = pistaRelojes.scrollLeft;
      // la aguja avanza entre marca y marca según lo que se haya deslizado
      let k = 0;
      while (k < N - 2 && x > pos[k + 1]) k++;
      const tramo = N > 1 ? Math.max(0, Math.min(1, (x - pos[k]) / ((pos[k + 1] - pos[k]) || 1))) : 0;
      esfera.style.setProperty('--giro', `${(k + tramo) * paso}deg`);
      let i = 0;
      pos.forEach((p, n) => { if (Math.abs(p - x) < Math.abs(pos[i] - x)) i = n; });
      if (i === activo) return;
      activo = i;
      const p = relojes[i];
      puntos.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
      tarjetas.forEach((t, k) => t.classList.toggle('activo', k === i));
      const lectura = esfera.querySelector('.esfera__lectura');
      lectura.classList.remove('cambia'); void lectura.offsetWidth; lectura.classList.add('cambia');
      esfera.querySelector('[data-esfera-para]').textContent = p.marca + ' · ' + p.para;
      esfera.querySelector('[data-esfera-nombre]').textContent = p.nombre.replace(p.marca + ' ', '');
      esfera.querySelector('[data-esfera-precio]').textContent = pesos(p.precio);
    };
    const irA = (i) => {
      i = (i + N) % N; // al pasar del último vuelve al primero, como una vuelta completa de la esfera
      pistaRelojes.scrollTo({ left: posiciones()[i], behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    puntos.forEach((b, i) => b.addEventListener('click', () => irA(i)));
    // Las coronas: una lleva al anterior y otra al siguiente; se hunden al pulsarlas
    esfera.querySelectorAll('[data-corona]').forEach((b) => b.addEventListener('click', () => {
      irA(activo + Number(b.dataset.corona));
      b.classList.remove('pulsada'); void b.offsetWidth; b.classList.add('pulsada');
    }));
    // Con mouse, el bisel también se gira: la aguja salta al reloj más cercano a donde apuntas
    let bisel = false;
    const apuntar = (e) => {
      const r = esfera.getBoundingClientRect();
      const ang = (Math.atan2(e.clientX - (r.left + r.width / 2), (r.top + r.height / 2) - e.clientY) * 180 / Math.PI + 360) % 360;
      const i = Math.round(ang / paso) % N;
      if (i !== activo) irA(i);
    };
    esfera.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button')) return;
      e.preventDefault();
      bisel = true;
      esfera.classList.add('girando');
      esfera.setPointerCapture(e.pointerId);
      apuntar(e);
    });
    esfera.addEventListener('pointermove', (e) => { if (bisel) apuntar(e); });
    const soltarBisel = () => { bisel = false; esfera.classList.remove('girando'); };
    esfera.addEventListener('pointerup', soltarBisel);
    esfera.addEventListener('pointercancel', soltarBisel);
    // Tocar un reloj de lado lo trae al frente (el del frente sí abre su ficha)
    pistaRelojes.addEventListener('click', (e) => {
      const t = e.target.closest('.reloj');
      if (!t || t.classList.contains('activo') || e.target.closest('button')) return;
      e.preventDefault();
      irA(Number(t.dataset.i));
    });
    // un solo dibujo por cuadro; las medidas se rehacen solo si cambia el tamaño
    let pendiente = false;
    pistaRelojes.addEventListener('scroll', () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => { pendiente = false; pintarEsfera(); });
    }, { passive: true });
    new ResizeObserver(() => { cachePos = null; pintarEsfera(); }).observe(pistaRelojes);
    pistaRelojes.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      irA(Math.max(0, Math.min(N - 1, activo + (e.key === 'ArrowRight' ? 1 : -1))));
    });
    // Con mouse se puede arrastrar (en el celular ya se desliza con el dedo)
    let arrastre = null;
    pistaRelojes.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
      arrastre = { x: e.clientX, izq: pistaRelojes.scrollLeft, desde: activo, dx: 0 };
      pistaRelojes.classList.add('arrastrando');
    });
    window.addEventListener('pointermove', (e) => {
      if (!arrastre) return;
      arrastre.dx = e.clientX - arrastre.x;
      pistaRelojes.scrollLeft = arrastre.izq - arrastre.dx;
    });
    window.addEventListener('pointerup', () => {
      if (!arrastre) return;
      const { dx, desde } = arrastre;
      arrastre = null;
      pistaRelojes.classList.remove('arrastrando');
      if (Math.abs(dx) <= 4) return;
      // al soltar no abre el enlace (el seguro se quita solo si el clic no llega)
      const frenar = (e) => { e.preventDefault(); e.stopPropagation(); };
      pistaRelojes.addEventListener('click', frenar, { capture: true, once: true });
      setTimeout(() => pistaRelojes.removeEventListener('click', frenar, { capture: true }), 0);
      // un empujón corto ya pasa al siguiente; uno largo llega al más cercano
      const pos = posiciones();
      const x = pistaRelojes.scrollLeft;
      let i = activo;
      pos.forEach((p, n) => { if (Math.abs(p - x) < Math.abs(pos[i] - x)) i = n; });
      if (i === desde && Math.abs(dx) > 40) i = desde + (dx < 0 ? 1 : -1);
      irA(Math.max(0, Math.min(N - 1, i)));
    });
    // El botón dice "Añadido" un momento (el ícono lo cambia main.js)
    pistaRelojes.addEventListener('click', (e) => {
      const b = e.target.closest('.reloj__agregar');
      if (!b) return;
      const t = b.querySelector('span');
      t.textContent = 'Añadido';
      clearTimeout(b._t);
      b._t = setTimeout(() => { t.textContent = 'Añadir a la bolsa'; }, 1400);
    });
    pintarEsfera();
  }

  /* ---------- El reloj del título: marca la hora real de quien visita ---------- */
  const mini = document.querySelector('[data-minireloj]');
  if (mini) {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tic = () => {
      const d = new Date();
      const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
      mini.style.setProperty('--h', `${h * 30}deg`);
      mini.style.setProperty('--m', `${m * 6}deg`);
      mini.style.setProperty('--s', `${s * 6}deg`);
    };
    tic();
    if (!quieto) setInterval(tic, 1000); else mini.classList.add('quieto');
  }

  document.querySelectorAll('[data-total-piezas]').forEach((el) => { el.textContent = CATALOGO.length; });

  // precios "desde" de los paneles de colecciones (se calculan del catálogo)
  document.querySelectorAll('[data-desde-material]').forEach((el) => { el.textContent = desde((p) => p.material === el.dataset.desdeMaterial); });
  document.querySelectorAll('[data-desde-tipo]').forEach((el) => { el.textContent = desde((p) => p.tipo === el.dataset.desdeTipo); });

  /* ---------- Ficha de producto (producto.html?id=...) ---------- */
  const ficha = document.querySelector('[data-ficha]');
  if (ficha) {
    const params = new URLSearchParams(location.search);
    // ?ref=96 llega desde la 404 cuando aún no existe la página corta p/96 de una pieza nueva
    const pedida = porId(params.get('id')) || porN(Number(params.get('ref')));
    const p = pedida || porId('anillo-de-esmeralda-con-halo') || CATALOGO[0];
    // una pieza que ya no está (agotada o retirada) lleva a la colección, no a otra pieza
    if (!pedida && (params.get('id') || params.get('ref'))) location.replace('coleccion.html');
    if (!p) return;
    const esm = p.material === 'esmeraldas';
    Object.assign(ficha.dataset, { n: p.n, id: p.id, nombre: p.nombre, precio: p.precio, img: p.foto, variante: p.variante, tipo: p.tipo });
    document.title = `${p.nombre} · ${esm ? 'Plata 925 con esmeralda natural' : p.variante} · Valientte Joyería`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = `${p.nombre} en ${p.variante.toLowerCase()}. ${p.desc} Pídela por WhatsApp.`;
    const poner = (sel, v, attr) => document.querySelectorAll(sel).forEach((el) => { if (attr) el.setAttribute(attr, v); else el.innerHTML = v; });
    const partes = p.nombre.split(' ');
    // el nombre tal cual, recto: el precio y el botón deben verse sin bajar
    poner('[data-ficha-titulo]', p.nombre);
    poner('[data-ficha-nombre]', p.nombre);
    poner('[data-precio-mostrado]', pesos(p.precio));
    poner('[data-precio-barra]', pesos(p.precio));
    poner('[data-ficha-desc]', p.desc);
    poner('[data-ficha-volver]', `← ${NOMBRE_TIPO[p.tipo]}`);
    poner('[data-ficha-volver]', `coleccion.html#piezas`, 'href');
    poner('[data-ficha-coleccion]', esm ? 'Colección Esmeraldas' : 'Colección ' + p.variante);
    poner('[data-ficha-piedra]', esm ? 'Esmeralda natural colombiana' : 'Circones');
    poner('[data-ficha-ref]', p.ref);
    poner('[data-ficha-foto]', p.foto, 'src');
    poner('[data-ficha-foto]', `${p.foto} 800w, ${p.foto2x} 1600w`, 'srcset');
    poner('[data-ficha-foto]', '(min-width: 900px) 600px, 100vw', 'sizes');
    poner('[data-ficha-foto]', `${p.nombre}, ${p.rotulo.toLowerCase()}`, 'alt');
    // 2.ª foto (la pieza puesta) + dos miniaturas facetadas para cambiar entre ellas (las conecta producto.js)
    const galeria = document.querySelector('[data-galeria]');
    if (p.puesta && galeria) {
      galeria.insertAdjacentHTML('beforeend', `<figure><img src="${p.puesta}" width="624" height="780" loading="lazy" alt="${p.nombre} puesto en la mano"></figure>`);
      galeria.insertAdjacentHTML('afterend', `<div class="galeria__miniaturas" data-miniaturas>
        <button type="button" aria-label="Ver la pieza" aria-current="true"><img src="${p.foto}" alt="" width="64" height="80"></button>
        <button type="button" aria-label="Verla puesta" aria-current="false"><img src="${p.puesta}" alt="" width="64" height="80"></button></div>`);
    }
    document.querySelectorAll('[data-solo-esmeralda]').forEach((el) => { el.hidden = !esm; });
    document.querySelectorAll('input[name="material"]').forEach((el) => { el.value = p.material === 'oro' ? 'Oro laminado 18k' : 'Plata 925'; });
    document.querySelectorAll('[data-solo-plata]').forEach((el) => { el.hidden = p.material !== 'plata'; });
    document.querySelectorAll('[data-solo-anillo]').forEach((el) => { el.hidden = p.tipo !== 'anillos'; });
    // Relojes: el certificado habla de marca, agua y garantía (no de metal ni piedra)
    if (p.material === 'reloj') {
      poner('[data-ficha-coleccion]', 'Relojes');
      document.querySelectorAll('input[name="material"]').forEach((el) => { el.value = p.marca; });
      const metal = document.querySelector('[data-material-elegido]');
      const piedra = document.querySelector('[data-ficha-piedra]');
      if (metal) metal.previousElementSibling.textContent = 'Marca';
      if (piedra) { piedra.previousElementSibling.textContent = 'Para'; piedra.textContent = p.para; }
      const dl = metal && metal.closest('dl');
      if (dl) dl.insertAdjacentHTML('beforeend', `<dt>Agua</dt><dd>Resistente</dd>${p.garantia ? `<dt>Garantía</dt><dd>${p.garantia}</dd>` : ''}`);
      const ref = document.querySelector('.certificado__cabeza span');
      if (ref) ref.textContent = 'Ficha del reloj';
    }
    // "Combínalo con": 4 piezas del mismo material, de otro tipo primero
    const rel = CATALOGO.filter((x) => x.id !== p.id && x.material === p.material)
      .sort((a, b) => (a.tipo === p.tipo) - (b.tipo === p.tipo) || a.n - b.n).slice(0, 4);
    const cajaRel = document.querySelector('[data-relacionadas]');
    if (cajaRel) cajaRel.innerHTML = rel.map((x, i) => pieza(x, i)).join('');
  }
})();
