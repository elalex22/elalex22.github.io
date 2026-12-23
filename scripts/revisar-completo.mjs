// Revisión completa, solo para cambios de diseño o de código: npm run check:full
// Tipos, lo mismo que npm run check, anchos de 320 a 1920 px, texto al 200 % y Lighthouse.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrir, abrirChrome, astro, informar, rutas, servir } from './comun.mjs';

const bien = [informar('tipos', astro('check'))];
bien.push(spawnSync(process.execPath, ['scripts/revisar.mjs'], { stdio: 'inherit' }).status === 0);
const paginas = [...rutas(), '/404.html'];
const web = await servir();
const chrome = await abrirChrome();

// Se ejecuta dentro de la página: qué se sale de la pantalla y qué etiquetas se salen de su gráfica o se pisan
const medir = () => {
  const W = document.documentElement.clientWidth, caja = (e) => e.getBoundingClientRect(), nombre = (e) => e.className || e.tagName;
  const visibles = [...document.querySelectorAll('body *')].filter((e) => !e.closest('.oculto, svg'));
  const fuera = visibles.filter((e) => { const r = caja(e); return r.width && (r.right > W + 1 || r.left < -1); }).map(nombre);
  const etiquetas = [...document.querySelectorAll('.plot')].flatMap((q) => {
    const Q = caja(q), s = [...q.querySelectorAll('span')].map(caja).filter((r) => r.width);
    return s.filter((a, i) => a.left < Q.left - 1 || a.right > Q.right + 1 || s.some((b, k) => k > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)).map(() => 'etiqueta de gráfica');
  });
  if (document.documentElement.scrollWidth > W) fuera.push('scroll horizontal');
  return [...new Set([...fuera, ...etiquetas])].slice(0, 3);
};

const anchos = [375, 390, 599, 899, 1279];
for (let w = 320; w <= 1920; w += 20) anchos.push(w);
anchos.sort((a, b) => a - b);
const cortes = [], ampliado = [];
await Promise.all(paginas.map(async (ruta) => {
  const p = await abrir(chrome, web.base + ruta, 1920, cortes);
  for (const w of [...anchos.slice().reverse(), ...anchos]) { // estrechando y ensanchando
    await p.setViewportSize({ width: w, height: 900 });
    await p.waitForTimeout(25);
    const mal = await p.evaluate(medir);
    if (mal.length) cortes.push(`${ruta} a ${w} px: ${mal.join(', ')}`);
  }
  await p.addStyleTag({ content: 'html { font-size: 200% }' });
  for (const w of [600, 899, 900, 1280]) {
    await p.setViewportSize({ width: w, height: 900 });
    await p.waitForTimeout(60);
    if (await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) ampliado.push(`${ruta} a ${w} px`);
  }
  await p.close();
}));
await chrome.close();
bien.push(informar('de 320 a 1920 px', cortes), informar('texto al 200 %', ampliado));

// Lighthouse, de una en una para que no se estorben. npx lo descarga la primera vez.
const carpeta = mkdtempSync(join(tmpdir(), 'lighthouse-'));
const bajas = [];
for (const [i, ruta] of rutas().entries()) {
  const salida = join(carpeta, `${i}.json`);
  await new Promise((ok) => spawn(`npx -y lighthouse@13 ${web.base}${ruta} --quiet --chrome-flags=--headless=new --only-categories=performance,accessibility,best-practices,seo --output=json --output-path="${salida}"`, { shell: true, stdio: 'ignore' }).on('close', ok));
  try {
    const notas = Object.values(JSON.parse(readFileSync(salida, 'utf8')).categories).map((c) => [c.id, Math.round(c.score * 100)]);
    console.log(`      ${ruta} ${notas.map((n) => n.join(' ')).join(', ')}`);
    notas.filter(([, n]) => n < 95).forEach(([id, n]) => bajas.push(`${ruta} ${id}: ${n}`));
  } catch {
    bajas.push(`${ruta}: Lighthouse no ha dado resultado`);
  }
}
bien.push(informar('Lighthouse, 95 o más', bajas));
web.cerrar();
process.exitCode = bien.every(Boolean) ? 0 : 1;
