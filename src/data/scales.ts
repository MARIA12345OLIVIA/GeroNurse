import { EducationLevel } from '../types/geriatria';

export const EDUCATION_LABELS: Record<EducationLevel, string> = {
  analfabeto: 'Analfabeto (0 anos)',
  '1-4': '1 a 4 anos de estudo',
  '5-8': '5 a 8 anos de estudo',
  '9-11': '9 a 11 anos de estudo',
  '>11': 'Mais de 11 anos de estudo',
};

// Brucki et al. (2003) - Recomendações para o uso do Mini-Exame do Estado Mental no Brasil
export const MEEM_CUTOFFS: Record<EducationLevel, number> = {
  analfabeto: 20,
  '1-4': 25,
  '5-8': 26.5,
  '9-11': 28,
  '>11': 29,
};

export interface KatzItem {
  id: string;
  label: string;
  independentDesc: string;
  dependentDesc: string;
}

export const KATZ_ITEMS: KatzItem[] = [
  {
    id: 'banho',
    label: 'Banho',
    independentDesc: 'Não recebe ajuda ou recebe ajuda somente para lavar uma parte do corpo (ex: costas ou perna).',
    dependentDesc: 'Recebe ajuda para lavar mais de uma parte do corpo ou não toma banho sozinho.',
  },
  {
    id: 'vestir',
    label: 'Vestir-se',
    independentDesc: 'Pega as roupas no armário e veste-se sem ajuda (pode receber ajuda apenas para amarrar sapatos).',
    dependentDesc: 'Recebe ajuda para pegar as roupas ou vestir-se, ou permanece parcial/totalmente despido.',
  },
  {
    id: 'higiene',
    label: 'Uso do banheiro / Higiene pessoal',
    independentDesc: 'Vai ao banheiro, higieniza-se e arruma as roupas sem ajuda (pode usar bengala/andador).',
    dependentDesc: 'Recebe ajuda para ir ao banheiro, higienizar-se ou utiliza comadre/papagaio.',
  },
  {
    id: 'transferencia',
    label: 'Transferência (cama / cadeira)',
    independentDesc: 'Deita-se e levanta-se da cama ou cadeira sem ajuda (pode utilizar apoio mecânico).',
    dependentDesc: 'Recebe ajuda de terceiros para deitar/levantar ou permanece restrito ao leito.',
  },
  {
    id: 'continencia',
    label: 'Continência esfincteriana',
    independentDesc: 'Controla completamente micção e evacuação sem episódios de incontinência.',
    dependentDesc: 'Incontinência urinária ou fecal parcial/total, ou uso de sonda/fralda por perda de controle.',
  },
  {
    id: 'alimentacao',
    label: 'Alimentação',
    independentDesc: 'Leva a comida do prato à boca sem ajuda (cortar carne/passar manteiga não pontua dependência).',
    dependentDesc: 'Recebe ajuda para alimentar-se, não se alimenta ou utiliza dieta enteral/parenteral.',
  },
];

export interface LawtonItem {
  id: string;
  label: string;
  options: { value: number; label: string }[];
}

