/* Molde maestro compartido de la Vista 2 (Informe Clínic eCAP) extraído literalmente de Columna Lumbar.
 * TypeScript estricto (sin @ts-nocheck) para garantizar formato, colores, iconos, badges e impresión A4 idénticos en las 4 regiones.
 */
import * as React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleMinus,
  ClipboardCheck,
  ClipboardCopy,
  FileText,
  Info,
  ListChecks,
  OctagonAlert,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserRound,
  WandSparkles,
} from 'lucide-react';
import { E as useLangRaw } from '../../engine/i18n';
import { $t as IcsLogo } from './BrandAndHeader';

function useLangTyped(): { lang: 'ca' | 'es'; tr: (ca: string, es: string) => string } {
  return (useLangRaw as unknown as () => { lang: 'ca' | 'es'; tr: (ca: string, es: string) => string })();
}

export type ReportAuditVerdictState =
  | 'PASS_LOW'
  | 'FAIL_LOW'
  | 'INSUFFICIENT_DATA'
  | 'PENDING'
  | 'NA';

export interface ReportAuditRow {
  id: string;
  dimension: string;
  patientValue: string;
  verdictState: ReportAuditVerdictState;
  verdictLabel: string;
  isUrgent?: boolean;
  onJump?: () => void;
}

export interface ReportThresholdRow {
  id: string;
  dimension: string;
  lowCutoff: string;
  highCutoff: string;
}

export interface ReportSummaryCard {
  id: string;
  title: string;
  items: string[];
  onEdit?: () => void;
  editLabel?: string;
}

export interface ReportCifItem {
  code: string;
  formattedCodeValue: string;
  name: string;
  qualifierLabel: string;
  affects: string;
  impact?: string;
  severityTone: 'mild' | 'moderate' | 'severe';
  breaksLowComplexity?: boolean;
}

export interface ReportActionBarFormatOption {
  id: string;
  label: string;
}

export interface ReportPrintBannerProps {
  title: string;
  version?: string;
  dateText: string;
  profileText: string;
}

export const ReportPrintBanner: React.FC<ReportPrintBannerProps> = ({
  title,
  version,
  dateText,
  profileText,
}) => {
  const { tr } = useLangTyped();
  return (
    <div className="print-only mb-4 hidden rounded-xl bg-[#0066A1] px-5 py-4 text-white">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <IcsLogo variant="inverse" compact />
          <div>
            <div className="text-xs font-extrabold tracking-wide text-sky-100">
              Institut Català de la Salut (ICS) · Atenció Primària i Comunitària · CatSalut
            </div>
            <h1 className="text-sm font-black uppercase">
              {title}
              {version ? ` (v${version})` : ''}
            </h1>
          </div>
        </div>
        <div className="text-right font-mono text-xs text-sky-50">
          <div>
            {tr('Data:', 'Fecha:')} {dateText}
          </div>
          <div>{profileText}</div>
        </div>
      </div>
    </div>
  );
};

export interface ReportActionBarProps {
  onBackToSheet: () => void;
  ecapText: string;
  onPrintClinicalReport: () => void;
  onPrintPatientSheet?: () => void;
  patientSheetLabel?: string;
  title?: string;
  subtitle?: string;
  extraAction?: React.ReactNode;
}

