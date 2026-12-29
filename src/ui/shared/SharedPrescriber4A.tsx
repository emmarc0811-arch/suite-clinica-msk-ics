/* Prescriptor único compartido (Nivel 4A) para las 4 regiones MSK (Lumbar, Espatlla, Cervical, EEII).
 * Orden idéntico en las 4 patologías:
 *  1. Cabecera del Prescriptor PDF Canal Salut + Portal oficial + Nivell / Fitxa recomanada (6 fichas)
 *  2. Selecció Individualitzada d'Exercicis de la Fitxa (datos reales de `archivos pdf/`)
 *  3. Protocol dosificat per lesió / fenotip (6 campos obligatorios)
 *  4. Semàfor de càrrega 24–48 h (SharedTrafficLight24h)
 *  5. Observacions per al pacient + Generación PDF (`pdf-lib` + QR/fallback + CC BY-NC-ND 4.0)
 * TypeScript estricto, sin // @ts-nocheck.
 */
import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  Dumbbell,
  ExternalLink,
  FileDown,
  LoaderCircle,
  OctagonAlert,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CC_BY_NC_ND_ATTRIBUTION,
  RPE_BORG_CR10_REF,
  getDosageProtocolsForRegion,
  getPdfExercisesForSession,
  type CanalSalutRegion,
  type DosageProtocolDef,
  type PdfExerciseItem,
} from '../../exercises/canalSalutExercises';
import type { TrafficLightResult } from '../../engine/sharedTriage';
import { SharedTrafficLight24h, type SharedTrafficLightInput } from './SharedTrafficLight24h';

export interface PrescriberSessionOption {
  levelId: string;
  sessionCode: string;
  badgeCa: string;
  badgeEs: string;
  titleCa: string;
  titleEs: string;
  pdfFile: string;
  pdfUrl: string;
  pages?: number;
  rpeTarget?: string;
  focusCa?: string;
  focusEs?: string;
}

export interface SharedPrescriber4AProps {
  region: CanalSalutRegion;
  lang: 'ca' | 'es';
  titleCa: string;
  titleEs: string;
  portalUrl: string;
  portalLabel?: string;
  sessions: PrescriberSessionOption[];
  /** Si el estado clínico está vacío / INSUFFICIENT_DATA, no se pinta recomendación falsa. */
  isInsufficientData: boolean;
  recommendedSessionId: string | null;
  recommendationReasonCa?: string | null;
  recommendationReasonEs?: string | null;
  activeSessionId: string;
  onSelectSession: (levelId: string) => void;
  onRestoreRecommended?: () => void;
  /** Ejercicios omitidos (por `num`) de la ficha activa. */
  omittedExerciseNums: number[];
  onToggleExercise: (num: number) => void;
  onIncludeAllExercises: () => void;
  /** Protocolo dosificado por lesión/fenotipo (6 campos). */
  selectedProtocolId: string | null;
  onSelectProtocol: (protocolId: string | null) => void;
  /** Semáforo 24–48 h. */
  trafficLightValue: SharedTrafficLightInput;
  onChangeTrafficLight: (next: SharedTrafficLightInput) => void;
  trafficLightComputed?: TrafficLightResult | null;
  highIrritability?: boolean;
  trafficLightHelpTip?: React.ReactNode;
  /** Nota personalizada del clínico para la portada ICS. */
  customNote: string;
  onChangeCustomNote: (val: string) => void;
  customNotePlaceholderCa?: string;
  customNotePlaceholderEs?: string;
  /** Alerta crítica / contraindicación de prescripción (desactiva botón PDF). */
  contraindicationWarning?: string | null;
  /** Aviso clínico informativo opcional (ej. kinesiofobia alta o fase aguda). */
  infoBanner?: string | null;
  /** Slot opcional para checkbox/complemento regional (ej. suplemento radicular Lumbar). */
  extraNoteControls?: React.ReactNode;
  /** Estado de generación de PDF (`pdf-lib`). */
  pdfBusy: boolean;
  pdfError?: string | null;
  pdfWarning?: string | null;
  pdfSuccess?: {
    filename: string;
    totalPages: number;
    officialPagesMerged: number;
    blobUrl?: string | null;
  } | null;
  onGeneratePdf: (ctx: {
    activeSession: PrescriberSessionOption;
    exercises: PdfExerciseItem[];
    includedNums: number[];
    omittedNums: number[];
    selectedProtocol: DosageProtocolDef | null;
  }) => void;
  /** Botón opcional de impresión directa del navegador (usado por Lumbar/Espatlla). */
  onTriggerDirectPrint?: () => void;
  directPrintLabelCa?: string;
  directPrintLabelEs?: string;
  /** Compatible con tests existentes en Espatlla (`sh-generate-pdf-btn`, etc.). */
  testIdPrefix?: string;
  defaultOpen?: boolean;
  /** Overrides opcionales de protocolos o ejercicios (solo si se requiere). */
  overrideExercises?: PdfExerciseItem[];
  overrideGenerateBtnTestId?: string;
  overrideSelectorTestId?: string;
  overrideSessionBtnTestIdPrefix?: string;
  overridePdfSuccessTestId?: string;
  overridePdfWarningTestId?: string;
}

