/* Contenedor modal unificado de Mode Pacient para las 4 regiones (sin menciones RGPD, Escape, táctil >=44px). */
import * as React from 'react';
import { CircleCheck, Printer, Smartphone, X } from 'lucide-react';
import { E } from '../../engine/i18n';

export interface PatientModeTabDef {
  id: string;
  label: string;
  scoreBadge?: string;
}

export interface PatientModeShellProps {
  open: boolean;
  title: string;
  subtitle: string;
  tabs: ReadonlyArray<PatientModeTabDef>;
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onClose: () => void;
  onPrintBlank?: () => void;
  onPrintFilled?: () => void;
  printLabelBlank?: string;
  printLabelFilled?: string;
  footerText: string;
  doneLabel?: string;
  testId?: string;
  children: React.ReactNode;
}

export const PatientModeShell: React.FC<PatientModeShellProps> = ({
  open,
  title,
  subtitle,
  tabs,
  activeTab,
  onSelectTab,
  onClose,
  onPrintBlank,
  onPrintFilled,
  printLabelBlank,
  printLabelFilled,
  footerText,
  doneLabel,
  testId = 'patient-mode-modal',
  children,
}) => {
  const { lang } = E() as { lang: 'ca' | 'es' };
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      data-testid={testId}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-0 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full flex-col overflow-hidden bg-[#F4F8FB] shadow-2xl sm:h-auto sm:max-h-[94vh] sm:max-w-4xl sm:rounded-2xl sm:border sm:border-[#CBDCEB]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado unificado ICS */}
        <div className="flex items-center justify-between gap-3 bg-[#0066A1] px-4 py-3 text-white sm:px-5 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-extrabold sm:text-base">{title}</h2>
              <p className="truncate text-[11px] text-sky-100">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tancar Mode Pacient', 'Cerrar Modo Paciente')}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Barra unificada de pestañas */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto border-b border-[#CBDCEB] bg-white px-3 py-2.5 sm:px-4">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? 'border-[#0D9488] bg-[#0D9488] text-white'
                    : 'border-slate-200 bg-[#F8FAFC] text-[#003B5C] hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                {tab.scoreBadge && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    {tab.scoreBadge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Franja de impresión A4 individual */}
        {(onPrintBlank || onPrintFilled) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#E6F2FA]/70 px-4 py-2 text-xs sm:px-5">
            <span className="font-bold text-[#003B5C]">
              {tr('Impressió individual en A4:', 'Impresión individual en A4:')}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {onPrintBlank && (
                <button
                  type="button"
                  onClick={onPrintBlank}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#CBDCEB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#003B5C] hover:border-[#0066A1]"
                >
                  <Printer className="h-3.5 w-3.5 text-[#0066A1]" />
                  <span>{printLabelBlank ?? tr('Imprimir en blanc', 'Imprimir en blanco')}</span>
                </button>
              )}
              {onPrintFilled && (
                <button
                  type="button"
                  onClick={onPrintFilled}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#0066A1] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#003B5C]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{printLabelFilled ?? tr('Imprimir amb respostes', 'Imprimir con respuestas')}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Cuerpo scrollable */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">{children}</div>

        {/* Botonera inferior unificada */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CBDCEB] bg-white px-4 py-3 sm:px-5">
          <span className="text-[11px] font-semibold text-slate-600">{footerText}</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0066A1] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#003B5C]"
          >
            <CircleCheck className="h-4 w-4" />
            <span>{doneLabel ?? tr('Desar i tornar al Full Clínic', 'Guardar y volver a la Hoja Clínica')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientModeShell;