export const ReportActionBar: React.FC<ReportActionBarProps> = ({
  onBackToSheet,
  ecapText,
  onPrintClinicalReport,
  onPrintPatientSheet,
  patientSheetLabel,
  title,
  subtitle,
  extraAction,
}) => {
  const { tr } = useLangTyped();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(ecapText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = ecapText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2800);
  };

  return (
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
        {title && (
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-[#003B5C]">{title}</h2>
            {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition ${
            copied ? 'bg-[#15803D]' : 'bg-[#0066A1] hover:bg-[#003B5C]'
          }`}
        >
          {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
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
        {extraAction}
      </div>
    </div>
  );
};

export type ReportSectionIconKind = 'summary' | 'checklist' | 'plan' | 'ecap';

export interface ReportSectionCardProps {
  title: string;
  subtitle?: string;
  icon?: ReportSectionIconKind;
  rightSlot?: React.ReactNode;
  headerBorder?: boolean;
  dataTestId?: string;
  children: React.ReactNode;
}

const SECTION_ICON_MAP: Record<ReportSectionIconKind, React.ComponentType<{ className?: string }>> = {
  summary: ClipboardCheck,
  checklist: ListChecks,
  plan: BookOpen,
  ecap: FileText,
};

export const ReportSectionCard: React.FC<ReportSectionCardProps> = ({
  title,
  subtitle,
  icon = 'summary',
  rightSlot,
  headerBorder = true,
  dataTestId,
  children,
}) => {
  const IconComp = SECTION_ICON_MAP[icon];
  return (
    <section
      data-testid={dataTestId}
      className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 shadow-sm sm:p-6"
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 ${
          headerBorder ? 'mb-4 border-b border-slate-100 pb-3' : 'mb-3'
        }`}
      >
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#003B5C]">
            <IconComp className="h-5 w-5 shrink-0 text-[#0066A1]" />
            <span>{title}</span>
          </h2>
          {subtitle && <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>}
        </div>
        {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
      </div>
      {children}
    </section>
  );
};

export interface ReportBaremsAuditProps {
  heading?: string;
  rows: ReportAuditRow[];
  thresholdGuideLabel?: string;
  thresholds?: ReportThresholdRow[];
  dataTestId?: string;
}

export const ReportBaremsAudit: React.FC<ReportBaremsAuditProps> = ({
  heading,
  rows,
  thresholdGuideLabel,
  thresholds,
  dataTestId = 'report-barems-audit',
}) => {
  const { tr } = useLangTyped();
  const titleText =
    heading ??
    tr(
      'Auditoria de les 8 Dimensions Oficials (Pla de Rehabilitació CatSalut 2022)',
      'Auditoría de las 8 Dimensiones Oficiales (Pla de Rehabilitació CatSalut 2022)'
    );

  return (
    <div data-testid={dataTestId}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#003B5C]">
          {titleText}
        </h3>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-[#15803D]">
            ● {tr('Compleix baixa complexitat', 'Cumple baja complejidad')}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 font-semibold text-[#DC2626]">
            ● {tr('No compleix baixa complexitat', 'No cumple baja complejidad')}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-semibold text-[#64748B]">
            ● {tr('Dades insuficients', 'Datos insuficientes')}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#CBDCEB]">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-[#F4F8FB] text-[11px] uppercase tracking-wider text-[#003B5C]">
            <tr>
              <th className="px-4 py-2.5 font-extrabold">
                {tr('Dimensió auditada', 'Dimensión auditada')}
              </th>
              <th className="px-4 py-2.5 font-extrabold">
                {tr('Valor del pacient', 'Valor del paciente')}
              </th>
              <th className="px-4 py-2.5 font-extrabold">Dictamen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => {
              const isFail = row.verdictState === 'FAIL_LOW';
              const isPass = row.verdictState === 'PASS_LOW';
              const rowClass = isFail
                ? row.isUrgent
                  ? 'bg-red-50/90'
                  : 'bg-amber-50/70'
                : isPass
                  ? 'bg-emerald-50/40'
                  : 'bg-slate-50/50 text-slate-500';
              const badgeClass = isFail
                ? 'bg-[#DC2626] text-white'
                : isPass
                  ? 'bg-[#15803D] text-white'
                  : 'bg-slate-200 text-[#64748B]';
              const BadgeIcon = isFail
                ? row.isUrgent
                  ? OctagonAlert
                  : AlertTriangle
                : isPass
                  ? CheckCircle2
                  : CircleMinus;

              return (
                <tr key={row.id} className={rowClass}>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {row.onJump ? (
                      <button
                        type="button"
                        onClick={row.onJump}
                        className="text-left hover:text-[#0066A1] hover:underline"
                      >
                        {row.dimension}
                      </button>
                    ) : (
                      row.dimension
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">
                    {row.patientValue}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${badgeClass}`}
                    >
                      <BadgeIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{row.verdictLabel}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {thresholds && thresholds.length > 0 && (
        <details className="no-print group mt-3 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB]">
          <summary className="flex cursor-pointer items-center justify-between px-4 py-2.5 text-xs font-bold text-[#0066A1]">
            <span>
              ⓘ{' '}
              {thresholdGuideLabel ??
                tr(
                  'Veure barems i llindars de complexitat (Pla de Rehabilitació 6–19 pts / FisioAPiC)',
                  'Ver baremos y umbrales de complejidad (Pla de Rehabilitació 6–19 pts / FisioAPiC)'
                )}
            </span>
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="overflow-x-auto border-t border-[#CBDCEB] bg-white p-3">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-2 font-extrabold">{tr('Dimensió', 'Dimensión')}</th>
                  <th className="px-3 py-2 font-extrabold text-[#15803D]">
                    {tr('Barem Baixa Complexitat (FisioAPiC)', 'Baremo Baja Complejidad (FisioAPiC)')}
                  </th>
                  <th className="px-3 py-2 font-extrabold text-[#DC2626]">
                    {tr(
                      'Llindar Intermèdia-Alta / SR / Urgències',
                      'Umbral Intermedia-Alta / SR / Urgencias'
                    )}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {thresholds.map((t) => (
                  <tr key={t.id}>
                    <td className="px-3 py-2 font-bold text-slate-900">{t.dimension}</td>
                    <td className="px-3 py-2 text-slate-700">{t.lowCutoff}</td>
                    <td className="px-3 py-2 text-slate-700">{t.highCutoff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
};

export interface ReportVerdictBannerProps {
  sectionTitle?: string;
  verdictLabel: string;
  verdictColor: string;
  isInsufficientData?: boolean;
  isUrgent?: boolean;
  scoreBand?: string | null;
  ecapCode?: string | null;
  trajectoryBadge?: string | null;
  extraBadges?: string[];
  destinationText: string;
  rationaleItems: string[];
  principleNote?: string;
  topAlerts?: React.ReactNode;
  children?: React.ReactNode;
}

export const ReportVerdictBanner: React.FC<ReportVerdictBannerProps> = ({
  sectionTitle,
  verdictLabel,
  verdictColor,
  isInsufficientData = false,
  isUrgent = false,
  scoreBand,
  ecapCode,
  trajectoryBadge,
  extraBadges = [],
  destinationText,
  rationaleItems,
  principleNote,
  topAlerts,
  children,
}) => {
  const { tr } = useLangTyped();
  const titleText =
    sectionTitle ??
    tr(
      '1. Dictamen de Complexitat i Auditoria Simplificada de Barems',
      '1. Dictamen de Complejidad y Auditoría Simplificada de Baremos'
    );
  const neutral = isInsufficientData || verdictColor === '#E6F2FA';
  const HeaderIcon = neutral
    ? Info
    : isUrgent
      ? OctagonAlert
      : ShieldCheck;

  return (
    <section
      data-testid="report-verdict-section"
      className="print-card overflow-hidden rounded-2xl border border-[#CBDCEB] bg-white shadow-sm"
    >
      <div
        data-testid="report-verdict-banner"
        className={`px-6 py-5 ${
          neutral ? 'border-b border-[#0066A1]/25 bg-[#E6F2FA] text-[#003B5C]' : 'text-white'
        }`}
        style={neutral ? { backgroundColor: '#E6F2FA' } : { backgroundColor: verdictColor }}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider ${
            neutral ? 'text-[#0066A1]' : 'opacity-90'
          }`}
        >
          <span>{titleText}</span>
          <div className="flex flex-wrap items-center gap-2">
            {trajectoryBadge && (
              <span
                data-testid="report-trajectory-badge"
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold ${
                  neutral ? 'border border-[#0066A1]/30 bg-white text-[#003B5C]' : 'bg-white/25'
                }`}
              >
                {trajectoryBadge}
              </span>
            )}
            {extraBadges.map((b) => (
              <span
                key={b}
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${
                  neutral ? 'border border-[#0066A1]/25 bg-white text-[#0066A1]' : 'bg-black/20'
                }`}
              >
                {b}
              </span>
            ))}
            {ecapCode && ecapCode !== '—' && (
              <span
                className={`rounded-lg px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                  neutral ? 'bg-[#0066A1] text-white' : 'bg-black/20'
                }`}
              >
                {ecapCode}
              </span>
            )}
            {scoreBand && (
              <span
                className={`rounded-lg px-2.5 py-0.5 font-mono text-[11px] ${
                  neutral ? 'border border-[#0066A1]/30 bg-white font-bold text-[#0066A1]' : 'bg-white/20'
                }`}
              >
                {scoreBand}
              </span>
            )}
          </div>
        </div>
        <h2 className="mt-2 flex items-center gap-2 text-lg font-extrabold sm:text-xl">
          <HeaderIcon className="h-5 w-5 shrink-0" />
          <span>{verdictLabel}</span>
        </h2>
        <p
          className={`mt-1 text-xs font-medium sm:text-sm ${
            neutral ? 'text-slate-700' : 'opacity-95'
          }`}
        >
          {tr('Destí assignat:', 'Destino asignado:')} <strong>{destinationText}</strong>
        </p>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {topAlerts}

        <div className="rounded-xl border border-[#CBDCEB]/80 bg-[#F4F8FB] p-4">
          <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#003B5C]">
            {tr('Justificació Clínica del Nivell Assignat', 'Justificación Clínica del Nivel Asignado')}
          </div>
          {rationaleItems.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-slate-800">
              {rationaleItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0066A1]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-600">
              {tr(
                'Dades insuficients — completeu evolució, banderes vermelles (1B) i EVA per calcular el nivell de complexitat.',
                'Datos insuficientes — complete evolución, banderas rojas (1B) y EVA para calcular el nivel de complejidad.'
              )}
            </p>
          )}
          {principleNote && (
            <p className="mt-3 border-t border-[#CBDCEB]/70 pt-2.5 text-[11px] leading-relaxed text-slate-500">
              <strong>{tr('Principi CatSalut 2022:', 'Principio CatSalut 2022:')}</strong>{' '}
              {principleNote}
            </p>
          )}
        </div>

        {children}
      </div>
    </section>
  );
};

export interface ReportKeyValueGridProps {
  cards: ReportSummaryCard[];
  emptyMessage?: string;
}

export const ReportKeyValueGrid: React.FC<ReportKeyValueGridProps> = ({ cards, emptyMessage }) => {
  const { tr } = useLangTyped();
  if (cards.length === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#CBDCEB] bg-[#F4F8FB] p-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-slate-400" />
          <span>
            {emptyMessage ??
              tr(
                'Encara no hi ha dades clíniques registrades. Torneu al Full Clínic per emplenar els apartats necessaris.',
                'Todavía no hay datos clínicos registrados. Vuelva a la Hoja Clínica para rellenar los apartados necesarios.'
              )}
          </span>
        </span>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      {cards.map((card) => (
        <div key={card.id} className="rounded-xl border border-[#CBDCEB]/80 bg-[#F4F8FB] p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold text-[#003B5C]">{card.title}</h3>
            {card.onEdit && (
              <button
                type="button"
                onClick={card.onEdit}
                className="no-print text-[11px] font-semibold text-[#0066A1] hover:underline"
              >
                {card.editLabel ?? tr('Editar', 'Editar')}
              </button>
            )}
          </div>
          <ul className="space-y-1 text-xs text-slate-700">
            {card.items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                • {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export interface ReportCifBlockProps {
  items: ReportCifItem[];
  onAutoFill?: () => void;
  onAdjust?: () => void;
  autoFillLabel?: string;
  adjustLabel?: string;
  emptyMessage?: string;
}

export const ReportCifBlock: React.FC<ReportCifBlockProps> = ({
  items,
  onAutoFill,
  onAdjust,
  autoFillLabel,
  adjustLabel,
  emptyMessage,
}) => {
  const { tr } = useLangTyped();
  return (
    <div className="mt-5 border-t border-slate-100 pt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#003B5C]">
            <Sparkles className="h-4 w-4 text-[#0066A1]" />
            <span>
              {tr(
                'Perfil Funcional CIF Decodificat (Codi · Grau · Impacte Real)',
                'Perfil Funcional CIF Decodificado (Código · Grado · Impacto Real)'
              )}
            </span>
          </h3>
          <p className="text-[11px] text-slate-500">
            {tr(
              'Format clínic explícit: codi.valor — Nom: Nivell (% restricció) → En què afecta.',
              'Formato clínico explícito: código.valor — Nombre: Nivel (% restricción) → En qué afecta.'
            )}
          </p>
        </div>
        {(onAutoFill || onAdjust) && (
          <div className="no-print flex flex-wrap items-center gap-2">
            {onAutoFill && (
              <button
                type="button"
                onClick={onAutoFill}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3 py-1.5 text-xs font-bold text-[#003B5C] transition hover:bg-[#d6eaf8]"
              >
                <WandSparkles className="h-3.5 w-3.5 text-[#0066A1]" />
                <span>
                  {autoFillLabel ??
                    tr('Auto-calcular CIF des de dades', 'Auto-calcular CIF desde datos')}
                </span>
              </button>
            )}
            {onAdjust && (
              <button
                type="button"
                onClick={onAdjust}
                className="rounded-xl border border-[#CBDCEB] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0066A1]"
              >
                {adjustLabel ?? tr('Ajustar sliders CIF', 'Ajustar sliders CIF')}
              </button>
            )}
          </div>
        )}
      </div>

      {items.length > 0 ? (
        <div className="space-y-2.5">
          {items.map((item) => {
            const isSevere = item.severityTone === 'severe';
            const cardTone = isSevere
              ? 'border-amber-400 bg-amber-50/80 text-amber-950'
              : item.severityTone === 'moderate'
                ? 'border-[#CBDCEB] bg-[#F4F8FB] text-slate-800'
                : 'border-emerald-200 bg-emerald-50/40 text-slate-800';
            return (
              <div
                key={item.code}
                className={`rounded-xl border p-3.5 text-xs leading-relaxed ${cardTone}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-slate-900">
                    <span
                      className={`mr-2 inline-block rounded-md px-2 py-0.5 font-mono text-xs font-extrabold ${
                        isSevere ? 'bg-[#DC2626] text-white' : 'bg-[#0066A1] text-white'
                      }`}
                    >
                      {item.formattedCodeValue}
                    </span>
                    <span>
                      — {item.name}:{' '}
                      <strong className={isSevere ? 'text-[#DC2626]' : 'text-[#0066A1]'}>
                        {item.qualifierLabel}
                      </strong>
                    </span>
                  </div>
                  {item.breaksLowComplexity && (
                    <span className="rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#DC2626]">
                      {tr(
                        'Grau greu (.3/.4 o -3/-4) · Trenca Baixa Complexitat',
                        'Grado severo (.3/.4 o -3/-4) · Rompe Baja Complejidad'
                      )}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-slate-700">
                  <strong>{tr('→ En què afecta:', '→ En qué afecta:')}</strong> {item.affects}{' '}
                  {item.impact && <span className="text-slate-600">({item.impact})</span>}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#CBDCEB] bg-[#F4F8FB] p-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {emptyMessage ??
                tr(
                  'Encara no s’han assignat qualificadors CIF diferents de 0. Podeu auto-suggerir-los en un clic o ajustar-los a 3C.',
                  'No se han asignado calificadores CIF distintos de 0 todavía. Puede auto-sugerirlos en un clic o ajustarlos en 3C.'
                )}
            </span>
          </span>
        </div>
      )}
    </div>
  );
};

export interface ReportChecklistCardProps {
  title?: string;
  serviceLabel: string;
  summaryText: string;
  items: string[];
  checkedMap: Record<number, boolean>;
  onToggleItem: (index: number) => void;
  children?: React.ReactNode;
}

export const ReportChecklistCard: React.FC<ReportChecklistCardProps> = ({
  title,
  serviceLabel,
  summaryText,
  items,
  checkedMap,
  onToggleItem,
  children,
}) => {
  const { tr } = useLangTyped();
  return (
    <ReportSectionCard
      title={
        title ??
        tr(
          '3. Requisits i Proves Obligatòries per al Destí Recomanat',
          '3. Requisitos y Pruebas Obligatorias para el Destino Recomendado'
        )
      }
      icon="checklist"
      headerBorder={false}
      rightSlot={
        <span className="rounded-xl bg-[#E6F2FA] px-3 py-1 text-xs font-extrabold text-[#0066A1]">
          {tr('Servei:', 'Servicio:')} {serviceLabel}
        </span>
      }
    >
      <p className="mb-3.5 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3.5 text-xs leading-relaxed text-slate-800">
        {summaryText}
      </p>
      {children && <div className="mb-3.5 space-y-2.5">{children}</div>}
      {items.length > 0 && (
        <div className="space-y-2">
          {items.map((item, idx) => {
            const isChecked = !!checkedMap[idx];
            return (
              <label
                key={idx}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                  isChecked
                    ? 'border-[#0066A1] bg-[#E6F2FA]/60 text-slate-900'
                    : 'border-slate-200 bg-[#F4F8FB] text-slate-800 hover:bg-white'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleItem(idx)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#0066A1]"
                />
                <span className="font-medium leading-relaxed">{item}</span>
              </label>
            );
          })}
        </div>
      )}
    </ReportSectionCard>
  );
};

export interface ReportPlanSafetyCardProps {
  title?: string;
  recommendations?: Array<{ id: string; title: string; body: string }>;
  naturalHistoryTitle?: string;
  naturalHistoryBody?: React.ReactNode;
  safetyNetTitle?: string;
  safetyNetText?: string | null;
  children?: React.ReactNode;
}

export const ReportPlanSafetyCard: React.FC<ReportPlanSafetyCardProps> = ({
  title,
  recommendations = [],
  naturalHistoryTitle,
  naturalHistoryBody,
  safetyNetTitle,
  safetyNetText,
  children,
}) => {
  const { tr } = useLangTyped();
  return (
    <ReportSectionCard
      title={
        title ??
        tr(
          "4. Pla d'Acció (Factors Modificables, Prescripció d'Exercici Terapèutic, Història Natural i Xarxa de seguretat)",
          '4. Plan de Acción (Factores Modificables, Prescripción de Ejercicio Terapéutico, Historia Natural y Red de Seguridad)'
        )
      }
      icon="plan"
      headerBorder={false}
    >
      <div className="space-y-4">
        {recommendations.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3.5 text-xs"
              >
                <div className="font-extrabold text-[#0066A1]">{rec.title}</div>
                <p className="mt-1 leading-relaxed text-slate-700">{rec.body}</p>
              </div>
            ))}
          </div>
        )}

        {children}

        {(naturalHistoryTitle || naturalHistoryBody) && (
          <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-4 text-xs">
            {naturalHistoryTitle && (
              <div className="font-extrabold text-[#003B5C]">{naturalHistoryTitle}</div>
            )}
            {naturalHistoryBody && (
              <div className="mt-1.5 leading-relaxed text-slate-700">{naturalHistoryBody}</div>
            )}
          </div>
        )}

        {safetyNetText && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/85 p-4 text-xs text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
            <div>
              <div className="font-extrabold uppercase tracking-wider text-amber-900">
                {safetyNetTitle ??
                  tr(
                    "Xarxa de seguretat a l'Alta / Seguiment",
                    'Red de Seguridad al Alta / Seguimiento'
                  )}
              </div>
              <p className="mt-1 leading-relaxed">{safetyNetText}</p>
            </div>
          </div>
        )}
      </div>
    </ReportSectionCard>
  );
};

export interface ReportEcapPreviewProps {
  title?: string;
  subtitle?: string;
  ecapText: string;
  preTestId?: string;
  formats?: ReportActionBarFormatOption[];
  activeFormat?: string;
  onChangeFormat?: (format: string) => void;
  outputLang?: 'ca' | 'es';
  onChangeOutputLang?: (lang: 'ca' | 'es') => void;
  onPrintClinicalReport?: () => void;
}

export const ReportEcapPreview: React.FC<ReportEcapPreviewProps> = ({
  title,
  subtitle,
  ecapText,
  preTestId,
  formats,
  activeFormat,
  onChangeFormat,
  outputLang,
  onChangeOutputLang,
  onPrintClinicalReport,
}) => {
  const { tr } = useLangTyped();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(ecapText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = ecapText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2800);
  };

  return (
    <ReportSectionCard
      title={
        title ??
        tr(
          '5. Text Estructurat Llest per Copiar a eCAP',
          '5. Texto Estructurado Listo para Copiar a eCAP'
        )
      }
      subtitle={
        subtitle ??
        tr(
          "Resum clínic raonable de l'exploració i pla llest per enganxar al curs clínic d'eCAP.",
          'Resumen clínico razonable de la exploración y plan listo para pegar en el curso clínico de eCAP.'
        )
      }
      icon="ecap"
      headerBorder={false}
      rightSlot={
        <div className="no-print flex flex-wrap items-center gap-2">
          {formats && formats.length > 0 && onChangeFormat && (
            <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-0.5 text-[11px] font-bold">
              {formats.map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onChangeFormat(fmt.id)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    activeFormat === fmt.id
                      ? 'bg-[#0066A1] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          )}
          {outputLang && onChangeOutputLang && (
            <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-bold">
              {(['ca', 'es'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onChangeOutputLang(l)}
                  className={`rounded-lg px-2 py-1 transition ${
                    outputLang === l
                      ? 'bg-[#0066A1] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => void handleCopy()}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-xs transition ${
              copied ? 'bg-[#15803D]' : 'bg-[#0066A1] hover:bg-[#003B5C]'
            }`}
          >
            {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
            <span>
              {copied
                ? tr('Copiat al porta-retalls!', '¡Copiado al portapapeles!')
                : tr('Copiar per a eCAP', 'Copiar para eCAP')}
            </span>
          </button>
          {onPrintClinicalReport && (
            <button
              type="button"
              onClick={onPrintClinicalReport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
            >
              <Printer className="h-4 w-4 text-[#0066A1]" />
              <span>{tr('Imprimir Informe Clínic', 'Imprimir Informe Clínico')}</span>
            </button>
          )}
        </div>
      }
    >
      <pre
        data-testid={preTestId}
        className="overflow-x-auto rounded-xl border border-slate-200 bg-[#00263D] p-4 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-slate-100 print:border-slate-300 print:bg-white print:text-slate-900"
      >
        {ecapText}
      </pre>
    </ReportSectionCard>
  );
};
