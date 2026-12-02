import {
  BEERS_2023_CRITERIA,
  BRADEN_CRITERIA,
  EDG15_ITEMS,
  EDUCATION_LABELS,
  IVCF20_QUESTIONS,
  KATZ_ITEMS,
  LAWTON_ITEMS,
  MANSF_ITEMS,
  MEEM_CUTOFFS,
  MEEM_DOMAINS,
  MORSE_CRITERIA,
  ZARIT7_QUESTIONS,
} from './scales';
import {
  GeriatricConsultation,
  MedicationEntry,
  NursingConductItem,
  NursingDiagnosisItem,
  NursingOutcomeItem,
  ScaleResult,
  SeverityLevel,
} from '../types/geriatria';

export interface FullAssessmentSummary {
  katz: ScaleResult;
  lawton: ScaleResult;
  meem: ScaleResult;
  edg15: ScaleResult;
  tug: ScaleResult;
  morse: ScaleResult;
  ivcf20: ScaleResult;
  mansf: ScaleResult;
  braden: ScaleResult;
  zarit7: ScaleResult;
  bmi: {
    value: number | null;
    classification: string;
    severity: SeverityLevel;
  };
  orthostaticHypotension: {
    evaluated: boolean;
    positive: boolean;
    deltaPas: number | null;
    deltaPad: number | null;
    detail: string;
  };
  calfCircumference: {
    value: number | null;
    sarcopeniaRisk: boolean;
    detail: string;
  };
  polypharmacy: {
    count: number;
    isPolypharmacy: boolean;
    beersMatches: { medication: MedicationEntry; criterion: (typeof BEERS_2023_CRITERIA)[number] }[];
  };
  completedScalesCount: number;
  totalScalesCount: number;
}

export function matchBeersCriterion(medName: string, explicitClassId?: string) {
  if (explicitClassId) {
    const found = BEERS_2023_CRITERIA.find((c) => c.id === explicitClassId);
    if (found) return found;
  }
  const normalized = medName.trim().toLowerCase();
  if (!normalized) return undefined;
  return BEERS_2023_CRITERIA.find((criterion) =>
    criterion.examples.some((ex) => normalized.includes(ex.toLowerCase()))
  );
}