export const LAWTON_ITEMS: LawtonItem[] = [
  {
    id: 'telefone',
    label: 'Uso do telefone',
    options: [
      { value: 3, label: 'Capaz de discar e atender sem ajuda' },
      { value: 2, label: 'Capaz de atender ou ligar apenas para números conhecidos' },
      { value: 1, label: 'Incapaz de usar o telefone' },
    ],
  },
  {
    id: 'transporte',
    label: 'Locomoção / Viagens',
    options: [
      { value: 3, label: 'Viaja sozinho em transporte público ou dirige' },
      { value: 2, label: 'Viaja apenas acompanhado ou por táxi/aplicativo com auxílio' },
      { value: 1, label: 'Não viaja ou necessita de ambulância/transporte adaptado' },
    ],
  },
  {
    id: 'compras',
    label: 'Realização de compras',
    options: [
      { value: 3, label: 'Realiza todas as compras necessárias sem ajuda' },
      { value: 2, label: 'Realiza pequenas compras se acompanhado' },
      { value: 1, label: 'Incapaz de fazer qualquer compra' },
    ],
  },
  {
    id: 'refeicoes',
    label: 'Preparo de refeições',
    options: [
      { value: 3, label: 'Planeja e cozinha as próprias refeições adequadamente' },
      { value: 2, label: 'Prepara pequenas refeições ou aquece alimentos prontos' },
      { value: 1, label: 'Necessita que preparem e sirvam suas refeições' },
    ],
  },
  {
    id: 'domesticas',
    label: 'Tarefas domésticas',
    options: [
      { value: 3, label: 'Cuida da casa sozinho ou com ajuda eventual para tarefas pesadas' },
      { value: 2, label: 'Realiza apenas tarefas leves (lavar louça, arrumar cama)' },
      { value: 1, label: 'Não participa de nenhuma tarefa doméstica' },
    ],
  },
  {
    id: 'medicacao',
    label: 'Controle e uso de medicações',
    options: [
      { value: 3, label: 'Toma os medicamentos na dose e horário corretos sem ajuda' },
      { value: 2, label: 'Toma corretamente se alguém separar/lembrar os horários' },
      { value: 1, label: 'Incapaz de gerenciar suas medicações' },
    ],
  },
  {
    id: 'financas',
    label: 'Manuseio de dinheiro / Finanças',
    options: [
      { value: 3, label: 'Administra orçamento, pagamentos e banco de forma independente' },
      { value: 2, label: 'Realiza pequenos gastos diários, mas precisa de ajuda no banco/contas' },
      { value: 1, label: 'Incapaz de manusear dinheiro' },
    ],
  },
];

export interface MeemDomain {
  id: string;
  label: string;
  max: number;
  instruction: string;
}

export const MEEM_DOMAINS: MeemDomain[] = [
  {
    id: 'orientacao_temporal',
    label: 'Orientação Temporal',
    max: 5,
    instruction: 'Ano, estação do ano, mês, dia do mês e dia da semana (1 ponto cada).',
  },
  {
    id: 'orientacao_espacial',
    label: 'Orientação Espacial',
    max: 5,
    instruction: 'Estado, cidade, bairro/rua aproximada, local específico (UBS/hospital) e andar/sala (1 ponto cada).',
  },
  {
    id: 'registro',
    label: 'Memória Imediata (Registro)',
    max: 3,
    instruction: 'Repetir 3 palavras não relacionadas (ex: Vaso, Carro, Tijolo) — 1 ponto por palavra na 1ª tentativa.',
  },
  {
    id: 'calculo',
    label: 'Atenção e Cálculo',
    max: 5,
    instruction: 'Série de 7 (100 - 7 sucessivo: 93, 86, 79, 72, 65) ou soletrar "MUNDO" ao contrário (1 ponto por acerto).',
  },
  {
    id: 'evocacao',
    label: 'Memória de Evocação',
    max: 3,
    instruction: 'Recordar as 3 palavras repetidas anteriormente após distração (1 ponto cada).',
  },
  {
    id: 'linguagem',
    label: 'Linguagem e Compreensão',
    max: 8,
    instruction: 'Nomear relógio e caneta (2), repetir frase "Nem aqui, nem ali, nem lá" (1), comando 3 estágios (3), ler e obedecer "Feche os olhos" (1), escrever frase (1).',
  },
  {
    id: 'praxia',
    label: 'Praxia Construtiva (Pentágonos)',
    max: 1,
    instruction: 'Copiar desenho de dois pentágonos intersecionados formando um losango (1 ponto se completo).',
  },
];

export interface EdgItem {
  id: string;
  question: string;
  riskAnswer: 'sim' | 'nao';
}

