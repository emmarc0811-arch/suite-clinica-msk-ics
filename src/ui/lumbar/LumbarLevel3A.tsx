/* Nivel 3A unificado de Columna Lumbar v9.2.0: cabecera teal Mode Pacient + 3 SubAccordions
 * (Banderas, Esenciales: STarT Back + RMDQ + SharedEq5dCard, Opcionales informativos).
 */
import * as React from 'react';
import { Printer, RotateCcw, Smartphone } from 'lucide-react';
import { E } from '../../engine/i18n';
import { _r as getSbstLikert } from '../../engine/lumbarEngine';
import {
  clearSessionDraft,
  loadSessionDraft,
  saveSessionDraft,
} from '../../engine/useUnsavedSessionGuard';
import {
  EMPTY_PAINDETECT_FORM,
  HelpPopover,
  OptionalScalesPanel,
  type OptionalScaleDef,
  PainDetectCard,
  type PainDetectFormState,
  SharedEq5dCard,
  SubAccordion,
} from '../shared';

const LUMBAR_OPT_KEY = 'ics_msk_opt_lumbar_v1';

interface LumbarOptionalDraft {
  painDetect: PainDetectFormState;
  scales: Record<string, string | number | null>;
}

const LUMBAR_OPTIONAL_SCALES: ReadonlyArray<OptionalScaleDef> = [
  {
    id: 'odi',
    label: 'Oswestry (ODI, 0–100%)',
    min: 0,
    max: 100,
    cutoffCa: '0–20% mínima · 21–40% moderada · 41–60% greu · >60% molt greu',
    cutoffEs: '0–20% mínima · 21–40% moderada · 41–60% grave · >60% muy grave',
    mcidCa: 'MCID: 10–12 pts',
    mcidEs: 'MCID: 10–12 pts',
    interpret: (v, isCa) =>
      v > 40
        ? { text: `${v}% · ${isCa ? 'Greu' : 'Grave'}`, cls: 'bg-amber-100 text-amber-950' }
        : v > 20
          ? { text: `${v}% · ${isCa ? 'Moderada' : 'Moderada'}`, cls: 'bg-[#E6F2FA] text-[#003B5C]' }
          : { text: `${v}% · ${isCa ? 'Mínima' : 'Mínima'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'tsk11',
    label: 'TSK-11 (Kinesiofòbia, 11–44)',
    min: 11,
    max: 44,
    cutoffCa: '≥27 indica kinesiofòbia elevada',
    cutoffEs: '≥27 indica kinesiofobia elevada',
    mcidCa: 'MCID: 4 pts',
    mcidEs: 'MCID: 4 pts',
    interpret: (v, isCa) =>
      v >= 27
        ? { text: `${v}/44 · ${isCa ? 'Elevada' : 'Elevada'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/44 · ${isCa ? 'Baixa' : 'Baja'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'pseq',
    label: 'PSEQ (Autoeficàcia, 0–60)',
    min: 0,
    max: 60,
    cutoffCa: '<30 indica baixa autoeficàcia',
    cutoffEs: '<30 indica baja autoeficacia',
    mcidCa: 'MCID: 5.5–8.5 pts',
    mcidEs: 'MCID: 5.5–8.5 pts',
    interpret: (v, isCa) =>
      v < 30
        ? { text: `${v}/60 · ${isCa ? 'Baixa' : 'Baja'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/60 · ${isCa ? 'Conservada' : 'Conservada'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'pcs',
    label: 'PCS (Catastrofisme, 0–52)',
    min: 0,
    max: 52,
    cutoffCa: '≥30 catastrofisme clínicament rellevant',
    cutoffEs: '≥30 catastrofismo clínicamente relevante',
    mcidCa: 'MCID: 6–10 pts',
    mcidEs: 'MCID: 6–10 pts',
    interpret: (v, isCa) =>
      v >= 30
        ? { text: `${v}/52 · ${isCa ? 'Rellevant' : 'Relevante'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/52 · ${isCa ? 'No elevat' : 'No elevado'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'psfs',
    label: 'PSFS (Funció específica, 0–10)',
    min: 0,
    max: 10,
    cutoffCa: 'Major puntuació = millor funció en activitats pactades',
    cutoffEs: 'Mayor puntuación = mejor función en actividades pactadas',
    mcidCa: 'MCID: 2 pts',
    mcidEs: 'MCID: 2 pts',
    interpret: (v, isCa) =>
      v <= 4
        ? { text: `${v}/10 · ${isCa ? 'Limitada' : 'Limitada'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/10 · ${isCa ? 'Millor' : 'Mejor'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
];

interface SbstItem {
  num: number;
  type?: string;
  text: string;
}

interface RmdqItem {
  num: number;
  text: string;
}

export interface LumbarLevel3AProps {
  mod5: {
    start_back_items: SbstItem[];
    roland_morris_items: RmdqItem[];
  };
  state: {
    mv_kinesiofobia: number | null;
    mv_laboral: number | null;
    mv_animo: boolean;
    flag_conflicto_laboral: boolean;
    flag_psiquiatria_grave: boolean;
    flag_waddell: boolean;
    fracaso_fisioapic_previo: boolean;
    refractory_pain_clinic: boolean;
    sbstAnswers: Record<number, number>;
    rmdqAnswers: Record<number, boolean>;
    rmdqExplicitlyConfirmed: boolean;
    eq5dDimensions: Record<string, number>;
    eq5dVas: number | null;
  };
  scores: {
    sbstAdministered: boolean;
    sbstTotal: number;
    sbstPsy: number;
    sbstRiskLabel: string;
    rmdqAdministered: boolean;
    rmdqTotal: number;
    rmdqBandLabel: string;
    eq5dAdministered: boolean;
  };
  onChange: (patch: Record<string, unknown>) => void;
  onOpenPatientMode: () => void;
  onTriggerDirectPrint: (mode: string) => void;
  resetSignal?: number;
}

export const LumbarLevel3A: React.FC<LumbarLevel3AProps> = ({
  mod5,
  state,
  scores,
  onChange,
  onOpenPatientMode,
  onTriggerDirectPrint,
  resetSignal = 0,
}) => {
  const { lang } = E() as { lang: 'ca' | 'es' };
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  const [openSub, setOpenSub] = React.useState<string | null>(null);
  const [optDraft, setOptDraft] = React.useState<LumbarOptionalDraft>(() => {
    const saved = loadSessionDraft<LumbarOptionalDraft>(LUMBAR_OPT_KEY);
    return saved && saved.painDetect && saved.scales
      ? saved
      : { painDetect: EMPTY_PAINDETECT_FORM, scales: {} };
  });

  const lastResetRef = React.useRef<number>(resetSignal);
  React.useEffect(() => {
    if (resetSignal !== lastResetRef.current) {
      lastResetRef.current = resetSignal;
      clearSessionDraft(LUMBAR_OPT_KEY);
      setOptDraft({ painDetect: EMPTY_PAINDETECT_FORM, scales: {} });
    }
  }, [resetSignal]);

  React.useEffect(() => {
    const hasOpt =
      optDraft.painDetect.enabled ||
      Object.values(optDraft.scales).some((v) => v !== null && v !== '' && v !== undefined);
    if (hasOpt) saveSessionDraft(LUMBAR_OPT_KEY, optDraft);
    else clearSessionDraft(LUMBAR_OPT_KEY);
  }, [optDraft]);

  const likert5 = getSbstLikert(lang) as Array<{ label: string; score: number }>;

  const flagsCount =
    (state.mv_kinesiofobia !== null && state.mv_kinesiofobia >= 7 ? 1 : 0) +
    (state.mv_laboral !== null && state.mv_laboral >= 7 ? 1 : 0) +
    (state.mv_animo ? 1 : 0) +
    (state.flag_conflicto_laboral ? 1 : 0) +
    (state.flag_psiquiatria_grave ? 1 : 0) +
    (state.flag_waddell ? 1 : 0) +
    (state.fracaso_fisioapic_previo ? 1 : 0) +
    (state.refractory_pain_clinic ? 1 : 0);

  const essentialCount =
    (scores.sbstAdministered ? 1 : 0) +
    (scores.rmdqAdministered ? 1 : 0) +
    (scores.eq5dAdministered ? 1 : 0);

  const optCount =
    (optDraft.painDetect.enabled ? 1 : 0) +
    Object.values(optDraft.scales).filter((v) => v !== null && v !== '' && v !== undefined).length;

  const flagChecks: ReadonlyArray<{
    key: 'mv_animo' | 'flag_conflicto_laboral' | 'flag_psiquiatria_grave' | 'flag_waddell' | 'fracaso_fisioapic_previo' | 'refractory_pain_clinic';
    badgeCa: string;
    badgeEs: string;
    badgeCls: string;
    ca: string;
    es: string;
    helpKey?: string;
  }> = [
    { key: 'mv_animo', badgeCa: 'TARONJA', badgeEs: 'NARANJA', badgeCls: 'bg-orange-100 text-orange-900', ca: 'Estat d’ànim deprimit / desànim marcat pel dolor', es: 'Ánimo deprimido / desánimo marcado por el dolor' },
    { key: 'flag_conflicto_laboral', badgeCa: 'NEGRA', badgeEs: 'NEGRA', badgeCls: 'bg-slate-900 text-white', ca: 'Conflicte laboral explícit / litigi / mútua', es: 'Conflicto laboral explícito / litigio / mutua' },
    { key: 'flag_psiquiatria_grave', badgeCa: 'TARONJA', badgeEs: 'NARANJA', badgeCls: 'bg-orange-100 text-orange-900', ca: 'Psicopatologia greu descompensada / MMSE < 19', es: 'Psicopatología grave descompensada / MMSE < 19' },
    { key: 'flag_waddell', badgeCa: 'GROGA', badgeEs: 'AMARILLA', badgeCls: 'bg-amber-100 text-amber-900', ca: 'Signes no orgànics de Waddell ≥ 3/5', es: 'Signos no orgánicos de Waddell ≥ 3/5', helpKey: 'waddell' },
    { key: 'fracaso_fisioapic_previo', badgeCa: 'BLAVA', badgeEs: 'AZUL', badgeCls: 'bg-sky-100 text-[#003B5C]', ca: 'Fracàs previ en grup FisioAPiC', es: 'Fracaso previo en grupo FisioAPiC' },
    { key: 'refractory_pain_clinic', badgeCa: 'NEGRA', badgeEs: 'NEGRA', badgeCls: 'bg-slate-900 text-white', ca: 'Crònic >3–6 m refractari EVA >6 (Clínica del Dolor)', es: 'Crónico >3–6 m refractario EVA >6 (Clínica del Dolor)' },
  ];

  return (
    <div className="space-y-3 text-xs">
      {/* Cabecera verde-teal Mode Pacient */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#0D9488]/35 bg-[#F0FDFA] p-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D9488] text-white">
            <Smartphone className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-[#0F766E]">
              {tr('Mode Pacient · Escales Interactives (STarT Back · RMDQ · EQ-5D)', 'Modo Paciente · Escalas Interactivas (STarT Back · RMDQ · EQ-5D)')}
            </div>
            <p className="text-[11px] text-[#115E59]">
              {tr(
                'Vista còmoda per al pacient amb sincronització en directe i impressió individual en A4.',
                'Vista cómoda para el paciente con sincronización en directo e impresión individual en A4.'
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="lumbar-patient-mode-btn"
            onClick={onOpenPatientMode}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0D9488] px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-[#0F766E]"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{tr('Obrir Mode Pacient', 'Abrir Modo Paciente')}</span>
          </button>
          <button
            type="button"
            onClick={() => onTriggerDirectPrint('rmdq-blank')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0D9488]/35 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{tr('A4 en blanc', 'A4 en blanco')}</span>
          </button>
          <button
            type="button"
            onClick={() => onTriggerDirectPrint('rmdq-filled')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0D9488]/35 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{tr('A4 emplenat', 'A4 rellenado')}</span>
          </button>
        </div>
      </div>

      {/* SubAccordion 1: Cribratge Ràpid de Banderes Biopsicosocials i Laborals */}
      <SubAccordion
        dataTestId="lumbar-3a-flags"
        title={tr('Cribratge Ràpid de Banderes Biopsicosocials i Laborals', 'Cribado Rápido de Banderas Biopsicosociales y Laborales')}
        subtitle={tr('Kinesiofòbia, interferència laboral, ànim, Waddell i context', 'Kinesiofobia, interferencia laboral, ánimo, Waddell y contexto')}
        helpTip={<HelpPopover helpKey="biopsychosocial_flags" />}
        tone={flagsCount > 0 ? 'warning' : 'default'}
        pill={flagsCount > 0 ? `${flagsCount} ${tr('act.', 'act.')}` : undefined}
        isOpen={openSub === 'flags'}
        onToggle={() => setOpenSub((p) => (p === 'flags' ? null : 'flags'))}
      >
        <div className="space-y-3">
          {[
            {
              id: 'mv_kinesiofobia',
              label: tr('Por que el moviment danyi l’esquena (0–10 · Alerta ≥7)', 'Miedo a que el movimiento dañe la espalda (0–10 · Alerta ≥7)'),
              val: state.mv_kinesiofobia,
              set: (v: number | null) => onChange({ mv_kinesiofobia: v }),
            },
            {
              id: 'mv_laboral',
              label: tr('Interferència laboral percebuda (0–10 · Alerta ≥7)', 'Interferencia laboral percibida (0–10 · Alerta ≥7)'),
              val: state.mv_laboral,
              set: (v: number | null) => onChange({ mv_laboral: v }),
            },
          ].map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800">{item.label}</span>
                <div className="flex items-center gap-2">
                  {item.val !== null && (
                    <button
                      type="button"
                      onClick={() => item.set(null)}
                      className="text-[10px] font-semibold text-slate-500 underline hover:text-slate-900"
                    >
                      {tr('Netejar', 'Limpiar')}
                    </button>
                  )}
                  <span className="font-mono font-bold text-slate-800">
                    {item.val === null ? tr('No valorat', 'No valorado') : `${item.val}/10`}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-11 gap-1">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => item.set(v)}
                    className={`h-7 rounded-md border font-mono text-[11px] font-bold ${
                      item.val === v
                        ? v >= 7
                          ? 'border-amber-600 bg-amber-500 text-white'
                          : 'border-[#0D9488] bg-[#0D9488] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="space-y-1.5">
            {flagChecks.map((fl) => {
              const checked = Boolean(state[fl.key]);
              return (
                <label
                  key={fl.key}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                    checked
                      ? 'border-amber-300 bg-amber-50 font-semibold text-amber-950'
                      : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-white'
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onChange({ [fl.key]: !checked })}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#0066A1]"
                    />
                    <span className="flex items-center gap-1.5">
                      <span>{tr(fl.ca, fl.es)}</span>
                      {fl.helpKey && <HelpPopover helpKey={fl.helpKey} />}
                    </span>
                  </span>
                  <span className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${fl.badgeCls}`}>
                    {tr(fl.badgeCa, fl.badgeEs)}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </SubAccordion>

      {/* SubAccordion 2: Escales Clíniques Essencials (Barem FisioAPiC) */}
      <SubAccordion
        dataTestId="lumbar-3a-scales"
        title={tr('Escales Clíniques Essencials (Barem FisioAPiC)', 'Escalas Clínicas Esenciales (Baremo FisioAPiC)')}
        subtitle={tr('Roland-Morris (0–24) · STarT Back (0–9) · EuroQoL-5D-5L + EQ-VAS', 'Roland-Morris (0–24) · STarT Back (0–9) · EuroQoL-5D-5L + EQ-VAS')}
        helpTip={<HelpPopover helpKey="scale_sbst" />}
        tone={essentialCount > 0 ? 'info' : 'default'}
        pill={essentialCount > 0 ? `${essentialCount}/3` : undefined}
        isOpen={openSub === 'scales'}
        onToggle={() => setOpenSub((p) => (p === 'scales' ? null : 'scales'))}
      >
        <div className="space-y-3.5">
          {/* Tarjeta Roland-Morris (RMDQ 0–24) */}
          <div className="rounded-xl border border-[#CBDCEB] bg-[#F8FAFC] p-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#003B5C]">
                <span>{tr('Roland-Morris (RMDQ 0–24)', 'Roland-Morris (RMDQ 0–24)')}</span>
                <HelpPopover helpKey="scale_rmdq" />
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                    !scores.rmdqAdministered
                      ? 'bg-slate-100 text-slate-600'
                      : scores.rmdqTotal >= 14
                        ? 'bg-amber-100 text-amber-950'
                        : 'bg-emerald-100 text-[#15803D]'
                  }`}
                >
                  {scores.rmdqAdministered
                    ? `${scores.rmdqTotal}/24 · ${scores.rmdqBandLabel}`
                    : tr('No valorat', 'No valorado')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => onTriggerDirectPrint('rmdq-blank')}
                  className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <Printer className="h-3 w-3 text-[#0066A1]" />
                  <span>{tr('En blanc', 'En blanco')}</span>
                </button>
                {scores.rmdqAdministered && (
                  <button
                    type="button"
                    onClick={() => onTriggerDirectPrint('rmdq-filled')}
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#0066A1] px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-[#003B5C]"
                  >
                    <Printer className="h-3 w-3" />
                    <span>{tr('Respostes', 'Respuestas')}</span>
                  </button>
                )}
                {scores.rmdqAdministered && (
                  <button
                    type="button"
                    onClick={() => onChange({ rmdqAnswers: {}, rmdqExplicitlyConfirmed: false })}
                    className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-slate-500 underline hover:text-slate-900"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{tr('Netejar', 'Limpiar')}</span>
                  </button>
                )}
              </div>
            </div>
            <div className="grid max-h-64 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {mod5.roland_morris_items.map((it) => {
                const checked = Boolean(state.rmdqAnswers[it.num]);
                return (
                  <label
                    key={it.num}
                    className={`flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                      checked ? 'border-[#0D9488] bg-teal-50/50 font-semibold' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onChange({
                          rmdqAnswers: { ...state.rmdqAnswers, [it.num]: !checked },
                          rmdqExplicitlyConfirmed: true,
                        })
                      }
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#0D9488]"
                    />
                    <span className="text-slate-800">
                      <strong className="mr-1 font-mono text-slate-500">{it.num}.</strong>
                      {it.text}
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-500">
              <span>{tr('Tall FisioAPiC: ≤13/24 · MCID: 3–5 pts.', 'Corte FisioAPiC: ≤13/24 · MCID: 3–5 pts.')}</span>
              <button
                type="button"
                onClick={() => onChange({ rmdqExplicitlyConfirmed: true })}
                className="font-semibold text-[#0066A1] underline hover:text-[#003B5C]"
              >
                {tr('Confirmar 0/24', 'Confirmar 0/24')}
              </button>
            </div>
          </div>

          {/* Tarjeta STarT Back (0–9) */}
          <div className="rounded-xl border border-[#CBDCEB] bg-[#F8FAFC] p-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#003B5C]">
                <span>{tr('STarT Back Screening Tool (0–9)', 'STarT Back Screening Tool (0–9)')}</span>
                <HelpPopover helpKey="scale_sbst" />
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                    !scores.sbstAdministered
                      ? 'bg-slate-100 text-slate-600'
                      : scores.sbstPsy >= 4
                        ? 'bg-rose-100 text-rose-800'
                        : scores.sbstTotal >= 4
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-100 text-[#15803D]'
                  }`}
                >
                  {scores.sbstAdministered
                    ? `${scores.sbstTotal}/9 · Psy ${scores.sbstPsy}/5 · ${scores.sbstRiskLabel}`
                    : tr('No valorat', 'No valorado')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => onTriggerDirectPrint('sbst-blank')}
                  className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <Printer className="h-3 w-3 text-[#0066A1]" />
                  <span>{tr('En blanc', 'En blanco')}</span>
                </button>
                {scores.sbstAdministered && (
                  <button
                    type="button"
                    onClick={() => onTriggerDirectPrint('sbst-filled')}
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#0066A1] px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-[#003B5C]"
                  >
                    <Printer className="h-3 w-3" />
                    <span>{tr('Respostes', 'Respuestas')}</span>
                  </button>
                )}
                {scores.sbstAdministered && (
                  <button
                    type="button"
                    onClick={() => onChange({ sbstAnswers: {} })}
                    className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-slate-500 underline hover:text-slate-900"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{tr('Netejar', 'Limpiar')}</span>
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-1.5">
              {mod5.start_back_items.map((it) => {
                const cur = state.sbstAnswers[it.num];
                const opts =
                  it.type === 'likert_5'
                    ? likert5.map((lk, i) => ({ label: lk.label, val: i }))
                    : [
                        { label: 'No', val: 0 },
                        { label: 'Sí', val: 1 },
                      ];
                return (
                  <div
                    key={it.num}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2 sm:flex-row sm:items-center"
                  >
                    <span className="text-[11px] text-slate-800">
                      <strong className="mr-1 font-mono text-[#0F766E]">{it.num}.</strong>
                      {it.text}
                    </span>
                    <div className="flex shrink-0 flex-wrap gap-1">
                      {opts.map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() =>
                            onChange({ sbstAnswers: { ...state.sbstAnswers, [it.num]: opt.val } })
                          }
                          className={`rounded-md border px-2 py-1 text-[10.5px] font-bold transition ${
                            cur === opt.val
                              ? 'border-[#0D9488] bg-[#0D9488] text-white'
                              : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-teal-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Shared EQ-5D-5L + EQ-VAS */}
          <SharedEq5dCard
            testIdPrefix="lumbar-eq5d"
            dimensions={state.eq5dDimensions ?? {}}
            vas={state.eq5dVas}
            helpTip={<HelpPopover helpKey="scale_eq5d" />}
            onChangeDimensions={(next) => onChange({ eq5dDimensions: next })}
            onChangeVas={(vas) => onChange({ eq5dVas: vas })}
            onClear={() => onChange({ eq5dDimensions: {}, eq5dVas: null })}
            onOpenPatientMode={onOpenPatientMode}
            onPrintBlank={() => onTriggerDirectPrint('eq5d-blank')}
            onPrintFilled={() => onTriggerDirectPrint('eq5d-filled')}
          />
        </div>
      </SubAccordion>

      {/* SubAccordion 3: Escales Opcionals / Evolutives */}
      <SubAccordion
        dataTestId="lumbar-3a-optional"
        title={tr('Escales Opcionals / Evolutives (informatives · no alteren el triatge)', 'Escalas Opcionales / Evolutivas (informativas · no alteran el triaje)')}
        subtitle="painDETECT (-1..38) · ODI · TSK-11 · PSEQ · PCS · PSFS"
        tone={optCount > 0 ? 'info' : 'default'}
        pill={optCount > 0 ? `${optCount}/6` : undefined}
        isOpen={openSub === 'optional'}
        onToggle={() => setOpenSub((p) => (p === 'optional' ? null : 'optional'))}
      >
        <div className="space-y-3">
          <PainDetectCard
            testIdPrefix="lumbar-paindetect"
            value={optDraft.painDetect}
            noteCa="Cribatge neuropàtic orientatiu (no altera el destí automàtic)."
            noteEs="Cribado neuropático orientativo (no altera el destino automático)."
            onChange={(next) => setOptDraft((p) => ({ ...p, painDetect: next }))}
            onClear={() => setOptDraft((p) => ({ ...p, painDetect: EMPTY_PAINDETECT_FORM }))}
          />
          <OptionalScalesPanel
            testIdPrefix="lumbar-opt-scales"
            scales={LUMBAR_OPTIONAL_SCALES}
            values={optDraft.scales}
            onChangeValue={(id, val) =>
              setOptDraft((p) => ({ ...p, scales: { ...p.scales, [id]: val } }))
            }
          />
        </div>
      </SubAccordion>
    </div>
  );
};

export default LumbarLevel3A;
