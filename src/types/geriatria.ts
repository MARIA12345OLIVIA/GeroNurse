export type NursingStep = 'etapa1' | 'etapa2' | 'etapa3' | 'etapa4' | 'etapa5' | 'protocolos';

export type AGADomainTab =
  | 'anamnese'
  | 'funcionalidade'
  | 'cognicao_humor'
  | 'mobilidade_quedas'
  | 'ivcf20'
  | 'nutricao'
  | 'pele'
  | 'social_cuidador';

export type EducationLevel = 'analfabeto' | '1-4' | '5-8' | '9-11' | '>11';

export type Sexo = 'F' | 'M';

export type SeverityLevel = 'normal' | 'atencao' | 'critico' | 'pendente';

export interface MedicationEntry {
  id: string;
  name: string;
  dose: string;
  frequency: string;
  beersClassId?: string;
}

export interface PatientDemographics {
  name: string;
  age: number | null;
  sex: Sexo;
  education: EducationLevel;
  caregiverName: string;
  caregiverRelation: string;
  livingArrangement: string;
  chiefComplaint: string;
  historyNotes: string;
  comorbidities: string[];
}

export interface VitalsData {
  pasSupino: number | null;
  padSupino: number | null;
  pasOrtostase: number | null;
  padOrtostase: number | null;
  fc: number | null;
  fr: number | null;
  temp: number | null;
  spo2: number | null;
  pesoKg: number | null;
  alturaCm: number | null;
  cpCm: number | null;
  glicemia: number | null;
  dorEva: number | null;
}

export interface ScaleAnswers {
  katz: Record<string, number | undefined>;
  lawton: Record<string, number | undefined>;
  meem: Record<string, number | undefined>;
  edg15: Record<string, 'sim' | 'nao' | undefined>;
  tugSeconds: number | null;
  morse: Record<string, number | undefined>;
  ivcf20: Record<string, number | undefined>;
  mansf: Record<string, number | undefined>;
  dysphagiaScreen: {
    choking: boolean;
    xerostomia: boolean;
    dentitionIssues: boolean;
  };
  braden: Record<string, number | undefined>;
  zarit7: Record<string, number | undefined>;
  violenceNeglectRisk: boolean;
  socialIsolationRisk: boolean;
}

export interface NursingDiagnosisItem {
  id: string;
  code: string;
  title: string;
  domain: string;
  priority: 'alta' | 'media' | 'baixa';
  relatedTo: string;
  evidencedBy: string;
  selected: boolean;
  isAutoSuggested: boolean;
  sourceEvidence: string;
}

export interface NursingOutcomeItem {
  diagnosisId: string;
  nocTitle: string;
  indicator: string;
  baselineScore: number; // 1 a 5
  targetScore: number;   // 1 a 5
  timeframe: string;
  customGoal: string;
}

export interface NursingConductItem {
  id: string;
  diagnosisId: string;
  category: string;
  action: string;
  rationale: string;
  reference: string;
  prescribed: boolean;
}

export interface ConsultationEvaluation {
  status: 'inicial' | 'em_acompanhamento' | 'meta_alcancada' | 'reavaliar_plano';
  returnIntervalDays: number;
  clinicalNotes: string;
  referrals: string[];
  redFlagsChecked: string[];
}

export interface GeriatricConsultation {
  id: string;
  updatedAt: string;
  demographics: PatientDemographics;
  vitals: VitalsData;
  medications: MedicationEntry[];
  scales: ScaleAnswers;
  diagnoses: NursingDiagnosisItem[];
  outcomes: NursingOutcomeItem[];
  conducts: NursingConductItem[];
  evaluation: ConsultationEvaluation;
}

export interface ScaleResult {
  score: number | null;
  maxScore: number;
  answeredCount: number;
  totalQuestions: number;
  isComplete: boolean;
  classification: string;
  detail: string;
  severity: SeverityLevel;
}