export function evaluateConsultation(consultation: GeriatricConsultation): FullAssessmentSummary {
  const { scales, vitals, demographics, medications } = consultation;

  // 1. Katz (0-6)
  const katzAnswered = KATZ_ITEMS.filter((i) => scales.katz[i.id] !== undefined).length;
  const katzScore = katzAnswered > 0 ? KATZ_ITEMS.reduce((acc, i) => acc + (scales.katz[i.id] ?? 0), 0) : null;
  let katzClass = 'Pendente';
  let katzSev: SeverityLevel = 'pendente';
  if (katzAnswered === KATZ_ITEMS.length && katzScore !== null) {
    if (katzScore === 6) {
      katzClass = 'Independente para ABVD';
      katzSev = 'normal';
    } else if (katzScore >= 4) {
      katzClass = 'Dependência moderada';
      katzSev = 'atencao';
    } else {
      katzClass = 'Dependência importante';
      katzSev = 'critico';
    }
  } else if (katzAnswered > 0) {
    katzClass = `Parcial (${katzAnswered}/${KATZ_ITEMS.length})`;
  }

  // 2. Lawton (7-21)
  const lawtonAnswered = LAWTON_ITEMS.filter((i) => scales.lawton[i.id] !== undefined).length;
  const lawtonScore =
    lawtonAnswered === LAWTON_ITEMS.length
      ? LAWTON_ITEMS.reduce((acc, i) => acc + (scales.lawton[i.id] ?? 0), 0)
      : null;
  let lawtonClass = lawtonAnswered > 0 ? `Parcial (${lawtonAnswered}/${LAWTON_ITEMS.length})` : 'Pendente';
  let lawtonSev: SeverityLevel = 'pendente';
  if (lawtonScore !== null) {
    if (lawtonScore === 21) {
      lawtonClass = 'Independência completa para AIVD';
      lawtonSev = 'normal';
    } else if (lawtonScore >= 14) {
      lawtonClass = 'Dependência parcial em AIVD';
      lawtonSev = 'atencao';
    } else {
      lawtonClass = 'Dependência grave em AIVD';
      lawtonSev = 'critico';
    }
  }

  // 3. MEEM (0-30, Brucki et al. cutoffs)
  const meemAnswered = MEEM_DOMAINS.filter((d) => scales.meem[d.id] !== undefined).length;
  const meemScore =
    meemAnswered === MEEM_DOMAINS.length
      ? MEEM_DOMAINS.reduce((acc, d) => acc + (scales.meem[d.id] ?? 0), 0)
      : null;
  const meemCutoff = MEEM_CUTOFFS[demographics.education];
  let meemClass = meemAnswered > 0 ? `Parcial (${meemAnswered}/${MEEM_DOMAINS.length})` : 'Pendente';
  let meemSev: SeverityLevel = 'pendente';
  if (meemScore !== null) {
    if (meemScore >= meemCutoff) {
      meemClass = `Preservado (corte ≥ ${meemCutoff})`;
      meemSev = 'normal';
    } else if (meemScore >= meemCutoff - 4) {
      meemClass = `Rastreio alterado (< ${meemCutoff})`;
      meemSev = 'atencao';
    } else {
      meemClass = `Declínio cognitivo acentuado (< ${meemCutoff})`;
      meemSev = 'critico';
    }
  }

  // 4. EDG-15 (0-15)
  const edgAnswered = EDG15_ITEMS.filter((i) => scales.edg15[i.id] !== undefined).length;
  const edgScore =
    edgAnswered === EDG15_ITEMS.length
      ? EDG15_ITEMS.reduce((acc, i) => acc + (scales.edg15[i.id] === i.riskAnswer ? 1 : 0), 0)
      : null;
  let edgClass = edgAnswered > 0 ? `Parcial (${edgAnswered}/${EDG15_ITEMS.length})` : 'Pendente';
  let edgSev: SeverityLevel = 'pendente';
  if (edgScore !== null) {
    if (edgScore <= 4) {
      edgClass = 'Sem suspeita de depressão';
      edgSev = 'normal';
    } else if (edgScore <= 10) {
      edgClass = 'Suspeita de depressão leve/moderada';
      edgSev = 'atencao';
    } else {
      edgClass = 'Suspeita de depressão grave';
      edgSev = 'critico';
    }
  }

  // 5. TUG
  const tugVal = scales.tugSeconds;
  let tugClass = 'Pendente';
  let tugSev: SeverityLevel = 'pendente';
  if (tugVal !== null && tugVal > 0) {
    if (tugVal < 10) {
      tugClass = 'Mobilidade normal (< 10s)';
      tugSev = 'normal';
    } else if (tugVal < 20) {
      tugClass = 'Independência funcional / Baixo risco (10–19s)';
      tugSev = 'normal';
    } else if (tugVal < 30) {
      tugClass = 'Risco moderado de quedas / Fragilidade (20–29s)';
      tugSev = 'atencao';
    } else {
      tugClass = 'Alto risco de quedas e dependência (≥ 30s)';
      tugSev = 'critico';
    }
  }

  // 6. Morse (0-125)
  const morseAnswered = MORSE_CRITERIA.filter((c) => scales.morse[c.id] !== undefined).length;
  const morseScore =
    morseAnswered === MORSE_CRITERIA.length
      ? MORSE_CRITERIA.reduce((acc, c) => acc + (scales.morse[c.id] ?? 0), 0)
      : null;
  let morseClass = morseAnswered > 0 ? `Parcial (${morseAnswered}/${MORSE_CRITERIA.length})` : 'Pendente';
  let morseSev: SeverityLevel = 'pendente';
  if (morseScore !== null) {
    if (morseScore <= 24) {
      morseClass = 'Baixo risco de quedas';
      morseSev = 'normal';
    } else if (morseScore <= 44) {
      morseClass = 'Risco moderado de quedas';
      morseSev = 'atencao';
    } else {
      morseClass = 'Alto risco de quedas';
      morseSev = 'critico';
    }
  }

  // 7. IVCF-20 (Official capped scoring: max 40)
  const ivcfAnswered = IVCF20_QUESTIONS.filter((q) => scales.ivcf20[q.id] !== undefined).length;
  let ivcfScore: number | null = null;
  if (ivcfAnswered === IVCF20_QUESTIONS.length) {
    const s = scales.ivcf20;
    const idade = s.q1_idade ?? 0;
    const autopercepcao = s.q2_autopercepcao ?? 0;
    const avdInstr = Math.min(4, (s.q3_compras ?? 0) + (s.q4_dinheiro ?? 0) + (s.q5_domesticos ?? 0));
    const avdBasica = s.q6_banho ?? 0;
    const cognicao = Math.min(4, (s.q7_esquecimento ?? 0) + (s.q8_piora_memoria ?? 0) + (s.q9_impede_cotidiano ?? 0));
    const humor = Math.min(4, (s.q10_tristeza ?? 0) + (s.q11_anedonia ?? 0));
    const alcancePinca = Math.min(2, (s.q12_alcance ?? 0) + (s.q13_pinca ?? 0));
    const aerobMusc = s.q14_sarcopenia_nutri ?? 0;
    const marcha = s.q15_marcha ?? 0;
    const quedas = s.q16_quedas ?? 0;
    const continencia = s.q17_continencia ?? 0;
    const comunicacao = Math.min(4, (s.q18_visao ?? 0) + (s.q19_audicao ?? 0));
    const comorb = s.q20_comorbidades ?? 0;
    ivcfScore =
      idade +
      autopercepcao +
      avdInstr +
      avdBasica +
      cognicao +
      humor +
      alcancePinca +
      aerobMusc +
      marcha +
      quedas +
      continencia +
      comunicacao +
      comorb;
  }
  let ivcfClass = ivcfAnswered > 0 ? `Parcial (${ivcfAnswered}/20)` : 'Pendente';
  let ivcfSev: SeverityLevel = 'pendente';
  if (ivcfScore !== null) {
    if (ivcfScore <= 6) {
      ivcfClass = 'Baixo risco (Idoso Robusto)';
      ivcfSev = 'normal';
    } else if (ivcfScore <= 14) {
      ivcfClass = 'Risco moderado (Em risco de fragilização)';
      ivcfSev = 'atencao';
    } else {
      ivcfClass = 'Alto risco (Idoso Frágil)';
      ivcfSev = 'critico';
    }
  }

  // 8. MAN-SF (0-14)
  const mansfAnswered = MANSF_ITEMS.filter((i) => scales.mansf[i.id] !== undefined).length;
  const mansfScore =
    mansfAnswered === MANSF_ITEMS.length
      ? MANSF_ITEMS.reduce((acc, i) => acc + (scales.mansf[i.id] ?? 0), 0)
      : null;
  let mansfClass = mansfAnswered > 0 ? `Parcial (${mansfAnswered}/${MANSF_ITEMS.length})` : 'Pendente';
  let mansfSev: SeverityLevel = 'pendente';
  if (mansfScore !== null) {
    if (mansfScore >= 12) {
      mansfClass = 'Estado nutricional normal';
      mansfSev = 'normal';
    } else if (mansfScore >= 8) {
      mansfClass = 'Sob risco de desnutrição';
      mansfSev = 'atencao';
    } else {
      mansfClass = 'Desnutrido';
      mansfSev = 'critico';
    }
  }

  // 9. Braden (6-23)
  const bradenAnswered = BRADEN_CRITERIA.filter((c) => scales.braden[c.id] !== undefined).length;
  const bradenScore =
    bradenAnswered === BRADEN_CRITERIA.length
      ? BRADEN_CRITERIA.reduce((acc, c) => acc + (scales.braden[c.id] ?? 0), 0)
      : null;
  let bradenClass = bradenAnswered > 0 ? `Parcial (${bradenAnswered}/${BRADEN_CRITERIA.length})` : 'Pendente';
  let bradenSev: SeverityLevel = 'pendente';
  if (bradenScore !== null) {
    if (bradenScore >= 19) {
      bradenClass = 'Sem risco de LPP';
      bradenSev = 'normal';
    } else if (bradenScore >= 15) {
      bradenClass = 'Risco leve para LPP';
      bradenSev = 'atencao';
    } else if (bradenScore >= 13) {
      bradenClass = 'Risco moderado para LPP';
      bradenSev = 'atencao';
    } else {
      bradenClass = 'Alto / Muito alto risco para LPP';
      bradenSev = 'critico';
    }
  }

  // 10. Zarit-7 (0-28)
  const zaritAnswered = ZARIT7_QUESTIONS.filter((q) => scales.zarit7[q.id] !== undefined).length;
  const zaritScore =
    zaritAnswered === ZARIT7_QUESTIONS.length
      ? ZARIT7_QUESTIONS.reduce((acc, q) => acc + (scales.zarit7[q.id] ?? 0), 0)
      : null;
  let zaritClass = zaritAnswered > 0 ? `Parcial (${zaritAnswered}/${ZARIT7_QUESTIONS.length})` : 'Pendente';
  let zaritSev: SeverityLevel = 'pendente';
  if (zaritScore !== null) {
    if (zaritScore < 13) {
      zaritClass = 'Sem sobrecarga significativa';
      zaritSev = 'normal';
    } else if (zaritScore <= 18) {
      zaritClass = 'Sobrecarga moderada do cuidador';
      zaritSev = 'atencao';
    } else {
      zaritClass = 'Sobrecarga intensa do cuidador';
      zaritSev = 'critico';
    }
  }

  // Geriatric BMI (Lipschitz / OPAS)
  let bmiVal: number | null = null;
  let bmiClass = 'Não calculado';
  let bmiSev: SeverityLevel = 'pendente';
  if (vitals.pesoKg && vitals.alturaCm && vitals.alturaCm > 50) {
    const m = vitals.alturaCm / 100;
    bmiVal = Number((vitals.pesoKg / (m * m)).toFixed(1));
    if (bmiVal < 22) {
      bmiClass = 'Baixo peso (critério geriátrico < 22)';
      bmiSev = 'critico';
    } else if (bmiVal <= 27) {
      bmiClass = 'Eutrófico para pessoa idosa (22–27)';
      bmiSev = 'normal';
    } else {
      bmiClass = 'Sobrepeso (> 27)';
      bmiSev = 'atencao';
    }
  }

  // Orthostatic Hypotension
  const hasSupine = vitals.pasSupino !== null && vitals.padSupino !== null;
  const hasOrtho = vitals.pasOrtostase !== null && vitals.padOrtostase !== null;
  let orthoPositive = false;
  let deltaPas: number | null = null;
  let deltaPad: number | null = null;
  let orthoDetail = 'Preencher PA sentado/supino e PA após 1–3 min em ortostase.';
  if (hasSupine && hasOrtho) {
    deltaPas = (vitals.pasSupino ?? 0) - (vitals.pasOrtostase ?? 0);
    deltaPad = (vitals.padSupino ?? 0) - (vitals.padOrtostase ?? 0);
    orthoPositive = deltaPas >= 20 || deltaPad >= 10;
    orthoDetail = orthoPositive
      ? `Positiva: queda de ${deltaPas} mmHg na PAS e ${deltaPad} mmHg na PAD ao levantar.`
      : `Negativa: variação de ${deltaPas > 0 ? '-' : '+'}${Math.abs(deltaPas)} mmHg PAS / ${deltaPad > 0 ? '-' : '+'}${Math.abs(deltaPad)} mmHg PAD.`;
  }

  // Calf Circumference
  const cpVal = vitals.cpCm;
  const sarcopeniaRisk = cpVal !== null && cpVal > 0 && cpVal < 31;
  const cpDetail =
    cpVal === null
      ? 'Não aferida'
      : sarcopeniaRisk
        ? `${cpVal} cm — Redução de massa muscular / risco de sarcopenia (< 31 cm)`
        : `${cpVal} cm — Massa muscular periférica preservada (≥ 31 cm)`;

  // Polypharmacy & Beers
  const activeMeds = medications.filter((m) => m.name.trim().length > 0);
  const beersMatches = activeMeds
    .map((m) => {
      const criterion = matchBeersCriterion(m.name, m.beersClassId);
      return criterion ? { medication: m, criterion } : null;
    })
    .filter((x): x is { medication: MedicationEntry; criterion: (typeof BEERS_2023_CRITERIA)[number] } => x !== null);

  const scaleResults = [
    katzScore !== null,
    lawtonScore !== null,
    meemScore !== null,
    edgScore !== null,
    tugVal !== null && tugVal > 0,
    morseScore !== null,
    ivcfScore !== null,
    mansfScore !== null,
    bradenScore !== null,
    zaritScore !== null,
  ];

  return {
    katz: {
      score: katzScore,
      maxScore: 6,
      answeredCount: katzAnswered,
      totalQuestions: KATZ_ITEMS.length,
      isComplete: katzAnswered === KATZ_ITEMS.length,
      classification: katzClass,
      detail: 'ABVD: 6 = independente; 4–5 = parcial; ≤ 3 = dependência importante.',
      severity: katzSev,
    },
    lawton: {
      score: lawtonScore,
      maxScore: 21,
      answeredCount: lawtonAnswered,
      totalQuestions: LAWTON_ITEMS.length,
      isComplete: lawtonAnswered === LAWTON_ITEMS.length,
      classification: lawtonClass,
      detail: 'AIVD: 21 = independente; 14–20 = dependência parcial; 7–13 = grave.',
      severity: lawtonSev,
    },
    meem: {
      score: meemScore,
      maxScore: 30,
      answeredCount: meemAnswered,
      totalQuestions: MEEM_DOMAINS.length,
      isComplete: meemAnswered === MEEM_DOMAINS.length,
      classification: meemClass,
      detail: `Ponto de corte ajustado para ${EDUCATION_LABELS[demographics.education]}: ≥ ${meemCutoff} pts (Brucki et al.).`,
      severity: meemSev,
    },
    edg15: {
      score: edgScore,
      maxScore: 15,
      answeredCount: edgAnswered,
      totalQuestions: EDG15_ITEMS.length,
      isComplete: edgAnswered === EDG15_ITEMS.length,
      classification: edgClass,
      detail: '0–4 normal; 5–10 suspeita leve/moderada; 11–15 grave.',
      severity: edgSev,
    },
    tug: {
      score: tugVal,
      maxScore: 60,
      answeredCount: tugVal !== null && tugVal > 0 ? 1 : 0,
      totalQuestions: 1,
      isComplete: tugVal !== null && tugVal > 0,
      classification: tugClass,
      detail: '< 10s normal; 10–19s baixo risco; 20–29s risco moderado; ≥ 30s alto risco.',
      severity: tugSev,
    },
    morse: {
      score: morseScore,
      maxScore: 125,
      answeredCount: morseAnswered,
      totalQuestions: MORSE_CRITERIA.length,
      isComplete: morseAnswered === MORSE_CRITERIA.length,
      classification: morseClass,
      detail: '0–24 baixo risco; 25–44 moderado; ≥ 45 alto risco de quedas.',
      severity: morseSev,
    },
    ivcf20: {
      score: ivcfScore,
      maxScore: 40,
      answeredCount: ivcfAnswered,
      totalQuestions: IVCF20_QUESTIONS.length,
      isComplete: ivcfAnswered === IVCF20_QUESTIONS.length,
      classification: ivcfClass,
      detail: '0–6 robusto; 7–14 risco de fragilização; 15–40 idoso frágil (Moraes et al.).',
      severity: ivcfSev,
    },
    mansf: {
      score: mansfScore,
      maxScore: 14,
      answeredCount: mansfAnswered,
      totalQuestions: MANSF_ITEMS.length,
      isComplete: mansfAnswered === MANSF_ITEMS.length,
      classification: mansfClass,
      detail: '12–14 normal; 8–11 risco nutricional; 0–7 desnutrido.',
      severity: mansfSev,
    },
    braden: {
      score: bradenScore,
      maxScore: 23,
      answeredCount: bradenAnswered,
      totalQuestions: BRADEN_CRITERIA.length,
      isComplete: bradenAnswered === BRADEN_CRITERIA.length,
      classification: bradenClass,
      detail: '≥ 19 sem risco; 15–18 leve; 13–14 moderado; ≤ 12 alto risco.',
      severity: bradenSev,
    },
    zarit7: {
      score: zaritScore,
      maxScore: 28,
      answeredCount: zaritAnswered,
      totalQuestions: ZARIT7_QUESTIONS.length,
      isComplete: zaritAnswered === ZARIT7_QUESTIONS.length,
      classification: zaritClass,
      detail: '< 13 sem sobrecarga; ≥ 13 sobrecarga significativa do cuidador.',
      severity: zaritSev,
    },
    bmi: {
      value: bmiVal,
      classification: bmiClass,
      severity: bmiSev,
    },
    orthostaticHypotension: {
      evaluated: hasSupine && hasOrtho,
      positive: orthoPositive,
      deltaPas,
      deltaPad,
      detail: orthoDetail,
    },
    calfCircumference: {
      value: cpVal,
      sarcopeniaRisk,
      detail: cpDetail,
    },
    polypharmacy: {
      count: activeMeds.length,
      isPolypharmacy: activeMeds.length >= 5,
      beersMatches,
    },
    completedScalesCount: scaleResults.filter(Boolean).length,
    totalScalesCount: scaleResults.length,
  };
}

