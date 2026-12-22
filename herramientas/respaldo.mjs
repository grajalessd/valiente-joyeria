/* Guarda en js/datos.js una copia del catálogo que está publicado (el que maneja Valentina en el panel).
   La tienda usa esa copia si la base de datos falla. Correrlo de vez en cuando, antes de subir cambios:
     node herramientas/respaldo.mjs            (de valientte.com)
     python herramientas/fichas-para-compartir.py */
import { writeFileSync, readFileSync } from 'node:fs';
const sitio = process.argv[2] || 'https://valientte.com', archivo = new URL('../js/datos.js', import.meta.url);
const r = await fetch(sitio + '/js/datos.js');
const t = await r.text(), piezas = JSON.parse(t.slice(t.indexOf('[', t.indexOf('VALIENTTE_DATOS')), t.lastIndexOf(']') + 1));
if (!r.ok || !piezas.length || !piezas.every((p) => p.n && p.id && p.nombre && p.foto)) throw new Error('El catálogo no llegó completo: no se cambió nada.');
const viejo = readFileSync(archivo, 'utf8');
writeFileSync(archivo, viejo.slice(0, viejo.indexOf('window.')) + 'window.VALIENTTE_DATOS = [\n' + piezas.map((p) => JSON.stringify(p)).join(',\n') + '\n];\n');
console.log(`${piezas.length} piezas guardadas en js/datos.js`);
