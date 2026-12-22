// Genera public/og.png (1200 x 630), la imagen que sale al compartir la web.
// Es una función para Playwright: recibe una página y necesita la web servida en localhost:4321.
async (page) => {
  const ctx = await page.context().browser().newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4321/');
  await p.waitForSelector('[data-listo]');
  await p.evaluate(() => {
    document.querySelector('.intro').insertAdjacentHTML('beforeend', '<div class="firma"><b>Alejandro Navarro</b><br>Data scientist, Valencia</div>');
  });
  await p.addStyleTag({ content: `
    html { overflow: hidden; }
    .cabecera, .saltar, .pie, main > section:not(.presentacion), .controles, .titulo, figcaption, .intro > p { display: none !important; }
    main.envoltura { max-width: none; padding: 0; }
    .presentacion { position: relative; display: block !important; height: 630px; padding: 0 !important; }
    .intro { position: absolute; left: 64px; top: 64px; bottom: 60px; width: 560px; display: flex; flex-direction: column; justify-content: space-between; }
    .intro h1 { font-size: 68px; line-height: 1.06; }
    .firma { font-size: 29px; line-height: 1.35; color: var(--secundario); }
    .firma b { font-family: var(--serif); font-weight: 600; font-size: 34px; color: var(--texto); }
    .visor { position: absolute; right: 16px; top: 48px; width: 620px; }
  ` });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400); // el mapa se redibuja al cambiar de tamaño
  await p.screenshot({ path: 'public/og.png' });
  await ctx.close();
  return 'public/og.png';
}