export const EDG15_ITEMS: EdgItem[] = [
  { id: 'edg1', question: '1. Está satisfeito(a) com sua vida?', riskAnswer: 'nao' },
  { id: 'edg2', question: '2. Abandonou muitas de suas atividades e interesses?', riskAnswer: 'sim' },
  { id: 'edg3', question: '3. Sente que sua vida está vazia?', riskAnswer: 'sim' },
  { id: 'edg4', question: '4. Aborrece-se com frequência?', riskAnswer: 'sim' },
  { id: 'edg5', question: '5. Sente-se de bom humor a maior parte do tempo?', riskAnswer: 'nao' },
  { id: 'edg6', question: '6. Teme que algum mal lhe vá acontecer?', riskAnswer: 'sim' },
  { id: 'edg7', question: '7. Sente-se feliz a maior parte do tempo?', riskAnswer: 'nao' },
  { id: 'edg8', question: '8. Sente que sua situação não tem saída / desamparo?', riskAnswer: 'sim' },
  { id: 'edg9', question: '9. Prefere ficar em casa a sair e fazer coisas novas?', riskAnswer: 'sim' },
  { id: 'edg10', question: '10. Sente que tem mais problemas de memória do que a maioria?', riskAnswer: 'sim' },
  { id: 'edg11', question: '11. Acha maravilhoso estar vivo(a) agora?', riskAnswer: 'nao' },
  { id: 'edg12', question: '12. Sente-se inútil nas atuais circunstâncias?', riskAnswer: 'sim' },
  { id: 'edg13', question: '13. Sente-se cheio(a) de energia?', riskAnswer: 'nao' },
  { id: 'edg14', question: '14. Acha que sua situação é sem esperança?', riskAnswer: 'sim' },
  { id: 'edg15', question: '15. Sente que a maioria das pessoas está melhor que você?', riskAnswer: 'sim' },
];

export interface MorseCriterion {
  id: string;
  label: string;
  options: { value: number; label: string }[];
}

export const MORSE_CRITERIA: MorseCriterion[] = [
  {
    id: 'historico_quedas',
    label: 'Histórico de quedas (últimos 3 meses)',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 25, label: 'Sim (25 pts)' },
    ],
  },
  {
    id: 'diagnostico_secundario',
    label: 'Diagnóstico secundário (2 ou mais comorbidades)',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 15, label: 'Sim (15 pts)' },
    ],
  },
  {
    id: 'auxilio_deambulacao',
    label: 'Auxílio na deambulação',
    options: [
      { value: 0, label: 'Nenhum / Acamado / Auxílio de profissional (0 pts)' },
      { value: 15, label: 'Bengala / Muleta / Andador (15 pts)' },
      { value: 30, label: 'Apoia-se nos móveis / paredes (30 pts)' },
    ],
  },
  {
    id: 'terapia_iv',
    label: 'Terapia endovenosa / Dispositivo salinizado',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 20, label: 'Sim (20 pts)' },
    ],
  },
  {
    id: 'marcha',
    label: 'Padrão de marcha',
    options: [
      { value: 0, label: 'Normal / Acamado / Imóvel (0 pts)' },
      { value: 10, label: 'Fraca / Passos curtos ou arrastados (10 pts)' },
      { value: 20, label: 'Comprometida / Cambaleante (20 pts)' },
    ],
  },
  {
    id: 'estado_mental',
    label: 'Estado mental / Autopercepção das limitações',
    options: [
      { value: 0, label: 'Orientado quanto à própria capacidade (0 pts)' },
      { value: 15, label: 'Superestima capacidade / Esquece limitações (15 pts)' },
    ],
  },
];

export interface IvcfQuestion {
  id: string;
  block: string;
  question: string;
  options: { value: number; label: string }[];
}

