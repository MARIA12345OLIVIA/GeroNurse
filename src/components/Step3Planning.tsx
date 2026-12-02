import { ArrowRight } from 'lucide-react';
import { GeriatricConsultation, NursingOutcomeItem } from '../types/geriatria';

interface Step3PlanningProps {
  consultation: GeriatricConsultation;
  onChange: (updated: GeriatricConsultation) => void;
  onAdvanceToConducts: () => void;
}

const LIKERT_LABELS = [
  '1 · Gravemente comprometido',
  '2 · Substancialmente comprometido',
  '3 · Moderadamente comprometido',
  '4 · Levemente comprometido',
  '5 · Não comprometido',
];

export function Step3Planning({
  consultation,
  onChange,
  onAdvanceToConducts,
}: Step3PlanningProps) {
  const selectedDiagnoses = consultation.diagnoses.filter((d) => d.selected);

  const updateOutcome = (diagnosisId: string, patch: Partial<NursingOutcomeItem>) => {
    const exists = consultation.outcomes.some((o) => o.diagnosisId === diagnosisId);
    const updatedOutcomes = exists
      ? consultation.outcomes.map((o) => (o.diagnosisId === diagnosisId ? { ...o, ...patch } : o))
      : [
          ...consultation.outcomes,
          {
            diagnosisId,
            nocTitle: 'Resultado Esperado (NOC)',
            indicator: 'Melhora clínica do indicador selecionado',
            baselineScore: 2,
            targetScore: 4,
            timeframe: '30 dias',
            customGoal: '',
            ...patch,
          },
        ];

    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      outcomes: updatedOutcomes,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700 mb-1">
            Etapa 3 do Processo de Enfermagem · Metas Terapêuticas
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            03. Planejamento de Enfermagem (NOC)
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Defina resultados esperados proporcionais à reserva funcional do idoso, estabelecendo linha de base, meta na escala Likert (1 a 5) e prazo de reavaliação.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdvanceToConducts}
          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 text-white text-sm font-medium rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span>Definir Condutas (NIC)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {selectedDiagnoses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
          <p className="text-sm font-medium text-slate-800">
            Nenhum diagnóstico de enfermagem selecionado na Etapa 2.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Retorne à Etapa 2 para selecionar ou sincronizar os diagnósticos identificados na Avaliação Geriátrica Ampla.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {selectedDiagnoses.map((dx) => {
            const outcome = consultation.outcomes.find((o) => o.diagnosisId === dx.id) ?? {
              diagnosisId: dx.id,
              nocTitle: 'Resultado Esperado (NOC)',
              indicator: 'Indicador clínico',
              baselineScore: 2,
              targetScore: 4,
              timeframe: '30 dias',
              customGoal: '',
            };

            return (
              <section
                key={dx.id}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <div className="text-xs text-slate-500">
                      Diagnóstico {dx.code} · Prioridade {dx.priority}
                    </div>
                    <h2 className="text-base font-semibold text-slate-900">{dx.title}</h2>
                  </div>
                  <div className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
                    Atual {outcome.baselineScore}/5 → Meta {outcome.targetScore}/5 ({outcome.timeframe})
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Resultado Esperado (NOC)
                    </label>
                    <input
                      type="text"
                      value={outcome.nocTitle}
                      onChange={(e) =>
                        updateOutcome(dx.id, { nocTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Indicador Clínico Observável
                    </label>
                    <input
                      type="text"
                      value={outcome.indicator}
                      onChange={(e) =>
                        updateOutcome(dx.id, { indicator: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pontuação Atual (Linha de Base)
                    </label>
                    <select
                      value={outcome.baselineScore}
                      onChange={(e) =>
                        updateOutcome(dx.id, { baselineScore: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md bg-white focus:ring-2 focus:ring-teal-600"
                    >
                      {LIKERT_LABELS.map((lbl, idx) => (
                        <option key={lbl} value={idx + 1}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Meta Pactuada
                    </label>
                    <select
                      value={outcome.targetScore}
                      onChange={(e) =>
                        updateOutcome(dx.id, { targetScore: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md bg-white focus:ring-2 focus:ring-teal-600"
                    >
                      {LIKERT_LABELS.map((lbl, idx) => (
                        <option key={lbl} value={idx + 1}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Prazo para Alcance
                    </label>
                    <select
                      value={outcome.timeframe}
                      onChange={(e) =>
                        updateOutcome(dx.id, { timeframe: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:ring-2 focus:ring-teal-600"
                    >
                      <option value="7 dias">7 dias</option>
                      <option value="15 dias">15 dias</option>
                      <option value="30 dias">30 dias</option>
                      <option value="45 dias">45 dias</option>
                      <option value="60 dias">60 dias</option>
                      <option value="90 dias">90 dias</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Meta Compartilhada com Idoso e Cuidador
                  </label>
                  <input
                    type="text"
                    value={outcome.customGoal}
                    onChange={(e) =>
                      updateOutcome(dx.id, { customGoal: e.target.value })
                    }
                    placeholder="Descreva o objetivo prático e mensurável pactuado..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
