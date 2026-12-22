// Percorre o app no tamanho de celular e de tablet. Uso: node teste.js [pasta para as capturas]
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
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
    assert.equal(await p.textContent('#a-ok'), 'Salvar 6 cartões'); await foto('colar');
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
    await p.click('#lb button'); await p.click('#virar'); assert.equal(await p.locator('#notas button').count(), 2); await p.click('#sair');
    await p.click('#n-cartoes'); await p.fill('#busca', 'NUMERO 3'); assert.equal(await p.locator('#lc button').count(), 1);
    await p.fill('#busca', ''); await foto('cartoes');
    await p.click('#lc button'); await p.fill('#a-v', 'Impessoalidade <b>x</b>'); await p.click('#a-ok'); await p.waitForTimeout(80);
    assert.match(await p.textContent('#lc'), /<b>x<\/b>/);
    await p.click('#lc button'); await p.click('#a-del'); await p.click('#a-del'); await p.waitForTimeout(80);
    assert.equal(await p.locator('#lc button').count(), 5);
    // Anki, com colunas extras, e formato de uma linha
    await p.click('#n-add'); await p.click('#s-varios'); await p.fill('#a-b', '');
    await p.fill('#a-tx', '#separator:tab\n#html:true\n#deck column:1\nPortuguês::Crase\tVou a pé leva crase?\tNão.<br>Palavra masculina.');
    assert.equal(await p.textContent('#a-ok'), 'Salvar 1 cartão'); await p.click('#a-ok'); await p.waitForTimeout(80);
    assert.match(await p.textContent('#lc'), /Português \/ Crase/);
    await p.click('#n-add'); await p.fill('#a-tx', 'Hífen em anti-inflamatório? :: Sim, vogais iguais.'); await p.fill('#a-b', 'Português');
    await p.click('#a-ok'); await p.waitForTimeout(80); assert.equal(await p.locator('#lc button').count(), 7);
    assert.deepEqual(erros, []); console.log(nome, 'ok'); await cx.close();
  }
  // Duas telas no mesmo banco simulado do Claude, com queda de rede no meio
  const cx = await nav.newContext(), dados = {}, telas = [];
  await cx.exposeBinding('_grava', async (_, p, op, d) => {
    if (op === 'delete') delete dados[p]; else dados[p] = op === 'set' ? d : { ...dados[p], ...d };
    for (const t of telas) await t.evaluate(x => window._chega?.(x), dados);
  });
  await cx.exposeBinding('_le', () => dados);
  await cx.addInitScript(() => {
    const ouvem = []; window._chega = x => ouvem.forEach(f => f(x));
    const w = (p, op, d) => window._cai ? Promise.reject({ code: 'unavailable' }) : window._grava(p, op, d);
    window.claude = { use: async () => ({
      doc: p => ({ set: d => w(p, 'set', d), update: d => w(p, 'update', d), delete: () => w(p, 'delete') }),
      collection: c => ({ onSnapshot: f => { const g = x => f({ docs: Object.entries(x).filter(([k]) => k.startsWith(c + '/')).map(([k, v]) => ({ id: k.split('/')[1], data: () => v })), metadata: { fromCache: false } }); ouvem.push(g); window._le().then(g); } }),
    }) };
  });
  const a = await cx.newPage(), b = await cx.newPage(); telas.push(a, b);
  for (const t of telas) await t.goto('file://' + path.join(__dirname, 'index.html'));
  await a.click('#vazio-add'); await a.fill('#a-tx', texto); await a.click('#a-ok');
  await b.waitForFunction(() => document.getElementById('cp-go').textContent === 'Estudar 6 cartões');
  await a.evaluate(() => { window._cai = true; }); await a.click('#comecar'); await a.click('#virar'); await a.click('[data-g="2"]'); await a.click('#sair');
  await a.waitForSelector('#aviso:not([hidden])'); assert.equal(await b.textContent('#cp-go'), 'Estudar 6 cartões');
  assert.equal(await a.textContent('#cp-go'), 'Estudar 5 cartões');
  await a.evaluate(() => { window._cai = false; });
  await b.waitForFunction(() => document.getElementById('cp-go').textContent === 'Estudar 5 cartões', null, { timeout: 15000 });
  await a.waitForSelector('#aviso', { state: 'hidden' }); console.log('sincronização e queda de rede ok');
  await nav.close();
})().catch(e => { console.error(e); process.exit(1); });
