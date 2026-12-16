"""Genera p/NN.html: una página corta por pieza (valientte.com/p/96) para compartir por WhatsApp.

WhatsApp no ejecuta JavaScript: para mostrar la FOTO de la pieza en el chat necesita una página
con sus etiquetas og:image fijas. Cada p/NN.html trae la foto, el nombre y la referencia,
y lleva de inmediato a la ficha real (producto.html?id=...).

Correr cada vez que se agreguen piezas, se cambie un nombre/precio o se reemplace una foto:
    python herramientas/fichas-para-compartir.py
Lee todo de js/catalogo.js (no hay que tocar nada aquí).
"""
import html
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITIO = "https://valientte.com"

cat = (RAIZ / "js" / "catalogo.js").read_text(encoding="utf-8")

fila = re.compile(r"^\s*\[(\d+), '([^']+)', '([^']+)', (\d+), '(\w+)'", re.M)


def lista(nombre):
    m = re.search(rf"const {nombre} = \[([^\]]*)\]", cat)
    return {int(x) for x in re.findall(r"\d+", m.group(1))} if m else set()


ESM, ORO, SIN_PIEDRA, AGOTADAS = lista("ESMERALDAS"), lista("ORO"), lista("SIN_PIEDRA"), lista("AGOTADAS")
FOTO_V = {int(a): b for a, b in re.findall(r"(\d+): (\d+)", re.search(r"const FOTO_V = \{([^}]*)\}", cat).group(1))}
RELOJES = {int(n): marca for n, marca in re.findall(r"(\d+): \['[^']*', '[^']*', '([^']*)'\]", cat)}

salida = RAIZ / "p"
salida.mkdir(exist_ok=True)
hechas = set()

for n, pid, nombre, precio, tipo in fila.findall(cat):
    n, precio = int(n), int(precio)
    if n in AGOTADAS:  # no salen en la página: sin enlace para compartir
        continue
    ref = f"VL-{n:03d}"
    if n in RELOJES:
        material = f"Reloj {RELOJES[n]}"
    elif n in ESM:
        material = "Plata 925 · Esmeralda natural"
    elif n in ORO:
        material = "Oro laminado 18k" if n in SIN_PIEDRA else "Oro laminado 18k · Circones"
    else:
        material = "Plata 925" if n in SIN_PIEDRA else "Plata 925 · Circones"
    precio_txt = f"${precio:,.0f}".replace(",", ".") if precio else "Precio por WhatsApp"
    v = f"?v={FOTO_V[n]}" if n in FOTO_V else ""
    foto = f"{SITIO}/img/productos/{n:02d}.jpg{v}"
    ficha = f"../producto.html?id={pid}"
    titulo = html.escape(f"{nombre} · {precio_txt}")
    desc = html.escape(f"{material} · Ref. {ref} · Valientte Joyería")
    e = html.escape
    (salida / f"{n}.html").write_text(f"""<!doctype html>
<html lang="es-CO">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{titulo}</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="{SITIO}/producto?id={pid}">
  <meta property="og:title" content="{titulo}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="product">
  <meta property="og:url" content="{SITIO}/p/{n}">
  <meta property="og:image" content="{foto}">
  <meta property="og:image:width" content="800">
  <meta property="og:image:height" content="1000">
  <meta property="og:image:alt" content="{e(nombre)}">
  <meta property="og:site_name" content="Valientte Joyería">
  <meta property="og:locale" content="es_CO">
  <meta name="twitter:card" content="summary_large_image">
  <meta http-equiv="refresh" content="0; url={ficha}">
  <link rel="icon" href="../img/favicon.svg" type="image/svg+xml">
  <script>location.replace({ficha!r});</script>
  <style>body{{margin:0;min-height:100svh;display:grid;place-items:center;background:#E6D4BE;color:#030303;font:18px/1.4 Georgia,serif;text-align:center}}img{{width:200px;height:auto;display:block;margin:0 auto 16px}}a{{color:#030303}}</style>
</head>
<body>
  <a href="{ficha}"><img src="../img/productos/{n:02d}.jpg{v}" width="800" height="1000" alt="{e(nombre)}">{e(nombre)}</a>
</body>
</html>
""", encoding="utf-8", newline="\n")
    hechas.add(f"{n}.html")

# borra las de piezas retiradas del catálogo
for vieja in salida.glob("*.html"):
    if vieja.name not in hechas:
        vieja.unlink()

print(f"{len(hechas)} páginas en p/")
