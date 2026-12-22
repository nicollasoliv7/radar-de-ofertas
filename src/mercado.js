// O que os concorrentes repetem e o que está sobrando. Conta só oferta que passou na sua régua de prova.
const { db, ler } = require('./banco.js'); const { ANGULOS, FUNIS, angulos } = require('./leitura.js'); const { candidata } = require('./agrupar.js'); const { AREAS } = require('./areas.js'); const { dinheiro } = require('./produto.js'); const { limpar, regua } = require('./perfil.js');
const mediana = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };

function mercado(area = '') {
  const L = db.prepare(`SELECT o.chave, o.nome, o.preco, o.recorrente, o.forca, o.dias, o.variacoes, o.videos, o.anuncios, o.tipo, e.area, e.angulos, e.funil, e.gancho, e.sua FROM ofertas o JOIN extra e USING(chave)
    WHERE ${candidata(undefined, 'o.')} ${area ? 'AND e.area=?' : ''} ORDER BY o.forca DESC`).all(...(area ? [area] : []));
  const n = L.length; const voz = db.prepare('SELECT * FROM voz ORDER BY id DESC LIMIT 200').all(); const pedem = new Map(); voz.forEach((v) => angulos(v.frase).forEach((a) => pedem.set(a, (pedem.get(a) || 0) + 1)));
  // saturado: 3 ou mais ofertas e pelo menos 3 em cada 10. livre: quase ninguém usa. "pedido": o público fala disso.
  const ang = Object.entries(ANGULOS).map(([k, [nome]]) => { const usam = L.filter((o) => o.angulos.split(',').includes(k)).length; const uso = n ? usam / n : 0; return { k, nome, usam, uso, pedem: pedem.get(k) || 0, estado: usam >= 3 && uso >= 0.3 ? 'saturado' : usam < 3 || uso < 0.1 ? 'livre' : 'normal' }; }).sort((a, b) => b.usam - a.usam);
  const conta = (f) => Object.entries(L.reduce((m, o) => { const k = f(o); m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);
  const precos = L.map((o) => o.preco).filter(Boolean); const faixa = (a, b) => precos.filter((p) => p >= a && p < b).length; const vistos = new Set();
  return { n, angulos: ang, voz, funis: conta((o) => o.funil).filter(([k]) => k).map(([k, q]) => ({ nome: FUNIS[k], q })),
    precos: { mediana: mediana(precos), lidos: precos.length, faixas: [['Até R$ 27', faixa(0, 28)], ['R$ 28 a R$ 47', faixa(28, 48)], ['R$ 48 a R$ 97', faixa(48, 98)], ['R$ 98 a R$ 297', faixa(98, 298)], ['Acima', faixa(298, 1e9)]] },
    mensal: L.filter((o) => o.recorrente).length, ganchos: L.filter((o) => o.gancho && !vistos.has(o.gancho.slice(0, 40)) && vistos.add(o.gancho.slice(0, 40))).slice(0, 12).map((o) => ({ chave: o.chave, nome: o.nome, gancho: o.gancho, dias: o.dias, variacoes: o.variacoes })), top: L.slice().sort((a, b) => b.sua - a.sua).slice(0, 15) };
}
function relatorio(area = '') {
  const m = mercado(area); const g = regua(limpar(ler('perfil', {}))); const nome = AREAS[area]?.[0] || 'Todos os assuntos'; const nada = 'Não achei.'; const cel = (t) => String(t ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ');
  const lista = (l) => l.map((x) => '- ' + x).join('\n') || nada; const doEstado = (e) => m.angulos.filter((a) => a.estado === e); const ad = db.prepare('SELECT ad FROM oferta_ad WHERE chave=? LIMIT 1');
  return `# Garimpo: ${nome}

Feito em ${new Date().toLocaleDateString('pt-BR')}. Entram ofertas com pelo menos ${g.dias} dias no ar e ${g.variacoes} variações. Tempo no ar é sinal de venda, não prova.

## Resumo
- ${m.n} ofertas passaram na régua.
- Preço do meio: ${m.precos.mediana ? dinheiro(m.precos.mediana) : 'não achei'} (li o preço de ${m.precos.lidos}). ${m.mensal} cobram todo mês.
- Funil mais comum: ${m.funis[0]?.nome || 'não achei'}.
- Assunto mais repetido: ${doEstado('saturado')[0]?.nome || 'nenhum passou de 3 em cada 10'}.
- Assunto que sobra: ${doEstado('livre').sort((a, b) => b.pedem - a.pedem)[0]?.nome || 'não achei'}.

## Ofertas
| Oferta | Nota pra você | Dias | Variações | Preço | Anúncio |
|---|---|---|---|---|---|
${m.top.map((o) => `| ${cel(o.nome)} | ${o.sua} | ${o.dias} | ${o.variacoes} | ${o.preco ? dinheiro(o.preco) : 'não achei'} | https://www.facebook.com/ads/library/?id=${ad.get(o.chave)?.ad} |`).join('\n')}

## Primeiras frases que estão no ar
${lista(m.ganchos.map((x) => `"${cel(x.gancho)}" (${cel(x.nome)}, ${x.dias} dias)`))}

## Ângulos saturados
${lista(doEstado('saturado').map((a) => `${a.nome}: ${a.usam} de ${m.n}`))}

## Ângulos livres
${lista(doEstado('livre').map((a) => `${a.nome}: ${a.usam} de ${m.n}${a.pedem ? `, e ${a.pedem} frase(s) do público falam disso` : ''}`))}

## O que o público diz
${lista(m.voz.map((v) => `"${cel(v.frase)}" ${v.link || '(sem link)'}`))}

Modele a estrutura, nunca o texto nem a imagem.
`;
}
module.exports = { mercado, relatorio };
