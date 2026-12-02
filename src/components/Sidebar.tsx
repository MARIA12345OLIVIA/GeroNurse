import {
  BookOpen,
  ClipboardCheck,
  FileText,
  ListChecks,
  Plus,
  Stethoscope,
  Target,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { FullAssessmentSummary } from '../data/nursingEngine';
import { GeriatricConsultation, NursingStep } from '../types/geriatria';

interface SidebarProps {
  consultations: GeriatricConsultation[];
  activeId: string;
  activeStep: NursingStep;
  summary: FullAssessmentSummary;
  selectedDiagnosesCount: number;
  prescribedConductsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectConsultation: (id: string) => void;
  onNewConsultation: () => void;
  onDeleteConsultation: (id: string) => void;
  onSelectStep: (step: NursingStep) => void;
}

export function Sidebar({
  consultations,
  activeId,
  activeStep,
  summary,
  selectedDiagnosesCount,
  prescribedConductsCount,
  mobileOpen,
  onCloseMobile,
  onSelectConsultation,
  onNewConsultation,
  onDeleteConsultation,
  onSelectStep,
}: SidebarProps) {
  const steps: {
    id: NursingStep;
    title: string;
    meta: string;
    icon: typeof Stethoscope;
  }[] = [
    {
      id: 'etapa1',
      title: '01. Avaliação & AGA',
      meta: `${summary.completedScalesCount}/${summary.totalScalesCount} escalas`,
      icon: Stethoscope,
    },
    {
      id: 'etapa2',
      title: '02. Diagnósticos',
      meta: `${selectedDiagnosesCount} NANDA-I`,
      icon: ListChecks,
    },
    {
      id: 'etapa3',
      title: '03. Planejamento',
      meta: `${selectedDiagnosesCount} metas NOC`,
      icon: Target,
    },
    {
      id: 'etapa4',
      title: '04. Condutas',
      meta: `${prescribedConductsCount} prescritas`,
      icon: ClipboardCheck,
    },
    {
      id: 'etapa5',
      title: '05. Evolução & Síntese',
      meta: 'SAE / SOAP',
      icon: FileText,
    },
  ];

  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[272px]">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 block">
            GeroSAE
          </span>
          <span className="text-xs text-slate-500 block mt-0.5">
            Processo de Enfermagem · AGA
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          aria-label="Fechar menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Patient / Consultation Switcher */}
      <div className="px-4 py-4 border-b border-slate-200">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold text-slate-600">
            Consultas Ativas
          </span>
          <button
            type="button"
            onClick={() => {
              onNewConsultation();
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova</span>
          </button>
        </div>

        <div className="space-y-1 max-h-44 overflow-y-auto pr-0.5">
          {consultations.map((c) => {
            const isActive = c.id === activeId;
            return (
              <div
                key={c.id}
                className={`group flex items-center justify-between rounded-md px-2.5 py-2 transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-900 border border-teal-200'
                    : 'text-slate-700 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectConsultation(c.id);
                    onCloseMobile();
                  }}
                  className="flex items-center gap-2 text-left min-w-0 flex-1"
                >
                  <UserRound className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {c.demographics.name || 'Nova Consulta'}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums truncate">
                      {c.demographics.age ? `${c.demographics.age} anos` : 'Idade pendente'} · {c.demographics.sex}
                    </div>
                  </div>
                </button>
                {consultations.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteConsultation(c.id)}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-red-600 transition-opacity"
                    title="Remover consulta"
                    aria-label={`Remover consulta de ${c.demographics.name || 'paciente'}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5 Etapas do Processo de Enfermagem */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Etapas do Processo de Enfermagem">
        <div className="px-2 pb-2 text-xs font-semibold text-slate-500">
          Processo de Enfermagem (COFEN 736)
        </div>
        {steps.map((step) => {
          const Icon = step.icon;
          const active = activeStep === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                onSelectStep(step.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-left transition-colors ${
                active
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-100' : 'text-slate-400'}`} />
                <span className="text-sm font-medium truncate">{step.title}</span>
              </span>
              <span
                className={`text-[11px] tabular-nums whitespace-nowrap shrink-0 ml-2 ${
                  active ? 'text-teal-100' : 'text-slate-500'
                }`}
              >
                {step.meta}
              </span>
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-200">
          <div className="px-2 pb-2 text-xs font-semibold text-slate-500">
            Referência Baseada em Evidências
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectStep('protocolos');
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-left transition-colors ${
              activeStep === 'protocolos'
                ? 'bg-teal-700 text-white'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BookOpen className={`w-4 h-4 shrink-0 ${activeStep === 'protocolos' ? 'text-teal-100' : 'text-slate-400'}`} />
            <span className="text-sm font-medium truncate">Protocolos & Critérios</span>
          </button>
        </div>
      </nav>

      {/* Clinical Quick Summary Footer */}
      <div className="px-4 py-3.5 border-t border-slate-200 bg-slate-50/70">
        <div className="text-xs font-medium text-slate-700 mb-1">
          Síntese AGA Atual
        </div>
        <div className="text-[11px] text-slate-600 space-y-1 tabular-nums">
          <div className="flex justify-between">
            <span>IVCF-20 (Fragilidade)</span>
            <span className="font-mono font-semibold text-slate-900">
              {summary.ivcf20.score !== null ? `${summary.ivcf20.score}/40` : '--'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>MEEM (Cognição)</span>
            <span className="font-mono font-semibold text-slate-900">
              {summary.meem.score !== null ? `${summary.meem.score}/30` : '--'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Fármacos / Beers</span>
            <span className="font-mono font-semibold text-slate-900">
              {summary.polypharmacy.count} ({summary.polypharmacy.beersMatches.length} MPI)
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 no-print">{sidebarBody}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
