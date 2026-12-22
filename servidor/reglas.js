/* Reglas de lo que se puede guardar. Todo lo que llega del panel pasa por aquí. */
export class Aviso extends Error { constructor(texto, codigo = 400) { super(texto); this.codigo = codigo; } }

export const TIPOS = ['anillos', 'aretes', 'cadenas', 'pulseras', 'juegos', 'relojes'];
const MATERIALES = ['plata', 'esmeraldas', 'oro'];
const PARA = ['Mujer', 'Hombre', 'Unisex'];

// Texto limpio: la tienda lo pinta dentro del HTML, así que nada de etiquetas ni comillas rectas
export function texto(v, { max, min = 0, nombre }) {
  const t = String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2069]+/g, ' ')
    .replace(/[<>`\\]/g, '').replace(/&/g, 'y').replace(/"/g, '”').replace(/\s+/g, ' ').trim();
  if (t.length < min) throw new Aviso(`Falta ${nombre}.`);
  if (t.length > max) throw new Aviso(`${nombre[0].toUpperCase() + nombre.slice(1)} es muy largo: máximo ${max} letras.`);
  return t;
}

export function revisarPieza(d) {
  if (!d || typeof d !== 'object') throw new Aviso('No llegaron los datos de la pieza.');
  const tipo = d.tipo;
  if (!TIPOS.includes(tipo)) throw new Aviso('Escoge qué pieza es.');
  const precio = Number(d.precio);
  if (!Number.isInteger(precio) || precio < 1000 || precio > 50000000) throw new Aviso('Revisa el precio: va completo, por ejemplo 84.000.');
  const reloj = tipo === 'relojes';
  if (!reloj && !MATERIALES.includes(d.material)) throw new Aviso('Escoge el material.');
  if (reloj && !PARA.includes(d.para)) throw new Aviso('Escoge para quién es el reloj.');
  return {
    nombre: texto(d.nombre, { min: 3, max: 48, nombre: 'el nombre' }),
    precio, tipo,
    material: reloj ? 'reloj' : d.material,
    piedra: reloj || d.material === 'esmeraldas' || d.piedra ? 1 : 0,
    descripcion: texto(d.desc, { max: 240, nombre: 'la descripción' }),
    nueva: d.nueva ? 1 : 0,
    para: reloj ? d.para : '',
    marca: reloj ? texto(d.marca, { min: 2, max: 24, nombre: 'la marca del reloj' }) : '',
    garantia: reloj ? texto(d.garantia, { max: 40, nombre: 'la garantía' }) : ''
  };
}

export const enlaceDe = (nombre) => nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'pieza';

// Una foto es válida si de verdad es un JPEG y su tamaño es razonable (se lee el archivo, no su nombre)
export async function revisarFoto(archivo) {
  if (!(archivo instanceof File)) throw new Aviso('Falta la foto de la pieza.');
  if (archivo.size > 3e6) throw new Aviso('La foto pesa demasiado. Prueba con otra.');
  const datos = await archivo.arrayBuffer();
  const b = new Uint8Array(datos), malo = () => new Aviso('Esa foto no se puede usar. Prueba con otra.');
  if (b[0] !== 0xff || b[1] !== 0xd8 || b[b.length - 2] !== 0xff || b[b.length - 1] !== 0xd9) throw malo();
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) throw malo();
    const m = b[i + 1], largo = (b[i + 2] << 8) | b[i + 3];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      const alto = (b[i + 5] << 8) | b[i + 6], ancho = (b[i + 7] << 8) | b[i + 8];
      if (ancho < 200 || alto < 250 || ancho > 2400 || alto > 3000) throw malo();
      if (Math.abs(ancho / alto - 0.8) > 0.01) throw malo();
      return datos;
    }
    if (m === 0xda || largo < 2) break;
    i += 2 + largo;
  }
  throw malo();
}
