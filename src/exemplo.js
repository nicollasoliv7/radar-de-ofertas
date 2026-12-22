// Ofertas inventadas, pra conhecer o painel antes do primeiro garimpo (npm run exemplo). Nenhuma existe.
const { db, lote, gravar } = require('./banco.js'); const P = require('./perfil.js');
// nome, site, busca, título, texto, dias no ar, anúncios, variações, novos em 30 dias, vídeos
const L = [
  ['Orça Fácil', 'orcafacil.example', 'eletricista', 'Orçamento pronto antes de sair da obra', 'Você ainda monta orçamento no papel e perde a noite?\nAplicativo para eletricistas: toque no serviço, o preço soma sozinho e o orçamento sai com o seu nome. App sem mensalidade, por apenas R$ 97. 30 dias de garantia.', 164, 9, 58, 3, 7],
  ['Ficha da Confeiteira', 'fichadaconfeiteira.example', 'confeiteira', 'Descubra quanto cobrar no seu bolo', 'Você cobra o bolo no chute?\nPlanilha pronta de precificação para confeiteira: coloque o ingrediente e veja o lucro. Pare de ter prejuízo a cada encomenda. Por apenas R$ 47.', 121, 7, 41, 6, 4],
  ['Contrato na Mão', 'contratonamao.example', 'designer de interiores', 'Modelos de contrato editáveis', 'O cliente mudou o projeto e não quer pagar?\nPack com contratos prontos e editáveis para arquiteta e designer de interiores, revisados por advogada. Em vez de R$ 297, por R$ 127.', 96, 6, 29, 2, 2],
  ['Agenda da Barbearia', 'agendabarba.example', 'barbearia', 'Barbearia cheia sem responder WhatsApp', 'Cansado de parar o corte pra responder cliente?\nSistema de agenda para barbearia que marca, confirma e cobra sozinho. Teste grátis por 14 dias. Assinatura mensal de R$ 39,90/mês.', 143, 11, 63, 9, 8],
  ['Laudo em Dia', 'laudoemdia.example', 'técnico de segurança do trabalho', 'NR-1 sem virar a noite', 'A fiscalização já começou e a multa chega por funcionário.\nKit de documentos prontos e editáveis para técnico de segurança do trabalho, com checklist passo a passo. Pagamento único de R$ 197.', 78, 8, 34, 12, 3],
  ['Aula Pronta Infantil', 'aulapronta.example', 'plano de aula', 'O bimestre inteiro planejado', 'Domingo de novo montando plano de aula?\n400 planos de aula prontos e editáveis para professora de educação infantil. Acesso vitalício por apenas R$ 27.', 187, 14, 88, 5, 9],
  ['Escala Certa', 'escalacerta.example', 'escala de trabalho', 'Escala do mês em 2 minutos', 'Todo mês a mesma briga por folga?\nGerador de escala de trabalho para loja e restaurante. Avisa quando a escala fere a lei e manda no WhatsApp da equipe. R$ 29,90 por mês.', 69, 5, 22, 4, 3],
  ['Cardápio Vivo', 'cardapiovivo.example', 'cardápio digital', 'Cardápio que vende a sobremesa', 'Seu cardápio em PDF está perdendo venda.\nCardápio digital para lanchonete com foto, adicional e pedido no WhatsApp. Teste grátis. Assinatura mensal de R$ 49,90/mês.', 158, 10, 47, 2, 6],
  ['Sermão Organizado', 'sermao.example', 'esboço de sermão', '300 esboços de sermão', 'Sábado à noite e a mensagem ainda não veio?\nEsboços de sermão prontos em PDF para pastor e líder. Acesso imediato por apenas R$ 19,90.', 131, 6, 27, 1, 1],
  ['Termo Seguro Estética', 'termoseguro.example', 'termo de consentimento estética', 'A cliente reclamou. Cadê o termo assinado?', 'Um processo judicial começa com um papel que faltou.\nModelos de termo de consentimento para clínica de estética, assinados no celular da cliente. Pagamento único de R$ 147.', 54, 5, 19, 7, 2],
  ['Curso Gesso do Zero', 'gessodozero.example', 'gesseiro', 'Aprenda gesso em 30 dias', 'Mais de 4 mil alunos já aprenderam.\nCurso online passo a passo para virar gesseiro e cobrar mais. Aulas em vídeo com certificado. 12x de R$ 19,70 ou R$ 197 à vista.', 176, 12, 71, 4, 12],
  ['Obra na Palma', 'obranapalma.example', 'mestre de obras', 'Diário de obra pelo celular', 'O dono da obra pergunta e você não tem a foto?\nAplicativo de diário de obra: foto, texto e assinatura viram relatório na hora. Cobra todo mês: R$ 34,90 por mês.', 88, 4, 16, 2, 2],
  ['Síndico Tranquilo', 'sindicotranquilo.example', 'síndico', 'Assembleia sem confusão', 'Morador contestou a ata?\nModelos de ata, convocação e advertência para síndico, prontos para imprimir. Por R$ 67.', 62, 3, 14, 1, 1],
  ['Costura com Lucro', 'costuracomlucro.example', 'costureira', 'Quanto cobrar por conserto', 'Cobrar R$ 10 na barra da calça dá prejuízo.\nTabela e planilha pronta de preço para costureira, com moldes digitais de bônus. Só R$ 37.', 47, 4, 12, 3, 1],
  ['Anamnese Digital', 'anamnesedigital.example', 'fisioterapeuta', 'Ficha preenchida antes da consulta', 'Perder 15 minutos da sessão com papel?\nSistema de anamnese para fisioterapeuta: o paciente responde no celular. Teste grátis. R$ 59,90/mês.', 112, 6, 24, 3, 3],
  ['Festa sem Sufoco', 'festasemsufoco.example', 'festa infantil', 'Kit festa para imprimir', '80 temas de festa infantil prontos para imprimir em casa. Arquivos editáveis no Canva por apenas R$ 24,90.', 139, 8, 36, 2, 2],
  ['Pecuária na Ponta do Lápis', 'pecuarialapis.example', 'gado de corte', 'Saiba o lucro de cada boi', 'Você sabe quanto custa engordar um boi?\nPlanilha pronta de gado de corte: peso, trato e lucro por cabeça. Pagamento único de R$ 87.', 73, 3, 11, 0, 1],
  ['Chef de Marmita', 'chefdemarmita.example', 'marmita', 'Marmita fit que vende', 'Curso de marmita congelada: cardápio, validade e rótulo de alimentos. Renda extra em casa por R$ 57.', 103, 9, 33, 5, 8],
  ['MEI sem Multa', 'meisemmulta.example', 'mei', 'Sua declaração atrasada gera multa', 'O prazo termina no fim do mês.\nA gente faz a regularização online do seu MEI. Fale no WhatsApp.', 92, 5, 21, 6, 1],
  ['Reforço em Casa', 'reforcoemcasa.example', 'alfabetização', 'Seu filho lendo em 8 semanas', 'Atividades de alfabetização prontas para imprimir, criadas por professora com 20 anos de experiência. Por R$ 47.', 118, 7, 30, 2, 3],
];
function semear() {
  if (db.prepare('SELECT 1 FROM ads LIMIT 1').get()) return;
  const dia = (d) => Math.floor(Date.now() / 1000) - d * 86400; const hoje = new Date().toISOString();
  const ad = db.prepare("INSERT INTO ads(id,page_id,pagina,categoria,curtidas,avatar,inicio,variacoes,formato,titulo,texto,descricao,botao,link,dominio,img,video,visto_em) VALUES(?,?,?,'',?,'',?,?,?,?,?,'','Saiba mais',?,?,'',?,?)");
  lote(() => {
    L.forEach(([nome, site, busca, titulo, texto, dias, n, vari, novos, videos], i) => {
      for (let k = 0; k < n; k++) {
        const id = `exemplo-${i}-${k}`; const novo = k >= n - novos;
        ad.run(id, 'p' + i, nome, 900 + i * 730, dia(k === 0 ? dias : novo ? 5 + k : Math.max(31, dias - k * 6)), Math.max(1, Math.round((k === 0 ? 0.4 : 0.6 / (n - 1 || 1)) * vari)), k < videos ? 'VIDEO' : 'IMAGE', titulo, k % 3 === 1 ? texto.split('\n').reverse().join('\n') : texto, `https://${site}/`, site, k < videos ? 'exemplo' : '', hoje);
        db.prepare('INSERT INTO ad_termo VALUES(?,?)').run(id, busca);
      }
      db.prepare("INSERT OR IGNORE INTO termos VALUES(?,?,?,'lido',?,?,?)").run(busca, 'exemplo', i, String(n), n, hoje);
      db.prepare('INSERT OR REPLACE INTO paginas VALUES(?,?,?,?,?,?,?,?,?)').run(site, `https://${site}/`, `https://${site}/`, 'ok', titulo, texto.padEnd(i % 3 ? 5000 : 2200, ' '), JSON.stringify(require('./leitura.js').precos(texto)), '', hoje);
    });
  });
  ['Passo o domingo inteiro fazendo orçamento e o cliente nem responde', 'Tenho vergonha de mandar preço por áudio, parece amador', 'Já paguei sistema caro e voltei pro caderno'].forEach((f) => db.prepare('INSERT INTO voz(assunto,frase,link,em) VALUES(?,?,?,?)').run('exemplo', f, '', hoje));
  gravar('perfil', P.limpar({ areas: ['oficio', 'comida', 'beleza'], habilidades: ['ia'], objetivo: 'caixa' }));
  require('./agrupar.js').agrupar();
}
module.exports = { semear };
