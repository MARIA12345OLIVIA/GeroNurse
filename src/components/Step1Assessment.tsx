import { useState } from 'react';
import { ArrowRight, Plus, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  BEERS_2023_CRITERIA,
  BRADEN_CRITERIA,
  COMMON_COMORBIDITIES,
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
  ZARIT_OPTIONS,
} from '../data/scales';
import { FullAssessmentSummary, matchBeersCriterion } from '../data/nursingEngine';
import {
  AGADomainTab,
  EducationLevel,
  GeriatricConsultation,
  MedicationEntry,
  Sexo,
} from '../types/geriatria';
import { SeverityIndicator } from './SeverityIndicator';

interface Step1AssessmentProps {
  consultation: GeriatricConsultation;
  summary: FullAssessmentSummary;
  onChange: (updated: GeriatricConsultation) => void;
  onAdvanceToDiagnoses: () => void;
}

const DOMAIN_TABS: { id: AGADomainTab; label: string }[] = [
  { id: 'anamnese', label: 'Anamnese & Fármacos' },
  { id: 'funcionalidade', label: 'Funcionalidade' },
  { id: 'cognicao_humor', label: 'Cognição & Humor' },
  { id: 'mobilidade_quedas', label: 'Mobilidade & Quedas' },
  { id: 'ivcf20', label: 'IVCF-20 (Fragilidade)' },
  { id: 'nutricao', label: 'Nutrição' },
  { id: 'pele', label: 'Pele (Braden)' },
  { id: 'social_cuidador', label: 'Social & Cuidador' },
];

