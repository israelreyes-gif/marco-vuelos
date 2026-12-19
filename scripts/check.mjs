// Comprobaciones antes de subir cambios:  node scripts/check.mjs
// 1. Todos los módulos de js/ están en version.json (y no sobra ninguno).
// 2. Cada módulo aparece en la tabla del README y la versión del README es la de version.json.
// 3. Todos los archivos de js/ y sw.js tienen la sintaxis bien.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const version = JSON.parse(readFileSync('version.json', 'utf8'));
const readme = readFileSync('README.md', 'utf8');
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.js')) files.push(p.split('\\').join('/'));
  }
})('js');

const errors = [];
files.filter(f => !version.modules.includes(f)).forEach(f => errors.push('Falta en version.json: ' + f));
version.modules.filter(m => !existsSync(m)).forEach(m => errors.push('version.json lista un archivo que no existe: ' + m));
version.modules.filter((m, i) => version.modules.indexOf(m) !== i).forEach(m => errors.push('Repetido en version.json: ' + m));
files.filter(f => !readme.includes('`' + f + '`')).forEach(f => errors.push('Falta en la tabla del README: ' + f));
if (!readme.includes('(v' + version.version + ')')) errors.push('El README no dice (v' + version.version + ')');
[...files, 'sw.js'].forEach(f => {
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) errors.push('Sintaxis mal en ' + f + '\n' + r.stderr);
});

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Todo bien: ' + files.length + ' módulos, versión ' + version.version);
