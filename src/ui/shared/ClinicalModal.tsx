/* Contenedor modal institucional ICS (#003B5C) reutilizable para Metàfores, Derivació AP-AE y Biblio. */
import * as React from 'react';
import { X } from 'lucide-react';
import { E as useLang } from '../../engine/i18n';

export interface ClinicalModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  maxWidthClass?: string;
  testId?: string;
  children: React.ReactNode;
}

export const ClinicalModal: React.FC<ClinicalModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidthClass = 'max-w-4xl',
  testId,
  children,
}) => {
  const { tr } = useLang() as { tr: (ca: string, es: string) => string };
  const closeRef = React.useRef(onClose);

  React.useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        closeRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      data-testid={testId}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:p-5"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#CBDCEB] bg-white shadow-2xl ${maxWidthClass}`}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 bg-[#003B5C] px-5 py-3.5 text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            {icon && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-sm font-extrabold leading-tight sm:text-base">{title}</h2>
              {subtitle && (
                <p className="mt-0.5 truncate text-[11px] text-sky-100">{subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tancar', 'Cerrar')}
            className="shrink-0 rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
};

export default ClinicalModal;
