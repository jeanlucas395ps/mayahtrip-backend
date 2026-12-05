/**
 * KAN-197: contexto, histórico e boas-vindas da Maya no drawer da viagem
 * (paridade com TripChatController do PHP). Funções puras, sem I/O.
 * A Maya só conversa: nada aqui altera viagem ou roteiro.
 */

export const NAO_INFORMADO = 'Não informado';
export const MAX_HISTORICO = 10;
export const MAX_RESUMO = 5;
export const MAX_CARACTERES_RESUMO = 100;
export const MAX_CARACTERES_MENSAGEM = 2000;
/** Teto de tokens do contexto enviado à OpenAI (como ChatContextWindowService, max_input_tokens). */
export const TETO_TOKENS_CONTEXTO = 10_000;

export type MensagemHistorico = { role: 'user' | 'assistant'; content: string };

export type DadosViagemMaya = {
  titulo: string | null;
  destinos: string[];
  origem: string | null;
  inicio: string | null; // aaaa-mm-dd
  fim: string | null; // aaaa-mm-dd
  duracaoDias: number | null;
  adultos: number | null;
  criancas: number | null;
  orcamento: number | null;
  moeda: string | null;
  estilo: string | null;
  transporte: string | null;
  objetivo: string | null;
  tipo: 'nacional' | 'internacional' | null;
  paradas: string[];
};

export const PLACEHOLDERS = [
  'trip_name',
  'destination',
  'origin',
  'departure_date',
  'return_date',
  'duration_days',
  'purpose',
  'companions',
  'transportation',
  'travel_style',
  'budget',
  'trip_type',
  'conversation_summary',
] as const;
export type Placeholder = (typeof PLACEHOLDERS)[number];

/** aaaa-mm-dd → dd/mm/aaaa (como formatDateToBrazilian do PHP). */
export function dataBr(iso: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : NAO_INFORMADO;
}

export function duracaoEmDias(dados: Pick<DadosViagemMaya, 'inicio' | 'fim' | 'duracaoDias'>): number | null {
  if (dados.inicio && dados.fim) {
    const ms = Date.parse(`${dados.fim}T00:00:00Z`) - Date.parse(`${dados.inicio}T00:00:00Z`);
    if (Number.isFinite(ms) && ms >= 0) return Math.round(ms / 86_400_000) + 1;
  }
  return dados.duracaoDias && dados.duracaoDias > 0 ? dados.duracaoDias : null;
}

export function companhia(adultos: number | null, criancas: number | null): string {
  const a = Number(adultos) || 0;
  const c = Number(criancas) || 0;
  if (a + c <= 0) return NAO_INFORMADO;
  const partes = [`${a} ${a === 1 ? 'adulto' : 'adultos'}`];
  if (c > 0) partes.push(`${c} ${c === 1 ? 'criança' : 'crianças'}`);
  return `${partes.join(' e ')} (${a + c} ${a + c === 1 ? 'pessoa' : 'pessoas'} no total)`;
}

export function orcamentoComMoeda(valor: number | null, moeda: string | null): string {
  if (valor === null || valor === undefined || !Number.isFinite(Number(valor)) || !moeda) return NAO_INFORMADO;
  try {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moeda.trim().toUpperCase() }).format(Number(valor));
  } catch {
    return `${Number(valor).toFixed(2)} ${moeda}`;
  }
}

/** generateConversationSummary do PHP: últimas 5, 100 caracteres cada. */
export function resumoConversa(historico: MensagemHistorico[]): string {
  if (historico.length === 0) return 'Esta é a primeira mensagem da conversa.';
  const linhas = historico.slice(-MAX_RESUMO).map((m) => {
    const quem = m.role === 'user' ? 'Usuário' : 'Maya';
    return `- ${quem}: ${m.content.slice(0, MAX_CARACTERES_RESUMO)}...`;
  });
  return ['Resumo da conversa recente:', ...linhas].join('\n');
}

export function valoresDosPlaceholders(dados: DadosViagemMaya, resumo: string): Record<Placeholder, string> {
  const ou = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? '' : String(v).trim();
    return s || NAO_INFORMADO;
  };
  return {
    trip_name: ou(dados.titulo),
    destination: ou(dados.destinos.join(', ')),
    origin: ou(dados.origem),
    departure_date: dataBr(dados.inicio),
    return_date: dataBr(dados.fim),
    duration_days: ou(duracaoEmDias(dados)),
    purpose: ou(dados.objetivo),
    companions: companhia(dados.adultos, dados.criancas),
    transportation: ou(dados.transporte),
    travel_style: ou(dados.estilo),
    budget: orcamentoComMoeda(dados.orcamento, dados.moeda),
    trip_type: ou(dados.tipo),
    conversation_summary: resumo,
  };
}

export function temPlaceholders(template: string): boolean {
  return PLACEHOLDERS.some((p) => template.includes(`{${p}}`));
}

export function substituirPlaceholders(template: string, valores: Record<Placeholder, string>): string {
  return PLACEHOLDERS.reduce((texto, p) => texto.split(`{${p}}`).join(valores[p]), template);
}