export const IVCF20_QUESTIONS: IvcfQuestion[] = [
  {
    id: 'q1_idade',
    block: 'Idade',
    question: '1. Qual é a idade da pessoa idosa?',
    options: [
      { value: 0, label: '60 a 74 anos (0 pts)' },
      { value: 1, label: '75 a 84 anos (1 pt)' },
      { value: 3, label: '85 anos ou mais (3 pts)' },
    ],
  },
  {
    id: 'q2_autopercepcao',
    block: 'Autopercepção da Saúde',
    question: '2. Em geral, comparando com outras pessoas de sua idade, como avalia sua saúde?',
    options: [
      { value: 0, label: 'Excelente, muito boa ou boa (0 pts)' },
      { value: 1, label: 'Regular ou ruim (1 pt)' },
    ],
  },
  {
    id: 'q3_compras',
    block: 'AVD Instrumental (máx. 4 pts no bloco)',
    question: '3. Por causa da sua saúde ou condição física, deixou de fazer compras?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 4, label: 'Sim (4 pts)' },
    ],
  },
  {
    id: 'q4_dinheiro',
    block: 'AVD Instrumental (máx. 4 pts no bloco)',
    question: '4. Deixou de controlar seu dinheiro, gastos ou pagar as contas de sua casa?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 4, label: 'Sim (4 pts)' },
    ],
  },
  {
    id: 'q5_domesticos',
    block: 'AVD Instrumental (máx. 4 pts no bloco)',
    question: '5. Deixou de realizar pequenos trabalhos domésticos (lavar louça, arrumar casa)?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 4, label: 'Sim (4 pts)' },
    ],
  },
  {
    id: 'q6_banho',
    block: 'AVD Básica',
    question: '6. Por causa da saúde, deixou de tomar banho sozinho(a)?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 6, label: 'Sim (6 pts)' },
    ],
  },
  {
    id: 'q7_esquecimento',
    block: 'Cognição',
    question: '7. Algum familiar ou amigo falou que você está ficando esquecido(a)?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 1, label: 'Sim (1 pt)' },
    ],
  },
  {
    id: 'q8_piora_memoria',
    block: 'Cognição',
    question: '8. Este esquecimento está piorando nos últimos meses?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 1, label: 'Sim (1 pt)' },
    ],
  },
  {
    id: 'q9_impede_cotidiano',
    block: 'Cognição',
    question: '9. Este esquecimento está impedindo a realização de alguma atividade do cotidiano?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim (2 pts)' },
    ],
  },
  {
    id: 'q10_tristeza',
    block: 'Humor',
    question: '10. No último mês, ficou com desânimo, tristeza ou desesperança?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim (2 pts)' },
    ],
  },
  {
    id: 'q11_anedonia',
    block: 'Humor',
    question: '11. No último mês, perdeu o interesse ou prazer em atividades anteriormente prazerosas?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim (2 pts)' },
    ],
  },
  {
    id: 'q12_alcance',
    block: 'Mobilidade — Alcance e Preensão',
    question: '12. É incapaz de elevar os braços acima do nível do ombro?',
    options: [
      { value: 0, label: 'Não / Capaz (0 pts)' },
      { value: 1, label: 'Sim / Incapaz (1 pt)' },
    ],
  },
  {
    id: 'q13_pinca',
    block: 'Mobilidade — Alcance e Preensão',
    question: '13. É incapaz de manusear ou segurar pequenos objetos?',
    options: [
      { value: 0, label: 'Não / Capaz (0 pts)' },
      { value: 1, label: 'Sim / Incapaz (1 pt)' },
    ],
  },
  {
    id: 'q14_sarcopenia_nutri',
    block: 'Mobilidade — Capacidade Aeróbica/Muscular',
    question: '14. Apresenta perda de peso não intencional (>4,5 kg ou >5% no último ano), IMC <22, panturrilha <31 cm ou marcha 4m >5s?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim, um ou mais critérios (2 pts)' },
    ],
  },
  {
    id: 'q15_marcha',
    block: 'Mobilidade — Marcha',
    question: '15. Tem dificuldade para caminhar capaz de impedir a realização de alguma atividade do cotidiano?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim (2 pts)' },
    ],
  },
  {
    id: 'q16_quedas',
    block: 'Mobilidade — Quedas',
    question: '16. Teve duas ou mais quedas no último ano?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim (2 pts)' },
    ],
  },
  {
    id: 'q17_continencia',
    block: 'Mobilidade — Continência',
    question: '17. Perde urina ou fezes, sem querer, em algum momento?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim (2 pts)' },
    ],
  },
  {
    id: 'q18_visao',
    block: 'Comunicação',
    question: '18. Tem problemas de visão capazes de impedir a realização de alguma atividade do cotidiano?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim (2 pts)' },
    ],
  },
  {
    id: 'q19_audicao',
    block: 'Comunicação',
    question: '19. Tem problemas de audição capazes de impedir a realização de alguma atividade do cotidiano?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 2, label: 'Sim (2 pts)' },
    ],
  },
  {
    id: 'q20_comorbidades',
    block: 'Comorbidades Múltiplas (máx. 4 pts)',
    question: '20. Apresenta 5+ doenças crônicas, OU usa regularmente 5+ medicamentos diferentes, OU teve internação nos últimos 6 meses?',
    options: [
      { value: 0, label: 'Não (0 pts)' },
      { value: 4, label: 'Sim, um ou mais critérios (4 pts)' },
    ],
  },
];

