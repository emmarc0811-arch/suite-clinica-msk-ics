/* Molde maestro estratificado compartido (4 Niveles, Tooltips ajuda ON/OFF, acordeón 1A–4B, sub-acordeón, barra lateral derecha en vivo y Vista 2 Informe Completo eCAP). */
import * as React from 'react';
import { ArrowLeft, Check, CircleQuestionMark, Copy, Printer, UserRound } from 'lucide-react';
import { k as useHelp } from '../../engine/helpContext';
import { E as useLang } from '../../engine/i18n';
import {
  Ep as LegacySubAccordion,
  Hr as LegacyTierFlowBar,
  Ur as LegacySectionAccordion,
  Wr as LegacyLiveSummarySidebar,
} from './BrandAndHeader';

export interface TierDefinition {
  tier: number;
  title: string;
  subtitle: string;
  badgeText?: string;
  suggestedDot?: boolean;
}

export interface TierBarHeaderProps {
  labelCa: string;
  labelEs: string;
  hintCa?: string;
  hintEs?: string;
}

export const TierBarHeader: React.FC<TierBarHeaderProps> = ({
  labelCa,
  labelEs,
  hintCa = 'apartats col·lapsats d’inici en mode exclusiu. Utilitzeu «?» per obrir guies visuals.',
  hintEs = 'apartados colapsados de inicio en modo exclusivo. Use «?» para abrir guías visuales.',
}) => {
  const { helpEnabled, toggleHelp } = useHelp() as {
    helpEnabled: boolean;
    toggleHelp: () => void;
  };
  const { tr } = useLang() as { tr: (ca: string, es: string) => string };

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#CBDCEB] bg-white px-4 py-2.5 shadow-2xs">
      <div className="text-xs text-slate-600">
        <span className="font-bold text-[#003B5C]">
          {tr(`Flux Estratificat ${labelCa} (4 Nivells):`, `Flujo Estratificado ${labelEs} (4 Niveles):`)}
        </span>{' '}
        {tr(hintCa, hintEs)}
      </div>
      <button
        type="button"
        onClick={toggleHelp}
        aria-pressed={helpEnabled}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
          helpEnabled
            ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E] hover:bg-[#CCFBF1]'
            : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-white'
        }`}
      >
        <CircleQuestionMark className="h-3.5 w-3.5" />
        <span>
          {tr('Tooltips ajuda:', 'Tooltips ayuda:')} {helpEnabled ? 'ON' : 'OFF'}
        </span>
      </button>
    </div>
  );
};

export interface TierFlowBarProps {
  tiers: TierDefinition[];
  activeTier: number;
  onSelectTier: (tier: number) => void;
  children: React.ReactNode;
}

const UntypedTierFlowBar = LegacyTierFlowBar as unknown as React.ComponentType<TierFlowBarProps>;
const UntypedSectionAccordion = LegacySectionAccordion as unknown as React.ComponentType<
  Omit<SectionAccordionProps, 'status'> & { status: 'empty' | 'normal' | 'info' | 'warning' | 'critical' }
>;
const UntypedSubAccordion = LegacySubAccordion as unknown as React.ComponentType<SubAccordionProps>;

export interface CutoffAuditItem {
  id: string;
  dimension: string;
  patientValue: string;
  verdictState: 'PASS_LOW' | 'FAIL_LOW' | string;
  jumpTier?: number;
  jumpCard: string;
}

export interface PendingReminderItem {
  id: string;
  text: string;
  jumpTier?: number;
  jumpCard: string;
}

export interface LiveSummarySidebarProps {
  priorityBadge: string;
  ecapCode: string;
  verdictTitle: string;
  verdictColor: string;
  resolvedDestination: string;
  scoreBand: string;
  cimLabel: string;
  onJumpToCim: () => void;
  trajectory?: {
    code: string;
    badge: string;
    label: string;
    tone?: 'green' | 'amber' | 'red' | 'teal' | 'blue' | string;
  } | null;
  extraBadge?: {
    label: string;
    color: string;
  } | null;
  groupInclusionSummary: {
    compatibleCount: number;
    totalCount: number;
    onJumpToGroup: () => void;
  };
  cutoffAudit: CutoffAuditItem[];
  pendingReminders: PendingReminderItem[];
  onJumpTo: (tier: number, cardId: string) => void;
  meapFormat: string;
  onChangeMeapFormat: (format: string) => void;
  meapText: string;
  meapOutputLang: string;
  onChangeMeapOutputLang: (lang: string) => void;
  clinicianNote: string;
  previousTreatmentsNote: string;
  complementaryTestsNote: string;
  onUpdateNotes: (patch: {
    clinicianNote?: string;
    previousTreatmentsNote?: string;
    complementaryTestsNote?: string;
  }) => void;
  onPrintA4: () => void;
  onOpenFullReport: () => void;
}

const UntypedLiveSummarySidebar =
  LegacyLiveSummarySidebar as unknown as React.ComponentType<LiveSummarySidebarProps>;

export const TierFlowBar: React.FC<TierFlowBarProps> = ({
  tiers,
  activeTier,
  onSelectTier,
  children,
}) => (
  <UntypedTierFlowBar tiers={tiers} activeTier={activeTier} onSelectTier={onSelectTier}>
    {children}
  </UntypedTierFlowBar>
);

export type AccordionStatus = 'empty' | 'normal' | 'ok' | 'info' | 'warning' | 'warn' | 'critical' | 'blocked';

function normalizeAccordionStatus(status?: AccordionStatus): 'empty' | 'normal' | 'info' | 'warning' | 'critical' {
  if (status === 'ok') return 'normal';
  if (status === 'warn') return 'warning';
  if (status === 'blocked') return 'critical';
  return status ?? 'empty';
}

export interface SectionAccordionGuideLink {
  id: string;
  label?: string;
}

export interface SectionAccordionNormalAction {
  testId?: string;
  isNormal: boolean;
  labelPending?: string;
  labelDone?: string;
  onMarkNormal: () => void;
}

export interface SectionAccordionProps {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  isOpen: boolean;
  onToggle: () => void;
  status?: AccordionStatus;
  badges?: string[];
  helpTip?: React.ReactNode;
  guideIds?: SectionAccordionGuideLink[];
  onOpenGuide?: (guideId: string) => void;
  normalAction?: SectionAccordionNormalAction;
  children: React.ReactNode;
}

export const SectionAccordion: React.FC<SectionAccordionProps> = ({
  status = 'empty',
  ...rest
}) => {
  return <UntypedSectionAccordion {...rest} status={normalizeAccordionStatus(status)} />;
};

export interface SubAccordionProps {
  id?: string;
  dataTestId?: string;
  title: string;
  subtitle?: string;
  pill?: string;
  badge?: React.ReactNode;
  helpTip?: React.ReactNode;
  guideIds?: SectionAccordionGuideLink[];
  onOpenGuide?: (guideId: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  tone?: 'default' | 'info' | 'normal' | 'warning' | 'critical';
  nested?: boolean;
  children: React.ReactNode;
}

export const SubAccordion: React.FC<SubAccordionProps> = (props) => {
  return <UntypedSubAccordion {...props} />;
};

export const LiveSummarySidebar: React.FC<LiveSummarySidebarProps> = (props) => {
  return <UntypedLiveSummarySidebar {...props} />;
};

export interface StratifiedLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
}

export const StratifiedLayout: React.FC<StratifiedLayoutProps> = ({ children, sidebar }) => (
  <main className="no-print mx-auto max-w-[1440px] px-4 py-5 lg:px-6 lg:pt-6">
    <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,1fr)_330px] lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="min-w-0 space-y-3">{children}</div>
      {sidebar}
    </div>
  </main>
);

export interface ReportViewShellProps {
  title: string;
  subtitle?: string;
  onBackToSheet: () => void;
  ecapText: string;
  onPrintClinicalReport: () => void;
  onPrintPatientSheet?: () => void;
  patientSheetLabel?: string;
  printBanner?: React.ReactNode;
  children: React.ReactNode;
}

export const ReportViewShell: React.FC<ReportViewShellProps> = ({
  title,
  subtitle,
  onBackToSheet,
  ecapText,
  onPrintClinicalReport,
  onPrintPatientSheet,
  patientSheetLabel,
  printBanner,
  children,
}) => {
  const { tr } = useLang() as { tr: (ca: string, es: string) => string };
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(ecapText);
      setCopied(true);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = ecapText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setCopied(true);
    }
    window.setTimeout(() => setCopied(false), 2800);
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-5 lg:px-6 lg:py-6 print-container">
      {printBanner}
      <div className="no-print sticky top-[65px] z-30 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CBDCEB] bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToSheet}
            className="inline-flex items-center gap-2 rounded-xl border border-[#CBDCEB] bg-white px-3.5 py-2 text-xs font-extrabold text-[#003B5C] transition hover:border-[#0066A1]"
          >
            <ArrowLeft className="h-4 w-4 text-[#0066A1]" />
            <span>{tr('Tornar al Full Clínic', 'Volver a la Hoja Clínica')}</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-[#003B5C]">{title}</h2>
            {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition ${
              copied ? 'bg-[#15803D]' : 'bg-[#0066A1] hover:bg-[#003B5C]'
            }`}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>
              {copied
                ? tr('Copiat per a eCAP!', '¡Copiado para eCAP!')
                : tr('Copiar Text per a eCAP', 'Copiar Texto para eCAP')}
            </span>
          </button>
          <button
            type="button"
            onClick={onPrintClinicalReport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
          >
            <Printer className="h-4 w-4 text-[#0066A1]" />
            <span>{tr('Imprimir Informe Clínic', 'Imprimir Informe Clínico')}</span>
          </button>
          {onPrintPatientSheet && (
            <button
              type="button"
              onClick={onPrintPatientSheet}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D9488]/40 bg-[#F0FDFA] px-3 py-2 text-xs font-bold text-[#0F766E] transition hover:border-[#0D9488] hover:bg-[#CCFBF1]"
            >
              <UserRound className="h-4 w-4" />
              <span>
                {patientSheetLabel ??
                  tr('Imprimir Full per al Pacient', 'Imprimir Hoja para el Paciente')}
              </span>
            </button>
          )}
        </div>
      </div>
      <div className="space-y-6">{children}</div>
    </div>
  );
};