interface ClinicalBundleTemplate {
  diagnosis: Omit<NursingDiagnosisItem, 'selected' | 'isAutoSuggested'>;
  outcome: NursingOutcomeItem;
  conducts: Omit<NursingConductItem, 'prescribed'>[];
}

export const NANDA_CLINICAL_CATALOG: ClinicalBundleTemplate[] = [
  {
    diagnosis: {
      id: 'dx_risco_quedas',
      code: '00303',
      title: 'Risco de quedas em adultos',
      domain: 'Segurança / Proteção',
      priority: 'alta',
      relatedTo: 'Hipotensão ortostática, alteração da marcha/equilíbrio e uso de medicamentos potencialmente inapropriados (Critérios de Beers)',
      evidencedBy: 'TUG alterado, Morse elevado ou histórico de quedas nos últimos 12 meses',
      sourceEvidence: 'AGA: TUG / Morse / PA Ortostática',
    },
    outcome: {
      diagnosisId: 'dx_risco_quedas',
      nocTitle: 'Comportamento de Prevenção de Quedas (1909)',
      indicator: 'Uso de calçado seguro, levantamento em dois tempos e eliminação de barreiras ambientais',
      baselineScore: 2,
      targetScore: 4,
      timeframe: '30 dias',
      customGoal: 'Zero novos episódios de queda até a próxima consulta e adequação do ambiente domiciliar.',
    },
    conducts: [
      {
        id: 'cond_quedas_1',
        diagnosisId: 'dx_risco_quedas',
        category: 'Prevenção de Quedas',
        action: 'Orientar manobra de levantamento em dois tempos (sentar na beira da cama por 1–2 minutos antes de ficar de pé) e hidratação fracionada.',
        rationale: 'Reduz síncope e quedas secundárias à hipotensão ortostática pós-prandial ou postural.',
        reference: 'NICE Falls Guideline NG161 / SBGG',
      },
      {
        id: 'cond_quedas_2',
        diagnosisId: 'dx_risco_quedas',
        category: 'Ambiente Domiciliar',
        action: 'Prescrever auditoria ambiental domiciliar: retirar tapetes soltos, instalar barras de apoio no box/vaso sanitário, luz noturna de corredor e calçado fechado antiderrapante.',
        rationale: 'Intervenções ambientais multifatoriais reduzem em até 26–39% a taxa de quedas em idosos de alto risco.',
        reference: 'Cochrane Falls Prevention / MS Caderno 19',
      },
      {
        id: 'cond_quedas_3',
        diagnosisId: 'dx_risco_quedas',
        category: 'Reabilitação Funcional',
        action: 'Encaminhar para fisioterapia visando treino multicomponente de força muscular de membros inferiores, equilíbrio e revisão de dispositivo auxiliar de marcha.',
        rationale: 'Exercícios estruturados de equilíbrio e força têm grau de recomendação A na prevenção de quedas comunitárias.',
        reference: 'World Falls Guidelines (Montero-Odasso et al., 2022)',
      },
    ],
  },
  {
    diagnosis: {
      id: 'dx_fragilidade',
      code: '00257',
      title: 'Síndrome do idoso frágil',
      domain: 'Promoção da Saúde',
      priority: 'alta',
      relatedTo: 'Declínio multissistêmico da reserva fisiológica, sarcopenia e múltiplas comorbidades',
      evidencedBy: 'IVCF-20 elevado, redução de velocidade de marcha/força e dependência funcional em AVDs',
      sourceEvidence: 'AGA: IVCF-20 / Katz / Lawton',
    },
    outcome: {
      diagnosisId: 'dx_fragilidade',
      nocTitle: 'Estado de Saúde Pessoal e Capacidade Funcional (2006)',
      indicator: 'Estabilização do declínio funcional nas AVDs básicas e instrumentais',
      baselineScore: 2,
      targetScore: 3,
      timeframe: '90 dias',
      customGoal: 'Preservar autonomia residual nas ABVD e evitar hospitalizações evitáveis em 90 dias.',
    },
    conducts: [
      {
        id: 'cond_frag_1',
        diagnosisId: 'dx_fragilidade',
        category: 'Gestão de Caso',
        action: 'Construir Plano Terapêutico Singular (PTS) compartilhado com equipe multiprofissional e definir cuidador de referência e metas proporcionais ao grau de fragilidade.',
        rationale: 'Idosos frágeis (IVCF-20 ≥ 15) requerem manejo interdisciplinar integrado para reduzir internações e perda funcional.',
        reference: 'Moraes et al. (IVCF-20) / Linha de Cuidado MS',
      },
      {
        id: 'cond_frag_2',
        diagnosisId: 'dx_fragilidade',
        category: 'Vigilância Clínica',
        action: 'Orientar família sobre sinais precoces de descompensação atípica no idoso frágil (confusão súbita/delirium, inapetência, queda funcional aguda ou incontinência nova).',
        rationale: 'Doenças agudas em idosos frágeis frequentemente manifestam-se por síndromes geriátricas atípicas sem febre.',
        reference: 'Tratado de Geriatria e Gerontologia (SBGG)',
      },
    ],
  },
  {
    diagnosis: {
      id: 'dx_polifarmacia',
      code: '00276',
      title: 'Autogestão ineficaz da saúde / Risco de iatrogenia medicamentosa',
      domain: 'Promoção da Saúde',
      priority: 'alta',
      relatedTo: 'Polifarmácia (≥ 5 fármacos), uso de Medicamentos Potencialmente Inapropriados e dificuldade no gerenciamento de horários',
      evidencedBy: 'Presença de fármacos listados nos Critérios de Beers 2023 ou dependência parcial/total em medicação (Lawton)',
      sourceEvidence: 'AGA: Revisão Farmacológica / Beers 2023 / Lawton',
    },
    outcome: {
      diagnosisId: 'dx_polifarmacia',
      nocTitle: 'Comportamento de Adesão e Segurança Medicamentosa (1609)',
      indicator: 'Uso seguro de fármacos prescritos sem erros de dose ou duplicidade',
      baselineScore: 2,
      targetScore: 4,
      timeframe: '30 dias',
      customGoal: 'Implementar organizador semanal de medicamentos e conciliar prescrição médica.',
    },
    conducts: [
      {
        id: 'cond_poli_1',
        diagnosisId: 'dx_polifarmacia',
        category: 'Segurança Farmacológica',
        action: 'Realizar conciliação medicamentosa completa e encaminhar nota técnica ao médico assistente sinalizando MPIs pelos Critérios de Beers 2023 para avaliação de desprescrição gradual.',
        rationale: 'A desprescrição planejada de benzodiazepínicos, anticolinérgicos e IBPs crônicos reduz quedas, delirium e eventos adversos.',
        reference: 'AGS Beers Criteria 2023',
      },
      {
        id: 'cond_poli_2',
        diagnosisId: 'dx_polifarmacia',
        category: 'Autogestão Assistida',
        action: 'Organizar esquema posológico visual com tabela de horários (ícones sol/lua/refeições), caixa organizadora semanal e conferência com cuidador se Lawton medicação ≤ 2.',
        rationale: 'Adaptações visuais e supervisão diminuem erros de omissão e sobredosagem em idosos com baixa escolaridade ou déficit cognitivo.',
        reference: 'MS Caderno de Atenção Básica nº 19',
      },
    ],
  },
  {
    diagnosis: {
      id: 'dx_cognicao',
      code: '00129',
      title: 'Confusão crônica / Memória prejudicada',
      domain: 'Percepção / Cognição',
      priority: 'alta',
      relatedTo: 'Alteração neurodegenerativa, déficit sensorial não corrigido ou efeito farmacológico central',
      evidencedBy: 'Pontuação do MEEM abaixo do ponto de corte ajustado pela escolaridade (Brucki et al.) e relato de esquecimento progressivo',
      sourceEvidence: 'AGA: MEEM / IVCF-20 Cognição',
    },
    outcome: {
      diagnosisId: 'dx_cognicao',
      nocTitle: 'Cognição e Orientação (0900)',
      indicator: 'Manutenção de rotinas previsíveis e redução de episódios de desorientação/agitação',
      baselineScore: 2,
      targetScore: 3,
      timeframe: '60 dias',
      customGoal: 'Estabelecer rotina estruturada diária e concluir investigação diagnóstica médica (TSH, B12, imagem).',
    },
    conducts: [
      {
        id: 'cond_cog_1',
        diagnosisId: 'dx_cognicao',
        category: 'Investigação Cognitiva',
        action: 'Solicitar/articulação médica para rastreio de causas reversíveis de declínio cognitivo (TSH, vitamina B12, cálcio, função renal/hepática, VDRL) e diferenciar de delirium agudo.',
        rationale: 'Causas metabólicas, infecciosas e medicamentosas devem ser descartadas antes de atribuir déficit a demência irreversível.',
        reference: 'Diretrizes Brasileiras de Demência (ABN / SBGG)',
      },
      {
        id: 'cond_cog_2',
        diagnosisId: 'dx_cognicao',
        category: 'Estimulação & Rotina',
        action: 'Orientar família sobre orientação de realidade (calendário e relógio visíveis), rotina estruturada de sono/atividades, comunicação calma com frases curtas e identificação segura.',
        rationale: 'Estratégias não farmacológicas estruturadas diminuem ansiedade, perambulação e sintomas comportamentais.',
        reference: 'NICE Dementia NG97',
      },
    ],
  },
  {
    diagnosis: {
      id: 'dx_nutricao',
      code: '00002',
      title: 'Nutrição desequilibrada: menor do que as necessidades corporais',
      domain: 'Nutrição',
      priority: 'alta',
      relatedTo: 'Ingesta alimentar insuficiente, alterações de mastigação/deglutição, isolamento ou doença crônica',
      evidencedBy: 'MAN-SF ≤ 11 pts, IMC geriátrico < 22 kg/m² ou Circunferência da Panturrilha < 31 cm',
      sourceEvidence: 'AGA: MAN-SF / IMC Geriátrico / CP',
    },
    outcome: {
      diagnosisId: 'dx_nutricao',
      nocTitle: 'Estado Nutricional (1004)',
      indicator: 'Aporte proteico-calórico adequado e estabilização ou ganho ponderal gradual',
      baselineScore: 2,
      targetScore: 4,
      timeframe: '60 dias',
      customGoal: 'Interromper perda ponderal e atingir ingestão proteica fracionada em 5–6 refeições/dia.',
    },
    conducts: [
      {
        id: 'cond_nutri_1',
        diagnosisId: 'dx_nutricao',
        category: 'Suporte Nutricional',
        action: 'Orientar fracionamento em 5–6 pequenas refeições de alta densidade calórico-proteica (meta 1,0–1,2 g proteína/kg/dia, ajustando se DRC avançada) e hidratação entre refeições.',
        rationale: 'Idosos desnutridos ou sarcopênicos necessitam de maior aporte proteico distribuído por refeição para síntese muscular.',
        reference: 'ESPEN Guideline on Clinical Nutrition in Geriatrics',
      },
      {
        id: 'cond_nutri_2',
        diagnosisId: 'dx_nutricao',
        category: 'Avaliação Oral e Disfagia',
        action: 'Inspecionar cavidade oral/próteses dentárias e encaminhar para Nutrição e Fonoaudiologia se sinais de engasgo, tosse pós-deglutição ou recusa alimentar.',
        rationale: 'Disfagia orofaríngea e próteses mal adaptadas são causas frequentemente subdiagnosticadas de desnutrição e pneumonia aspirativa.',
        reference: 'SBGG / Consenso Brasileiro de Nutrição e Disfagia',
      },
    ],
  },
  {
    diagnosis: {
      id: 'dx_humor',
      code: '00124',
      title: 'Desesperança / Risco de depressão geriátrica',
      domain: 'Autopercepção',
      priority: 'media',
      relatedTo: 'Perdas funcionais, isolamento social, dor crônica ou luto',
      evidencedBy: 'EDG-15 ≥ 5 pontos e relato verbal de desânimo, anedonia ou perda de interesse',
      sourceEvidence: 'AGA: EDG-15 (Yesavage)',
    },
    outcome: {
      diagnosisId: 'dx_humor',
      nocTitle: 'Equilíbrio do Humor (1204)',
      indicator: 'Retomada gradual de atividades prazerosas e vinculação social',
      baselineScore: 2,
      targetScore: 4,
      timeframe: '45 dias',
      customGoal: 'Reduzir pontuação EDG-15 e inserir idoso em atividade comunitária ou acompanhamento psicossocial.',
    },
    conducts: [
      {
        id: 'cond_humor_1',
        diagnosisId: 'dx_humor',
        category: 'Saúde Mental',
        action: 'Realizar escuta qualificada, investigar ideação de morte/suicídio (especialmente se EDG-15 ≥ 11) e articular avaliação médica e psicossocial.',
        rationale: 'Depressão no idoso associa-se a maior incapacidade, pior adesão terapêutica e risco de suicídio subnotificado.',
        reference: 'WHO mhGAP / MS Caderno 19',
      },
      {
        id: 'cond_humor_2',
        diagnosisId: 'dx_humor',
        category: 'Ativação Comportamental',
        action: 'Pactuar metas graduais de exposição solar matinal, caminhada assistida ou participação em grupos de convivência de idosos.',
        rationale: 'Ativação comportamental e vínculo comunitário reduzem sintomas depressivos leves a moderados com baixo risco.',
        reference: 'NICE Depression in Adults NG222',
      },
    ],
  },
  {
    diagnosis: {
      id: 'dx_pele_lpp',
      code: '00312',
      title: 'Risco de lesão por pressão em adultos',
      domain: 'Segurança / Proteção',
      priority: 'media',
      relatedTo: 'Mobilidade reduzida, umidade excessiva, déficit nutricional e forças de fricção/cisalhamento',
      evidencedBy: 'Escala de Braden ≤ 18 pontos',
      sourceEvidence: 'AGA: Escala de Braden',
    },
    outcome: {
      diagnosisId: 'dx_pele_lpp',
      nocTitle: 'Integridade Tissular: Pele e Mucosas (1101)',
      indicator: 'Manutenção de pele íntegra em proeminências ósseas (sacro, calcâneos, trocânteres)',
      baselineScore: 3,
      targetScore: 5,
      timeframe: '30 dias',
      customGoal: 'Pele íntegra sem hiperemia não branqueável durante o acompanhamento.',
    },
    conducts: [
      {
        id: 'cond_pele_1',
        diagnosisId: 'dx_pele_lpp',
        category: 'Prevenção de LPP',
        action: 'Estabelecer mudança de decúbito a cada 2h (ou alívio de pressão a cada 15–30 min em cadeira), elevação de calcâneos flutuantes e uso de colchão de redistribuição de pressão.',
        rationale: 'Reduz o tempo e a magnitude da carga mecânica sobre proeminências ósseas vulneráveis.',
        reference: 'EPUAP / NPIAP / PPPIA Guideline 2019',
      },
      {
        id: 'cond_pele_2',
        diagnosisId: 'dx_pele_lpp',
        category: 'Cuidados com a Pele',
        action: 'Aplicar hidratante com Ácidos Graxos Essenciais (AGE) ou ureia sem friccionar proeminências, usar sabonete pH neutro e creme barreira em área de fralda se incontinência.',
        rationale: 'Pele senil apresenta menor barreira lipídica e maior susceptibilidade à dermatite associada à incontinência (DAI).',
        reference: 'SOBEST / EPUAP',
      },
    ],
  },
  {
    diagnosis: {
      id: 'dx_cuidador',
      code: '00061',
      title: 'Tensão do papel de cuidador',
      domain: 'Papéis e Relacionamentos',
      priority: 'media',
      relatedTo: 'Demanda contínua de cuidados de alta dependência, ausência de revezamento familiar e falta de descanso',
      evidencedBy: 'Escala de Zarit reduzida ≥ 13 pontos ou relato de esgotamento físico/emocional do cuidador',
      sourceEvidence: 'AGA: Zarit Reduzida (Zarit-7)',
    },
    outcome: {
      diagnosisId: 'dx_cuidador',
      nocTitle: 'Bem-estar do Cuidador (2508)',
      indicator: 'Distribuição de tarefas entre rede familiar e tempo protegido para autocuidado',
      baselineScore: 2,
      targetScore: 4,
      timeframe: '30 dias',
      customGoal: 'Organizar escala de revezamento semanal e vincular cuidador a grupo de suporte.',
    },
    conducts: [
      {
        id: 'cond_cuid_1',
        diagnosisId: 'dx_cuidador',
        category: 'Suporte ao Cuidador',
        action: 'Realizar conferência familiar para pactuação de rodízio de cuidados, ensinar técnicas ergonômicas de transferência segura e encaminhar para apoio psicológico/CRAS.',
        rationale: 'Sobrecarga do cuidador eleva drasticamente o risco de institucionalização precoce, adoecimento do cuidador e negligência.',
        reference: 'Guia Prático do Cuidador (MS) / SBGG',
      },
    ],
  },
  {
    diagnosis: {
      id: 'dx_incontinencia',
      code: '00019',
      title: 'Incontinência urinária associada à incapacidade / urgência',
      domain: 'Eliminação e Troca',
      priority: 'media',
      relatedTo: 'Enfraquecimento do assoalho pélvico, limitação de mobilidade até o sanitário ou efeito de diuréticos/anticolinérgicos',
      evidencedBy: 'Relato de perda involuntária de urina na anamnese ou IVCF-20 (questão 17)',
      sourceEvidence: 'AGA: IVCF-20 / Katz Continência',
    },
    outcome: {
      diagnosisId: 'dx_incontinencia',
      nocTitle: 'Continência Urinária (0502)',
      indicator: 'Redução de episódios de perda urinária e prevenção de dermatite/quedas noturnas',
      baselineScore: 2,
      targetScore: 4,
      timeframe: '45 dias',
      customGoal: 'Reduzir episódios de urgência/noctúria e manter pele perineal íntegra.',
    },
    conducts: [
      {
        id: 'cond_inc_1',
        diagnosisId: 'dx_incontinencia',
        category: 'Manejo Conservador',
        action: 'Orientar micção programada (a cada 2–3h), redução de irritantes vesicais (cafeína/refrigerantes), concentração da ingesta hídrica até o início da noite e exercícios de Kegel se cognitivamente apto.',
        rationale: 'Medidas comportamentais são primeira linha em incontinência urinária no idoso com eficácia comparável a antimuscarínicos sem efeitos no SNC.',
        reference: 'ICS / NICE Urinary Incontinence NG123',
      },
    ],
  },
];

