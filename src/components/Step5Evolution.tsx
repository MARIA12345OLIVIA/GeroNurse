import { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import { buildSoapSummaryText, FullAssessmentSummary } from '../data/nursingEngine';
import { EDUCATION_LABELS } from '../data/scales';
import { ConsultationEvaluation, GeriatricConsultation } from '../types/geriatria';
import { SeverityIndicator } from './SeverityIndicator';

interface Step5EvolutionProps {
  consultation: GeriatricConsultation;
  summary: FullAssessmentSummary;
  onChange: (updated: GeriatricConsultation) => void;
}

const RED_FLAGS = [
  'Suspeita de Delirium agudo (início súbito / curso flutuante)',
  'Quedas recorrentes com risco de fratura ou trauma craniano',
  'Perda ponderal involuntária > 5% em 6 meses',
  'Ideação suicida ou depressão grave (EDG-15 ≥ 11)',
  'Sobrecarga severa do cuidador ou indício de negligência/violência',
];

export function Step5Evolution({
  consultation,
  summary,
  onChange,
}: Step5EvolutionProps) {
  const [copied, setCopied] = useState(false);

  const updateEval = (patch: Partial<ConsultationEvaluation>) => {
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      evaluation: { ...consultation.evaluation, ...patch },
    });
  };

  const toggleRedFlag = (flag: string) => {
    const exists = consultation.evaluation.redFlagsChecked.includes(flag);
    updateEval({
      redFlagsChecked: exists
        ? consultation.evaluation.redFlagsChecked.filter((f) => f !== flag)
        : [...consultation.evaluation.redFlagsChecked, flag],
    });
  };

  const soapText = buildSoapSummaryText(consultation, summary);

  const handleCopySoap = async () => {
    try {
      await navigator.clipboard.writeText(soapText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const selectedDx = consultation.diagnoses.filter((d) => d.selected);
  const prescribedConducts = consultation.conducts.filter(
    (c) => c.prescribed && selectedDx.some((d) => d.id === c.diagnosisId)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-medium text-teal-700 mb-1">
            Etapa 5 do Processo de Enfermagem · Avaliação & Registro Clínico
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            05. Evolução de Enfermagem & Síntese SAE / SOAP
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Registre a avaliação evolutiva, sinais de alerta e aprazamento, e exporte o documento estruturado para o prontuário eletrônico ou impressão.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySoap}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copiado para Prontuário' : 'Copiar Texto SAE'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 text-white text-sm font-medium rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Relatório</span>
          </button>
        </div>
      </div>

      {/* Avaliação Evolutiva e Sinais de Alerta */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5 no-print">
        <h2 className="text-base font-semibold text-slate-900">
          Avaliação de Enfermagem & Sinais de Alerta (Red Flags)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Status do Acompanhamento (5ª Etapa COFEN 736/2024)
            </label>
            <select
              value={consultation.evaluation.status}
              onChange={(e) =>
                updateEval({
                  status: e.target.value as ConsultationEvaluation['status'],
                })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:ring-2 focus:ring-teal-600"
            >
              <option value="inicial">Consulta Inicial (Linha de base estabelecida)</option>
              <option value="em_acompanhamento">Em Acompanhamento (Metas em curso)</option>
              <option value="meta_alcancada">Metas Alcançadas (Manter prevenção)</option>
              <option value="reavaliar_plano">Reavaliar Plano de Cuidados</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Aprazamento de Retorno (dias)
            </label>
            <select
              value={consultation.evaluation.returnIntervalDays}
              onChange={(e) => updateEval({ returnIntervalDays: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md bg-white focus:ring-2 focus:ring-teal-600"
            >
              <option value={7}>7 dias (Alta prioridade / Risco agudo)</option>
              <option value={15}>15 dias (Idoso frágil / Ajuste terapêutico)</option>
              <option value={30}>30 dias (Padrão AGA)</option>
              <option value={60}>60 dias (Acompanhamento moderado)</option>
              <option value={90}>90 dias (Idoso robusto / Manutenção)</option>
            </select>
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-700 mb-2">
            Sinais de Alerta (Red Flags) Identificados
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {RED_FLAGS.map((flag) => {
              const checked = consultation.evaluation.redFlagsChecked.includes(flag);
              return (
                <label
                  key={flag}
                  className={`flex items-start gap-2.5 p-3 rounded-md border text-xs cursor-pointer ${
                    checked
                      ? 'bg-red-50 border-red-300 text-red-950 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRedFlag(flag)}
                    className="mt-0.5 rounded border-slate-300 text-red-700 focus:ring-red-600"
                  />
                  <span>{flag}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Notas de Evolução de Enfermagem
          </label>
          <textarea
            rows={3}
            value={consultation.evaluation.clinicalNotes}
            onChange={(e) => updateEval({ clinicalNotes: e.target.value })}
            placeholder="Registre impressões clínicas adicionais, resposta às orientações, compreensão do cuidador e pactuações..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </section>

      {/* Documento Estruturado de Síntese (Visível na tela e formatado para impressão) */}
      <article className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 print-container space-y-6">
        <header className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <div className="text-xs font-medium text-teal-700">
              Registro Estruturado de Consulta de Enfermagem Geriátrica · COFEN 736/2024
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              {consultation.demographics.name || 'Paciente sem identificação'}
            </h2>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              {consultation.demographics.age ? `${consultation.demographics.age} anos` : 'Idade não informada'}{' '}
              · Sexo {consultation.demographics.sex} · {EDUCATION_LABELS[consultation.demographics.education]}
              {consultation.demographics.caregiverName
                ? ` · Cuidador: ${consultation.demographics.caregiverName} (${consultation.demographics.caregiverRelation || 'familiar'})`
                : ''}
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums sm:text-right">
            <div>Atualizado em</div>
            <div>{new Date(consultation.updatedAt).toLocaleString('pt-BR')}</div>
          </div>
        </header>

        {/* Quadro Resumo das Escalas AGA */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            1. Quadro de Escalas da Avaliação Geriátrica Ampla (AGA)
          </h3>
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="py-2 px-3">Instrumento</th>
                  <th className="py-2 px-3">Domínio</th>
                  <th className="py-2 px-3 text-right">Escore</th>
                  <th className="py-2 px-3">Interpretação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {[
                  { name: 'IVCF-20', domain: 'Vulnerabilidade / Fragilidade', res: summary.ivcf20 },
                  { name: 'Índice de Katz', domain: 'ABVD', res: summary.katz },
                  { name: 'Lawton & Brody', domain: 'AIVD', res: summary.lawton },
                  { name: 'MEEM', domain: 'Cognição', res: summary.meem },
                  { name: 'EDG-15', domain: 'Humor / Depressão', res: summary.edg15 },
                  { name: 'TUG (segundos)', domain: 'Mobilidade Funcional', res: summary.tug },
                  { name: 'Escala de Morse', domain: 'Risco de Quedas', res: summary.morse },
                  { name: 'MAN-SF', domain: 'Nutrição', res: summary.mansf },
                  { name: 'Escala de Braden', domain: 'Risco de LPP', res: summary.braden },
                  { name: 'Zarit-7', domain: 'Sobrecarga do Cuidador', res: summary.zarit7 },
                ].map((row) => (
                  <tr key={row.name}>
                    <td className="py-2 px-3 font-medium text-slate-900">{row.name}</td>
                    <td className="py-2 px-3 text-slate-600">{row.domain}</td>
                    <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {row.res.score !== null
                        ? row.name.includes('TUG')
                          ? `${row.res.score}s`
                          : `${row.res.score}/${row.res.maxScore}`
                        : '--'}
                    </td>
                    <td className="py-2 px-3">
                      <SeverityIndicator
                        severity={row.res.severity}
                        label={row.res.classification}
                        compact
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Diagnósticos & Metas */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            2. Diagnósticos (NANDA-I) e Metas Pactuadas (NOC)
          </h3>
          {selectedDx.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhum diagnóstico selecionado.</p>
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
              {selectedDx.map((dx) => {
                const outcome = consultation.outcomes.find((o) => o.diagnosisId === dx.id);
                return (
                  <div key={dx.id} className="p-3.5 text-xs space-y-1">
                    <div className="font-semibold text-slate-900">
                      {dx.title} <span className="font-mono text-slate-500">({dx.code})</span> · Prioridade {dx.priority}
                    </div>
                    <div className="text-slate-600">
                      <span className="font-medium text-slate-700">Relacionado a:</span> {dx.relatedTo}
                    </div>
                    <div className="text-slate-600">
                      <span className="font-medium text-slate-700">Evidenciado por:</span> {dx.evidencedBy}
                    </div>
                    {outcome && (
                      <div className="text-teal-800 pt-1 font-medium">
                        Meta NOC: {outcome.nocTitle} ({outcome.baselineScore}/5 → {outcome.targetScore}/5 em {outcome.timeframe}) — {outcome.customGoal}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Condutas Prescritas */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            3. Condutas e Prescrição de Enfermagem Baseada em Evidências
          </h3>
          {prescribedConducts.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma conduta prescrita.</p>
          ) : (
            <ol className="list-decimal list-inside space-y-2 text-xs text-slate-800">
              {prescribedConducts.map((c) => (
                <li key={c.id} className="leading-relaxed">
                  <span className="font-semibold text-slate-900">[{c.category}]</span> {c.action}{' '}
                  <span className="text-slate-500">({c.reference})</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Encaminhamentos, Red Flags e Aprazamento */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200 text-xs">
          <div>
            <div className="font-semibold text-slate-900 mb-1">Encaminhamentos Interdisciplinares</div>
            {consultation.evaluation.referrals.length === 0 ? (
              <p className="text-slate-500">Sem encaminhamentos adicionais no momento.</p>
            ) : (
              <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                {consultation.evaluation.referrals.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <div className="font-semibold text-slate-900 mb-1">Avaliação & Retorno</div>
            <p className="text-slate-700">
              Retorno programado em <span className="font-mono font-semibold">{consultation.evaluation.returnIntervalDays} dias</span>.
            </p>
            {consultation.evaluation.clinicalNotes && (
              <p className="text-slate-600 mt-1">{consultation.evaluation.clinicalNotes}</p>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
