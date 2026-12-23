// Genera public/og.png (1200 x 630), la imagen que sale al compartir la web.
// Es una función para Playwright: recibe una página y necesita la web servida en localhost:4321.
async (page) => {
  const ctx = await page.context().browser().newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4321/');
  await p.waitForSelector('[data-listo]', { state: 'attached' });
  await p.evaluate(() => {
    const texto = document.createElement('div');
    texto.className = 'og-texto';
    texto.innerHTML = '<h1></h1><p>Data scientist, Valencia</p>';
    texto.querySelector('h1').textContent = document.querySelector('.nombre').textContent;
    document.body.append(texto, document.querySelector('.visor'));
  });
  await p.addStyleTag({ content: `
    html { overflow: hidden; }
    body > *:not(.og-texto, .visor), .controles { display: none !important; }
    .og-texto { position: absolute; left: 64px; top: 64px; bottom: 60px; width: 560px; display: flex; flex-direction: column; justify-content: space-between; }
    .og-texto h1 { font-size: 76px; line-height: 1.06; }
    .og-texto p { font-size: 36px; line-height: 1.35; }
    .visor { position: absolute; right: 16px; top: 48px; width: 620px; }
  ` });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400); // el mapa se redibuja al cambiar de tamaño
  await p.screenshot({ path: 'public/og.png' });
  await ctx.close();
  return 'public/og.png';
}
