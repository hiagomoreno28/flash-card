// Percorre o app no tamanho de celular e de tablet. Uso: node teste.js [pasta para as capturas]
const { chromium } = require('playwright'), assert = require('assert'), path = require('path'), fs = require('fs'), http = require('http');
const fotos = process.argv[2];
const texto = '---\ntipo: revisao\n---\n# Cartões - Direito Administrativo - T1 Princípios\n\n' +
  Array.from({ length: 6 }, (_, i) => `Pergunta de exemplo número ${i + 1}, sobre qual princípio?\n?\nLegalidade, na linha ${i + 1}.\nSegunda linha.`).join('\n\n');
(async () => {
  const nav = await chromium.launch();
  for (const [nome, width, height] of [['celular', 384, 780], ['tablet-em-pe', 800, 1200], ['tablet-deitado', 1280, 750]]) {
    const cx = await nav.newContext({ viewport: { width, height }, hasTouch: true, colorScheme: nome === 'tablet-em-pe' ? 'dark' : 'light' });
    const p = await cx.newPage(), erros = [];
    p.on('pageerror', e => erros.push(e.message));
    const foto = async n => {
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), nome + ' ' + n + ': rolagem lateral');
      if (fotos) await p.screenshot({ path: path.join(fotos, `${nome}-${n}.png`) });
    };
    const url = 'file://' + path.join(__dirname, 'index.html');
    const banco = () => p.evaluate(() => Object.entries(JSON.parse(localStorage['fc-local'] || '{}')));
    await p.goto(url); await foto('vazio');
    await p.click('#vazio-add'); await p.fill('#a-tx', texto);
    assert.equal(await p.textContent('#a-ok'), 'Importar 6 cartões'); await foto('colar');
    await p.click('#a-ok'); await p.waitForTimeout(100);
    assert.equal((await banco()).length, 6);
    assert.equal(await p.textContent('#cp-go'), 'Estudar 6 cartões'); await foto('hoje');
    await p.click('#comecar'); await foto('pergunta');
    await p.click('#ct'); assert.match(await p.textContent('#ev'), /Segunda linha/); await foto('resposta');
    await p.click('[data-g="0"]'); assert.equal(await p.textContent('#falta'), 'faltam 6');
    await p.click('#desf'); await p.click('[data-g="2"]'); assert.equal(await p.textContent('#falta'), 'faltam 5');
    for (let i = 0; i < 5; i++) { await p.click('#virar'); await p.click('[data-g="3"]'); }
    assert.equal(await p.textContent('#fim-n'), '100%'); await foto('fim');
    await p.click('#fim-ok'); await p.waitForTimeout(100);
    const b = await banco(), cs = b.filter(([k]) => k.startsWith('cartoes/')).map(([, v]) => v), h = b.find(([k]) => k.startsWith('historico/'))[1];
    assert.deepEqual(cs.map(c => c.int).sort(), [2, 4, 4, 4, 4, 4]); assert.equal(h.n, 6); assert.equal(h.ok, 6);
    await p.reload(); assert.equal(await p.textContent('#cp-b'), 'Tudo em dia'); await foto('em-dia');
    // tudo na tela inicial abre uma prévia
    await p.click('#lb button'); assert.match(await p.textContent('#fl'), /6 cartões/); await p.waitForTimeout(400); await foto('previa-baralho');
    await p.click('#fl .lista button'); assert.match(await p.textContent('#fl'), /Pergunta de exemplo/); assert.ok(await p.evaluate(() => !/INPUT|TEXTAREA/.test(document.activeElement.tagName)), 'teclado aberto só de olhar');
    await p.waitForTimeout(100); await foto('previa-cartao'); await p.evaluate(() => nativo.voltar()); assert.match(await p.textContent('#fl'), /Treinar tudo/);
    await p.evaluate(() => nativo.voltar()); assert.equal(await p.locator('dialog[open]').count(), 0); await p.waitForTimeout(400);
    if (await p.isVisible('#mes')) { await p.click('.grade .hj'); } else { await p.click('#tira button:last-child'); }
    assert.match(await p.textContent('#fl'), /6respostas/); assert.match(await p.textContent('#fl'), /Por baralho/); await p.waitForTimeout(400); await foto('previa-dia');
    await p.click('[data-a=fecha]'); await p.waitForTimeout(400);
    await p.click('#dias button:nth-child(4)'); assert.match(await p.textContent('#fl'), /Voltam nesse dia5/); assert.equal(await p.locator('#fl [data-a=treina]').count(), 1);
    await p.click('[data-a=fecha]'); await p.waitForTimeout(400);
    const aberto = await p.isVisible('#mes'); await p.click('#cal'); assert.equal(await p.isVisible('#mes'), !aberto); await p.click('#mes [data-m="1"], #cal'); await foto('calendario');
    await p.click('#lb button'); await p.click('[data-a=tudo]'); await p.click('#virar'); assert.deepEqual(await p.$$eval('#notas button', l => l.map(b => b.firstChild.data)), ['Errei', 'Difícil', 'Bom', 'Fácil']);
    await p.click('[data-g="2"]'); await p.click('#desf');
    await p.click('#sair'); await p.waitForTimeout(250);
    await p.click('#n-stats'); assert.equal(await p.textContent('#s-ac'), '100%'); assert.equal(await p.textContent('#s-seq'), '1 dia');
    assert.match(await p.textContent('#leg'), /Aprendendo6/); assert.equal(await p.locator('#mapa i').count(), 182);
    for (const n of [7, 365, 30]) await p.click(`[data-p="${n}"]`);
    assert.match(await p.getAttribute('#graf', 'aria-label'), /100% em 6 respostas/); await foto('estatisticas');
    await p.click('#n-cartoes'); await p.fill('#busca', 'NUMERO 3'); assert.equal(await p.locator('#lc button').count(), 1);
    await p.fill('#busca', ''); await foto('cartoes');
    await p.click('#fs [data-v=dif]'); assert.ok(await p.isVisible('#nada')); await p.click('#fs [data-v=""]'); await p.click('#fb button:nth-child(2)'); assert.equal(await p.locator('#lc button').count(), 6);
    await p.click('#lc button'); await p.click('[data-e=a-v]'); assert.equal(await p.evaluate(() => document.activeElement.id), 'a-v'); await p.waitForTimeout(400); await foto('editar'); await p.fill('#a-v', 'Impessoalidade <b>x</b>'); await p.click('#a-ok'); await p.waitForTimeout(80);
    assert.match(await p.textContent('#fl'), /<b>x<\/b>/);
    await p.click('[data-a=apaga]'); await p.click('[data-a=apaga]'); await p.waitForTimeout(80);
    assert.equal(await p.locator('#lc button').count(), 5); assert.equal(await p.locator('dialog[open]').count(), 0); await p.click('#fb button');
    await p.click('#n-hoje'); await p.click('#exportar'); await foto('exportar'); await p.click('#f-exp .acts button'); await p.click('#n-cartoes');
    // Anki, com colunas extras, e formato de uma linha
    await p.click('#n-add'); await p.click('#s-varios'); await p.fill('#a-b', '');
    await p.fill('#a-tx', '#separator:tab\n#html:true\n#deck column:1\nPortuguês::Crase\tVou a pé leva crase?\tNão.<br>Palavra masculina.');
    assert.equal(await p.textContent('#a-ok'), 'Importar 1 cartão'); await p.click('#a-ok'); await p.waitForTimeout(80);
    assert.match(await p.textContent('#lc'), /Português \/ Crase/);
    await p.click('#n-add'); await p.fill('#a-tx', 'Hífen em anti-inflamatório? :: Sim, vogais iguais.'); await p.fill('#a-b', 'Português');
    await p.click('#a-ok'); await p.waitForTimeout(80); assert.equal(await p.locator('#lc button').count(), 7);
    assert.deepEqual(erros, []); console.log(nome, 'ok'); await cx.close();
  }
  // No Android, conteúdo mais largo que a tela afasta a página e desloca o menu fixo
  await Promise.all([[402, 820], [800, 1280]].map(async ([width, height]) => {
    const p = await (await nav.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true })).newPage();
    await p.goto('file://' + path.join(__dirname, 'index.html')); await p.click('#vazio-add'); await p.fill('#a-tx', texto); await p.click('#a-ok'); await p.waitForTimeout(400);
    const passos = ['#n-cartoes', '#n-stats', '#n-cartoes', '#n-hoje', '#comecar', '#virar', '[data-g="2"]', '#virar', '[data-g="0"]', '#sair'];
    for (const s of passos) assert.deepEqual(await p.evaluate(s => new Promise(r => {
      const v = new Set(), t0 = performance.now(), n = document.querySelector('nav'); document.querySelector(s).click();
      (function f() { v.add([Math.round(n.getBoundingClientRect().top), innerWidth, innerHeight].join()); performance.now() - t0 < 450 ? requestAnimationFrame(f) : r([...v]); })();
    }), s), [[height - 76, width, height].join()], `menu saiu do lugar em ${s}`);
  }));
  console.log('menu parado ao trocar de tela ok');
  // Repetir antes da data: no mesmo dia mantém o prazo; no meio do caminho conta só os dias passados
  const q = await nav.newPage(); await q.goto('file://' + path.join(__dirname, 'index.html'));
  await q.evaluate(() => { const o = {}; for (const f of [10, 6, 2]) { const d = new Date(); d.setDate(d.getDate() + f); o['cartoes/' + f] = { b: 'Falta ' + f, t: '', f: 'P', v: 'R', n: f, prox: d.toLocaleDateString('sv'), int: 10, fac: 2.5, rep: 3, err: 0, ini: '2026-01-01', ult: 1 }; } localStorage['fc-local'] = JSON.stringify(o); });
  await q.reload();
  for (const [f, dias] of [[10, [10, 10, 10]], [6, [6, 10, 13]], [2, [10, 20, 26]]]) {
    await q.click(`#lb button:has-text("Falta ${f}")`); await q.click('[data-a=tudo]'); await q.click('#virar');
    assert.deepEqual(await q.$$eval('#notas small', l => l.map(e => e.textContent)), ['de novo', ...dias.map(n => n + ' dias')]); await q.click('#sair'); await q.waitForTimeout(250);
  }
  console.log('repetir antes da data ok');
  // Ida e volta do arquivo entre dois aparelhos e o Claude, com o app servido por HTTP
  const tipos = { html: 'text/html', js: 'text/javascript', webmanifest: 'application/manifest+json', png: 'image/png', woff2: 'font/woff2' };
  const srv = http.createServer((q, r) => {
    const f = q.url.replace(/^\/app\//, '') || 'index.html';
    fs.readFile(path.join(__dirname, path.basename(f)), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': tipos[f.split('.').pop()] || 'text/plain' }); r.end(d); });
  }).listen(0);
  const url = `http://localhost:${srv.address().port}/app/`, erros = [];
  const abre = async () => { const c = await nav.newContext({ acceptDownloads: true }), p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); await p.goto(url); return [c, p]; };
  const importa = async (p, t) => {
    await p.click('#n-add'); await p.click('#s-varios');
    await p.setInputFiles('#a-arq', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from(t) });
    await p.waitForFunction(() => document.getElementById('a-msg').textContent);
    const m = await p.textContent('#a-msg');
    if (await p.isDisabled('#a-ok')) await p.click('#a-x'); else await p.click('#a-ok');
    await p.waitForTimeout(50); return m;
  };
  const exporta = async p => {
    await p.click('#n-hoje'); await p.click('#exportar');
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('#e-bx')]);
    assert.match(d.suggestedFilename(), /^flashcards-\d{4}-\d\d-\d\d\.txt$/);
    const t = fs.readFileSync(await d.path(), 'utf8'); await p.click('#f-exp .acts button'); return t;
  };
  const [cel, a] = await abre(), [, b] = await abre();
  const doClaude = 'Aqui está o arquivo:\n```json\n' + JSON.stringify({ cartoes: [1, 2, 3].map(i => ({ baralho: 'Português', topico: 'Crase', pergunta: `Regra ${i}?`, resposta: `Resposta ${i}\nlinha 2` })) }) + '\n```\nBons estudos!';
  assert.equal(await importa(a, doClaude), '3 cartões novos.'); assert.equal(await importa(b, doClaude), '3 cartões novos.');
  assert.equal(await importa(a, doClaude), '0 cartões novos, 3 já estavam aqui.');
  assert.match(await importa(a, doClaude.slice(0, 200)), /cortado ou com erro/);
  await a.click('#n-hoje'); await a.click('#comecar'); await a.click('#virar'); await a.click('[data-g="2"]'); await a.click('#sair');
  const t1 = await exporta(a), j1 = JSON.parse(t1);
  assert.equal(j1.cartoes.length, 3); assert.equal(j1.cartoes[0].respostas, 1); assert.equal(j1.historico[0].respostas, 1);
  assert.equal(await importa(b, t1), '0 cartões novos, 1 atualizado, 2 já estavam aqui.');
  await b.click('#n-hoje'); assert.equal(await b.textContent('#cp-go'), 'Estudar 2 cartões'); assert.equal(await b.textContent('#d-n'), '1');
  // o Claude corrige um cartão e cria outro
  assert.equal(await importa(a, JSON.stringify({ cartoes: [{ ...j1.cartoes[0], resposta: 'Corrigida' }, { baralho: 'Português', pergunta: 'Nova?', resposta: 'Sim <i>x</i>' }] })), '1 cartão novo, 1 atualizado.');
  const j2 = JSON.parse(await exporta(a)); assert.equal(j2.cartoes[0].resposta, 'Corrigida'); assert.equal(j2.cartoes[0].respostas, 1); assert.equal(j2.cartoes.length, 4);
  // o arquivo antigo não desfaz a correção nem traz de volta o que foi excluído
  await a.click('#n-cartoes'); await a.click('#lc button >> nth=1'); await a.click('[data-a=apaga]'); await a.click('[data-a=apaga]');
  assert.equal(await importa(a, t1), '0 cartões novos, 3 já estavam aqui.');
  assert.equal(JSON.parse(await exporta(a)).cartoes.find(c => c.id === j1.cartoes[0].id).resposta, 'Corrigida');
  assert.match(await importa(b, await exporta(a)), /1 cartão novo, 1 atualizado, 1 excluído no outro aparelho/);
  // sem internet
  await a.evaluate(() => navigator.serviceWorker.ready); await a.waitForTimeout(300);
  srv.closeAllConnections(); await new Promise(r => srv.close(r)); await cel.setOffline(true);
  await a.reload(); assert.equal(await a.textContent('#cp-go'), 'Estudar 2 cartões');
  assert.ok(await a.evaluate(() => document.fonts.load('16px Geist').then(f => f.length > 0)));
  await a.click('#comecar'); await a.click('#virar'); await a.click('[data-g="3"]'); await a.click('#sair'); await a.reload();
  assert.equal(await a.textContent('#cp-go'), 'Estudar 1 cartão');
  assert.deepEqual(erros, []); console.log('exportar, importar e abrir sem internet ok');
  await nav.close();
})().catch(e => { console.error(e); process.exit(1); });