export interface MansfItem {
  id: string;
  label: string;
  options: { value: number; label: string }[];
}

export const MANSF_ITEMS: MansfItem[] = [
  {
    id: 'ingestao',
    label: 'A. Diminuição da ingesta alimentar nos últimos 3 meses (perda de apetite, problemas digestivos ou deglutição)',
    options: [
      { value: 0, label: 'Diminuição grave da ingesta (0 pts)' },
      { value: 1, label: 'Diminuição moderada da ingesta (1 pt)' },
      { value: 2, label: 'Sem diminuição da ingesta (2 pts)' },
    ],
  },
  {
    id: 'perda_peso',
    label: 'B. Perda de peso nos últimos 3 meses',
    options: [
      { value: 0, label: 'Superior a 3 kg (0 pts)' },
      { value: 1, label: 'Não sabe informar (1 pt)' },
      { value: 2, label: 'Entre 1 e 3 kg (2 pts)' },
      { value: 3, label: 'Sem perda de peso (3 pts)' },
    ],
  },
  {
    id: 'mobilidade',
    label: 'C. Mobilidade',
    options: [
      { value: 0, label: 'Restrito ao leito ou à cadeira de rodas (0 pts)' },
      { value: 1, label: 'Deambula dentro de casa, mas não sai (1 pt)' },
      { value: 2, label: 'Deambula normalmente fora de casa (2 pts)' },
    ],
  },
  {
    id: 'estresse',
    label: 'D. Passou por estresse psicológico ou doença aguda nos últimos 3 meses',
    options: [
      { value: 0, label: 'Sim (0 pts)' },
      { value: 2, label: 'Não (2 pts)' },
    ],
  },
  {
    id: 'neuropsico',
    label: 'E. Problemas neuropsicológicos',
    options: [
      { value: 0, label: 'Demência ou depressão graves (0 pts)' },
      { value: 1, label: 'Demência leve (1 pt)' },
      { value: 2, label: 'Sem problemas neuropsicológicos (2 pts)' },
    ],
  },
  {
    id: 'imc_cp',
    label: 'F. Índice de Massa Corporal (IMC) ou Circunferência da Panturrilha (CP)',
    options: [
      { value: 0, label: 'IMC < 19 (ou CP < 31 cm se sem IMC) (0 pts)' },
      { value: 1, label: 'IMC 19 a < 21 (1 pt)' },
      { value: 2, label: 'IMC 21 a < 23 (2 pts)' },
      { value: 3, label: 'IMC ≥ 23 (ou CP ≥ 31 cm se sem IMC) (3 pts)' },
    ],
  },
];

export interface BradenCriterion {
  id: string;
  label: string;
  options: { value: number; label: string }[];
}