export function generateSuggestionsFromAssessment(
  consultation: GeriatricConsultation,
  summary: FullAssessmentSummary
): {
  diagnoses: NursingDiagnosisItem[];
  outcomes: NursingOutcomeItem[];
  conducts: NursingConductItem[];
} {
  const existingDxMap = new Map(consultation.diagnoses.map((d) => [d.id, d]));
  const existingOutcomeMap = new Map(consultation.outcomes.map((o) => [o.diagnosisId, o]));
  const existingConductMap = new Map(consultation.conducts.map((c) => [c.id, c]));

  const shouldTrigger: Record<string, boolean> = {
    dx_risco_quedas:
      summary.orthostaticHypotension.positive ||
      (summary.tug.score !== null && summary.tug.score >= 20) ||
      (summary.morse.score !== null && summary.morse.score >= 25) ||
      consultation.scales.ivcf20.q16_quedas === 2,
    dx_fragilidade:
      (summary.ivcf20.score !== null && summary.ivcf20.score >= 7) ||
      (summary.katz.score !== null && summary.katz.score < 6) ||
      (summary.lawton.score !== null && summary.lawton.score < 19),
    dx_polifarmacia:
      summary.polypharmacy.isPolypharmacy ||
      summary.polypharmacy.beersMatches.length > 0 ||
      (consultation.scales.lawton.medicacao !== undefined && consultation.scales.lawton.medicacao < 3),
    dx_cognicao:
      (summary.meem.score !== null && summary.meem.score < MEEM_CUTOFFS[consultation.demographics.education]) ||
      consultation.scales.ivcf20.q9_impede_cotidiano === 2,
    dx_nutricao:
      (summary.mansf.score !== null && summary.mansf.score <= 11) ||
      (summary.bmi.value !== null && summary.bmi.value < 22) ||
      summary.calfCircumference.sarcopeniaRisk ||
      consultation.scales.dysphagiaScreen.choking,
    dx_humor:
      (summary.edg15.score !== null && summary.edg15.score >= 5) ||
      consultation.scales.ivcf20.q10_tristeza === 2 ||
      consultation.scales.ivcf20.q11_anedonia === 2,
    dx_pele_lpp: summary.braden.score !== null && summary.braden.score <= 18,
    dx_cuidador:
      (summary.zarit7.score !== null && summary.zarit7.score >= 13) ||
      consultation.scales.violenceNeglectRisk,
    dx_incontinencia:
      consultation.scales.ivcf20.q17_continencia === 2 || consultation.scales.katz.continencia === 0,
  };

  const diagnoses: NursingDiagnosisItem[] = NANDA_CLINICAL_CATALOG.map((bundle) => {
    const existing = existingDxMap.get(bundle.diagnosis.id);
    const triggered = Boolean(shouldTrigger[bundle.diagnosis.id]);
    if (existing) {
      return {
        ...existing,
        isAutoSuggested: triggered,
      };
    }
    return {
      ...bundle.diagnosis,
      selected: triggered,
      isAutoSuggested: triggered,
    };
  });

  // Preserve any custom diagnoses user added manually
  consultation.diagnoses.forEach((d) => {
    if (!NANDA_CLINICAL_CATALOG.some((b) => b.diagnosis.id === d.id)) {
      diagnoses.push(d);
    }
  });

  const outcomes: NursingOutcomeItem[] = NANDA_CLINICAL_CATALOG.map((bundle) => {
    const existing = existingOutcomeMap.get(bundle.diagnosis.id);
    return existing ? existing : { ...bundle.outcome };
  });

  const conducts: NursingConductItem[] = NANDA_CLINICAL_CATALOG.flatMap((bundle) =>
    bundle.conducts.map((c) => {
      const existing = existingConductMap.get(c.id);
      const dxSelected = diagnoses.find((d) => d.id === c.diagnosisId)?.selected ?? false;
      if (existing) return existing;
      return {
        ...c,
        prescribed: dxSelected,
      };
    })
  );

  return { diagnoses, outcomes, conducts };
}