export const SharedPrescriber4A: React.FC<SharedPrescriber4AProps> = ({
  region,
  lang,
  titleCa,
  titleEs,
  portalUrl,
  portalLabel = 'Portal Canal Salut',
  sessions,
  isInsufficientData,
  recommendedSessionId,
  recommendationReasonCa,
  recommendationReasonEs,
  activeSessionId,
  onSelectSession,
  onRestoreRecommended,
  omittedExerciseNums,
  onToggleExercise,
  onIncludeAllExercises,
  selectedProtocolId,
  onSelectProtocol,
  trafficLightValue,
  onChangeTrafficLight,
  trafficLightComputed,
  highIrritability = false,
  trafficLightHelpTip,
  customNote,
  onChangeCustomNote,
  customNotePlaceholderCa,
  customNotePlaceholderEs,
  contraindicationWarning,
  infoBanner,
  extraNoteControls,
  pdfBusy,
  pdfError,
  pdfWarning,
  pdfSuccess,
  onGeneratePdf,
  onTriggerDirectPrint,
  directPrintLabelCa,
  directPrintLabelEs,
  testIdPrefix,
  defaultOpen = true,
  overrideExercises,
  overrideGenerateBtnTestId,
  overrideSelectorTestId,
  overrideSessionBtnTestIdPrefix,
  overridePdfSuccessTestId,
  overridePdfWarningTestId,
}) => {
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);
  const pfx = testIdPrefix ?? `prescriber-${region}`;

  const activeSession =
    sessions.find((s) => s.levelId === activeSessionId) ?? sessions[0];
  const recommendedSession =
    !isInsufficientData && recommendedSessionId
      ? sessions.find((s) => s.levelId === recommendedSessionId) ?? null
      : null;
  const isManuallyOverridden =
    !isInsufficientData &&
    recommendedSession !== null &&
    activeSession.levelId !== recommendedSession.levelId;

  const exercises = React.useMemo(
    () => overrideExercises ?? getPdfExercisesForSession(activeSession.levelId),
    [overrideExercises, activeSession.levelId]
  );

  const validOmitted = React.useMemo(
    () => omittedExerciseNums.filter((n) => exercises.some((ex) => ex.num === n)),
    [omittedExerciseNums, exercises]
  );
  const includedNums = React.useMemo(
    () => exercises.map((ex) => ex.num).filter((n) => !validOmitted.includes(n)),
    [exercises, validOmitted]
  );

  const protocols = React.useMemo(() => getDosageProtocolsForRegion(region), [region]);
  const selectedProtocol =
    protocols.find((p) => p.id === selectedProtocolId) ?? null;

  return (
    <details
      open={defaultOpen}
      data-testid={`${pfx}-root`}
      className="group overflow-hidden rounded-2xl border-2 border-[#0066A1]/35 bg-[#F4F8FB] shadow-xs"
    >
      {/* ---------- 1. CABECERA DEL PRESCRIPTOR ---------- */}
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 bg-[#E6F2FA] px-4 py-3 text-xs font-extrabold text-[#003B5C] sm:text-sm">
        <span className="inline-flex items-center gap-2">
          <Dumbbell className="h-4 w-4 shrink-0 text-[#0066A1]" />
          <span>{tr(titleCa, titleEs)}</span>
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-[#0066A1] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
            {activeSession.sessionCode} · {activeSession.pdfFile}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-[#0066A1] transition-transform group-open:rotate-180" />
        </div>
      </summary>

      <div className="space-y-4 bg-white p-4 text-xs sm:p-5">
        {contraindicationWarning && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border-2 border-red-600 bg-red-50 p-3.5 text-red-950"
          >
            <OctagonAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
            <div>
              <strong className="font-extrabold text-[#DC2626]">
                {tr('Alerta Clínica de Seguretat:', 'Alerta Clínica de Seguridad:')}
              </strong>{' '}
              {contraindicationWarning}
            </div>
          </div>
        )}

        {infoBanner && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 font-semibold text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{infoBanner}</span>
          </div>
        )}

        {/* Banner de recomendación / estado neutro + enlace Portal oficial */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] px-3.5 py-2.5">
          <div className="flex items-start gap-2 text-[#003B5C]">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#0066A1]" />
            <span>
              {isInsufficientData ? (
                <>
                  <strong>{tr('Selecció manual lliure:', 'Selección manual libre:')}</strong>{' '}
                  {tr(
                    'dades insuficients per suggerir fitxa automàtica (podeu triar qualsevol fitxa oficial o omplir els nivells 1–3).',
                    'datos insuficientes para sugerir ficha automática (puede elegir cualquier ficha oficial o rellenar los niveles 1–3).'
                  )}
                </>
              ) : (
                <>
                  <strong>
                    {tr('Nivell / Fitxa recomanada:', 'Nivel / Ficha recomendada:')}
                  </strong>{' '}
                  {tr(
                    recommendationReasonCa ??
                      `${recommendedSession?.sessionCode ?? activeSession.sessionCode} — ${recommendedSession?.badgeCa ?? activeSession.badgeCa}`,
                    recommendationReasonEs ??
                      `${recommendedSession?.sessionCode ?? activeSession.sessionCode} — ${recommendedSession?.badgeEs ?? activeSession.badgeEs}`
                  )}
                </>
              )}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isManuallyOverridden && recommendedSession && onRestoreRecommended && (
              <button
                type="button"
                onClick={onRestoreRecommended}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBDCEB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#0066A1] hover:bg-[#E6F2FA]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>
                  {tr('Restaurar recomanada', 'Restaurar recomendada')} ({recommendedSession.sessionCode})
                </span>
              </button>
            )}
            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[#CBDCEB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#0066A1] hover:bg-[#E6F2FA]"
            >
              <span>{portalLabel}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Selector de las 6 fichas oficiales Canal Salut */}
        <div data-testid={overrideSelectorTestId ?? `${pfx}-sessions`}>
          <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
            {tr(
              '1. Seleccionar Fitxa Oficial Canal Salut (6 nivells FisioAPiC)',
              '1. Seleccionar Ficha Oficial Canal Salut (6 niveles FisioAPiC)'
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.map((sess) => {
              const selected = sess.levelId === activeSession.levelId;
              const isRec =
                !isInsufficientData &&
                recommendedSession !== null &&
                sess.levelId === recommendedSession.levelId;
              return (
                <button
                  key={sess.levelId}
                  type="button"
                  data-testid={
                    overrideSessionBtnTestIdPrefix
                      ? `${overrideSessionBtnTestIdPrefix}-${sess.levelId}`
                      : `${pfx}-session-${sess.levelId}`
                  }
                  onClick={() => onSelectSession(sess.levelId)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    selected
                      ? 'border-[#0066A1] bg-[#0066A1] text-white shadow-xs'
                      : 'border-[#CBDCEB] bg-[#F4F8FB] text-slate-800 hover:border-[#0066A1] hover:bg-white'
                  }`}
                >
                  <div className="flex w-full flex-wrap items-center justify-between gap-1">
                    <span className="font-mono text-[11px] font-extrabold">
                      {sess.sessionCode} · {tr(sess.badgeCa, sess.badgeEs)}
                    </span>
                    <div className="flex items-center gap-1">
                      {sess.rpeTarget && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                            selected ? 'bg-white/20 text-white' : 'bg-white text-[#0066A1]'
                          }`}
                        >
                          RPE {sess.rpeTarget}
                        </span>
                      )}
                      {isRec && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase ${
                            selected
                              ? 'bg-emerald-400 text-[#003B5C]'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {tr('Recomanat', 'Recomendado')}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`mt-1 text-xs font-bold leading-snug ${
                      selected ? 'text-white' : 'text-[#003B5C]'
                    }`}
                  >
                    {tr(sess.titleCa, sess.titleEs)}
                  </span>
                  <span
                    className={`mt-0.5 font-mono text-[10px] ${
                      selected ? 'text-sky-100' : 'text-slate-500'
                    }`}
                  >
                    {sess.pdfFile}
                    {sess.pages ? ` (${sess.pages} ${tr('pàgs.', 'págs.')})` : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {isManuallyOverridden && recommendedSession && (
            <div
              data-testid={`${pfx}-override-warning`}
              className="mt-2 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-950"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                {tr(
                  `Selecció manual activa: heu triat ${activeSession.sessionCode} en lloc de la fitxa suggerida (${recommendedSession.sessionCode}).`,
                  `Selección manual activa: ha elegido ${activeSession.sessionCode} en lugar de la ficha sugerida (${recommendedSession.sessionCode}).`
                )}
              </span>
            </div>
          )}
        </div>

        {/* ---------- 2. SELECCIÓN INDIVIDUALIZADA DE EJERCICIOS REALES ---------- */}
        <div
          data-testid={`${pfx}-exercises`}
          className="rounded-xl border border-[#CBDCEB] bg-white p-3.5"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-[#003B5C]">
                {tr(
                  "2. Selecció Individualitzada d'Exercicis de la Fitxa",
                  '2. Selección Individualizada de Ejercicios de la Ficha'
                )}{' '}
                ({includedNums.length}/{exercises.length} {tr('marcats', 'marcados')})
              </h4>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {tr(
                  "El PDF oficial s'adjunta intacte (CC BY-NC-ND 4.0); la Portada ICS detalla els números marcats i omesos.",
                  'El PDF oficial se adjunta intacto (CC BY-NC-ND 4.0); la Portada ICS detalla los números marcados y omitidos.'
                )}
              </p>
            </div>
            {validOmitted.length > 0 && (
              <button
                type="button"
                data-testid={`${pfx}-mark-all`}
                onClick={onIncludeAllExercises}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-[#0066A1] hover:bg-[#E6F2FA]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>
                  {tr('Marcar tots', 'Marcar todos')} ({exercises.length})
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {exercises.map((ex) => {
              const checked = !validOmitted.includes(ex.num);
              const pos = isCa ? ex.positionCa : ex.positionEs;
              const focus = isCa ? ex.focusCa : ex.focusEs;
              const note = isCa ? ex.clinicalNoteCa : ex.clinicalNoteEs;
              return (
                <label
                  key={ex.num}
                  data-testid={`${pfx}-ex-${ex.num}`}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition ${
                    checked
                      ? 'border-[#0066A1]/35 bg-[#F4F8FB] text-slate-900'
                      : 'border-amber-300 bg-amber-50/70 text-slate-500'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleExercise(ex.num)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#0066A1]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-1.5">
                      <span className={`font-bold ${checked ? 'text-[#003B5C]' : 'line-through'}`}>
                        Nº {ex.num}. {tr(ex.titleCa, ex.titleEs)}
                      </span>
                      {pos && (
                        <span className="shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                          {pos}
                        </span>
                      )}
                    </div>
                    {focus && <p className="mt-0.5 text-[11px] text-slate-600">{focus}</p>}
                    {note && (
                      <p className="mt-1 flex items-start gap-1 text-[10.5px] font-semibold text-amber-800">
                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" />
                        <span>{note}</span>
                      </p>
                    )}
                  </div>
                </label>
              );
            })}
          </div>

          {validOmitted.length > 0 && (
            <div
              data-testid={`${pfx}-omitted-summary`}
              className="mt-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-950"
            >
              {tr("S'indicarà a la Portada ICS: Fer exercicis nº", 'Se indicará en la Portada ICS: Realizar ejercicios nº')}{' '}
              {includedNums.join(', ') || '—'} · {tr('OMETRE nº', 'OMITIR nº')}{' '}
              {validOmitted.join(', ')}.
            </div>
          )}
        </div>

        {/* ---------- 3. PROTOCOLO DOSIFICADO POR LESIÓN / FENOTIPO ---------- */}
        <div
          data-testid={`${pfx}-protocols`}
          className="space-y-3 rounded-xl border border-[#CBDCEB] bg-white p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-[#003B5C]">
                {tr(
                  '3. Protocol dosificat per lesió / fenotip',
                  '3. Protocolo dosificado por lesión / fenotipo'
                )}{' '}
                ({protocols.length})
              </h4>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {tr(
                  'Si seleccioneu un protocol, els 6 paràmetres clínics es mostren aquí i s’inclouen resumits a la Portada ICS del PDF.',
                  'Si selecciona un protocolo, los 6 parámetros clínicos se muestran aquí y se incluyen resumidos en la Portada ICS del PDF.'
                )}
              </p>
            </div>
          </div>

          <select
            aria-label={tr('Protocol dosificat per lesió / fenotip', 'Protocolo dosificado por lesión / fenotipo')}
            data-testid={`${pfx}-protocol-select`}
            value={selectedProtocol?.id ?? ''}
            onChange={(e) => onSelectProtocol(e.target.value || null)}
            className="w-full rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] px-3 py-2 text-xs font-bold text-[#003B5C] focus:border-[#0066A1] focus:bg-white focus:outline-none"
          >
            <option value="">
              {tr('— Seleccionar protocol específic (opcional) —', '— Seleccionar protocolo específico (opcional) —')}
            </option>
            {protocols.map((p) => (
              <option key={p.id} value={p.id}>
                {tr(p.labelCa, p.labelEs)}
              </option>
            ))}
          </select>

          {selectedProtocol && (
            <div
              data-testid={`${pfx}-protocol-detail`}
              className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3"
            >
              <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
                <div className="text-[10px] font-extrabold uppercase text-[#0066A1]">
                  {tr('1. Freqüència, Sèries × Rep. i Tempo', '1. Frecuencia, Series × Rep. y Tempo')}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-800">
                  {tr(
                    selectedProtocol.frequencySetsRepsTempo.ca,
                    selectedProtocol.frequencySetsRepsTempo.es
                  )}
                </p>
              </div>
              <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
                <div className="text-[10px] font-extrabold uppercase text-[#0066A1]">
                  {tr('2. Intensitat (RPE / %1RM)', '2. Intensidad (RPE / %1RM)')}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-800">
                  {tr(selectedProtocol.intensity.ca, selectedProtocol.intensity.es)}
                </p>
              </div>
              <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
                <div className="text-[10px] font-extrabold uppercase text-[#0066A1]">
                  {tr('3. Sobrecàrrega progressiva', '3. Sobrecarga progresiva')}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-800">
                  {tr(
                    selectedProtocol.progressiveOverload.ca,
                    selectedProtocol.progressiveOverload.es
                  )}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="text-[10px] font-extrabold uppercase text-[#15803D]">
                  {tr('4. Criteris objectius per avançar', '4. Criterios objetivos para avanzar')}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-emerald-950">
                  {tr(selectedProtocol.advanceCriteria.ca, selectedProtocol.advanceCriteria.es)}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <div className="text-[10px] font-extrabold uppercase text-[#B45309]">
                  {tr('5. Regla de retrocés (Hold / Step-back)', '5. Regla de retroceso (Hold / Step-back)')}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-amber-950">
                  {tr(selectedProtocol.stepBackRule.ca, selectedProtocol.stepBackRule.es)}
                </p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                <div className="text-[10px] font-extrabold uppercase text-[#DC2626]">
                  {tr('6. Què NO fer / Precaucions', '6. Qué NO hacer / Precauciones')}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-rose-950">
                  {tr(selectedProtocol.doNotDo.ca, selectedProtocol.doNotDo.es)}
                </p>
              </div>
            </div>
          )}

          {/* Referencia desplegable RPE Borg CR10 */}
          <details className="rounded-lg border border-slate-200 bg-slate-50/70">
            <summary className="cursor-pointer px-3 py-1.5 text-[11px] font-bold text-slate-700">
              ⓘ {tr("Veure escala d'esforç percebut RPE (Borg CR10)", 'Ver escala de esfuerzo percibido RPE (Borg CR10)')}
            </summary>
            <div className="grid grid-cols-1 gap-2 border-t border-slate-200 bg-white p-2.5 sm:grid-cols-5">
              {RPE_BORG_CR10_REF.map((item) => (
                <div key={item.rpe} className="rounded-lg border border-slate-100 bg-[#F4F8FB] p-2">
                  <div className="font-mono text-[10.5px] font-extrabold text-[#0066A1]">
                    RPE {item.rpe}
                  </div>
                  <div className="text-[10.5px] font-bold text-slate-900">
                    {tr(item.labelCa, item.labelEs)}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-600">
                    {tr(item.meaningCa, item.meaningEs)}
                  </div>
                </div>
              ))}
            </div>
          </details>
        </div>

        {/* ---------- 4. SEMÁFORO DE CARGA 24–48 H UNIFICADO ---------- */}
        <div>
          <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
            {tr('4. Semàfor de càrrega 24–48 h', '4. Semáforo de carga 24–48 h')}
          </div>
          <SharedTrafficLight24h
            lang={lang}
            value={trafficLightValue}
            onChange={onChangeTrafficLight}
            computedResult={trafficLightComputed}
            highIrritability={highIrritability}
            helpTip={trafficLightHelpTip}
            testIdPrefix={`${pfx}-tl`}
          />
        </div>

        {/* ---------- 5. OBSERVACIONES Y GENERACIÓN PDF (pdf-lib + QR) ---------- */}
        <div className="no-print space-y-3 rounded-2xl border-2 border-[#0066A1] bg-[#E6F2FA]/70 p-4">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#003B5C]">
            {tr(
              '5. Observacions per al pacient i Generació Pack PDF (ICS · Canal Salut)',
              '5. Observaciones para el paciente y Generación Pack PDF (ICS · Canal Salut)'
            )}
          </div>

          {extraNoteControls}

          <div>
            <label
              htmlFor={`${pfx}-custom-note`}
              className="mb-1 block text-[11px] font-bold text-[#003B5C]"
            >
              {tr(
                'Indicacions personalitzades per a la Portada PDF (opcional)',
                'Indicaciones personalizadas para la Portada PDF (opcional)'
              )}
            </label>
            <input
              id={`${pfx}-custom-note`}
              data-testid={`${pfx}-custom-note`}
              type="text"
              value={customNote}
              onChange={(e) => onChangeCustomNote(e.target.value)}
              placeholder={tr(
                customNotePlaceholderCa ??
                  'Ex. Banda elàstica groga; començar amb 2 sèries i caminar 15 min matí i tarda...',
                customNotePlaceholderEs ??
                  'Ej. Banda elástica amarilla; empezar con 2 series y caminar 15 min mañana y tarde...'
              )}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0066A1] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid={overrideGenerateBtnTestId ?? `${pfx}-generate-pdf`}
              disabled={pdfBusy || Boolean(contraindicationWarning)}
              onClick={() =>
                onGeneratePdf({
                  activeSession,
                  exercises,
                  includedNums,
                  omittedNums: validOmitted,
                  selectedProtocol,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#0066A1] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#003B5C] disabled:opacity-50"
            >
              {pdfBusy ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  <span>{tr('Generant PDF...', 'Generando PDF...')}</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>
                    {tr(
                      `Generar Pack PDF Imprimible (${activeSession.sessionCode})`,
                      `Generar Pack PDF Imprimible (${activeSession.sessionCode})`
                    )}
                  </span>
                </>
              )}
            </button>

            <a
              href={activeSession.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0066A1] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#0066A1] transition hover:bg-[#F4F8FB]"
            >
              <FileDown className="h-4 w-4 shrink-0" />
              <span>
                {tr(
                  `Descarregar Fitxa Oficial (${activeSession.sessionCode})`,
                  `Descargar Ficha Oficial (${activeSession.sessionCode})`
                )}
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>

            {onTriggerDirectPrint && (
              <button
                type="button"
                onClick={onTriggerDirectPrint}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCEB] bg-white px-3.5 py-2.5 text-xs font-bold text-[#003B5C] transition hover:border-[#0066A1]"
              >
                <Printer className="h-4 w-4 shrink-0 text-[#0066A1]" />
                <span>
                  {tr(
                    directPrintLabelCa ?? 'Imprimir Portada ICS / Directe navegador',
                    directPrintLabelEs ?? 'Imprimir Portada ICS / Directo navegador'
                  )}
                </span>
              </button>
            )}
          </div>

          <p className="text-[10.5px] leading-relaxed text-slate-600">
            {tr(CC_BY_NC_ND_ATTRIBUTION.ca, CC_BY_NC_ND_ATTRIBUTION.es)}
          </p>
        </div>

        {pdfError && (
          <div className="no-print rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-900">
            {pdfError}
          </div>
        )}

        {pdfWarning && (
          <div
            role="alert"
            data-testid={overridePdfWarningTestId ?? `${pfx}-pdf-warning`}
            className="no-print flex items-start gap-2.5 rounded-xl border-2 border-amber-400 bg-amber-50 p-3.5 text-xs text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="space-y-1">
              <div className="font-extrabold">
                {tr(
                  "Avís en descarregar el PDF oficial annex (la Portada ICS sí que s'ha generat):",
                  'Aviso al descargar el PDF oficial anexo (la Portada ICS sí se ha generado):'
                )}
              </div>
              <p className="text-[11px]">{pdfWarning}</p>
              <p className="flex flex-wrap gap-3 pt-0.5">
                <a
                  href={activeSession.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#0066A1] underline"
                >
                  {activeSession.pdfFile}
                </a>
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#0066A1] underline"
                >
                  {portalLabel}
                </a>
              </p>
            </div>
          </div>
        )}

        {pdfSuccess && (
          <div
            data-testid={overridePdfSuccessTestId ?? `${pfx}-pdf-success`}
            className="no-print flex flex-col gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-950 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              <div>
                <strong>
                  {tr('PDF llest', 'PDF listo')} ({pdfSuccess.filename}):
                </strong>{' '}
                {pdfSuccess.totalPages} {tr('pàg. totals', 'pág. totales')}
                {pdfSuccess.officialPagesMerged > 0
                  ? tr(
                      ` (1 Portada ICS + ${pdfSuccess.officialPagesMerged} pàg. oficials Canal Salut intactes).`,
                      ` (1 Portada ICS + ${pdfSuccess.officialPagesMerged} pág. oficiales Canal Salut intactas).`
                    )
                  : ` (${tr('Portada ICS', 'Portada ICS')}).`}
              </div>
            </div>
            {pdfSuccess.blobUrl && (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={pdfSuccess.blobUrl}
                  download={pdfSuccess.filename}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{tr('Desar PDF', 'Guardar PDF')}</span>
                </a>
                <a
                  href={pdfSuccess.blobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-400 bg-white px-2.5 py-1 text-[11px] font-bold text-[#15803D] hover:bg-emerald-100"
                >
                  <span>{tr('Veure en pestanya nova', 'Ver en pestaña nueva')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </details>
  );
};