export const BRADEN_CRITERIA: BradenCriterion[] = [
  {
    id: 'percepcao',
    label: 'Percepção Sensorial',
    options: [
      { value: 1, label: '1 · Totalmente limitado' },
      { value: 2, label: '2 · Muito limitado' },
      { value: 3, label: '3 · Levemente limitado' },
      { value: 4, label: '4 · Nenhuma limitação' },
    ],
  },
  {
    id: 'umidade',
    label: 'Umidade da Pele',
    options: [
      { value: 1, label: '1 · Completamente molhada' },
      { value: 2, label: '2 · Muito molhada' },
      { value: 3, label: '3 · Ocasionalmente molhada' },
      { value: 4, label: '4 · Raramente molhada' },
    ],
  },
  {
    id: 'atividade',
    label: 'Atividade',
    options: [
      { value: 1, label: '1 · Acamado' },
      { value: 2, label: '2 · Confinado à cadeira' },
      { value: 3, label: '3 · Anda ocasionalmente' },
      { value: 4, label: '4 · Anda frequentemente' },
    ],
  },
  {
    id: 'mobilidade',
    label: 'Mobilidade',
    options: [
      { value: 1, label: '1 · Totalmente imóvel' },
      { value: 2, label: '2 · Bastante limitado' },
      { value: 3, label: '3 · Levemente limitado' },
      { value: 4, label: '4 · Não apresenta limitações' },
    ],
  },
  {
    id: 'nutricao',
    label: 'Nutrição',
    options: [
      { value: 1, label: '1 · Muito pobre' },
      { value: 2, label: '2 · Provavelmente inadequada' },
      { value: 3, label: '3 · Adequada' },
      { value: 4, label: '4 · Excelente' },
    ],
  },
  {
    id: 'friccao',
    label: 'Fricção e Cisalhamento',
    options: [
      { value: 1, label: '1 · Problema (requer assistência máxima)' },
      { value: 2, label: '2 · Problema em potencial' },
      { value: 3, label: '3 · Nenhum problema' },
    ],
  },
];

export const ZARIT7_QUESTIONS: { id: string; question: string }[] = [
  { id: 'z1', question: '1. Sente que não tem tempo suficiente para si mesmo(a) por cuidar do familiar?' },
  { id: 'z2', question: '2. Sente-se estressado(a) entre o cuidado e outras responsabilidades familiares/trabalho?' },
  { id: 'z3', question: '3. Sente-se esgotado(a) ou sem energia ao lidar com o familiar idoso?' },
  { id: 'z4', question: '4. Sente que sua própria saúde foi prejudicada por causa do cuidado?' },
  { id: 'z5', question: '5. Sente que não tem privacidade suficiente por causa do cuidado?' },
  { id: 'z6', question: '6. Sente que sua vida social foi prejudicada pelo papel de cuidador?' },
  { id: 'z7', question: '7. Sente que perdeu o controle de sua vida desde a condição de saúde do idoso?' },
];

export const ZARIT_OPTIONS = [
  { value: 0, label: 'Nunca (0)' },
  { value: 1, label: 'Raramente (1)' },
  { value: 2, label: 'Às vezes (2)' },
  { value: 3, label: 'Frequentemente (3)' },
  { value: 4, label: 'Quase sempre (4)' },
];

export interface BeersCriterion {
  id: string;
  drugClass: string;
  examples: string[];
  risk: string;
  recommendation: string;
  evidenceStrength: string;
}

