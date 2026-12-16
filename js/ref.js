/* =========================================================
   VALIENTTE — Referencias (ref.html, página privada de Valentina)
   Escribe un número (96, VL-096), un nombre (halo) o pega un pedido de WhatsApp
   y muestra la foto de cada pieza. Sin nada escrito: todas las piezas por número.
   Lee todo de js/catalogo.js.
   ========================================================= */
(() => {
  const { CATALOGO, TODAS, pesos } = window.Catalogo;
  const $ = (s) => document.querySelector(s);
  const campo = $('[data-buscar]');
  const resultados = $('[data-resultados]');
  const estado = $('[data-estado]');
  const borrar = $('[data-borrar]');
  const aviso = $('[data-aviso]');
  const porN = (n) => TODAS.find((p) => p.n === n);
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  let tAviso;
  function avisar(texto) {
    aviso.textContent = texto;
    aviso.classList.add('visible');
    clearTimeout(tAviso);
    tAviso = setTimeout(() => aviso.classList.remove('visible'), 2600);
  }

  // Las referencias de un texto, en orden y sin repetir, con la cantidad si el pedido la trae ("• 2 × ...")
  function referencias(texto) {
    const vistas = new Map();
    let cant = 1;
    texto.split('\n').forEach((linea) => {
      const viñeta = linea.match(/^\s*•\s*(?:(\d+)\s*×)?/);
      if (viñeta) cant = Number(viñeta[1]) || 1;
      const halladas = [...linea.matchAll(/VL\s*-?\s*0*(\d{1,3})\b/gi), ...linea.matchAll(/\/p\/(\d{1,3})\b/gi)];
      halladas.forEach((m) => { const n = Number(m[1]); if (!vistas.has(n)) vistas.set(n, cant); });
    });
    // solo números (ej. "96" o "96, 12 40"): cada uno es una referencia
    if (!vistas.size && /^[\d\s,;.#-]+$/.test(texto)) (texto.match(/\d{1,3}/g) || []).forEach((n) => vistas.set(Number(n), 1));
    return vistas;
  }

  function tarjeta(p, i, cant = 1) {
    const ficha = `producto.html?id=${p.id}`;
    return `
      <li class="pieza" style="--i:${i}">
        <a class="pieza__foto" href="${ficha}" tabindex="-1" aria-hidden="true"><img src="${p.foto}" width="800" height="1000" alt="" loading="${i < 4 ? 'eager' : 'lazy'}"></a>
        <div class="pieza__info">
          <span class="pieza__ref rotulo">Ref. ${p.ref}</span>
          <h2>${cant > 1 ? `${cant} × ` : ''}${escapar(p.nombre)}</h2>
          <span class="pieza__mat">${escapar(p.rotulo)}</span>
          <span class="pieza__precio">${pesos(p.precio)}${cant > 1 ? ` c/u` : ''}</span>
          ${p.agotada ? '<span class="pieza__sello rotulo">Agotada</span>' : ''}
          <div class="pieza__botones">
            ${p.agotada ? '' : `<a class="boton" href="${ficha}">Ver ficha</a><button type="button" class="claro" data-copiar="${p.enlace}">Copiar enlace</button>`}
          </div>
        </div>
      </li>`;
  }

  function todas() {
    const piezas = [...CATALOGO].sort((a, b) => b.n - a.n);
    estado.innerHTML = `<b>${piezas.length} piezas</b> en la página, de la más nueva a la más antigua.`;
    resultados.innerHTML = `<ul class="todas">${piezas.map((p, i) => `
      <li><a href="#" data-ver="${p.n}" style="animation-delay:${Math.min(i, 24) * 25}ms">
        <img src="${p.foto}" width="800" height="1000" alt="" loading="${i < 9 ? 'eager' : 'lazy'}">
        <span class="rotulo">${p.ref}</span><small>${escapar(p.nombre)}</small></a></li>`).join('')}</ul>`;
  }

  function buscar() {
    const texto = campo.value.trim();
    borrar.hidden = !texto;
    if (!texto) return todas();
    const refs = referencias(texto);
    if (refs.size) {
      const halladas = [...refs].filter(([n]) => porN(n));
      const faltan = [...refs].filter(([n]) => !porN(n)).map(([n]) => 'VL-' + String(n).padStart(3, '0'));
      estado.innerHTML = refs.size === 1
        ? (halladas.length ? 'Esta es la pieza:' : '')
        : `<b>${halladas.length} ${halladas.length === 1 ? 'pieza' : 'piezas'}</b>${/\n/.test(texto) ? ' en este pedido' : ''}:`;
      resultados.innerHTML = `<ul class="lista">${halladas.map(([n, cant], i) => tarjeta(porN(n), i, cant)).join('')}${faltan.length
        ? `<li class="pieza no-esta">No hay ninguna pieza con la referencia ${faltan.join(', ')}. Revisa el número o busca por nombre.</li>` : ''}</ul>`;
      return;
    }
    // por nombre o material: todas las palabras deben aparecer (sin importar tildes)
    const palabras = normal(texto).split(/\s+/).filter(Boolean);
    const piezas = TODAS.filter((p) => palabras.every((w) => normal(`${p.nombre} ${p.rotulo} ${p.ref}`).includes(w)))
      .sort((a, b) => a.agotada - b.agotada || b.n - a.n);
    estado.innerHTML = piezas.length
      ? `<b>${piezas.length} ${piezas.length === 1 ? 'pieza' : 'piezas'}</b> con «${escapar(texto)}»:`
      : `Ninguna pieza con «${escapar(texto)}». Prueba con otra palabra o con el número.`;
    resultados.innerHTML = `<ul class="lista">${piezas.map((p, i) => tarjeta(p, i)).join('')}</ul>`;
  }

  // el cuadro crece con el texto pegado
  const crecer = () => { campo.style.height = 'auto'; campo.style.height = campo.scrollHeight + 3 + 'px'; };
  let t;
  campo.addEventListener('input', () => { crecer(); clearTimeout(t); t = setTimeout(buscar, 140); });

  $('[data-pegar]').addEventListener('click', async () => {
    try {
      const texto = await navigator.clipboard.readText();
      if (!texto.trim()) throw new Error('vacío');
      campo.value = texto;
      crecer();
      buscar();
      window.scrollTo({ top: resultados.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' });
    } catch {
      campo.focus();
      avisar('Mantén presionado el cuadro y toca «Pegar»');
    }
  });
  borrar.addEventListener('click', () => { campo.value = ''; crecer(); buscar(); campo.focus(); });

  resultados.addEventListener('click', async (e) => {
    const copiar = e.target.closest('[data-copiar]');
    if (copiar) {
      try { await navigator.clipboard.writeText(copiar.dataset.copiar); avisar('Enlace copiado: pégalo en el chat'); }
      catch { avisar(copiar.dataset.copiar); }
      return;
    }
    // en la cuadrícula de todas, tocar una pieza la muestra con sus datos
    const ver = e.target.closest('[data-ver]');
    if (ver) {
      e.preventDefault();
      campo.value = 'VL-' + String(ver.dataset.ver).padStart(3, '0');
      crecer();
      buscar();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // ref.html?96 o ref.html#96 abre directo esa pieza
  const directo = (location.search + location.hash).match(/\d{1,3}/);
  if (directo) campo.value = directo[0];
  crecer();
  buscar();
})();
