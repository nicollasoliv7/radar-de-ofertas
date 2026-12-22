// Compara a página original com a nova e aponta o que sumiu: manchete, preços, links, campos, pixel.
// Uso: node conferir.mjs <original> <nova>   |   node conferir.mjs --teste
// ponytail: lê só o HTML por regex; o que o JavaScript monta precisa de teste no navegador.
import fs from 'node:fs';
import assert from 'node:assert';

const limpa = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const todos = (h, re) => new Set([...h.matchAll(re)].map(m => limpa(m[1] ?? m[0])).filter(Boolean));
const attr = (tag, nome) => (tag.match(new RegExp(`\\s${nome}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')) || []).slice(1).find(v => v !== undefined);
const attrs = (h, tag, nomes) => new Set([...h.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'gi'))].map(m => nomes.map(n => attr(m[0], n)).find(Boolean)).filter(Boolean));

export function ler(html) {
  const h = html.replace(/<!--[\s\S]*?-->/g, '');
  const texto = limpa(h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' '));
  return {
    manchete: todos(h, /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi),
    'preço': new Set([...texto.matchAll(/R\$\s*\d[\d.]*(?:,\d{2})?/g)].map(m => m[0].replace(/\s/g, ''))),
    link: attrs(h, 'a', ['href']),
    'formulário': attrs(h, 'form', ['action', 'id']),
    campo: new Set([...attrs(h, 'input', ['name', 'id']), ...attrs(h, 'select', ['name', 'id']), ...attrs(h, 'textarea', ['name', 'id'])]),
    pixel: todos(h, /fbq\(\s*['"]init['"]\s*,\s*['"](\d+)|\b(?:G|GTM|AW)-[A-Z0-9]{6,}/g),
    evento: todos(h, /(?:fbq|gtag)\(\s*['"](?:track|trackCustom|event)['"]\s*,\s*['"]([^'"]+)/g),
    script: attrs(h, 'script', ['src']),
  };
}
export function comparar(a, b) {
  const A = ler(a), B = ler(b), r = [];
  for (const k of Object.keys(A)) {
    for (const v of A[k]) if (!B[k].has(v)) r.push(['SUMIU', k, v]);
    for (const v of B[k]) if (!A[k].has(v)) r.push(['NOVO', k, v]);
  }
  return { r, total: Object.entries(A).map(([k, v]) => `${k} ${v.size}`).join(', ') };
}
const abrir = async p => {
  if (!/^https?:/.test(p)) return fs.readFileSync(p, 'utf8');
  const x = await fetch(p, { signal: AbortSignal.timeout(20000) });
  if (!x.ok) throw new Error(`${p} respondeu ${x.status}`);
  return x.text();
};

const [a, b] = process.argv.slice(2);
if (a === '--teste') {
  const base = `<h1>Venda <em>mais</em></h1><p>R$ 49 ou R$&nbsp;97,00</p><a class=x href="/ir">a</a><form id=f><input id="i" name='cnpj'></form><script>fbq('init','123');fbq('track','Lead')</script>`;
  assert.equal(comparar(base, base).r.length, 0);
  const some = (de, para) => comparar(base, base.replace(de, para)).r.filter(x => x[0] === 'SUMIU').map(x => x[1]).join();
  assert.equal(some('R$ 49', 'R$ 59'), 'preço');
  assert.equal(some('97,00', '87,00'), 'preço');
  assert.equal(some('/ir', '/x'), 'link');
  assert.equal(some('cnpj', 'doc'), 'campo');
  assert.equal(some('123', '124'), 'pixel');
  assert.equal(some('Lead', 'Buy'), 'evento');
  assert.equal(some('mais', 'menos'), 'manchete');
  assert.equal(some('id=f', 'id=g'), 'formulário');
  console.log('teste ok');
} else if (!a || !b) {
  console.error('uso: node conferir.mjs <original> <nova>'); process.exitCode = 2;
} else {
  const { r, total } = comparar(await abrir(a), await abrir(b));
  console.log('Na original: ' + total);
  for (const x of r.sort((p, q) => q[0].localeCompare(p[0]))) console.log(`${x[0]}  ${x[1]}: ${x[2].slice(0, 160)}`);
  const n = r.filter(x => x[0] === 'SUMIU').length;
  console.log(n ? `${n} item(ns) sumiram` : 'Nada sumiu'); process.exitCode = n ? 1 : 0;
}