export const BEERS_2023_CRITERIA: BeersCriterion[] = [
  {
    id: 'benzodiazepinicos',
    drugClass: 'Benzodiazepínicos e Hipnóticos Z',
    examples: ['Clonazepam', 'Diazepam', 'Alprazolam', 'Lorazepam', 'Bromazepam', 'Zolpidem'],
    risk: 'Aumento acentuado de quedas, fraturas de quadril, delirium, comprometimento cognitivo e acidentes.',
    recommendation: 'Evitar uso crônico. Discutir desmame gradual (tapering) e higiene do sono / TCC-I.',
    evidenceStrength: 'Forte · Qualidade Moderada (AGS Beers 2023)',
  },
  {
    id: 'aines',
    drugClass: 'Anti-inflamatórios Não Esteroidais (AINEs) Sistêmicos',
    examples: ['Diclofenaco', 'Ibuprofeno', 'Naproxeno', 'Cetoprofeno', 'Meloxicam', 'Nimesulida'],
    risk: 'Sangramento gastrointestinal, úlcera péptica, lesão renal aguda e descompensação de IC/HAS.',
    recommendation: 'Evitar uso crônico. Preferir medidas não farmacológicas, analgesia tópica ou paracetamol em dose segura.',
    evidenceStrength: 'Forte · Qualidade Moderada (AGS Beers 2023)',
  },
  {
    id: 'anticolinergicos',
    drugClass: 'Anticolinérgicos Fortes e Antihistamínicos 1ª Geração',
    examples: ['Amitriptilina', 'Prometazina', 'Hidroxizina', 'Clorfeniramina', 'Oxibutinina', 'Biperideno', 'Ciclobenzaprina'],
    risk: 'Confusão mental, delirium, boca seca, constipação grave, retenção urinária e taquicardia.',
    recommendation: 'Evitar ou substituir por alternativas sem carga anticolinérgica (ex: ISRS para humor, loratadina para alergia).',
    evidenceStrength: 'Forte · Alta Qualidade (AGS Beers 2023)',
  },
  {
    id: 'ibp_cronico',
    drugClass: 'Inibidores da Bomba de Prótons (> 8 semanas)',
    examples: ['Omeprazol', 'Pantoprazol', 'Esomeprazol', 'Lansoprazol'],
    risk: 'Infecção por C. difficile, pneumonia, perda de massa óssea/fraturas e hipomagnesemia/B12.',
    recommendation: 'Reavaliar indicação após 8 semanas; desprescrever se não houver esofagite erosiva, Barrett ou uso de AINE/corticóide contínuo.',
    evidenceStrength: 'Forte · Alta Qualidade (AGS Beers 2023)',
  },
  {
    id: 'sulfonilureias',
    drugClass: 'Sulfonilureias de Longa Duração',
    examples: ['Glibenclamida', 'Glimepirida', 'Clorpropamida'],
    risk: 'Hipoglicemia prolongada e grave em idosos (muitas vezes manifestada como confusão ou queda).',
    recommendation: 'Evitar glibenclamida/glimepirida; discutir ajuste de metas glicêmicas (HbA1c 7,5–8,5% em frágeis).',
    evidenceStrength: 'Forte · Alta Qualidade (AGS Beers 2023)',
  },
  {
    id: 'antipsicoticos',
    drugClass: 'Antipsicóticos em Sintomas Comportamentais de Demência',
    examples: ['Haloperidol', 'Risperidona', 'Quetiapina', 'Olanzapina'],
    risk: 'Aumento de risco de AVC, declínio cognitivo acelerado, parkinsonismo e mortalidade em demência.',
    recommendation: 'Reservar apenas para psicose/agitação grave com risco iminente após falha de manejo não farmacológico.',
    evidenceStrength: 'Forte · Alta Qualidade (AGS Beers 2023)',
  },
  {
    id: 'anti_hipertensivos_centrais',
    drugClass: 'Alfa-agonistas Centrais / Bloqueadores Alfa-1 para HAS',
    examples: ['Metildopa', 'Clonidina', 'Doxazosina', 'Prazosina'],
    risk: 'Hipotensão ortostática grave, síncope, bradicardia e efeitos no SNC.',
    recommendation: 'Evitar como anti-hipertensivo de rotina no idoso.',
    evidenceStrength: 'Forte · Qualidade Baixa-Moderada (AGS Beers 2023)',
  },
];

export const COMMON_COMORBIDITIES = [
  'Hipertensão Arterial Sistêmica (HAS)',
  'Diabetes Mellitus Tipo 2',
  'Osteoartrite / Lombalgia crônica',
  'Osteoporose',
  'Doença Renal Crônica',
  'Insuficiência Cardíaca',
  'DPOC / Asma',
  'Demência / Comprometimento Cognitivo',
  'Depressão / Ansiedade',
  'Incontinência Urinária',
  'Déficit Visual / Catarata',
  'Déficit Auditivo / Presbiacusia',
];

export const INTERDISCIPLINARY_REFERRALS = [
  'Médico Geriatra / MFC (Revisão clínica e desprescrição)',
  'Fisioterapeuta (Treino de marcha, equilíbrio e força)',
  'Nutricionista (Suporte proteico-calórico / Sarcopenia)',
  'Fonoaudiólogo (Avaliação de disfagia e comunicação)',
  'Terapeuta Ocupacional (Adaptação domiciliar e AVDs)',
  'Psicólogo / Grupo de Apoio (Saúde mental e cuidador)',
  'Serviço Social / CRAS (Rede de proteção e benefícios)',
  'Odontologista (Saúde bucal e adaptação de prótese)',
];
