import { useState } from 'react';
import { ArrowRight, Plus, RefreshCw, Sparkles, CheckSquare, Square } from 'lucide-react';
import { FullAssessmentSummary, generateSuggestionsFromAssessment } from '../data/nursingEngine';
import { GeriatricConsultation, NursingDiagnosisItem } from '../types/geriatria';
import { SeverityIndicator } from './SeverityIndicator';

interface Step2DiagnosesProps {
  consultation: GeriatricConsultation;
  summary: FullAssessmentSummary;
  onChange: (updated: GeriatricConsultation) => void;
  onAdvanceToPlanning: () => void;
}

export function Step2Diagnoses({
  consultation,
  summary,
  onChange,
  onAdvanceToPlanning,
}: Step2DiagnosesProps) {
  const [customTitle, setCustomTitle] = useState('');
  const [customRelated, setCustomRelated] = useState('');
  const [customEvidenced, setCustomEvidenced] = useState('');

  const handleToggleDiagnosis = (id: string) => {
    const updatedDx = consultation.diagnoses.map((d) =>
      d.id === id ? { ...d, selected: !d.selected } : d
    );
    const targetDx = updatedDx.find((d) => d.id === id);
    const updatedConducts = consultation.conducts.map((c) =>
      c.diagnosisId === id && targetDx ? { ...c, prescribed: targetDx.selected } : c
    );
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      diagnoses: updatedDx,
      conducts: updatedConducts,
    });
  };

  const handleUpdateDiagnosis = (id: string, patch: Partial<NursingDiagnosisItem>) => {
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      diagnoses: consultation.diagnoses.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    });
  };

  const handleRecalculateFromAGA = () => {
    const fresh = generateSuggestionsFromAssessment(
      { ...consultation, diagnoses: [], outcomes: [], conducts: [] },
      summary
    );
    // Keep custom diagnoses
    const customs = consultation.diagnoses.filter((d) => d.id.startsWith('dx_custom_'));
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      diagnoses: [...fresh.diagnoses, ...customs],
      outcomes: fresh.outcomes,
      conducts: fresh.conducts,
    });
  };

  const handleAddCustomDiagnosis = () => {
    if (!customTitle.trim()) return;
    const newId = `dx_custom_${Date.now()}`;
    const newDx: NursingDiagnosisItem = {
      id: newId,
      code: 'NANDA',
      title: customTitle.trim(),
      domain: 'Personalizado',
      priority: 'media',
      relatedTo: customRelated.trim() || 'Fatores clínicos identificados na consulta',
      evidencedBy: customEvidenced.trim() || 'Achados da Avaliação Geriátrica Ampla',
      selected: true,
      isAutoSuggested: false,
      sourceEvidence: 'Avaliação Clínica do Enfermeiro',
    };
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      diagnoses: [...consultation.diagnoses, newDx],
      outcomes: [
        ...consultation.outcomes,
        {
          diagnosisId: newId,
          nocTitle: 'Resultado Esperado Personalizado',
          indicator: 'Evolução clínica favorável do indicador definido',
          baselineScore: 2,
          targetScore: 4,
          timeframe: '30 dias',
          customGoal: 'Alcançar estabilidade clínica até a reavaliação.',
        },
      ],
    });
    setCustomTitle('');
    setCustomRelated('');
    setCustomEvidenced('');
  };

  const selectedCount = consultation.diagnoses.filter((d) => d.selected).length;

  // Resumo dos achados alterados na AGA para transparência do raciocínio clínico
  const triggeredSignals: { label: string; detail: string; sev: 'atencao' | 'critico' }[] = [];
  if (summary.orthostaticHypotension.positive) {
    triggeredSignals.push({
      label: 'Hipotensão Ortostática',
      detail: summary.orthostaticHypotension.detail,
      sev: 'critico',
    });
  }
  if (summary.ivcf20.score !== null && summary.ivcf20.score >= 7) {
    triggeredSignals.push({
      label: `IVCF-20 (${summary.ivcf20.score}/40)`,
      detail: summary.ivcf20.classification,
      sev: summary.ivcf20.score >= 15 ? 'critico' : 'atencao',
    });
  }
  if (summary.polypharmacy.beersMatches.length > 0 || summary.polypharmacy.isPolypharmacy) {
    triggeredSignals.push({
      label: `Fármacos (${summary.polypharmacy.count} itens · ${summary.polypharmacy.beersMatches.length} Beers)`,
      detail: summary.polypharmacy.beersMatches.map((b) => b.medication.name).join(', ') || 'Polifarmácia ≥ 5',
      sev: 'critico',
    });
  }
  if (summary.meem.severity === 'atencao' || summary.meem.severity === 'critico') {
    triggeredSignals.push({
      label: `MEEM (${summary.meem.score}/30)`,
      detail: summary.meem.classification,
      sev: summary.meem.severity,
    });
  }
  if (summary.mansf.severity === 'atencao' || summary.mansf.severity === 'critico' || summary.calfCircumference.sarcopeniaRisk) {
    triggeredSignals.push({
      label: 'Risco Nutricional / Sarcopenia',
      detail: `${summary.mansf.score !== null ? `MAN-SF ${summary.mansf.score}/14` : ''} ${summary.calfCircumference.sarcopeniaRisk ? `· CP ${summary.calfCircumference.value} cm` : ''}`.trim(),
      sev: 'critico',
    });
  }
  if (summary.zarit7.severity === 'atencao' || summary.zarit7.severity === 'critico') {
    triggeredSignals.push({
      label: `Zarit-7 (${summary.zarit7.score}/28)`,
      detail: summary.zarit7.classification,
      sev: summary.zarit7.severity,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700 mb-1">
            Etapa 2 do Processo de Enfermagem · Raciocínio Diagnóstico
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            02. Diagnósticos de Enfermagem (NANDA-I)
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Os diagnósticos abaixo são sugeridos automaticamente a partir dos escores da AGA, sinais vitais e Critérios de Beers. Selecione, priorize e ajuste os enunciados clínicos.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRecalculateFromAGA}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sincronizar com AGA</span>
          </button>
          <button
            type="button"
            onClick={onAdvanceToPlanning}
            className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 text-white text-sm font-medium rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap"
          >
            <span>Planejar Metas ({selectedCount})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sinais Clínicos Rastreados na AGA */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Gatilhos Clínicos Detectados na Investigação (AGA)
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {triggeredSignals.length} alterações relevantes
          </span>
        </div>

        {triggeredSignals.length === 0 ? (
          <p className="text-xs text-slate-500">
            Nenhum gatilho crítico detectado ainda nas escalas preenchidas. Preencha os domínios da Etapa 1 ou selecione os diagnósticos manualmente abaixo.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {triggeredSignals.map((sig) => (
              <div
                key={sig.label}
                className="p-3 rounded-md bg-slate-50 border border-slate-200 text-xs"
              >
                <SeverityIndicator severity={sig.sev} label={sig.label} compact />
                <p className="text-slate-600 mt-1">{sig.detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lista de Diagnósticos NANDA-I */}
      <section className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        {consultation.diagnoses.map((dx) => (
          <div
            key={dx.id}
            className={`p-5 transition-colors ${dx.selected ? 'bg-white' : 'bg-slate-50/50'}`}
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <button
                  type="button"
                  onClick={() => handleToggleDiagnosis(dx.id)}
                  className="mt-0.5 text-teal-700 hover:text-teal-900 shrink-0"
                  aria-label={dx.selected ? `Remover diagnóstico ${dx.title}` : `Selecionar diagnóstico ${dx.title}`}
                >
                  {dx.selected ? (
                    <CheckSquare className="w-5 h-5" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-mono font-medium text-slate-700">Cód. {dx.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dx.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dx.sourceEvidence}</span>
                    {dx.isAutoSuggested && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-teal-700 font-medium">
                          <Sparkles className="w-3 h-3" />
                          <span>Sugerido pela AGA</span>
                        </span>
                      </>
                    )}
                  </div>

                  <h3
                    onClick={() => handleToggleDiagnosis(dx.id)}
                    className={`text-base font-semibold cursor-pointer ${
                      dx.selected ? 'text-slate-900' : 'text-slate-600'
                    }`}
                  >
                    {dx.title}
                  </h3>

                  {dx.selected && (
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Relacionado a / Fator de Risco
                        </label>
                        <textarea
                          rows={2}
                          value={dx.relatedTo}
                          onChange={(e) =>
                            handleUpdateDiagnosis(dx.id, { relatedTo: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Evidenciado por / Indicadores Clínicos
                        </label>
                        <textarea
                          rows={2}
                          value={dx.evidencedBy}
                          onChange={(e) =>
                            handleUpdateDiagnosis(dx.id, { evidencedBy: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {dx.selected && (
                <div className="flex items-center gap-2 shrink-0 pl-8 lg:pl-0">
                  <label className="text-xs text-slate-500">Prioridade:</label>
                  <select
                    value={dx.priority}
                    onChange={(e) =>
                      handleUpdateDiagnosis(dx.id, {
                        priority: e.target.value as 'alta' | 'media' | 'baixa',
                      })
                    }
                    className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-md bg-white focus:ring-2 focus:ring-teal-600"
                  >
                    <option value="alta">Alta prioridade</option>
                    <option value="media">Média prioridade</option>
                    <option value="baixa">Baixa prioridade</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Adicionar Diagnóstico Adicional */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">
          Incluir Outro Diagnóstico de Enfermagem
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Título do Diagnóstico (ex: Padrão de sono prejudicado)"
            className="px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
          />
          <input
            type="text"
            value={customRelated}
            onChange={(e) => setCustomRelated(e.target.value)}
            placeholder="Relacionado a..."
            className="px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
          />
          <input
            type="text"
            value={customEvidenced}
            onChange={(e) => setCustomEvidenced(e.target.value)}
            placeholder="Evidenciado por..."
            className="px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <button
          type="button"
          onClick={handleAddCustomDiagnosis}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-md hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar Diagnóstico</span>
        </button>
      </section>
    </div>
  );
}
