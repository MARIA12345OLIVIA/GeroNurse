import { useState } from 'react';
import { ArrowRight, CheckSquare, Plus, Square } from 'lucide-react';
import { INTERDISCIPLINARY_REFERRALS } from '../data/scales';
import { GeriatricConsultation, NursingConductItem } from '../types/geriatria';

interface Step4ConductsProps {
  consultation: GeriatricConsultation;
  onChange: (updated: GeriatricConsultation) => void;
  onAdvanceToEvolution: () => void;
}

export function Step4Conducts({
  consultation,
  onChange,
  onAdvanceToEvolution,
}: Step4ConductsProps) {
  const [customAction, setCustomAction] = useState('');
  const [customDxId, setCustomDxId] = useState(
    consultation.diagnoses.find((d) => d.selected)?.id || ''
  );

  const selectedDiagnoses = consultation.diagnoses.filter((d) => d.selected);

  const toggleConduct = (id: string) => {
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      conducts: consultation.conducts.map((c) =>
        c.id === id ? { ...c, prescribed: !c.prescribed } : c
      ),
    });
  };

  const toggleReferral = (ref: string) => {
    const exists = consultation.evaluation.referrals.includes(ref);
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      evaluation: {
        ...consultation.evaluation,
        referrals: exists
          ? consultation.evaluation.referrals.filter((r) => r !== ref)
          : [...consultation.evaluation.referrals, ref],
      },
    });
  };

  const handleAddCustomConduct = () => {
    if (!customAction.trim()) return;
    const targetDxId = customDxId || selectedDiagnoses[0]?.id || 'geral';
    const newItem: NursingConductItem = {
      id: `cond_custom_${Date.now()}`,
      diagnosisId: targetDxId,
      category: 'Prescrição Individualizada',
      action: customAction.trim(),
      rationale: 'Conduta individualizada conforme contexto clínico da consulta.',
      reference: 'Avaliação Clínica / COFEN 736/2024',
      prescribed: true,
    };
    onChange({
      ...consultation,
      updatedAt: new Date().toISOString(),
      conducts: [...consultation.conducts, newItem],
    });
    setCustomAction('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700 mb-1">
            Etapa 4 do Processo de Enfermagem · Implementação Clínica
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            04. Condutas & Prescrição de Enfermagem Baseada em Evidências
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Selecione as intervenções (NIC) e protocolos clínicos aplicáveis aos diagnósticos ativos, acompanhados de sua justificativa científica e referência de diretriz.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdvanceToEvolution}
          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 text-white text-sm font-medium rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span>Gerar Evolução & SAE</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {selectedDiagnoses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
          <p className="text-sm font-medium text-slate-800">
            Nenhum diagnóstico ativo para vincular condutas.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Selecione pelo menos um diagnóstico na Etapa 2 para visualizar os pacotes de condutas baseadas em evidências.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {selectedDiagnoses.map((dx) => {
            const dxConducts = consultation.conducts.filter((c) => c.diagnosisId === dx.id);
            return (
              <section
                key={dx.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">
                      Diagnóstico {dx.code} · {dx.domain}
                    </div>
                    <h2 className="text-base font-semibold text-slate-900">{dx.title}</h2>
                  </div>
                  <span className="text-xs font-mono text-slate-600 tabular-nums">
                    {dxConducts.filter((c) => c.prescribed).length}/{dxConducts.length} prescritas
                  </span>
                </div>

                {dxConducts.length === 0 ? (
                  <div className="p-5 text-xs text-slate-500">
                    Diagnóstico personalizado sem pacote padrão — adicione condutas específicas abaixo.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {dxConducts.map((cond) => (
                      <div
                        key={cond.id}
                        onClick={() => toggleConduct(cond.id)}
                        className="p-4 flex items-start gap-3 cursor-pointer hover:bg-slate-50/70 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleConduct(cond.id);
                          }}
                          className="mt-0.5 text-teal-700 shrink-0"
                          aria-label={`Prescrever conduta ${cond.category}`}
                        >
                          {cond.prescribed ? (
                            <CheckSquare className="w-5 h-5" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-400" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                            <span className="font-semibold text-teal-800">{cond.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{cond.reference}</span>
                          </div>
                          <p
                            className={`text-sm font-medium ${
                              cond.prescribed ? 'text-slate-900' : 'text-slate-600'
                            }`}
                          >
                            {cond.action}
                          </p>
                          <p className="text-xs text-slate-600 mt-1">
                            <span className="font-medium text-slate-700">Fundamentação:</span>{' '}
                            {cond.rationale}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Adicionar Prescrição Individualizada */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">
          Prescrever Conduta Individualizada Adicional
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <select
            value={customDxId}
            onChange={(e) => setCustomDxId(e.target.value)}
            className="md:col-span-4 px-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:ring-2 focus:ring-teal-600"
          >
            {selectedDiagnoses.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={customAction}
            onChange={(e) => setCustomAction(e.target.value)}
            placeholder="Descreva a prescrição de enfermagem ou orientação específica..."
            className="md:col-span-6 px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
          />
          <button
            type="button"
            onClick={handleAddCustomConduct}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 text-white text-xs font-medium rounded-md hover:bg-slate-800 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Prescrever</span>
          </button>
        </div>
      </section>

      {/* Articulação Interdisciplinar */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-1">
          Encaminhamentos e Articulação Interdisciplinar (PTS)
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Marque os profissionais necessários para o cuidado compartilhado após a investigação da AGA.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {INTERDISCIPLINARY_REFERRALS.map((ref) => {
            const checked = consultation.evaluation.referrals.includes(ref);
            return (
              <label
                key={ref}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-xs cursor-pointer transition-colors ${
                  checked
                    ? 'bg-teal-50 border-teal-400 text-teal-950 font-medium'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleReferral(ref)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>{ref}</span>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}
