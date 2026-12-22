// O que procurar em cada área. Quer cobrir outra? Acrescente uma linha: chave, [nome, palavras separadas por |].
const AREAS = {
  oficio: ['Ofícios e obra', 'eletricista|encanador|pedreiro|mestre de obras|pintor|gesseiro|marceneiro|serralheiro|vidraceiro|marmoraria|soldador|mecânico|oficina mecânica|funilaria|estética automotiva|instalador de ar condicionado|energia solar integrador|cftv|chaveiro|assistência técnica celular|motorista de aplicativo|caminhoneiro|transportadora|piscineiro|jardineiro|dedetização|limpeza pós obra|diarista|drywall|telhado|impermeabilização|topógrafo|costureira|gráfica rápida|comunicação visual'],
  comida: ['Comida', 'confeiteira|bolo no pote|salgados|marmita|restaurante|hamburgueria|pizzaria|açaí|padaria|lanchonete|churrasco|food truck|boas práticas manipulação de alimentos|tabela nutricional|rótulo de alimentos|cardápio digital|ficha técnica|mercadinho|açougue|sorveteria|cafeteria'],
  saude: ['Saúde', 'dentista|clínica médica|fisioterapeuta|nutricionista|psicólogo|psicopedagoga|fonoaudióloga|terapeuta ocupacional|assistente social|enfermagem|cuidador de idosos|farmácia|podóloga|massoterapeuta|terapeuta holística|veterinário|banho e tosa|personal trainer|pilates|prontuário|anamnese|laudo psicológico|vigilância sanitária'],
  beleza: ['Beleza e estética', 'clínica de estética|esteticista|harmonização facial|manicure|nail designer|cabeleireiro|salão de beleza|barbearia|lash designer|design de sobrancelhas|micropigmentação|maquiadora|tatuador|bronzeamento|depilação|termo de consentimento estética'],
  escritorio: ['Escritório e profissão', 'contador|escritório de contabilidade|advogado petição|perito judicial|corretor de imóveis|corretor de seguros|despachante|engenheiro civil|arquiteta|designer de interiores|técnico de segurança do trabalho|bombeiro civil|síndico|condomínio|recursos humanos|departamento pessoal|representante comercial|avaliador de imóveis'],
  burocracia: ['Documento e burocracia', 'mei|imposto de renda|reforma tributária|nota fiscal|abrir empresa|alvará|licença ambiental|resíduos sólidos|nr-1|pgr|empregada doméstica|escala de trabalho|controle de ponto|contrato de aluguel|inventário|pensão alimentícia|aposentadoria|bpc loas|cnh|multas de trânsito|plano de saúde reajuste|usucapião|currículo|lgpd|estatuto associação|prestação de contas'],
  campo: ['Campo', 'produtor rural|pecuária|gado de corte|gado de leite|agrônomo|car rural|itr|granja|apicultura|piscicultura|horta|hidroponia|café produtor|drone agrícola|cavalo|galinha caipira|suinocultura'],
  escola: ['Escola e estudo', 'professora|plano de aula|educação infantil|alfabetização|pei|aee|autismo atividades|tdah|relatório de alunos|coordenadora pedagógica|professor de inglês|reforço escolar|enem|redação|concurso público|oab|tcc|abnt|matemática|creche'],
  casa: ['Casa e família', 'bebê sono|introdução alimentar|desfralde|gestante|noiva|casamento planilha|convite digital|livro infantil personalizado|cardápio semanal|organização da casa|economia doméstica|reforma de casa|planta de casa|decoração|festa infantil|cachorro adestramento'],
  corpo: ['Corpo e bem-estar', 'treino em casa|pilates em casa|corrida planilha|dieta barata|emagrecer|menopausa|diabetes|pressão alta|postura|mobilidade|ansiedade|sono'],
  hobby: ['Hobby e habilidade', 'violão|teclado|inglês|desenho|pesca|crochê|artesanato|sublimação|papelaria criativa|personalizados|orquídeas|suculentas|fotografia|viagem roteiro|motorhome|impressão 3d'],
  fe: ['Fé', 'pregação|esboço de sermão|pastor|ministério infantil|devocional|estudo bíblico|catequese|igreja tesouraria|terço'],
  vendas: ['Vendas e loja', 'loja de roupas|semijoias|revendedora|brechó|loja virtual|shopee vendedor|mercado livre vendedor|tiktok shop|afiliado|instagram para negócios|social media|gestor de tráfego|google meu negócio|fotos de produto|catálogo whatsapp|cobrança pelo whatsapp|crediário'],
};
// Como cada tipo de produto costuma se anunciar.
const FORMATOS = {
  arquivo: 'modelos editáveis|planilha pronta|kit digital|pack de|documentos prontos|contrato pronto|checklist pronto|pronto para imprimir|acesso vitalício|pagamento único|projetos prontos|moldes|apostila digital',
  app: 'gerador de|calculadora|aplicativo para profissionais|orçamento pelo celular|sistema simples para|sem mensalidade|teste grátis app|com inteligência artificial|assinatura mensal|agenda online',
  curso: 'aula gratuita|desafio 21 dias|passo a passo online|método|curso online|mentoria|do zero',
  servico: 'feito para você|consultoria online|regularização online|a gente faz para você',
  fisico: 'frete grátis|pagamento na entrega|envio imediato',
};
const lista = (t) => [...new Set(t.split('|').map((x) => x.trim()).filter(Boolean))];
const palavrasDe = Object.fromEntries(Object.entries(AREAS).map(([k, [, t]]) => [k, lista(t)]));
const deTermo = new Map(Object.entries(palavrasDe).flatMap(([k, l]) => l.map((p) => [p, k])));
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RE = Object.fromEntries(Object.entries(palavrasDe).map(([k, l]) => [k, new RegExp(`(?<![\\p{L}\\d])(${l.map(escapar).join('|')})s?(?![\\p{L}\\d])`, 'giu')]));

// Área da oferta: primeiro o termo que a encontrou, depois a área que mais aparece no texto.
function areaDe(termos, texto) {
  const votos = {};
  for (const t of termos) { const a = deTermo.get(t.replace(/^novo:/, '')); if (a) votos[a] = (votos[a] || 0) + 2; }
  for (const [k, r] of Object.entries(RE)) { const n = (texto.match(r) || []).length; if (n) votos[k] = (votos[k] || 0) + Math.min(n, 4); }
  return Object.entries(votos).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
}
module.exports = { AREAS, FORMATOS, palavrasDe, lista, areaDe };
