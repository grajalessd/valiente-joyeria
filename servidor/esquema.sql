-- Base de datos del panel de Valientte (Cloudflare D1)
CREATE TABLE IF NOT EXISTS piezas (
  n           INTEGER PRIMARY KEY,           -- número de la referencia (VL-096)
  id          TEXT NOT NULL UNIQUE,          -- enlace de la ficha; no cambia nunca
  nombre      TEXT NOT NULL,
  precio      INTEGER NOT NULL,
  tipo        TEXT NOT NULL,
  material    TEXT NOT NULL,                 -- plata | esmeraldas | oro | reloj
  piedra      INTEGER NOT NULL DEFAULT 1,    -- 0 = solo metal, el rótulo no dice "circones"
  momentos    TEXT NOT NULL DEFAULT 'ti',
  descripcion TEXT NOT NULL DEFAULT '',
  agotada     INTEGER NOT NULL DEFAULT 0,
  papelera    INTEGER NOT NULL DEFAULT 0,
  nueva       INTEGER NOT NULL DEFAULT 0,    -- sello "Recién llegado"
  estuche     INTEGER NOT NULL DEFAULT 0,    -- puesto en el estuche de esmeraldas del inicio (0 = no está)
  orden       INTEGER NOT NULL DEFAULT 0,    -- orden en la vitrina (o en el carrete de relojes)
  orden_col   INTEGER NOT NULL DEFAULT 0,    -- orden en la colección
  para        TEXT NOT NULL DEFAULT '',
  garantia    TEXT NOT NULL DEFAULT '',
  marca       TEXT NOT NULL DEFAULT '',
  foto        TEXT NOT NULL,
  foto2x      TEXT NOT NULL,
  puesta      TEXT NOT NULL DEFAULT '',
  rev         INTEGER NOT NULL DEFAULT 1,    -- sube en cada cambio: evita que dos personas se pisen
  clave       TEXT UNIQUE                    -- evita piezas repetidas si se envía dos veces
);

CREATE TABLE IF NOT EXISTS historial (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  cuando  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  quien   TEXT NOT NULL,
  accion  TEXT NOT NULL,                     -- crear | editar | estado | orden | deshacer
  n       INTEGER,
  nombre  TEXT NOT NULL DEFAULT '',
  antes   TEXT,
  despues TEXT,
  deshecho INTEGER NOT NULL DEFAULT 0,
  devuelve INTEGER                           -- si esta fila es un "Deshacer", el cambio que devolvió (no sale en la lista)
);

-- El catálogo ya armado que lee la tienda (una sola fila: una visita = una lectura)
CREATE TABLE IF NOT EXISTS publicado (
  uno     INTEGER PRIMARY KEY CHECK (uno = 1),
  version INTEGER NOT NULL,
  json    TEXT NOT NULL
);

-- Quién puede entrar. Aquí no hay contraseñas: solo huellas que no se pueden devolver (ver acceso.js)
CREATE TABLE IF NOT EXISTS usuarios (
  usuario      TEXT PRIMARY KEY,
  clave        TEXT,
  enlace       TEXT,                         -- huella del enlace de un solo uso para crear la contraseña
  enlace_vence INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sesiones (huella TEXT PRIMARY KEY, usuario TEXT NOT NULL, vence INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS intentos (quien TEXT PRIMARY KEY, cuenta INTEGER NOT NULL, vence INTEGER NOT NULL);
