import { useEffect, useMemo, useState } from 'react';
import { FileText, Menu, Plus } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Step1Assessment } from './components/Step1Assessment';
import { Step2Diagnoses } from './components/Step2Diagnoses';
import { Step3Planning } from './components/Step3Planning';
import { Step4Conducts } from './components/Step4Conducts';
import { Step5Evolution } from './components/Step5Evolution';
import { ProtocolsLibrary } from './components/ProtocolsLibrary';
import { createEmptyConsultation, DEMO_CONSULTATIONS } from './data/demoPatients';
import { evaluateConsultation, generateSuggestionsFromAssessment } from './data/nursingEngine';
import { GeriatricConsultation, NursingStep } from './types/geriatria';

const STORAGE_KEY = 'gerosae_consultations_v1';

const STEP_LABELS: Record<NursingStep, string> = {
  etapa1: '01. Avaliação & AGA',
  etapa2: '02. Diagnósticos (NANDA-I)',
  etapa3: '03. Planejamento (NOC)',
  etapa4: '04. Condutas & Evidências',
  etapa5: '05. Evolução & Síntese',
  protocolos: 'Protocolos & Critérios',
};

function loadInitialConsultations(): GeriatricConsultation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to demo consultations if localStorage fails
  }
  return DEMO_CONSULTATIONS;
}

export default function App() {
  const [consultations, setConsultations] = useState<GeriatricConsultation[]>(
    loadInitialConsultations
  );
  const [activeId, setActiveId] = useState<string>(() => consultations[0]?.id ?? '');
  const [activeStep, setActiveStep] = useState<NursingStep>('etapa1');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(consultations));
    } catch {
      // Ignore storage quota errors
    }
  }, [consultations]);

  const activeConsultation = useMemo(() => {
    return consultations.find((c) => c.id === activeId) ?? consultations[0];
  }, [consultations, activeId]);

  const summary = useMemo(
    () => evaluateConsultation(activeConsultation),
    [activeConsultation]
  );

  const handleUpdateConsultation = (updated: GeriatricConsultation) => {
    setConsultations((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  };

  const handleNewConsultation = () => {
    const fresh = createEmptyConsultation();
    setConsultations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setActiveStep('etapa1');
  };

  const handleDeleteConsultation = (id: string) => {
    setConsultations((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id && next[0]) {
        setActiveId(next[0].id);
      }
      return next;
    });
  };

  const handleSelectStep = (step: NursingStep) => {
    // When entering Diagnoses, refresh auto-suggested flags from current AGA data
    if (step === 'etapa2') {
      const currentSummary = evaluateConsultation(activeConsultation);
      const synced = generateSuggestionsFromAssessment(activeConsultation, currentSummary);
      handleUpdateConsultation({
        ...activeConsultation,
        diagnoses: synced.diagnoses,
        outcomes: synced.outcomes,
        conducts: synced.conducts,
      });
    }
    setActiveStep(step);
  };

  const selectedDiagnosesCount = activeConsultation.diagnoses.filter((d) => d.selected).length;
  const selectedDxIds = new Set(
    activeConsultation.diagnoses.filter((d) => d.selected).map((d) => d.id)
  );
  const prescribedConductsCount = activeConsultation.conducts.filter(
    (c) => c.prescribed && selectedDxIds.has(c.diagnosisId)
  ).length;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        consultations={consultations}
        activeId={activeConsultation.id}
        activeStep={activeStep}
        summary={summary}
        selectedDiagnosesCount={selectedDiagnosesCount}
        prescribedConductsCount={prescribedConductsCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectConsultation={(id) => setActiveId(id)}
        onNewConsultation={handleNewConsultation}
        onDeleteConsultation={handleDeleteConsultation}
        onSelectStep={handleSelectStep}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Contextual Breadcrumb on left + max 2 primary actions on right */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Abrir navegação"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0">
                {activeConsultation.demographics.name || 'Nova Consulta'}
              </span>
              {activeConsultation.demographics.age && (
                <>
                  <span className="text-slate-400" aria-hidden="true">/</span>
                  <span className="text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                    {activeConsultation.demographics.age} anos
                  </span>
                </>
              )}
              <span className="text-slate-400 hidden sm:inline" aria-hidden="true">/</span>
              <span className="text-slate-500 truncate hidden sm:inline">
                {STEP_LABELS[activeStep]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleNewConsultation}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nova Consulta</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectStep('etapa5')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Exportar SAE</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {activeStep === 'etapa1' && (
            <Step1Assessment
              consultation={activeConsultation}
              summary={summary}
              onChange={handleUpdateConsultation}
              onAdvanceToDiagnoses={() => handleSelectStep('etapa2')}
            />
          )}

          {activeStep === 'etapa2' && (
            <Step2Diagnoses
              consultation={activeConsultation}
              summary={summary}
              onChange={handleUpdateConsultation}
              onAdvanceToPlanning={() => handleSelectStep('etapa3')}
            />
          )}

          {activeStep === 'etapa3' && (
            <Step3Planning
              consultation={activeConsultation}
              onChange={handleUpdateConsultation}
              onAdvanceToConducts={() => handleSelectStep('etapa4')}
            />
          )}

          {activeStep === 'etapa4' && (
            <Step4Conducts
              consultation={activeConsultation}
              onChange={handleUpdateConsultation}
              onAdvanceToEvolution={() => handleSelectStep('etapa5')}
            />
          )}

          {activeStep === 'etapa5' && (
            <Step5Evolution
              consultation={activeConsultation}
              summary={summary}
              onChange={handleUpdateConsultation}
            />
          )}

          {activeStep === 'protocolos' && <ProtocolsLibrary />}
        </main>
      </div>
    </div>
  );
}