export function buildSoapSummaryText(
  consultation: GeriatricConsultation,
  summary: FullAssessmentSummary
): string {
  const { demographics, vitals, medications, diagnoses, outcomes, conducts, evaluation } = consultation;
  const selectedDx = diagnoses.filter((d) => d.selected);
  const prescribedConducts = conducts.filter(
    (c) => c.prescribed && selectedDx.some((d) => d.id === c.diagnosisId)
  );

  const lines: string[] = [];
  lines.push('CONSULTA DE ENFERMAGEM GERIÁTRICA — PROCESSO DE ENFERMAGEM (COFEN 736/2024)');
  lines.push(`Data/Atualização: ${new Date(consultation.updatedAt).toLocaleString('pt-BR')}`);
  lines.push(
    `Paciente: ${demographics.name || 'Não identificado'} · ${demographics.age ?? '--'} anos · Sexo: ${demographics.sex} · Escolaridade: ${EDUCATION_LABELS[demographics.education]}`
  );
  if (demographics.caregiverName) {
    lines.push(
      `Cuidador/Rede: ${demographics.caregiverName} (${demographics.caregiverRelation || 'familiar'}) · Arranjo: ${demographics.livingArrangement || 'Não informado'}`
    );
  }
  lines.push('');
  lines.push('1. AVALIAÇÃO DE ENFERMAGEM & ANAMNESE (S / O)');
  lines.push(`Queixa / Motivo: ${demographics.chiefComplaint || 'Consulta de rotina geriátrica'}`);
  if (demographics.comorbidities.length > 0) {
    lines.push(`Comorbidades: ${demographics.comorbidities.join(', ')}`);
  }
  if (demographics.historyNotes) {
    lines.push(`Histórico / Observações: ${demographics.historyNotes}`);
  }
  lines.push(
    `Sinais Vitais: PA supino ${vitals.pasSupino ?? '--'}/${vitals.padSupino ?? '--'} mmHg · PA ortostase ${vitals.pasOrtostase ?? '--'}/${vitals.padOrtostase ?? '--'} mmHg (${summary.orthostaticHypotension.evaluated ? (summary.orthostaticHypotension.positive ? 'Hipotensão Ortostática POSITIVA' : 'Sem hipotensão ortostática') : 'Não avaliada'}) · FC ${vitals.fc ?? '--'} bpm · SpO2 ${vitals.spo2 ?? '--'}% · Peso ${vitals.pesoKg ?? '--'} kg · Altura ${vitals.alturaCm ?? '--'} cm · IMC ${summary.bmi.value ?? '--'} kg/m² (${summary.bmi.classification}) · CP ${vitals.cpCm ?? '--'} cm`
  );

  lines.push('');
  lines.push(`Farmacoterapia (${summary.polypharmacy.count} medicamentos — ${summary.polypharmacy.isPolypharmacy ? 'POLIFARMÁCIA' : 'Sem polifarmácia'}):`);
  if (medications.length === 0) {
    lines.push('  - Nenhum medicamento contínuo registrado.');
  } else {
    medications.forEach((m) => {
      const beers = matchBeersCriterion(m.name, m.beersClassId);
      lines.push(
        `  - ${m.name} ${m.dose} (${m.frequency})${beers ? ` [ALERTA BEERS 2023: ${beers.drugClass}]` : ''}`
      );
    });
  }

  lines.push('');
  lines.push('Escalas de Avaliação Geriátrica Ampla (AGA):');
  lines.push(`  - Katz (ABVD): ${summary.katz.score ?? '--'}/6 (${summary.katz.classification})`);
  lines.push(`  - Lawton & Brody (AIVD): ${summary.lawton.score ?? '--'}/21 (${summary.lawton.classification})`);
  lines.push(`  - MEEM: ${summary.meem.score ?? '--'}/30 (${summary.meem.classification})`);
  lines.push(`  - EDG-15 (Humor): ${summary.edg15.score ?? '--'}/15 (${summary.edg15.classification})`);
  lines.push(`  - TUG: ${summary.tug.score ?? '--'} seg (${summary.tug.classification})`);
  lines.push(`  - Morse (Quedas): ${summary.morse.score ?? '--'}/125 (${summary.morse.classification})`);
  lines.push(`  - IVCF-20 (Fragilidade): ${summary.ivcf20.score ?? '--'}/40 (${summary.ivcf20.classification})`);
  lines.push(`  - MAN-SF (Nutrição): ${summary.mansf.score ?? '--'}/14 (${summary.mansf.classification})`);
  lines.push(`  - Braden (LPP): ${summary.braden.score ?? '--'}/23 (${summary.braden.classification})`);
  lines.push(`  - Zarit-7 (Cuidador): ${summary.zarit7.score ?? '--'}/28 (${summary.zarit7.classification})`);

  lines.push('');
  lines.push('2. DIAGNÓSTICOS DE ENFERMAGEM (NANDA-I)');
  if (selectedDx.length === 0) {
    lines.push('  - Nenhum diagnóstico selecionado.');
  } else {
    selectedDx.forEach((dx, idx) => {
      lines.push(
        `  ${idx + 1}. [${dx.priority.toUpperCase()}] ${dx.title} (${dx.code}) — Relacionado a: ${dx.relatedTo}. Evidenciado por: ${dx.evidencedBy}.`
      );
    });
  }

  lines.push('');
  lines.push('3. PLANEJAMENTO & METAS (NOC)');
  selectedDx.forEach((dx) => {
    const out = outcomes.find((o) => o.diagnosisId === dx.id);
    if (out) {
      lines.push(
        `  - Para "${dx.title}": ${out.nocTitle} | Atual ${out.baselineScore}/5 → Meta ${out.targetScore}/5 em ${out.timeframe}. Meta pactuada: ${out.customGoal}`
      );
    }
  });

  lines.push('');
  lines.push('4. IMPLEMENTAÇÃO & CONDUTAS BASEADAS EM EVIDÊNCIAS (NIC / DIRETRIZES)');
  if (prescribedConducts.length === 0) {
    lines.push('  - Nenhuma conduta prescrita até o momento.');
  } else {
    prescribedConducts.forEach((c, idx) => {
      lines.push(`  ${idx + 1}. [${c.category}] ${c.action} (Ref: ${c.reference})`);
    });
  }

  if (evaluation.referrals.length > 0) {
    lines.push('');
    lines.push(`Encaminhamentos Interdisciplinares: ${evaluation.referrals.join('; ')}`);
  }

  lines.push('');
  lines.push('5. AVALIAÇÃO DE ENFERMAGEM & APRAZAMENTO');
  lines.push(`Status evolutivo: ${evaluation.status.replace('_', ' ').toUpperCase()} · Retorno previsto em ${evaluation.returnIntervalDays} dias.`);
  if (evaluation.clinicalNotes) {
    lines.push(`Evolução complementar: ${evaluation.clinicalNotes}`);
  }

  return lines.join('\n');
}
