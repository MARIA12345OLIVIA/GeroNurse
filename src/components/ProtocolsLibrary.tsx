import { useState } from 'react';
import { Search } from 'lucide-react';
import { BEERS_2023_CRITERIA, MEEM_CUTOFFS, EDUCATION_LABELS } from '../data/scales';
import { EducationLevel } from '../types/geriatria';

const GIANTS_5I = [
  {
    name: '1. Instabilidade Postural & Quedas',
    investigation: 'TUG (≥ 20s), Escala de Morse, PA Supino vs Ortostase (queda ≥ 20/10 mmHg), acuidade visual, calçados e fármacos.',
    conduct: 'Levantamento em 2 tempos, adaptação ambiental domiciliar, treino de equilíbrio/força e revisão de psicotrópicos.',
  },
  {
    name: '2. Insuficiência Cognitiva (Demência, Delirium, Depressão)',
    investigation: 'MEEM ajustado por escolaridade, EDG-15, CAM para Delirium se início agudo/flutuante, TSH e B12.',
    conduct: 'Diferenciar delirium (emergência clínica) de demência; rotina estruturada; rastrear depressão mascarada.',
  },
  {
    name: '3. Iatrogenia & Polifarmácia',
    investigation: 'Conciliação medicamentosa (≥ 5 fármacos = polifarmácia), Critérios de Beers 2023 e cascata iatrogênica.',
    conduct: 'Nota técnica para desprescrição gradual, caixa organizadora visual e validação da capacidade de autoadministração.',
  },
  {
    name: '4. Incontinência Esfincteriana',
    investigation: 'IVCF-20 (Q17), Katz continência, diário miccional, investigação de ITU sintomática, constipação e uso de diuréticos.',
    conduct: 'Micção programada, manejo de constipação, redução de cafeína noturna e proteção de pele perineal.',
  },
  {
    name: '5. Imobilidade & Sarcopenia / Inanição',
    investigation: 'Circunferência da Panturrilha (< 31 cm), IMC geriátrico (< 22 kg/m²), MAN-SF, Escala de Braden e disfagia.',
    conduct: 'Aporte proteico fracionado (1,0–1,2 g/kg/dia), prevenção de LPP, fisioterapia motora e avaliação fonoaudiológica.',
  },
];

export function ProtocolsLibrary() {
  const [search, setSearch] = useState('');

  const filteredBeers = BEERS_2023_CRITERIA.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.drugClass.toLowerCase().includes(q) ||
      b.examples.some((ex) => ex.toLowerCase().includes(q)) ||
      b.risk.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-teal-700 mb-1">
          Consulta Rápida Baseada em Evidências
        </p>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Protocolos Geriátricos & Critérios de Referência
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Referências validadas para o Brasil e diretrizes internacionais utilizadas pelo motor de investigação clínica do GeroSAE.
        </p>
      </div>

      {/* Tabela de Pontos de Corte Brasileiros */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Pontos de Corte Validados para Pessoa Idosa (Brasil)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-xs font-semibold text-slate-700 mb-2">
              MEEM por Escolaridade (Brucki et al., 2003)
            </h3>
            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 px-3">Faixa de Escolaridade</th>
                    <th className="py-2 px-3 text-right">Corte Mínimo Normal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {Object.entries(EDUCATION_LABELS).map(([k, label]) => (
                    <tr key={k}>
                      <td className="py-2 px-3 text-slate-800">{label}</td>
                      <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                        ≥ {MEEM_CUTOFFS[k as EducationLevel]} / 30
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-700 mb-2">
              Parâmetros Antropométricos e Funcionais Geriátricos
            </h3>
            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 px-3">Parâmetro</th>
                    <th className="py-2 px-3">Referência Geriátrica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">IMC (Lipschitz / OPAS)</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-700">
                      &lt; 22 Baixo peso · 22–27 Eutrófico · &gt; 27 Sobrepeso
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">Circ. Panturrilha (CP)</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-700">
                      &lt; 31 cm indica depleção muscular / sarcopenia
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">Hipotensão Ortostática</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-700">
                      Queda ≥ 20 mmHg PAS ou ≥ 10 mmHg PAD (1–3 min)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">IVCF-20 (Moraes et al.)</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-700">
                      0–6 Robusto · 7–14 Risco · 15–40 Idoso Frágil
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-900">Timed Up and Go (TUG)</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-700">
                      &lt; 10s Normal · 20–29s Moderado · ≥ 30s Alto Risco
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Os 5 Gigantes da Geriatria */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Investigação dos Gigantes da Geriatria (Síndromes Geriátricas)
        </h2>
        <div className="divide-y divide-slate-200">
          {GIANTS_5I.map((g) => (
            <div key={g.name} className="py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
              <div className="lg:col-span-4 font-semibold text-sm text-slate-900">{g.name}</div>
              <div className="lg:col-span-4 text-slate-700">
                <span className="font-semibold text-slate-900 block mb-0.5">O que investigar na AGA:</span>
                {g.investigation}
              </div>
              <div className="lg:col-span-4 text-slate-700">
                <span className="font-semibold text-teal-800 block mb-0.5">Conduta prioritária:</span>
                {g.conduct}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Critérios de Beers 2023 */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Critérios de Beers (AGS 2023) — Medicamentos Potencialmente Inapropriados
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Principais classes evitadas na pessoa idosa pela elevada relação risco-benefício.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar fármaco ou classe..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
          {filteredBeers.map((b) => (
            <div key={b.id} className="p-4 text-xs space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{b.drugClass}</h3>
                <span className="text-slate-500 font-medium">{b.evidenceStrength}</span>
              </div>
              <div className="text-slate-700">
                <span className="font-semibold">Exemplos comuns:</span>{' '}
                <span className="font-mono">{b.examples.join(', ')}</span>
              </div>
              <div className="text-red-800">
                <span className="font-semibold">Risco clínico:</span> {b.risk}
              </div>
              <div className="text-teal-900">
                <span className="font-semibold">Conduta recomendada:</span> {b.recommendation}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
