const test = require('node:test'); const assert = require('node:assert'); const os = require('node:os'); const path = require('node:path'); const fs = require('node:fs'); const http = require('node:http'); const { spawn } = require('node:child_process');
const novaPasta = () => fs.mkdtempSync(path.join(os.tmpdir(), 'garimpo-teste-')); process.env.DADOS = novaPasta();
const { MODELOS, montar } = require('../src/modelos.js'); const { ideias, FORMATOS } = require('../src/criativos.js'); const Produto = require('../src/produto.js');
const cheio = { ...Produto.EXEMPLO, prova: 'Prova única', limite: 'Sobe dia 10', link: 'https://pagar.example/1', empresa: 'Empresa Teste', contato: 'oi@teste.example' };

test('todo modelo sai completo, sem marca sobrando', () => {
  assert.equal(Object.keys(MODELOS).length, 7);
  for (const m of Object.keys(MODELOS)) {
    const { html, faltam } = montar(m, cheio); assert.deepEqual(faltam, [], m);
    assert.ok(!/\{\{|undefined|\[object/.test(html), m); assert.ok(html.includes('https://pagar.example/1'), m); assert.ok(html.includes('Prova única') && html.includes('Sobe dia 10') && html.includes('Empresa Teste'), m);
  }
});
test('o que não foi preenchido some ou aparece entre colchetes, nunca é inventado', () => {
  for (const m of Object.keys(MODELOS)) { const { html, faltam } = montar(m, { ...cheio, prova: '', limite: '', bonus: '', mensal: '', empresa: '' }); assert.ok(faltam.length === 1 && html.includes(`[${faltam[0]}]`), m); assert.ok(!html.includes('Prova única') && !/B[ôo]nus/.test(html.replace(/<style>[\s\S]*?<\/style>/, '')), m); }
});
test('preço com ponto de milhar e foto da pessoa entram certos', () => {
  for (const [digitado, sai] of [['1.297', 'R$ 1.297'], ['1.297,50', 'R$ 1.297,50'], ['19.9', 'R$ 19,90'], ['R$ 47', 'R$ 47']]) assert.ok(montar('kit', Produto.limpar({ ...cheio, preco: digitado })).html.includes(sai), digitado);
  const foto = 'data:image/jpeg;base64,AAAA'; assert.equal(Produto.limpar({ foto: 'https://x.example/a.jpg' }).foto, ''); assert.equal(Produto.limpar({ foto: `${foto});}</style>` }).foto, '');
  for (const m of Object.keys(MODELOS)) { const { html } = montar(m, Produto.limpar({ ...cheio, foto })); assert.ok(html.includes(foto) && !html.includes('data:image/webp'), m); }
});
test('texto digitado nunca vira código na página', () => {
  for (const m of Object.keys(MODELOS)) assert.ok(!montar(m, { ...cheio, nome: '<img src=x onerror=1>', entregas: '<script>x</script>: y' }).html.match(/<img src=x|<script>x/), m);
});
test('as três ideias mudam em assunto, formato e nível, e respeitam quem não quer aparecer', () => {
  const rosto = Object.fromEntries(Object.values(FORMATOS).map((f) => [f.nome, f.rosto]));
  for (const aparecer of ['sim', 'voz', 'nao']) for (let volta = 0; volta < 14; volta++) {
    const l = ideias(cheio, { aparecer, volta, saturados: ['tempo', 'sem'] }); assert.equal(l.length, 3);
    for (const k of ['angulo', 'formato', 'nivel', 'gancho']) assert.equal(new Set(l.map((x) => x[k])).size, 3, `${aparecer} ${volta} ${k}`);
    if (aparecer !== 'sim') assert.ok(l.every((x) => rosto[x.formato] !== 'sim')); assert.ok(!/undefined|\[[^"\]]/.test(JSON.stringify(l).slice(1)));
  }
});
test('o painel só atende este computador e só o próprio painel', async () => {
  const porta = 20000 + Math.floor(Math.random() * 20000); const p = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '../src/servidor.js'), '--exemplo'], { env: { ...process.env, DADOS: novaPasta(), PORT: String(porta) }, stdio: ['ignore', 'pipe', 'inherit'] });
  const pede = (caminho, { headers = {}, method = 'GET', corpo } = {}) => new Promise((ok, nao) => { const r = http.request({ host: '127.0.0.1', port: porta, path: caminho, method, headers }, (x) => { let t = ''; x.on('data', (d) => { t += d; }); x.on('end', () => ok({ s: x.statusCode, t, h: x.headers })); }); r.on('error', nao); r.end(corpo); });
  try {
    await new Promise((ok, nao) => { p.stdout.once('data', ok); p.once('exit', () => nao(new Error('não abriu'))); });
    const tipo = { 'content-type': 'application/json' }; const corpo = '{"produto":{"nome":"X"}}';
    const estado = await pede('/api/estado'); assert.equal(estado.s, 200); assert.equal(JSON.parse(estado.t).andamento.exemplo, true);
    assert.equal((await pede('/api/estado', { headers: { host: 'site.example' } })).s, 403);
    assert.equal((await pede('/api/produto', { method: 'POST', headers: tipo, corpo })).s, 403); assert.equal((await pede('/api/produto', { method: 'POST', headers: { ...tipo, origin: 'https://site.example' }, corpo })).s, 403);
    assert.equal((await pede('/api/produto', { method: 'POST', headers: { ...tipo, origin: `http://127.0.0.1:${porta}` }, corpo })).s, 200);
    assert.equal((await pede('/..%2f..%2fpackage.json')).s, 404); assert.equal((await pede('/midia/..%2fgarimpo.db')).s, 404);
    assert.match((await pede('/previa?modelo=kit')).h['content-security-policy'], /^sandbox/); assert.equal((await pede('/previa?modelo=../../package')).s, 400);
  } finally { p.kill(); }
});
