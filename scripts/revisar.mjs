// Revisión rápida para cambios de contenido: npm run check
//   npm run check -- mi-caso          captura también /work/mi-caso/
//   npm run check -- --sin-capturas   lo que usa la publicación automática
import { mkdirSync } from 'node:fs';
import { abrir, abrirChrome, astro, enlacesRotos, informar, pendientes, rutas, servir } from './comun.mjs';

const args = process.argv.slice(2);
const caso = args.find((a) => !a.startsWith('--'));

if (!informar('compilación', astro('build'))) process.exit(1); // sin web compilada no hay nada más que mirar
const bien = [informar('enlaces internos', enlacesRotos()), informar('sin [[PENDIENTE]]', pendientes())];

if (!args.includes('--sin-capturas')) {
  const fallos = [], hechas = [];
  const paginas = [['home', '/']];
  if (caso) rutas().includes(`/work/${caso}/`) ? paginas.push(['caso', `/work/${caso}/`]) : fallos.push(`no existe la página /work/${caso}/`);
  mkdirSync('capturas', { recursive: true });
  const web = await servir();
  const chrome = await abrirChrome();
  await Promise.all(paginas.flatMap(([nombre, ruta]) => [390, 1440].map(async (ancho) => {
    const p = await abrir(chrome, web.base + ruta, ancho, fallos);
    const archivo = `capturas/check-${nombre}-${ancho}.png`; // siempre el mismo nombre: no se acumulan
    await p.screenshot({ path: archivo, fullPage: true });
    hechas.push(archivo);
  })));
  await chrome.close();
  web.cerrar();
  bien.push(informar('capturas y consola', fallos));
  console.log(`      ${hechas.sort().join('\n      ')}`);
}
process.exitCode = bien.every(Boolean) ? 0 : 1;
