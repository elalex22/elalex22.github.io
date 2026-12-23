// Piezas que comparten revisar.mjs y revisar-completo.mjs
import { spawnSync } from 'node:child_process';
import { globSync, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';

const DIST = resolve('dist');
const leer = (f) => readFileSync(f, 'utf8');
const paginasHtml = () => globSync('dist/**/*.html').map((f) => f.split(sep).join('/'));

/** Rutas publicadas: /, /about/, /work/mi-caso/... */
export const rutas = () => paginasHtml().filter((f) => f.endsWith('/index.html')).map((f) => f.slice('dist'.length, -'index.html'.length)).sort();

/** Ejecuta un comando de Astro y solo enseña su salida si falla */
export function astro(orden) {
  const r = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', orden], {
    encoding: 'utf8', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', NO_COLOR: '1' },
  });
  if (r.status === 0) return [];
  return [(r.stdout + r.stderr).trim().split('\n').slice(-25).join('\n')];
}

/** Enlaces e imágenes internos que no llevan a ningún sitio */
export function enlacesRotos() {
  const ids = (f) => new Set([...leer(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const rotos = [];
  for (const f of paginasHtml()) {
    for (const [, url] of leer(f).matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (!/^[/#]/.test(url) || url.startsWith('//')) continue;
      const [ruta, ancla] = url.split('#');
      let destino = f;
      if (ruta) {
        const p = join(DIST, decodeURIComponent(ruta.split('?')[0]));
        destino = existsSync(p) && statSync(p).isFile() ? p : join(p, 'index.html');
      }
      if (!existsSync(destino) || (ancla && !ids(destino).has(ancla))) rotos.push(`${f}: ${url}`);
    }
  }
  return [...new Set(rotos)];
}

/** Marcadores [[PENDIENTE]]: en las fichas, con su línea, y en cualquier página ya compilada */
export function pendientes() {
  const fichas = globSync('src/content/proyectos/**/*.md').filter((f) => !/(^|[\\/])_[^\\/]*$/.test(f));
  const enFichas = fichas.flatMap((f) => {
    const lineas = leer(f).split('\n').map((l) => l.trim()), fin = lineas.indexOf('---', 1);
    // En la cabecera, las líneas que empiezan por # son comentarios de la plantilla
    return lineas.flatMap((l, i) => (l.includes('[[PENDIENTE') && !(i < fin && l.startsWith('#')) ? [`${f.split(sep).join('/')}:${i + 1}: ${l.slice(l.indexOf('[[PENDIENTE')).slice(0, 120)}`] : []));
  });
  return enFichas.length ? enFichas : paginasHtml().filter((f) => leer(f).includes('[[PENDIENTE')).map((f) => `${f}: hay un marcador en la página`);
}

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

/** Sirve dist/ solo en este ordenador, en un puerto libre */
export async function servir() {
  const s = createServer((q, r) => {
    let f = join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (f.endsWith(sep)) f = join(f, 'index.html');
    const bien = f.startsWith(DIST + sep) && existsSync(f) && statSync(f).isFile();
    r.writeHead(bien ? 200 : 404, { 'content-type': TIPOS[extname(f)] ?? 'application/octet-stream' }).end(bien ? readFileSync(f) : '');
  });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  return { base: `http://127.0.0.1:${s.address().port}`, cerrar: () => { s.closeAllConnections(); s.close(); } };
}

/** Usa el Chrome instalado: no descarga ningún navegador */
export const abrirChrome = () => chromium.launch({ channel: 'chrome' });

/** Abre una página y espera a las letras y a las figuras. Los errores de consola van a `avisos`. */
export async function abrir(navegador, url, ancho, avisos) {
  const p = await navegador.newPage({ viewport: { width: ancho, height: 900 } });
  const anotar = (t) => avisos.push(`${new URL(url).pathname} a ${ancho} px: ${t}`);
  p.on('pageerror', (e) => anotar(e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && anotar(m.text()));
  await p.goto(url);
  await p.evaluate(async () => {
    document.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
    await Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]);
  });
  if (await p.locator('[data-mapa], [data-equipo]').count()) {
    await p.waitForSelector(':is([data-mapa], [data-equipo]):is([data-listo], [data-error])', { state: 'attached', timeout: 8000 }).catch(() => anotar('la figura no ha cargado'));
  }
  await p.waitForTimeout(150);
  return p;
}

/** Escribe el resultado de una comprobación y dice si ha ido bien */
export function informar(nombre, fallos) {
  console.log(`${fallos.length ? 'MAL ' : 'bien'}  ${nombre}`);
  fallos.slice(0, 15).forEach((f) => console.log(`      ${f}`));
  if (fallos.length > 15) console.log(`      ... y ${fallos.length - 15} más`);
  return fallos.length === 0;
}