/** Bloco «INFORMAÇÕES DA VIAGEM» com os mesmos campos do prompt do PHP. */
export function blocoDaViagem(valores: Record<Placeholder, string>, paradas: string[]): string {
  return [
    'INFORMAÇÕES DA VIAGEM (somente leitura; você não altera viagem nem roteiro):',
    `- Nome da viagem: ${valores.trip_name}`,
    `- Destino: ${valores.destination}`,
    `- Origem: ${valores.origin}`,
    `- Data de ida: ${valores.departure_date}`,
    `- Data de volta: ${valores.return_date}`,
    `- Duração: ${valores.duration_days === NAO_INFORMADO ? NAO_INFORMADO : `${valores.duration_days} dias`}`,
    `- Objetivo: ${valores.purpose}`,
    `- Companhia: ${valores.companions}`,
    `- Transporte: ${valores.transportation}`,
    `- Estilo de viagem: ${valores.travel_style}`,
    `- Orçamento: ${valores.budget}`,
    `- Tipo: ${valores.trip_type}`,
    paradas.length > 0 ? `- Paradas do roteiro: ${paradas.join('; ')}` : '- Roteiro ainda sem paradas.',
    '',
    'RESUMO DA CONVERSA:',
    valores.conversation_summary,
  ].join('\n');
}

const IDIOMAS: Record<string, string> = {
  'pt-BR': 'português do Brasil',
  en: 'inglês (English)',
  es: 'espanhol (Español)',
};

export function instrucaoIdioma(locale: string | null | undefined): string {
  const chave = (locale ?? '').trim();
  const idioma = IDIOMAS[chave] ?? IDIOMAS[chave.split(/[-_]/)[0]] ?? IDIOMAS['pt-BR'];
  return `IDIOMA: responda sempre em ${idioma}, o idioma da interface do usuário, mesmo que os dados acima estejam em outro idioma.`;
}

/**
 * System prompt: prompt do agente (placeholders do PHP substituídos, se houver)
 * + bloco da viagem (se o prompt não tiver placeholders) + instrução de idioma.
 */
export function montarSystemPrompt(
  promptAgente: string,
  dados: DadosViagemMaya | null,
  historico: MensagemHistorico[],
  locale: string | null | undefined,
): string {
  const resumo = resumoConversa(historico);
  const partes: string[] = [];
  if (dados) {
    const valores = valoresDosPlaceholders(dados, resumo);
    if (temPlaceholders(promptAgente)) {
      partes.push(substituirPlaceholders(promptAgente, valores));
      if (dados.paradas.length > 0) partes.push(`Paradas do roteiro: ${dados.paradas.join('; ')}`);
    } else {
      partes.push(promptAgente, blocoDaViagem(valores, dados.paradas));
    }
  } else {
    partes.push(promptAgente, `RESUMO DA CONVERSA:\n${resumo}`);
  }
  partes.push(instrucaoIdioma(locale));
  return partes.filter((p) => p.trim()).join('\n\n');
}

export function estimarTokens(texto: string): number {
  return Math.ceil(texto.length / 4);
}

/**
 * Histórico recente (no máx. 10) sem a mensagem atual, cortando o mais antigo
 * até system + histórico + atual caberem no teto (AC-D1).
 */
export function historicoNoTeto(
  system: string,
  historico: MensagemHistorico[],
  atual: string,
  teto = TETO_TOKENS_CONTEXTO,
): MensagemHistorico[] {
  const recente = historico.slice(-MAX_HISTORICO);
  let total = estimarTokens(system) + estimarTokens(atual) + recente.reduce((s, m) => s + estimarTokens(m.content), 0);
  let inicio = 0;
  while (total > teto && inicio < recente.length) {
    total -= estimarTokens(recente[inicio].content);
    inicio += 1;
  }
  return recente.slice(inicio);
}

const BOAS_VINDAS: Record<string, (nome: string) => string> = {
  'pt-BR': (nome) =>
    [
      'Olá! Que legal que sua viagem está saindo do papel! 🎉',
      '',
      'Eu sou a Maya e serei sua parceira nessa viagem...😊',
      '',
      'Posso te ajudar com:',
      '• Atividades e atrações',
      '• Recomendações de restaurantes',
      '• Dicas de transporte',
      '• Mais informações sobre o destino',
      '',
      `Conte comigo${nome ? `, ${nome}` : ''}!`,
    ].join('\n'),
  en: (nome) =>
    [
      "Hi! How great that your trip is getting off the ground! 🎉",
      '',
      "I'm Maya and I'll be your partner on this trip...😊",
      '',
      'I can help you with:',
      '• Activities and attractions',
      '• Restaurant recommendations',
      '• Transportation tips',
      '• More information about the destination',
      '',
      `Count on me${nome ? `, ${nome}` : ''}!`,
    ].join('\n'),
  es: (nome) =>
    [
      '¡Hola! ¡Qué bueno que tu viaje está saliendo del papel! 🎉',
      '',
      'Soy Maya y seré tu compañera en este viaje...😊',
      '',
      'Puedo ayudarte con:',
      '• Actividades y atracciones',
      '• Recomendaciones de restaurantes',
      '• Consejos de transporte',
      '• Más información sobre el destino',
      '',
      `¡Cuenta conmigo${nome ? `, ${nome}` : ''}!`,
    ].join('\n'),
};

export function primeiroNome(nome: string | null | undefined): string {
  return (nome ?? '').trim().split(/\s+/)[0] ?? '';
}

/** generateWelcomeMessage do PHP, traduzida, sem prometer edição da viagem (regra do Jean). */
export function boasVindas(locale: string | null | undefined, nome: string | null | undefined): string {
  const chave = (locale ?? '').trim();
  const fn = BOAS_VINDAS[chave] ?? BOAS_VINDAS[chave.split(/[-_]/)[0]] ?? BOAS_VINDAS['pt-BR'];
  return fn(primeiroNome(nome));
}
