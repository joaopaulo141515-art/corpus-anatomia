// Abre o app num navegador de verdade, clica no 3D e falha se algo quebrar. Uso: node scripts/testes/telas.cjs [pasta das fotos] [filtro]
const { chromium } = require('playwright'); const fs = require('fs');
const pasta = process.argv[2] || 'fotos', filtro = new RegExp(process.argv[3] || '.'), URL = process.env.URL_APP || 'http://127.0.0.1:4173/';
const CEL = { width: 390, height: 844 }, PC = { width: 1280, height: 800 };
const pronto = (p) => p.waitForFunction(() => { const l = document.querySelector('.loading'); return !l || l.hidden; }, null, { timeout: 90000 });
const casos = {
  'cel-inicio': [CEL, '#/', async () => {}],
  'cel-corpo': [CEL, '#/atlas', pronto],
  'cel-mexer': [CEL, '#/atlas//mover', async (p) => { await pronto(p); await p.waitForTimeout(1500); await p.click('[data-act=anima]'); }],
  'cel-gato': [CEL, '#/animais/gato', async (p) => { await pronto(p); await p.mouse.click(195, 400); await p.waitForTimeout(900); }],
  'cel-quiz': [CEL, '#/quiz/vaca', async (p) => { await pronto(p); await p.click('[data-go]'); await p.waitForTimeout(1500); }],
  'pc-corpo': [PC, '#/atlas', async (p) => { await pronto(p); await p.mouse.click(795, 200); await p.waitForTimeout(1200); if (!(await p.$('.inspector.open'))) throw new Error('o toque no corpo não selecionou nada'); }],
  'pc-lados': [PC, '#/atlas', async (p) => {
    await pronto(p); await p.click('.pose-btn'); await p.click('[data-lado=E]');
    for (const [j, v] of [['ombro', 80], ['cotovelo', 90], ['quadril', 80], ['joelho', 90]]) await p.$eval(`[data-pose=${j}]`, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    await p.waitForTimeout(2500);
  }],
  'pc-pele': [PC, '#/atlas', async (p) => { await pronto(p); await p.click('[data-sys=integumentary]'); await p.click('[data-preset=circulacao]'); await p.waitForTimeout(5000); }],
  'pc-animais': [PC, '#/animais', async (p) => p.waitForTimeout(800)],
  'pc-cachorro': [PC, '#/animais/cachorro/muscular.biceps-femoris.L', async (p) => { await pronto(p); await p.waitForTimeout(1500); }],
  'pc-cavalo': [PC, '#/animais/cavalo', async (p) => { await pronto(p); await p.click('[data-preset=visceras]'); await p.waitForTimeout(3000); }],
  'pc-vaca': [PC, '#/animais/vaca/visceral.rumen', async (p) => { await pronto(p); await p.waitForTimeout(1500); }],
  'pc-movimento': [PC, '#/movimento/panturrilha', async (p) => { await p.waitForTimeout(1500); await p.click('[data-modo="3d"]'); await pronto(p); await p.waitForTimeout(1500); }],
};
(async () => {
  fs.mkdirSync(pasta, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let ruins = 0; const fila = Object.entries(casos).filter(([n]) => filtro.test(n));
  const um = async () => {
    for (let c; (c = fila.shift()); ) {
      const [nome, [viewport, rota, acao]] = c, ctx = await b.newContext({ viewport, hasTouch: viewport === CEL, isMobile: viewport === CEL }), p = await ctx.newPage(), erros = [];
      p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
      const t = Date.now();
      try { await p.goto(URL + rota); await acao(p); await p.waitForTimeout(700); } catch (e) { erros.push(e.message.split('\n')[0]); }
      await p.screenshot({ path: `${pasta}/${nome}.png` }).catch(() => {});
      if (erros.length) ruins++; console.log(erros.length ? 'FALHOU' : 'ok', nome, `${((Date.now() - t) / 1000).toFixed(0)}s`, erros.slice(0, 3).join(' | ').slice(0, 900)); await ctx.close();
    }
  };
  await Promise.all([um(), um()]); await b.close(); process.exit(ruins ? 1 : 0);
})();
