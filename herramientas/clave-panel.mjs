/* Da acceso al panel. Crea un enlace de un solo uso (dura 48 horas) para que la persona ponga su propia contraseña.
   Sirve para la primera vez y para cuando la olvide.
     node herramientas/clave-panel.mjs valentina            enlace para valientte.com
     node herramientas/clave-panel.mjs valentina --quitar   le quita el acceso y cierra sus sesiones
     node herramientas/clave-panel.mjs prueba --local       enlace para probar en este computador */
import { randomBytes, createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [usuario = '', ...op] = process.argv.slice(2), local = op.includes('--local');
if (!/^[a-z0-9]{3,20}$/.test(usuario)) { console.error('Escribe el usuario en minúsculas y sin espacios. Ejemplo: node herramientas/clave-panel.mjs valentina'); process.exit(1); }
const codigo = randomBytes(32).toString('hex'), hash = createHash('sha256').update(codigo).digest('hex');
const sql = op.includes('--quitar') ? `DELETE FROM sesiones WHERE usuario = '${usuario}'; DELETE FROM usuarios WHERE usuario = '${usuario}';`
  : `INSERT INTO usuarios (usuario, enlace, enlace_vence) VALUES ('${usuario}', '${hash}', unixepoch() + 172800) ON CONFLICT (usuario) DO UPDATE SET enlace = excluded.enlace, enlace_vence = excluded.enlace_vence;`;
const carpeta = mkdtempSync(join(tmpdir(), 'valientte-')), archivo = join(carpeta, 'acceso.sql');
writeFileSync(archivo, sql);
const r = spawnSync(`npx --yes wrangler@4 d1 execute valientte ${local ? '--local' : '--remote'} --yes --file "${archivo}"`, { shell: true, encoding: 'utf8', cwd: new URL('..', import.meta.url) });
rmSync(carpeta, { recursive: true });
if (r.status !== 0) { console.error('No se pudo guardar en la base:\n' + (r.stderr || r.stdout)); process.exit(1); }
if (op.includes('--quitar')) console.log(`Listo: ${usuario} ya no puede entrar.`);
else console.log(`Enlace para ${usuario} (sirve una vez y dura 48 horas):\n\n${local ? 'http://localhost:5510' : 'https://valientte.com'}/admin/#crear-${usuario}-${codigo}\n`);