export function Step1Assessment({
  consultation,
  summary,
  onChange,
  onAdvanceToDiagnoses,
}: Step1AssessmentProps) {
  const [activeTab, setActiveTab] = useState<AGADomainTab>('anamnese');
  const [newMedName, setNewMedName] = useState('');
  const [newMedDose, setNewMedDose] = useState('');
  const [newMedFreq, setNewMedFreq] = useState('');

  const { demographics, vitals, medications, scales } = consultation;

  const updateDemographics = (patch: Partial<typeof demographics>) => {
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      demographics: { ...demographics, ...patch },
    });
  };

  const updateVitals = (patch: Partial<typeof vitals>) => {
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      vitals: { ...vitals, ...patch },
    });
  };

  const updateScale = <K extends keyof typeof scales>(key: K, value: (typeof scales)[K]) => {
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      scales: { ...scales, [key]: value },
    });
  };

  const toggleComorbidity = (item: string) => {
    const exists = demographics.comorbidities.includes(item);
    updateDemographics({
      comorbidities: exists
        ? demographics.comorbidities.filter((c) => c !== item)
        : [...demographics.comorbidities, item],
    });
  };

  const handleAddMedication = () => {
    if (!newMedName.trim()) return;
    const detected = matchBeersCriterion(newMedName);
    const entry: MedicationEntry = {
      id: `med_${Date.now()}`,
      name: newMedName.trim(),
      dose: newMedDose.trim() || 'Dose habitual',
      frequency: newMedFreq.trim() || 'Uso contínuo',
      beersClassId: detected?.id,
    };
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      medications: [...medications, entry],
    });
    setNewMedName('');
    setNewMedDose('');
    setNewMedFreq('');
  };

  const handleRemoveMedication = (id: string) => {
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      medications: medications.filter((m) => m.id !== id),
    });
  };

  const quickIndicators: {
    label: string;
    value: string;
    sev: 'normal' | 'atencao' | 'critico' | 'pendente';
    sub: string;
    tab: AGADomainTab;
  }[] = [
    {
      label: 'IVCF-20',
      value: summary.ivcf20.score !== null ? `${summary.ivcf20.score}/40` : '--',
      sev: summary.ivcf20.severity,
      sub: summary.ivcf20.classification,
      tab: 'ivcf20',
    },
    {
      label: 'Katz (ABVD)',
      value: summary.katz.score !== null ? `${summary.katz.score}/6` : '--',
      sev: summary.katz.severity,
      sub: summary.katz.classification,
      tab: 'funcionalidade',
    },
    {
      label: 'Lawton (AIVD)',
      value: summary.lawton.score !== null ? `${summary.lawton.score}/21` : '--',
      sev: summary.lawton.severity,
      sub: summary.lawton.classification,
      tab: 'funcionalidade',
    },
    {
      label: 'MEEM',
      value: summary.meem.score !== null ? `${summary.meem.score}/30` : '--',
      sev: summary.meem.severity,
      sub: summary.meem.classification,
      tab: 'cognicao_humor',
    },
    {
      label: 'TUG / Morse',
      value:
        summary.tug.score !== null
          ? `${summary.tug.score}s / ${summary.morse.score ?? '--'}`
          : summary.morse.score !== null
            ? `-- / ${summary.morse.score}`
            : '--',
      sev:
        summary.tug.severity === 'critico' || summary.morse.severity === 'critico'
          ? 'critico'
          : summary.tug.severity === 'atencao' || summary.morse.severity === 'atencao'
            ? 'atencao'
            : summary.tug.severity !== 'pendente'
              ? summary.tug.severity
              : summary.morse.severity,
      sub: summary.morse.classification,
      tab: 'mobilidade_quedas',
    },
    {
      label: 'MAN-SF',
      value: summary.mansf.score !== null ? `${summary.mansf.score}/14` : '--',
      sev: summary.mansf.severity,
      sub: summary.mansf.classification,
      tab: 'nutricao',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header da Etapa 1 */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700 mb-1">
            Etapa 1 do Processo de Enfermagem · Investigação Clínica
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            01. Avaliação de Enfermagem & Bateria AGA
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Investigue os domínios funcionais, cognitivos, nutricionais, farmacológicos e sociais para fundamentar o raciocínio clínico e os diagnósticos NANDA-I.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdvanceToDiagnoses}
          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 text-white text-sm font-medium rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span>Avançar para Diagnósticos</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Painel Sintético AGA (6 indicadores clínicos clicáveis) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        {quickIndicators.map((ind) => (
          <button
            key={ind.label}
            type="button"
            onClick={() => setActiveTab(ind.tab)}
            className="p-3.5 text-left hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <div className="text-xs text-slate-500 font-medium">{ind.label}</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {ind.value}
            </div>
            <div className="mt-1 truncate">
              <SeverityIndicator severity={ind.sev} label={ind.sub} compact />
            </div>
          </button>
        ))}
      </div>

      {/* Navegação por Domínio da AGA */}
      <div className="bg-slate-100 p-1 rounded-lg flex items-center gap-1 overflow-x-auto">
        {DOMAIN_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Conteúdo do Domínio Selecionado */}
      {activeTab === 'anamnese' && (
        <div className="space-y-6">
          {/* Dados Sociodemográficos e Anamnese */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-4">
              Identificação, Escolaridade e Anamnese Direcionada
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nome Completo / Iniciais
                </label>
                <input
                  type="text"
                  value={demographics.name}
                  onChange={(e) => updateDemographics({ name: e.target.value })}
                  placeholder="Ex: Maria Helena Souza"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Idade (anos)
                </label>
                <input
                  type="number"
                  min={60}
                  max={120}
                  value={demographics.age ?? ''}
                  onChange={(e) =>
                    updateDemographics({ age: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="Ex: 78"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sexo Biológico
                </label>
                <select
                  value={demographics.sex}
                  onChange={(e) => updateDemographics({ sex: e.target.value as Sexo })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="F">Feminino</option>
                  <option value="M">Masculino</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Escolaridade (ajusta o ponto de corte do MEEM)
                </label>
                <select
                  value={demographics.education}
                  onChange={(e) =>
                    updateDemographics({ education: e.target.value as EducationLevel })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {Object.entries(EDUCATION_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label} (corte MEEM: {MEEM_CUTOFFS[k as EducationLevel]})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Cuidador / Acompanhante
                </label>
                <input
                  type="text"
                  value={demographics.caregiverName}
                  onChange={(e) => updateDemographics({ caregiverName: e.target.value })}
                  placeholder="Nome do cuidador"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Vínculo do Cuidador
                </label>
                <input
                  type="text"
                  value={demographics.caregiverRelation}
                  onChange={(e) => updateDemographics({ caregiverRelation: e.target.value })}
                  placeholder="Ex: Filha, cônjuge"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Arranjo Domiciliar e Barreiras Ambientais
                </label>
                <input
                  type="text"
                  value={demographics.livingArrangement}
                  onChange={(e) => updateDemographics({ livingArrangement: e.target.value })}
                  placeholder="Ex: Mora sozinho(a) ou com familiares; presença de escadas, tapetes, iluminação"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Queixa Principal / Motivo da Consulta
                </label>
                <textarea
                  rows={3}
                  value={demographics.chiefComplaint}
                  onChange={(e) => updateDemographics({ chiefComplaint: e.target.value })}
                  placeholder="Descreva a demanda principal referida pelo idoso ou cuidador..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  História Clínica, Hábitos e Queixas Geriátricas (Sono, Dor, Eliminações)
                </label>
                <textarea
                  rows={3}
                  value={demographics.historyNotes}
                  onChange={(e) => updateDemographics({ historyNotes: e.target.value })}
                  placeholder="Noctúria, constipação, quedas recentes, alterações sensoriais, padrão de sono..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-700 mb-2.5">
                Comorbidades & Condições Crônicas Relevantes
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {COMMON_COMORBIDITIES.map((item) => {
                  const checked = demographics.comorbidities.includes(item);
                  return (
                    <label
                      key={item}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-md border text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'bg-teal-50 border-teal-300 text-teal-900 font-medium'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleComorbidity(item)}
                        className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                      />
                      <span>{item}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Sinais Vitais & Antropometria Geriátrica */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Exame Físico: Sinais Vitais, Hipotensão Ortostática e Antropometria
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Aferição da PA em decúbito/sentado e após 1–3 min em ortostase é obrigatória na investigação de quedas e tontura.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  PAS Supino/Sentado
                </label>
                <input
                  type="number"
                  value={vitals.pasSupino ?? ''}
                  onChange={(e) =>
                    updateVitals({ pasSupino: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="mmHg"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  PAD Supino/Sentado
                </label>
                <input
                  type="number"
                  value={vitals.padSupino ?? ''}
                  onChange={(e) =>
                    updateVitals({ padSupino: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="mmHg"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  PAS Ortostase (3 min)
                </label>
                <input
                  type="number"
                  value={vitals.pasOrtostase ?? ''}
                  onChange={(e) =>
                    updateVitals({ pasOrtostase: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="mmHg"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  PAD Ortostase (3 min)
                </label>
                <input
                  type="number"
                  value={vitals.padOrtostase ?? ''}
                  onChange={(e) =>
                    updateVitals({ padOrtostase: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="mmHg"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">FC (bpm)</label>
                <input
                  type="number"
                  value={vitals.fc ?? ''}
                  onChange={(e) => updateVitals({ fc: e.target.value ? Number(e.target.value) : null })}
                  placeholder="bpm"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">SpO₂ (%)</label>
                <input
                  type="number"
                  value={vitals.spo2 ?? ''}
                  onChange={(e) =>
                    updateVitals({ spo2: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="%"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Peso (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={vitals.pesoKg ?? ''}
                  onChange={(e) =>
                    updateVitals({ pesoKg: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="kg"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Altura (cm)</label>
                <input
                  type="number"
                  value={vitals.alturaCm ?? ''}
                  onChange={(e) =>
                    updateVitals({ alturaCm: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="cm"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Circ. Panturrilha (cm)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={vitals.cpCm ?? ''}
                  onChange={(e) =>
                    updateVitals({ cpCm: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="< 31 alerta"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Glicemia (mg/dL)
                </label>
                <input
                  type="number"
                  value={vitals.glicemia ?? ''}
                  onChange={(e) =>
                    updateVitals({ glicemia: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="mg/dL"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Temp (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  value={vitals.temp ?? ''}
                  onChange={(e) =>
                    updateVitals({ temp: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="°C"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Dor (EVA 0–10)</label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={vitals.dorEva ?? ''}
                  onChange={(e) =>
                    updateVitals({ dorEva: e.target.value ? Number(e.target.value) : null })
                  }
                  placeholder="0 a 10"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            {/* Interpretações Automáticas de Exame Físico */}
            <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-700 mb-1">Hipotensão Ortostática</div>
                <SeverityIndicator
                  severity={
                    !summary.orthostaticHypotension.evaluated
                      ? 'pendente'
                      : summary.orthostaticHypotension.positive
                        ? 'critico'
                        : 'normal'
                  }
                  label={summary.orthostaticHypotension.detail}
                  compact
                />
              </div>
              <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-700 mb-1">
                  IMC Geriátrico (Lipschitz / OPAS)
                </div>
                <div className="font-mono font-semibold text-slate-900 tabular-nums mb-0.5">
                  {summary.bmi.value ? `${summary.bmi.value} kg/m²` : '--'}
                </div>
                <SeverityIndicator
                  severity={summary.bmi.severity}
                  label={summary.bmi.classification}
                  compact
                />
              </div>
              <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-700 mb-1">
                  Reserva Muscular (Panturrilha)
                </div>
                <SeverityIndicator
                  severity={
                    summary.calfCircumference.value === null
                      ? 'pendente'
                      : summary.calfCircumference.sarcopeniaRisk
                        ? 'critico'
                        : 'normal'
                  }
                  label={summary.calfCircumference.detail}
                  compact
                />
              </div>
            </div>
          </section>

          {/* Revisão Farmacológica & Critérios de Beers 2023 */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Revisão Farmacológica & Rastreio pelos Critérios de Beers (AGS 2023)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Polifarmácia (≥ 5 medicamentos) e Medicamentos Potencialmente Inapropriados (MPIs) são detectados automaticamente ao adicionar o fármaco.
                </p>
              </div>
              <div className="text-xs font-mono tabular-nums font-semibold">
                {summary.polypharmacy.isPolypharmacy ? (
                  <SeverityIndicator
                    severity="critico"
                    label={`${summary.polypharmacy.count} fármacos · Polifarmácia detectada`}
                    compact
                  />
                ) : (
                  <SeverityIndicator
                    severity={summary.polypharmacy.count > 0 ? 'normal' : 'pendente'}
                    label={`${summary.polypharmacy.count} fármacos registrados`}
                    compact
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-4">
              <input
                type="text"
                value={newMedName}
                onChange={(e) => setNewMedName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMedication();
                  }
                }}
                placeholder="Nome do medicamento (ex: Clonazepam, Omeprazol, Amitriptilina)"
                className="sm:col-span-5 px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
              />
              <input
                type="text"
                value={newMedDose}
                onChange={(e) => setNewMedDose(e.target.value)}
                placeholder="Dose (ex: 2 mg)"
                className="sm:col-span-3 px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
              />
              <input
                type="text"
                value={newMedFreq}
                onChange={(e) => setNewMedFreq(e.target.value)}
                placeholder="Posologia (ex: 1x noite)"
                className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
              />
              <button
                type="button"
                onClick={handleAddMedication}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar</span>
              </button>
            </div>

            {medications.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-md">
                Nenhum medicamento registrado. Adicione os fármacos em uso contínuo ou esporádico (incluindo automedicação e fitoterápicos).
              </div>
            ) : (
              <div className="border border-slate-200 rounded-md overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4">Medicamento</th>
                      <th className="py-2.5 px-4">Dose / Posologia</th>
                      <th className="py-2.5 px-4">Alerta AGS Beers 2023</th>
                      <th className="py-2.5 px-4 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {medications.map((med) => {
                      const beers = matchBeersCriterion(med.name, med.beersClassId);
                      return (
                        <tr key={med.id} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-4 font-medium text-slate-900">{med.name}</td>
                          <td className="py-2.5 px-4 text-slate-600 font-mono text-xs tabular-nums">
                            {med.dose} · {med.frequency}
                          </td>
                          <td className="py-2.5 px-4">
                            {beers ? (
                              <div className="text-xs text-red-700">
                                <span className="inline-flex items-center gap-1 font-semibold">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  <span>MPI: {beers.drugClass}</span>
                                </span>
                                <p className="text-slate-600 mt-0.5">{beers.risk}</p>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Sem alerta automático Beers</span>
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveMedication(med.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                              aria-label={`Remover ${med.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {summary.polypharmacy.beersMatches.length > 0 && (
              <div className="mt-4 p-4 rounded-md bg-amber-50/70 border border-amber-200 text-xs text-slate-800 space-y-2">
                <div className="font-semibold text-amber-900">
                  Recomendações de Desprescrição / Cautela Detectadas:
                </div>
                {summary.polypharmacy.beersMatches.map(({ medication, criterion }) => (
                  <div key={medication.id}>
                    <span className="font-semibold">{medication.name}:</span> {criterion.recommendation}{' '}
                    <span className="text-slate-500">({criterion.evidenceStrength})</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'funcionalidade' && (
        <div className="space-y-6">
          {/* Índice de Katz */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Índice de Katz — Atividades Básicas de Vida Diária (ABVD)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{summary.katz.detail}</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {summary.katz.score !== null ? `${summary.katz.score} / 6` : '-- / 6'}
                </div>
                <SeverityIndicator
                  severity={summary.katz.severity}
                  label={summary.katz.classification}
                  compact
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 mt-2">
              {KATZ_ITEMS.map((item) => {
                const val = scales.katz[item.id];
                return (
                  <div key={item.id} className="py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-4">
                      <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                    </div>
                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => updateScale('katz', { ...scales.katz, [item.id]: 1 })}
                        className={`p-3 rounded-md border text-left text-xs transition-colors ${
                          val === 1
                            ? 'bg-teal-50 border-teal-600 text-teal-950 font-medium'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-semibold mb-0.5">Independente (1 pt)</div>
                        <div className="text-slate-600 font-normal">{item.independentDesc}</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateScale('katz', { ...scales.katz, [item.id]: 0 })}
                        className={`p-3 rounded-md border text-left text-xs transition-colors ${
                          val === 0
                            ? 'bg-amber-50 border-amber-500 text-amber-950 font-medium'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-semibold mb-0.5">Dependente (0 pts)</div>
                        <div className="text-slate-600 font-normal">{item.dependentDesc}</div>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Escala de Lawton & Brody */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Escala de Lawton & Brody — Atividades Instrumentais de Vida Diária (AIVD)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{summary.lawton.detail}</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {summary.lawton.score !== null ? `${summary.lawton.score} / 21` : '-- / 21'}
                </div>
                <SeverityIndicator
                  severity={summary.lawton.severity}
                  label={summary.lawton.classification}
                  compact
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 mt-2">
              {LAWTON_ITEMS.map((item) => {
                const val = scales.lawton[item.id];
                return (
                  <div key={item.id} className="py-4">
                    <div className="text-sm font-semibold text-slate-900 mb-2.5">{item.label}</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      {item.options.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            updateScale('lawton', { ...scales.lawton, [item.id]: opt.value })
                          }
                          className={`p-3 rounded-md border text-left text-xs transition-colors ${
                            val === opt.value
                              ? 'bg-teal-50 border-teal-600 text-teal-950 font-medium'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="font-mono font-semibold mr-1.5 tabular-nums">
                            [{opt.value} pt{opt.value > 1 ? 's' : ''}]
                          </span>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'cognicao_humor' && (
        <div className="space-y-6">
          {/* MEEM */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Mini-Exame do Estado Mental (MEEM — Folstein / Brucki et al.)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{summary.meem.detail}</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {summary.meem.score !== null ? `${summary.meem.score} / 30` : '-- / 30'}
                </div>
                <SeverityIndicator
                  severity={summary.meem.severity}
                  label={summary.meem.classification}
                  compact
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 mt-2">
              {MEEM_DOMAINS.map((domain) => {
                const current = scales.meem[domain.id];
                const possibleValues = Array.from({ length: domain.max + 1 }, (_, i) => i);
                return (
                  <div
                    key={domain.id}
                    className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    <div className="max-w-xl">
                      <div className="text-sm font-semibold text-slate-900">
                        {domain.label}{' '}
                        <span className="font-mono text-xs text-slate-500 font-normal">
                          (0 a {domain.max} pts)
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{domain.instruction}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {possibleValues.map((score) => (
                        <button
                          key={score}
                          type="button"
                          onClick={() =>
                            updateScale('meem', { ...scales.meem, [domain.id]: score })
                          }
                          className={`w-9 h-9 rounded-md border font-mono text-xs font-semibold tabular-nums transition-colors ${
                            current === score
                              ? 'bg-teal-700 border-teal-700 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* EDG-15 */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Escala de Depressão Geriátrica Reduzida (EDG-15 / Yesavage)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Considere como o paciente se sentiu na última semana. Itens positivos invertidos são calculados automaticamente.
                </p>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {summary.edg15.score !== null ? `${summary.edg15.score} / 15` : '-- / 15'}
                </div>
                <SeverityIndicator
                  severity={summary.edg15.severity}
                  label={summary.edg15.classification}
                  compact
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 mt-2">
              {EDG15_ITEMS.map((item) => {
                const ans = scales.edg15[item.id];
                return (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <span className="text-sm text-slate-800">{item.question}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {(['sim', 'nao'] as const).map((opt) => {
                        const selected = ans === opt;
                        const isRisk = opt === item.riskAnswer;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              updateScale('edg15', { ...scales.edg15, [item.id]: opt })
                            }
                            className={`px-4 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                              selected
                                ? isRisk
                                  ? 'bg-amber-50 border-amber-500 text-amber-900'
                                  : 'bg-teal-50 border-teal-600 text-teal-900'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {opt === 'sim' ? 'Sim' : 'Não'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'mobilidade_quedas' && (
        <div className="space-y-6">
          {/* TUG */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Timed Up and Go (TUG) — Mobilidade Funcional e Risco de Quedas
                </h2>
                <p className="text-xs text-slate-600 mt-1 max-w-2xl">
                  Cronometrar o tempo para o idoso levantar-se de uma cadeira com apoio de braços, caminhar 3 metros em passo habitual, girar 180°, retornar e sentar-se novamente.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Tempo (segundos)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    value={scales.tugSeconds ?? ''}
                    onChange={(e) =>
                      updateScale('tugSeconds', e.target.value ? Number(e.target.value) : null)
                    }
                    placeholder="Ex: 14.5"
                    className="w-32 px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <SeverityIndicator
                severity={summary.tug.severity}
                label={summary.tug.classification}
              />
              <span className="text-slate-500 font-mono">{summary.tug.detail}</span>
            </div>
          </section>

          {/* Escala de Morse */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Escala de Quedas de Morse (Morse Fall Scale)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{summary.morse.detail}</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {summary.morse.score !== null ? `${summary.morse.score} / 125` : '-- / 125'}
                </div>
                <SeverityIndicator
                  severity={summary.morse.severity}
                  label={summary.morse.classification}
                  compact
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 mt-2">
              {MORSE_CRITERIA.map((criterion) => {
                const val = scales.morse[criterion.id];
                return (
                  <div key={criterion.id} className="py-4">
                    <div className="text-sm font-semibold text-slate-900 mb-2.5">
                      {criterion.label}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {criterion.options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            updateScale('morse', { ...scales.morse, [criterion.id]: opt.value })
                          }
                          className={`p-3 rounded-md border text-left text-xs transition-colors ${
                            val === opt.value
                              ? 'bg-teal-50 border-teal-600 text-teal-950 font-medium'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'ivcf20' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                IVCF-20 — Índice de Vulnerabilidade Clínico-Funcional (Moraes et al.)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Rastreio multidimensional brasileiro de fragilidade com teto automático por bloco funcional (máx. 40 pts).
              </p>
            </div>
            <div className="text-right">
              <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                {summary.ivcf20.score !== null ? `${summary.ivcf20.score} / 40` : '-- / 40'}
              </div>
              <SeverityIndicator
                severity={summary.ivcf20.severity}
                label={summary.ivcf20.classification}
                compact
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200 mt-2">
            {IVCF20_QUESTIONS.map((q) => {
              const val = scales.ivcf20[q.id];
              return (
                <div
                  key={q.id}
                  className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="max-w-2xl">
                    <div className="text-[11px] font-medium text-teal-700">{q.block}</div>
                    <div className="text-sm text-slate-900 font-medium mt-0.5">{q.question}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {q.options.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          updateScale('ivcf20', { ...scales.ivcf20, [q.id]: opt.value })
                        }
                        className={`px-3 py-2 rounded-md border text-xs font-medium transition-colors ${
                          val === opt.value
                            ? opt.value > 0
                              ? 'bg-amber-50 border-amber-500 text-amber-950'
                              : 'bg-teal-50 border-teal-600 text-teal-950'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === 'nutricao' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  MAN-SF — Mini Avaliação Nutricional (Versão Reduzida / Triagem)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{summary.mansf.detail}</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {summary.mansf.score !== null ? `${summary.mansf.score} / 14` : '-- / 14'}
                </div>
                <SeverityIndicator
                  severity={summary.mansf.severity}
                  label={summary.mansf.classification}
                  compact
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 mt-2">
              {MANSF_ITEMS.map((item) => {
                const val = scales.mansf[item.id];
                return (
                  <div key={item.id} className="py-4">
                    <div className="text-sm font-semibold text-slate-900 mb-2.5">{item.label}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {item.options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            updateScale('mansf', { ...scales.mansf, [item.id]: opt.value })
                          }
                          className={`p-3 rounded-md border text-left text-xs transition-colors ${
                            val === opt.value
                              ? 'bg-teal-50 border-teal-600 text-teal-950 font-medium'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-3">
              Rastreio Rápido de Saúde Bucal e Disfagia
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  key: 'choking' as const,
                  label: 'Engasgos, tosse ou pigarro após deglutir líquidos/sólidos',
                },
                {
                  key: 'xerostomia' as const,
                  label: 'Xerostomia (boca seca persistente / efeito anticolinérgico)',
                },
                {
                  key: 'dentitionIssues' as const,
                  label: 'Edentulismo sem prótese ou prótese mal adaptada / dor oral',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className={`flex items-start gap-2.5 p-3.5 rounded-md border text-xs cursor-pointer ${
                    scales.dysphagiaScreen[item.key]
                      ? 'bg-amber-50 border-amber-400 text-amber-950 font-medium'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={scales.dysphagiaScreen[item.key]}
                    onChange={(e) =>
                      updateScale('dysphagiaScreen', {
                        ...scales.dysphagiaScreen,
                        [item.key]: e.target.checked,
                      })
                    }
                    className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'pele' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Escala de Braden — Risco de Lesão por Pressão (LPP)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{summary.braden.detail}</p>
            </div>
            <div className="text-right">
              <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                {summary.braden.score !== null ? `${summary.braden.score} / 23` : '-- / 23'}
              </div>
              <SeverityIndicator
                severity={summary.braden.severity}
                label={summary.braden.classification}
                compact
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200 mt-2">
            {BRADEN_CRITERIA.map((criterion) => {
              const val = scales.braden[criterion.id];
              return (
                <div key={criterion.id} className="py-4">
                  <div className="text-sm font-semibold text-slate-900 mb-2.5">{criterion.label}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {criterion.options.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          updateScale('braden', { ...scales.braden, [criterion.id]: opt.value })
                        }
                        className={`p-3 rounded-md border text-left text-xs transition-colors ${
                          val === opt.value
                            ? 'bg-teal-50 border-teal-600 text-teal-950 font-medium'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === 'social_cuidador' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Escala de Zarit Reduzida (Zarit-7) — Sobrecarga do Cuidador
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{summary.zarit7.detail}</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {summary.zarit7.score !== null ? `${summary.zarit7.score} / 28` : '-- / 28'}
                </div>
                <SeverityIndicator
                  severity={summary.zarit7.severity}
                  label={summary.zarit7.classification}
                  compact
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 mt-2">
              {ZARIT7_QUESTIONS.map((q) => {
                const val = scales.zarit7[q.id];
                return (
                  <div key={q.id} className="py-4">
                    <div className="text-sm text-slate-900 font-medium mb-2.5">{q.question}</div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {ZARIT_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            updateScale('zarit7', { ...scales.zarit7, [q.id]: opt.value })
                          }
                          className={`p-2.5 rounded-md border text-center text-xs transition-colors ${
                            val === opt.value
                              ? 'bg-teal-50 border-teal-600 text-teal-950 font-medium'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-3">
              Vigilância de Vulnerabilidade Social e Proteção à Pessoa Idosa
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label
                className={`flex items-start gap-2.5 p-4 rounded-md border text-xs cursor-pointer ${
                  scales.socialIsolationRisk
                    ? 'bg-amber-50 border-amber-400 text-amber-950 font-medium'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={scales.socialIsolationRisk}
                  onChange={(e) => updateScale('socialIsolationRisk', e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>
                  Risco de isolamento social / ausência de rede de apoio de emergência ou insegurança alimentar/financeira.
                </span>
              </label>

              <label
                className={`flex items-start gap-2.5 p-4 rounded-md border text-xs cursor-pointer ${
                  scales.violenceNeglectRisk
                    ? 'bg-red-50 border-red-400 text-red-950 font-medium'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={scales.violenceNeglectRisk}
                  onChange={(e) => updateScale('violenceNeglectRisk', e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-red-700 focus:ring-red-600"
                />
                <span>
                  Sinais de alerta para negligência, abuso financeiro, violência psicológica ou física (requer notificação SINAN e articulação CRAS/CREAS).
                </span>
              </label>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
