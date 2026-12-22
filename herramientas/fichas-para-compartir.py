"""Genera p/NN.html: una página corta por pieza (valientte.com/p/96) para compartir por WhatsApp.

WhatsApp no ejecuta JavaScript: para mostrar la FOTO de la pieza en el chat necesita una página
con sus etiquetas og:image fijas. Cada p/NN.html trae la foto, el nombre y la referencia,
y lleva de inmediato a la ficha real (producto.html?id=...).

Desde el panel (dic-2026) valientte.com/p/NN lo arma el servidor al momento. Estas son la copia de respaldo:
se rehacen después de herramientas/respaldo.mjs.
    python herramientas/fichas-para-compartir.py
"""
import html
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITIO = "https://valientte.com"

crudo = (RAIZ / "js" / "datos.js").read_text(encoding="utf-8")
PIEZAS = json.loads(crudo[crudo.index("[", crudo.index("VALIENTTE_DATOS")):crudo.rindex("]") + 1])

salida = RAIZ / "p"
salida.mkdir(exist_ok=True)
hechas = set()

for d in PIEZAS:
    if d["agotada"]:  # no salen en la página: sin enlace para compartir
        continue
    n, pid, nombre, precio = d["n"], d["id"], d["nombre"], d["precio"]
    ref = f"VL-{n:03d}"
    if d["material"] == "reloj":
        material = f"Reloj {d['marca']}"
    elif d["material"] == "esmeraldas":
        material = "Plata 925 · Esmeralda natural"
    else:
        material = ("Oro laminado 18k" if d["material"] == "oro" else "Plata 925") + (" · Circones" if d["piedra"] else "")
    precio_txt = f"${precio:,.0f}".replace(",", ".") if precio else "Precio por WhatsApp"
    foto = f"{SITIO}/{d['foto']}"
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
  <a href="{ficha}"><img src="../{d["foto"]}" width="800" height="1000" alt="{e(nombre)}">{e(nombre)}</a>
</body>
</html>
""", encoding="utf-8", newline="\n")
    hechas.add(f"{n}.html")

# borra las de piezas retiradas del catálogo
for vieja in salida.glob("*.html"):
    if vieja.name not in hechas:
        vieja.unlink()

print(f"{len(hechas)} páginas en p/")
