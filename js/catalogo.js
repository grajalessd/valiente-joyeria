/* =========================================================
   VALIENTTE — CATÁLOGO REAL (fuente: su catálogo en vitrinapp.app, nov-2026)
   Una sola lista para toda la página: vitrina del inicio, colección y ficha de producto.
   - Fotos: img/productos/NN.jpg (las de la tienda, con un retoque suave de luz y nitidez).
   - Precios, nombres y descripciones: los del catálogo. NO agregar piezas que no existan.
   - tipo: anillos | aretes | cadenas | pulseras | juegos
   - material: plata | esmeraldas (plata con esmeraldas) | oro (oro laminado 18k). Los sets van en su material.
   - momentos: ti (un gusto para ti) · mama, amor, grado, cumple (para regalar)
   Se carga ANTES de main.js: pinta las piezas y main.js les conecta "agregar".
   ========================================================= */
(() => {
  const PLATA = 'Plata 925 · Circones';
  const ESM = 'Plata 925 · Esmeralda natural';
  const DESC_ESM = 'Esmeralda natural colombiana. Se entrega con garantía de por vida.';

  // [n foto, id, nombre, precio, tipo, momentos, descripción (opcional)]  — sin género: la colección es para quien la quiera
  // Los id NO cambian (son los enlaces de cada ficha); los nombres sí (nombres de joyería, según la foto y el material).
  const DATOS = [
    [1, 'dije-con-cadena', 'Dije Sol con cadena', 90000, 'cadenas', 'mama ti', 'Dije de circones en forma de sol, con cadena en plata 925.'],
    [2, 'pulsera-treboles', 'Pulsera Tréboles', 139000, 'pulseras', 'amor ti', 'Tejido tenis con circones y dijes de trébol.'],
    [3, 'pulsera-espiga', 'Pulsera Espiga', 130000, 'pulseras', 'grado ti', 'Hojas de circones en forma de espiga.'],
    [4, 'argolla-de-colores', 'Argolla Arcoíris', 160000, 'anillos', 'ti amor', 'Pavé de circones de colores.'],
    [6, 'candongas-con-circones', 'Candongas Azul noche', 150000, 'aretes', 'ti', 'Candongas con circones azul profundo y blancos.'],
    [7, 'juego-verde-y-blanco', 'Set Halo verde', 200000, 'juegos', 'mama grado', 'Set en plata 925 con circones verdes y blancos.'],
    [8, 'anillo-corazon-verde', 'Anillo Corazón verde', 75000, 'anillos', 'amor', 'Circón verde en forma de corazón.'],
    [10, 'anillo-circones-alargados', 'Anillo Baguette', 140000, 'anillos', 'amor', 'Circones en talla baguette, uno junto al otro.'],
    [11, 'juego-con-circones', 'Set Gota', 100000, 'juegos', 'grado ti', 'Collar y aretes con circones en forma de gota.'],
    [12, 'anillo-corazon', 'Anillo Corazón', 75000, 'anillos', 'amor', 'Circón en forma de corazón con halo.'],
    [13, 'topos-con-circones', 'Topos Doble halo fucsia', 100000, 'aretes', 'ti', 'Circón ovalado fucsia con doble halo.'],
    [14, 'cadena-tejido-tenis', 'Cadena Tenis', 350000, 'cadenas', 'amor grado', 'Una línea continua de circones.'],
    [15, 'juego-corazones', 'Set Corazones', 139000, 'juegos', 'amor', 'Circones en forma de corazón.'],
    [16, 'topos-cuadrado-negro', 'Topos Cuadrado negro', 75000, 'aretes', 'ti', 'Circón cuadrado negro.'],
    [17, 'anillo-con-circon', 'Anillo Bisel verde', 75000, 'anillos', 'ti', 'Circón verde cuadrado engastado en bisel.'],
    [18, 'anillo-con-circones', 'Anillo Solitario', 75000, 'anillos', 'amor', 'Un circón central sobre un aro de circones.'],
    [19, 'argolla-fina', 'Argolla Riviera', 75000, 'anillos', 'amor', 'Argolla fina con una hilera de circones.'],
    [20, 'juego-cuadrado-verde', 'Set Halo cuadrado verde', 274000, 'juegos', 'mama', 'Collar y aretes con circón verde cuadrado y halo de circones.'],
    [21, 'candongas-pave', 'Candongas pavé', 132000, 'aretes', 'ti'],
    [22, 'topos-flor-con-perla', 'Topos Flor con perla', 75000, 'aretes', 'grado ti', 'En forma de flor, con perla y circones.'],
    [23, 'candongas-melcocha', 'Candongas Melcocha', 100000, 'aretes', 'ti', 'Candongas en plata 925 en forma de melcocha.'],
    [24, 'topos-circon-cuadrado', 'Topos Princesa', 75000, 'aretes', 'ti cumple', 'Circón cuadrado en talla princesa.'],
    [26, 'dije-de-esmeralda-con-halo', 'Dije de esmeralda con halo', 500000, 'cadenas', 'mama', DESC_ESM],
    [27, 'anillo-de-esmeralda', 'Anillo Solitario de esmeralda', 250000, 'anillos', 'amor', DESC_ESM],
    [28, 'anillo-de-esmeralda-con-halo', 'Anillo Doble halo de esmeralda', 250000, 'anillos', 'amor mama', DESC_ESM],
    [29, 'topos-de-esmeralda', 'Topos Sol de esmeralda', 400000, 'aretes', 'mama', DESC_ESM],
    [30, 'cruz-de-esmeralda', 'Cruz de esmeralda', 500000, 'cadenas', 'mama cumple', DESC_ESM],
    [31, 'anillo-cuadrado', 'Anillo Halo cuadrado azul', 96987, 'anillos', 'amor', 'Circón azul con doble halo cuadrado.'],
    [32, 'pulsera-tejido-chino', 'Pulsera Tejido chino', 227000, 'pulseras', 'ti cumple', 'Cadena en plata 925 con tejido chino.'],
    [33, 'topos-nudo', 'Topos Nudo', 98986, 'aretes', 'ti'],
    [34, 'candongas-anchas', 'Candongas Pavé anchas', 132000, 'aretes', 'ti', 'Candongas anchas cubiertas de circones.'],
    [35, 'anillo-entrelazado', 'Anillo Entrelazado', 96000, 'anillos', 'amor', 'Dos líneas de circones que se cruzan.'],
    [36, 'pulsera-tejido-tenis', 'Pulsera Tenis', 224000, 'pulseras', 'amor grado', 'Una línea continua de circones para la muñeca.'],
    [37, 'topos-corazon', 'Topos Corazón pavé', 75000, 'aretes', 'amor', 'Corazones cubiertos de circones.'],
    [38, 'cruz-con-circones', 'Cruz Pavé', 98000, 'cadenas', 'grado cumple', 'Cruz cubierta de circones. Incluye cadena.'],
    [39, 'anillo-marquesa', 'Anillo Marquesa con halo', 104000, 'anillos', 'amor', 'Circón central con halo y aro calado.'],
    [40, 'topos-destello', 'Topos Destello', 80000, 'aretes', 'ti', 'Circón redondo con doble halo de destellos.'],
    [41, 'juego-de-cruces', 'Set Cruces', 134000, 'juegos', 'mama grado', 'Collar y aretes con cruces de circones.'],
    [42, 'pulsera-de-hombre', 'Pulsera Eslabón marino', 266000, 'pulseras', 'ti cumple', 'Cadena de eslabón marino en plata 925.'],
    [43, 'anillo-flor', 'Anillo Flor de circones', 112000, 'anillos', 'amor', 'Circón central rodeado de pétalos de circones.'],
    [44, 'anillo-circon-azul', 'Anillo Estrella azul', 150000, 'anillos', 'mama amor', 'Circón azul ovalado con halo de circones en talla baguette.'],
    [45, 'argolla-eternidad', 'Argolla Eternidad', 75000, 'anillos', 'amor', 'Argolla de circones en talla marquesa, delicada y luminosa.'],
    // Llegaron el 20-nov-2026 (fotos y precios enviados por la clienta)
    [46, 'juego-dorado-con-circones', 'Set Gota dorada', 180000, 'juegos', 'ti', 'Collar y aretes en oro laminado 18k con circones.'],
    [47, 'juego-corazones-azules', 'Set Corazones azules', 180000, 'juegos', 'amor', 'Collar y aretes en plata 925 con corazones de circón azul.'],
    // Llegaron el 22-nov-2026 (fotos de la clienta; precios confirmados por ella). El 05 "Topos Halo de color" se retiró:
    // sus aretes ahora van por color (60, 61, 62). Los topos verdes son de CIRCÓN, no de esmeralda.
    [48, 'anillo-halo-de-esmeralda', 'Anillo Halo de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana rodeada de circones, sobre un aro liso. Se entrega con garantía de por vida.'],
    [49, 'anillo-rosa-de-esmeralda', 'Anillo Rosa de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana en un halo de circones, delicada y luminosa. Se entrega con garantía de por vida.'],
    [50, 'anillo-aura-de-esmeralda', 'Anillo Aura de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana dentro de un aro de circones que parece flotar. Se entrega con garantía de por vida.'],
    [51, 'anillo-corona-de-esmeralda', 'Anillo Corona de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana con doble halo y aro de circones. Se entrega con garantía de por vida.'],
    [52, 'anillo-halo-pave-de-esmeralda', 'Anillo Halo pavé de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana con halo y aro cubierto de circones. Se entrega con garantía de por vida.'],
    [53, 'anillo-infinito-de-esmeralda', 'Anillo Infinito de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana sobre un lazo infinito de circones. Se entrega con garantía de por vida.'],
    [54, 'anillo-lazo-de-esmeralda', 'Anillo Lazo de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana entre dos líneas que se entrelazan, una de ellas con circones. Se entrega con garantía de por vida.'],
    [55, 'anillo-luna-de-esmeralda', 'Anillo Luna de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana con halo, sobre medio aro de circones. Se entrega con garantía de por vida.'],
    [56, 'anillo-ola-de-esmeralda', 'Anillo Ola de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana sobre un aro ondulado de circones. Se entrega con garantía de por vida.'],
    [57, 'anillo-sendero-de-esmeralda', 'Anillo Sendero de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana entre un aro liso y uno de circones. Se entrega con garantía de por vida.'],
    [58, 'anillo-trilogia-de-esmeralda', 'Anillo Trilogía de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana entre dos circones. Se entrega con garantía de por vida.'],
    [59, 'anillo-solitario-pave-de-esmeralda', 'Anillo Solitario pavé de esmeralda', 250000, 'anillos', 'amor', 'Esmeralda natural colombiana en lo alto de un aro de circones. Se entrega con garantía de por vida.'],
    [60, 'topos-rectangulares-blancos', 'Topos Halo rectangular blanco', 100000, 'aretes', 'ti', 'Circón blanco rectangular con halo de circones.'],
    [61, 'topos-rectangulares-verdes', 'Topos Halo rectangular verde', 100000, 'aretes', 'ti', 'Circón verde rectangular con halo de circones.'],
    [62, 'topos-rectangulares-lila', 'Topos Halo rectangular lila', 100000, 'aretes', 'ti', 'Circón lila rectangular con halo de circones.'],
    [63, 'topos-ovalados-azules', 'Topos Halo ovalado azul', 100000, 'aretes', 'ti', 'Circón azul ovalado con halo de circones.'],
    [64, 'topos-ovalados-blancos', 'Topos Halo ovalado blanco', 100000, 'aretes', 'ti', 'Circón blanco ovalado con halo de circones.'],
    [65, 'topos-ovalados-pequenos', 'Topos Ovalados pequeños', 80000, 'aretes', 'ti', 'Circón ovalado con halo, en tamaño pequeño.'],
    [66, 'set-ovalo-de-plata', 'Set Óvalo', 150000, 'juegos', 'ti', 'Collar y aretes en plata 925 con circones ovalados y halo.'],
    // Precio 0 = la página muestra "(precio pendiente)". Hoy no hay ninguna pendiente (12-dic-2026).
    [67, 'candongas-pave-finas', 'Candongas Pavé finas', 134000, 'aretes', 'ti', 'Candongas delgadas cubiertas de circones.'],
    [68, 'candongas-pave-redondas', 'Candongas Pavé redondas', 140000, 'aretes', 'ti', 'Candongas abombadas cubiertas de circones.'],
    [69, 'candongas-cruces', 'Candongas Cruces', 134000, 'aretes', 'ti', 'Candongas anchas de circones con cruces caladas por dentro.'],
    [70, 'anillo-solitario-baguette', 'Anillo Solitario baguette', 75000, 'anillos', 'amor', 'Circón en talla baguette sobre un aro de circones.'],
    [71, 'topos-halo-redondos', 'Topos Halo redondo', 80000, 'aretes', 'ti', 'Circón redondo con halo de circones.'],
    [72, 'anillo-estrella-verde', 'Anillo Estrella verde', 150000, 'anillos', 'amor', 'Circón verde ovalado con halo de circones en talla baguette.'],
    [73, 'set-ovalo-azul', 'Set Óvalo azul', 150000, 'juegos', 'ti', 'Collar y aretes en plata 925 con circones azules ovalados y halo.'],
    // Llegaron el 10/12-dic-2026 (fotos y precios de la clienta). Precio 0 = falta que ella lo confirme.
    [74, 'pulsera-eslabon-dorada', 'Pulsera Eslabón dorada', 245000, 'pulseras', 'ti cumple', 'Eslabones calados en oro laminado 18k.'],
    [75, 'cadena-halo-de-esmeralda', 'Cadena Halo de esmeralda', 300000, 'cadenas', 'mama amor', 'Esmeralda natural colombiana con halo de circones, en cadena de plata 925. Se entrega con garantía de por vida.'],
    [76, 'pulsera-tenis-verde', 'Pulsera Tenis verde', 120000, 'pulseras', 'ti amor', 'Una línea continua de circones verdes, en plata 925.'],
    [77, 'pulsera-tenis-rosa', 'Pulsera Tenis rosa', 120000, 'pulseras', 'ti amor', 'Una línea continua de circones rosados, en plata 925.'],
    [78, 'pulsera-tenis-dorada', 'Pulsera Tenis dorada', 350000, 'pulseras', 'amor grado', 'Una línea continua de circones, en oro laminado 18k.'],
    [84, 'anillo-halo-ovalado', 'Anillo Halo ovalado', 150000, 'anillos', 'amor', 'Circón ovalado con halo, sobre un aro de circones.'],
    [85, 'cadena-corazon-dorado', 'Cadena Corazón dorado', 120000, 'cadenas', 'amor mama', 'Dije de corazón en oro laminado 18k, con cadena.'],
    [83, 'set-halo-dorado', 'Set Halo dorado', 220000, 'juegos', 'ti mama', 'Collar y aretes en oro laminado 18k con circones redondos y halo.'],
    [86, 'set-halo-baguette', 'Set Halo baguette', 210000, 'juegos', 'ti mama grado', 'Collar y aretes en plata 925 con circón baguette y halo de circones.'],
    [87, 'set-trebol-negro', 'Set Trébol negro', 270000, 'juegos', 'ti mama grado', 'Collar y aretes de trébol negro con borde granulado, en oro laminado 18k.'],
    [88, 'pulsera-corazones', 'Pulsera Corazones', 140000, 'pulseras', 'amor ti', 'Seis corazones calados de circones sobre cadena doble, en plata 925.'],
    [89, 'pulsera-tres-corazones', 'Pulsera Tres corazones', 124000, 'pulseras', 'amor ti', 'Tres corazones entrelazados de circones y un punto de luz, en plata 925.'],
    [90, 'set-gota-trebol', 'Set Gota con trébol', 170000, 'juegos', 'ti mama grado', 'Collar y aretes de gota de circón coronada por un trébol de circones marquesa, en plata 925.'],
    [91, 'argolla-y-pisargolla', 'Argolla y pisargolla', 124000, 'anillos', 'amor', 'Solitario de circón y su pisargolla de circones en marquesa y punto, en plata 925.'],
    [92, 'argolla-riviera-verde', 'Argolla Riviera verde', 75000, 'anillos', 'amor', 'Argolla fina con una hilera de circones verdes, en plata 925.'],
    [93, 'anillo-solitario-clasico', 'Anillo Solitario clásico', 88000, 'anillos', 'amor', 'Un circón redondo en cuatro garras sobre un aro liso, en plata 925.'],
    [94, 'pulsera-tres-espigas', 'Pulsera Tres espigas', 94000, 'pulseras', 'amor ti', 'Tres espigas sobre cadena fina, dos de ellas cubiertas de circones, en plata 925.'],
    [95, 'topos-hoja', 'Topos Hoja', 64000, 'aretes', 'ti', 'Hojas de circones en talla baguette con nervio de plata 925.'],
    [96, 'topos-halo-cuadrado', 'Topos Halo cuadrado', 84000, 'aretes', 'ti', 'Circón redondo con halo cuadrado de circones, en plata 925.'],
    [97, 'topos-princesa-colgante', 'Topos Princesa colgante', 88000, 'aretes', 'ti cumple', 'Circón cuadrado en talla princesa que cuelga de una barra de circones, en plata 925.'],
    [98, 'topos-bandas-baguette', 'Topos Bandas baguette', 84000, 'aretes', 'ti', 'Dos bandas cruzadas de circones en talla baguette, bordeadas de circones finos, en plata 925.'],
    [99, 'topos-cruz-verde', 'Topos Cruz verde', 64000, 'aretes', 'mama grado', 'Cruces de circones verdes, en plata 925.'],
    // RELOJES (dic-2026). Para quién, garantía y marca: lista RELOJES de abajo.
    [100, 'reloj-tempus-bicolor-cuadrado', 'Tempus Bicolor cuadrado', 300000, 'relojes', 'ti cumple', 'Caja cuadrada con bisel dorado, esfera blanca con números romanos y fecha y pulso de acero plateado y dorado. Resistente al agua.'],
    [79, 'reloj-casio-cronografo-vino', 'Casio Cronógrafo vino', 250000, 'relojes', 'ti cumple', 'Esfera plateada con bisel y subesferas color vino, correa de cuero. Resistente al agua.'],
    [80, 'reloj-casio-clasico-negro', 'Casio Clásico negro y dorado', 200000, 'relojes', 'ti cumple', 'Esfera negra, caja dorada y correa de cuero negro. Resistente al agua.'],
    [81, 'reloj-casio-bicolor', 'Casio Bicolor', 200000, 'relojes', 'ti cumple', 'Caja y pulso en plateado y dorado, con esfera clara. Resistente al agua.'],
    [82, 'reloj-casio-acero-noche', 'Casio Acero noche', 230000, 'relojes', 'ti cumple', 'Esfera oscura con día y fecha, pulso de acero. Resistente al agua.']
  ];

  // AGOTADAS (21-nov-2026, aviso de la clienta): no se muestran en ninguna parte de la página.
  // Cuando vuelvan, basta con quitar su número de esta lista.
  // 7 Set Halo verde · 15 Set Corazones · 21 Candongas pavé · 22 Topos Flor con perla · 26 Dije de esmeralda con halo · 33 Topos Nudo
  const AGOTADAS = [7, 15, 21, 22, 26, 33];

  const ESMERALDAS = [26, 27, 28, 29, 30, 75, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59];
  // El estuche del inicio muestra seis (cabe justo en 3 columnas); el resto está en la vitrina y en la colección
  const ESTUCHE = [30, 29, 28, 48, 53, 58];
  const ORO = [46, 74, 78, 83, 85, 87];
  // Relojes: para quién (lo dice la clienta), garantía ('' = sin confirmar, no se muestra) y marca
  const RELOJES = { 79: ['Hombre', '1 año en la maquinaria', 'Casio'], 80: ['Unisex', '1 año', 'Casio'], 81: ['Mujer', '1 año', 'Casio'], 82: ['Hombre', '1 año', 'Casio'], 100: ['Mujer', '', 'Tempus'] };
  const NUEVAS = [46, 47, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 76, 77, 78, 83, 84, 85, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99];
  // Piezas sin piedra (solo metal): el rótulo no dice "circones"
  const SIN_PIEDRA = [23, 32, 42, 74, 85, 87];
  // Foto "puesta" (en la mano) de algunas piezas: aparece al pasar el mouse y como 2.ª foto en la ficha
  const PUESTA = [19, 35, 39, 45];
  // Versión de foto: al REEMPLAZAR la foto de una pieza, subir su número aquí (si no, el navegador muestra la vieja)
  const FOTO_V = { 100: 2, 3: 2, 4: 2, 27: 2, 28: 2, 31: 2, 35: 2, 38: 2, 40: 2, 43: 2 };
  // Referencia y enlace corto de cada pieza: van en el mensaje de WhatsApp para que Valentina sepa cuál es.
  // valientte.com/p/96 es una página pequeña con la foto de la pieza (WhatsApp la muestra en el chat) que lleva a la ficha.
  // Las páginas p/NN.html se generan con herramientas/fichas-para-compartir.py: correrlo al agregar piezas.
  const SITIO = 'https://valientte.com';
  const ref = (n) => 'VL-' + String(n).padStart(3, '0');
  const enlace = (n) => `${SITIO}/p/${n}`;
  const TODAS = DATOS.map(([n, id, nombre, precio, tipo, momentos, desc]) => {
    const esm = ESMERALDAS.includes(n);
    const oro = ORO.includes(n);
    const nn = String(n).padStart(2, '0');
    // ?v=N obliga al navegador a bajar la foto nueva (las fotos se guardan 7 días en caché)
    const v = FOTO_V[n] ? `?v=${FOTO_V[n]}` : '';
    const reloj = RELOJES[n];
    const sinPiedra = SIN_PIEDRA.includes(n);
    return {
      n, id, nombre, precio, tipo, ref: ref(n), enlace: enlace(n), agotada: AGOTADAS.includes(n),
      material: reloj ? 'reloj' : esm ? 'esmeraldas' : oro ? 'oro' : 'plata',
      rotulo: reloj ? reloj[2] + ' · ' + reloj[0] : esm ? ESM : oro ? (sinPiedra ? 'Oro laminado 18k' : 'Oro laminado 18k · Circones') : sinPiedra ? 'Plata 925' : PLATA,
      variante: reloj ? 'Reloj ' + reloj[2] + ' · ' + reloj[0] : esm ? 'Plata 925 · Esmeralda natural' : oro ? 'Oro laminado 18k' : 'Plata 925',
      para: reloj ? reloj[0] : '',
      garantia: reloj ? reloj[1] : '',
      marca: reloj ? reloj[2] : '',
      momentos: momentos.split(' '),
      desc: desc || (sinPiedra ? 'Pieza en plata 925.' : 'Pieza en plata 925 con circones.'),
      sello: reloj ? 'Nuevo' : esm ? 'Esmeralda natural' : NUEVAS.includes(n) ? 'Recién llegado' : '',
      foto: `img/productos/${nn}.jpg${v}`,
      foto2x: `img/productos/${nn}-2x.jpg${v}`,  // versión grande (limpiada con IA + original, ver CLAUDE.md)
      puesta: PUESTA.includes(n) ? `img/productos/${nn}-puesta.jpg${v}` : ''
    };
  });
  const CATALOGO = TODAS.filter((p) => !p.agotada);

  // Orden de la vitrina del inicio: lo recién llegado primero, luego una selección variada y el resto
  const PRIMERO = [99, 98, 97, 96, 95, 94, 93, 92, 91, 90, 89, 88, 87, 86, 78, 85, 84, 77, 83, 74, 75, 76, 48, 46, 60, 53, 47, 63, 58, 66, 73, 28, 14, 2, 30, 35, 4, 20, 36, 39, 12, 34, 29, 42, 45, 27, 44, 11, 41];
  const porN = (n) => CATALOGO.find((p) => p.n === n);
  // los relojes tienen su propia sección: no entran a la vitrina de joyas
  const ORDEN_INICIO = [...PRIMERO, ...CATALOGO.map((p) => p.n).filter((n) => !PRIMERO.includes(n))].filter((n) => porN(n) && !RELOJES[n]);

  const NOMBRE_TIPO = { anillos: 'Anillos', aretes: 'Aretes', cadenas: 'Cadenas y dijes', pulseras: 'Pulseras', juegos: 'Sets', relojes: 'Relojes' };
  // precio 0 = aún sin confirmar por la clienta
  const pesos = (n) => (n > 0 ? '$' + Math.round(n).toLocaleString('es-CO') : '(precio pendiente)');
  const porId = (id) => CATALOGO.find((p) => p.id === id);
  const desde = (filtro) => Math.min(...CATALOGO.filter((p) => p.precio > 0 && filtro(p)).map((p) => p.precio));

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
  if (pistaRelojes && esfera) {
    const relojes = CATALOGO.filter((p) => p.material === 'reloj');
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
  document.querySelectorAll('[data-desde-material]').forEach((el) => { el.textContent = 'Desde ' + pesos(desde((p) => p.material === el.dataset.desdeMaterial)); });
  document.querySelectorAll('[data-desde-tipo]').forEach((el) => { el.textContent = 'Desde ' + pesos(desde((p) => p.tipo === el.dataset.desdeTipo)); });

  /* ---------- Ficha de producto (producto.html?id=...) ---------- */
  const ficha = document.querySelector('[data-ficha]');
  if (ficha) {
    const params = new URLSearchParams(location.search);
    // ?ref=96 llega desde la 404 cuando aún no existe la página corta p/96 de una pieza nueva
    const p = porId(params.get('id')) || porN(Number(params.get('ref'))) || porId('anillo-de-esmeralda-con-halo');
    // una referencia que ya no está (agotada o retirada) lleva a la colección, no a otra pieza
    if (params.get('ref') && !porN(Number(params.get('ref')))) location.replace('coleccion.html');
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
