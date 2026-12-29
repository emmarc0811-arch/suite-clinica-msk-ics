/* Nivel 3A unificado de Espatlla SDRMR/RCRSP v1.2.0: cabecera teal Mode Pacient + 3 SubAccordions
 * (Banderas + Kuijpers, Esenciales: SPADI + SharedEq5dCard, Opcionales: painDETECT >=19 P6 + QuickDASH/TSK-11/PSEQ/PCS/PSFS).
 */
import * as React from 'react';
import { AlertTriangle, Printer, RotateCcw, Smartphone } from 'lucide-react';
import { E } from '../../engine/i18n';
import { eh as calcShoulderPainDetect } from '../../engine/shoulderEngine';
import { Tm as getShoulderHelp } from '../../data/shoulder/shoulderHelp';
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

const SHOULDER_OPT_KEY = 'ics_msk_opt_shoulder_v1';

interface ShoulderExtraOptDraft {
  quickdash: number | null;
  psfs: number | null;
}

export interface ShoulderLevel3AProps {
  mod5: {
    flags: Array<{ id: string; type: string; label: string }>;
    proms_definitions: Array<{ id: string; label: string; min: number; max: number; cutoff?: string; mcid?: string }>;
    kuijpers_cpr: { title: string; items: Array<{ id: string; label: string }> };
  };
  state: {
    flags: Record<string, boolean>;
    kuijpersItems: Record<string, boolean>;
    repetitive_overhead_work: boolean | null;
    alicia_eva: number | null;
    spadi_score: number | null;
    pseq_score: number | null;
    tsk11_score: number | null;
    pcs_score: number | null;
    paindetect_score: number | null;
    paindetectItems: Record<number, number>;
    eq5dDimensions: Record<string, number>;
    eq5d_vas: number | null;
  };
  evaluation: {
    clusters: {
      kuijpersHighRisk: boolean;
      kuijpersCount: number;
      cervicalPositive: boolean;
    };
  };
  onChange: (patch: Record<string, unknown>) => void;
  onOpenPatientMode: (tab: string) => void;
  onTriggerDirectPrint: (mode: string) => void;
  onOpenGuide?: (guideId: string) => void;
  resetSignal?: number;
}

function itemsToPainDetectForm(
  items: Record<number, number>,
  score: number | null
): PainDetectFormState {
  const sensory: [number, number, number, number, number, number, number] = [
    items[1] ?? 0,
    items[2] ?? 0,
    items[3] ?? 0,
    items[4] ?? 0,
    items[5] ?? 0,
    items[6] ?? 0,
    items[7] ?? 0,
  ];
  const rawCourse = items[8];
  const courseScore: -1 | 0 | 1 = rawCourse === -1 ? -1 : rawCourse === 1 || rawCourse === 101 ? 1 : 0;
  const radiates = items[9] === 2;
  const hasAny =
    score !== null ||
    [1, 2, 3, 4, 5, 6, 7, 8, 9].some((id) => typeof items[id] === 'number');
  return { enabled: hasAny, sensoryItems7: sensory, courseScore, radiates };
}

export const ShoulderLevel3A: React.FC<ShoulderLevel3AProps> = ({
  mod5,
  state,
  evaluation,
  onChange,
  onOpenPatientMode,
  onTriggerDirectPrint,
  onOpenGuide,
  resetSignal = 0,
}) => {
  const { lang } = E() as { lang: 'ca' | 'es' };
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  const [openSub, setOpenSub] = React.useState<string | null>(null);
  const [extraOpt, setExtraOpt] = React.useState<ShoulderExtraOptDraft>(() => {
    const saved = loadSessionDraft<ShoulderExtraOptDraft>(SHOULDER_OPT_KEY);
    return saved && typeof saved === 'object' ? saved : { quickdash: null, psfs: null };
  });

  const lastResetRef = React.useRef<number>(resetSignal);
  React.useEffect(() => {
    if (resetSignal !== lastResetRef.current) {
      lastResetRef.current = resetSignal;
      clearSessionDraft(SHOULDER_OPT_KEY);
      setExtraOpt({ quickdash: null, psfs: null });
    }
  }, [resetSignal]);

  React.useEffect(() => {
    if (extraOpt.quickdash !== null || extraOpt.psfs !== null) {
      saveSessionDraft(SHOULDER_OPT_KEY, extraOpt);
    } else {
      clearSessionDraft(SHOULDER_OPT_KEY);
    }
  }, [extraOpt]);

  const toggleFlag = (id: string): void => {
    onChange({ flags: { ...state.flags, [id]: !state.flags[id] } });
  };

  const toggleKuijpers = (id: string): void => {
    const nextVal = !state.kuijpersItems[id];
    const patch: Record<string, unknown> = {
      kuijpersItems: { ...state.kuijpersItems, [id]: nextVal },
    };
    if (id === 'kuij_repetitive_work') patch.repetitive_overhead_work = nextVal;
    onChange(patch);
  };

  const flagsCount =
    Object.values(state.flags).filter(Boolean).length +
    (evaluation.clusters.kuijpersCount > 0 ? 1 : 0);

  const essentialCount =
    (state.spadi_score !== null ? 1 : 0) +
    (Object.keys(state.eq5dDimensions ?? {}).length > 0 || state.eq5d_vas !== null ? 1 : 0);

  const optCount =
    (state.paindetect_score !== null ? 1 : 0) +
    (state.tsk11_score !== null ? 1 : 0) +
    (state.pseq_score !== null ? 1 : 0) +
    (state.pcs_score !== null ? 1 : 0) +
    (extraOpt.quickdash !== null ? 1 : 0) +
    (extraOpt.psfs !== null ? 1 : 0);

  const pdForm = itemsToPainDetectForm(state.paindetectItems ?? {}, state.paindetect_score);

  const handlePainDetectChange = (next: PainDetectFormState): void => {
    const mapped: Record<number, number> = {
      1: next.sensoryItems7[0],
      2: next.sensoryItems7[1],
      3: next.sensoryItems7[2],
      4: next.sensoryItems7[3],
      5: next.sensoryItems7[4],
      6: next.sensoryItems7[5],
      7: next.sensoryItems7[6],
      8: next.courseScore,
      9: next.radiates ? 2 : 0,
    };
    const res = calcShoulderPainDetect(mapped) as { total: number | null };
    onChange({
      paindetectItems: mapped,
      paindetect_score: res.total,
      flags: {
        ...state.flags,
        paindetect_gt19: res.total !== null && res.total >= 19,
      },
    });
  };

  const handlePainDetectClear = (): void => {
    onChange({
      paindetectItems: {},
      paindetect_score: null,
      flags: { ...state.flags, paindetect_gt19: false },
    });
  };

  const optionalScales: ReadonlyArray<OptionalScaleDef> = [
    {
      id: 'quickdash',
      label: 'QuickDASH (0–100%)',
      min: 0,
      max: 100,
      cutoffCa: 'Funció extremitat superior · major puntuació = major discapacitat',
      cutoffEs: 'Función extremidad superior · mayor puntuación = mayor discapacidad',
      mcidCa: 'MCID: 8–16 pts',
      mcidEs: 'MCID: 8–16 pts',
      interpret: (v, ca) =>
        v >= 50
          ? { text: `${v}% · ${ca ? 'Greu' : 'Grave'}`, cls: 'bg-amber-100 text-amber-950' }
          : v >= 25
            ? { text: `${v}% · ${ca ? 'Moderada' : 'Moderada'}`, cls: 'bg-[#E6F2FA] text-[#003B5C]' }
            : { text: `${v}% · ${ca ? 'Lleu' : 'Leve'}`, cls: 'bg-emerald-100 text-[#15803D]' },
    },
    {
      id: 'tsk11_score',
      label: tr('TSK-11 (Kinesiofòbia, 11–44)', 'TSK-11 (Kinesiofobia, 11–44)'),
      min: 11,
      max: 44,
      cutoffCa: '≥27 indica kinesiofòbia elevada (iniciar recolzat a taula).',
      cutoffEs: '≥27 indica kinesiofobia elevada (iniciar apoyado en mesa).',
      helpEntry: getShoulderHelp('tsk11', lang),
      onOpenItems: () => onOpenPatientMode('tsk11'),
      onPrintBlank: () => onTriggerDirectPrint('tsk11-blank'),
      onPrintFilled: () => onTriggerDirectPrint('tsk11-filled'),
      interpret: (v, ca) =>
        v >= 27
          ? { text: `${v}/44 · ${ca ? 'Elevada' : 'Elevada'}`, cls: 'bg-amber-100 text-amber-950' }
          : { text: `${v}/44 · ${ca ? 'Baixa' : 'Baja'}`, cls: 'bg-emerald-100 text-[#15803D]' },
    },
    {
      id: 'pseq_score',
      label: tr('PSEQ (Autoeficàcia, 0–60)', 'PSEQ (Autoeficacia, 0–60)'),
      min: 0,
      max: 60,
      cutoffCa: '<30 indica baixa autoeficàcia (predictor clau).',
      cutoffEs: '<30 indica baja autoeficacia (predictor clave).',
      helpEntry: getShoulderHelp('pseq', lang),
      onOpenItems: () => onOpenPatientMode('pseq'),
      onPrintBlank: () => onTriggerDirectPrint('pseq-blank'),
      onPrintFilled: () => onTriggerDirectPrint('pseq-filled'),
      interpret: (v, ca) =>
        v < 30
          ? { text: `${v}/60 · ${ca ? 'Baixa' : 'Baja'}`, cls: 'bg-amber-100 text-amber-950' }
          : { text: `${v}/60 · ${ca ? 'Conservada' : 'Conservada'}`, cls: 'bg-emerald-100 text-[#15803D]' },
    },
    {
      id: 'pcs_score',
      label: tr('PCS (Catastrofisme, 0–52)', 'PCS (Catastrofismo, 0–52)'),
      min: 0,
      max: 52,
      cutoffCa: '≥30 catastrofisme clínicament rellevant.',
      cutoffEs: '≥30 catastrofismo clínicamente relevante.',
      helpEntry: getShoulderHelp('pcs', lang),
      onOpenItems: () => onOpenPatientMode('pcs'),
      onPrintBlank: () => onTriggerDirectPrint('pcs-blank'),
      onPrintFilled: () => onTriggerDirectPrint('pcs-filled'),
      interpret: (v, ca) =>
        v >= 30
          ? { text: `${v}/52 · ${ca ? 'Rellevant' : 'Relevante'}`, cls: 'bg-amber-100 text-amber-950' }
          : { text: `${v}/52 · ${ca ? 'No elevat' : 'No elevado'}`, cls: 'bg-emerald-100 text-[#15803D]' },
    },
    {
      id: 'psfs',
      label: tr('PSFS (Funció específica, 0–10)', 'PSFS (Función específica, 0–10)'),
      min: 0,
      max: 10,
      cutoffCa: 'Major puntuació = millor funció en tasques pactades.',
      cutoffEs: 'Mayor puntuación = mejor función en tareas pactadas.',
      mcidCa: 'MCID: 2 pts',
      mcidEs: 'MCID: 2 pts',
      interpret: (v, ca) =>
        v <= 4
          ? { text: `${v}/10 · ${ca ? 'Limitada' : 'Limitada'}`, cls: 'bg-amber-100 text-amber-950' }
          : { text: `${v}/10 · ${ca ? 'Millor' : 'Mejor'}`, cls: 'bg-emerald-100 text-[#15803D]' },
    },
  ];

  const badgeLabel = (type: string): string => {
    if (type === 'YELLOW') return tr('GROGA', 'AMARILLA');
    if (type === 'ORANGE') return tr('TARONJA', 'NARANJA');
    if (type === 'BLUE') return tr('BLAVA', 'AZUL');
    if (type === 'BLACK') return 'NEGRA';
    return type;
  };

  const badgeCls = (type: string): string => {
    if (type === 'YELLOW') return 'bg-amber-100 text-amber-900';
    if (type === 'ORANGE') return 'bg-orange-100 text-orange-900';
    if (type === 'BLUE') return 'bg-sky-100 text-[#003B5C]';
    return 'bg-slate-900 text-white';
  };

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
              {tr('Mode Pacient · 6 Escales Interactives (SPADI, TSK-11, PSEQ, PCS, PainDETECT, EQ-5D)', 'Modo Paciente · 6 Escalas Interactivas (SPADI, TSK-11, PSEQ, PCS, PainDETECT, EQ-5D)')}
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
            data-testid="shoulder-patient-mode-btn"
            onClick={() => onOpenPatientMode('spadi')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0D9488] px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-[#0F766E]"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{tr('Obrir Mode Pacient', 'Abrir Modo Paciente')}</span>
          </button>
          <button
            type="button"
            onClick={() => onTriggerDirectPrint('spadi-blank')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0D9488]/35 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{tr('A4 en blanc', 'A4 en blanco')}</span>
          </button>
          <button
            type="button"
            onClick={() => onTriggerDirectPrint('spadi-filled')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0D9488]/35 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{tr('A4 emplenat', 'A4 rellenado')}</span>
          </button>
        </div>
      </div>

      {/* SubAccordion 1: Cribratge Ràpid de Banderes Biopsicosocials i Laborals (+ Kuijpers) */}
      <SubAccordion
        dataTestId="sh-3a-flags"
        title={tr('Cribratge Ràpid de Banderes Biopsicosocials i Laborals', 'Cribado Rápido de Banderas Biopsicosociales y Laborales')}
        subtitle={tr('Banderes P6 i regla predictiva de Kuijpers (risc a 6 setm.)', 'Banderas P6 y regla predictiva de Kuijpers (riesgo a 6 sem)')}
        helpTip={<HelpPopover entry={getShoulderHelp('paindetect', lang)} />}
        guideIds={[{ id: 'sh_proms_kuijpers', label: 'Kuijpers / PROMs' }]}
        onOpenGuide={onOpenGuide}
        isOpen={openSub === 'flags'}
        onToggle={() => setOpenSub((p) => (p === 'flags' ? null : 'flags'))}
        tone={flagsCount > 0 || evaluation.clusters.kuijpersHighRisk ? 'warning' : 'default'}
        pill={flagsCount > 0 ? `${flagsCount} ${tr('act.', 'act.')}` : undefined}
      >
        <div className="space-y-3">
          <div className="space-y-1.5">
            {mod5.flags.map((fl) => {
              const checked = Boolean(state.flags[fl.id]);
              return (
                <label
                  key={fl.id}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                    checked
                      ? fl.type === 'YELLOW'
                        ? 'border-violet-300 bg-violet-50 font-bold text-violet-950'
                        : 'border-red-300 bg-red-50 font-bold text-red-900'
                      : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-white'
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFlag(fl.id)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#0066A1]"
                    />
                    <span>{fl.label}</span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {fl.id === 'paindetect_gt19' && (
                      <HelpPopover entry={getShoulderHelp('paindetect', lang)} />
                    )}
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${badgeCls(fl.type)}`}>
                      {badgeLabel(fl.type)}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Regla de Kuijpers integrada limpiamente */}
          <div
            data-testid="sh-3a-kuijpers"
            className="space-y-2 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB]/70 p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                <span>{mod5.kuijpers_cpr.title}</span>
                <HelpPopover entry={getShoulderHelp('kuijpers', lang)} />
              </div>
              <span
                className={`rounded-lg px-2 py-0.5 font-mono text-[10.5px] font-extrabold ${
                  evaluation.clusters.kuijpersHighRisk
                    ? 'bg-amber-100 text-amber-950'
                    : 'bg-white text-slate-600'
                }`}
              >
                Kuijpers: {evaluation.clusters.kuijpersCount}/4
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {mod5.kuijpers_cpr.items.map((item) => {
                const isAuto =
                  (item.id === 'kuij_high_pain' && state.alicia_eva !== null && state.alicia_eva >= 7) ||
                  (item.id === 'kuij_repetitive_work' && state.repetitive_overhead_work === true) ||
                  (item.id === 'kuij_psych_neck' && evaluation.clusters.cervicalPositive);
                const checked = Boolean(state.kuijpersItems[item.id]) || isAuto;
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition ${
                      checked
                        ? 'border-amber-300 bg-amber-50 font-semibold text-amber-950'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleKuijpers(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-amber-700"
                    />
                    <span>
                      {item.label}
                      {isAuto && !state.kuijpersItems[item.id] && (
                        <span className="ml-1 font-mono text-[10px] text-amber-700">(auto)</span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </SubAccordion>

      {/* SubAccordion 2: Escales Clíniques Essencials (Barem FisioAPiC) */}
      <SubAccordion
        dataTestId="sh-3a-proms"
        title={tr('Escales Clíniques Essencials (Barem FisioAPiC)', 'Escalas Clínicas Esenciales (Baremo FisioAPiC)')}
        subtitle={tr('SPADI (0–100%) i EuroQoL-5D-5L + EQ-VAS', 'SPADI (0–100%) y EuroQoL-5D-5L + EQ-VAS')}
        helpTip={<HelpPopover entry={getShoulderHelp('spadi', lang)} />}
        isOpen={openSub === 'proms'}
        onToggle={() => setOpenSub((p) => (p === 'proms' ? null : 'proms'))}
        tone={
          state.spadi_score !== null && state.spadi_score >= 40
            ? 'warning'
            : essentialCount > 0
              ? 'info'
              : 'default'
        }
        pill={essentialCount > 0 ? `${essentialCount}/2` : undefined}
      >
        <div className="space-y-3.5">
          {/* SPADI Card */}
          <div className="rounded-xl border border-[#CBDCEB] bg-[#F8FAFC] p-3.5">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#003B5C]">
                <span>SPADI (Shoulder Pain and Disability Index, 0–100%)</span>
                <HelpPopover entry={getShoulderHelp('spadi', lang)} />
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                    state.spadi_score === null
                      ? 'bg-slate-100 text-slate-600'
                      : state.spadi_score > 60
                        ? 'bg-amber-100 text-amber-950'
                        : state.spadi_score >= 30
                          ? 'bg-[#E6F2FA] text-[#003B5C]'
                          : 'bg-emerald-100 text-[#15803D]'
                  }`}
                >
                  {state.spadi_score === null
                    ? tr('No valorat', 'No valorado')
                    : state.spadi_score > 60
                      ? `${state.spadi_score}% · ${tr('Discapacitat greu', 'Discapacidad grave')}`
                      : state.spadi_score >= 30
                        ? `${state.spadi_score}% · ${tr('Discapacitat moderada', 'Discapacidad moderada')}`
                        : `${state.spadi_score}% · ${tr('Discapacitat lleu', 'Discapacidad leve')}`}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => onOpenPatientMode('spadi')}
                  className="rounded-md border border-[#CBDCEB] bg-white px-2 py-0.5 text-[10px] font-bold text-[#0066A1] hover:bg-[#E6F2FA]"
                >
                  {tr('Ítems', 'Ítems')}
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerDirectPrint(state.spadi_score === null ? 'spadi-blank' : 'spadi-filled')}
                  className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <Printer className="h-3 w-3 text-[#0066A1]" />
                  <span>A4</span>
                </button>
                {state.spadi_score !== null && (
                  <button
                    type="button"
                    onClick={() => onChange({ spadi_score: null })}
                    className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-slate-500 underline hover:text-slate-800"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{tr('Netejar', 'Limpiar')}</span>
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={state.spadi_score ?? 0}
                aria-label="SPADI"
                onChange={(e) => onChange({ spadi_score: Number(e.target.value) })}
                className="h-2 flex-1 cursor-pointer accent-[#0066A1]"
              />
              <input
                type="number"
                min={0}
                max={100}
                placeholder="NR"
                value={state.spadi_score ?? ''}
                onChange={(e) => {
                  if (e.target.value === '') {
                    onChange({ spadi_score: null });
                    return;
                  }
                  const n = Number(e.target.value);
                  if (!Number.isNaN(n)) onChange({ spadi_score: Math.max(0, Math.min(100, n)) });
                }}
                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono text-xs font-bold focus:border-[#0066A1] focus:outline-none"
              />
            </div>
            <p className="mt-1.5 text-[10.5px] text-slate-500">
              {tr(
                '< 40% compatible amb FisioAPiC · ≥ 40% trenca baixa complexitat → SR (≥ 50% greu CIF .3) · MCID: 8–13 punts (18 pts canvi sòlid).',
                '< 40% compatible con FisioAPiC · ≥ 40% rompe baja complejidad → SR (≥ 50% grave CIF .3) · MCID: 8–13 puntos (18 pts cambio sólido).'
              )}
            </p>
          </div>

          {/* Shared EQ-5D-5L + EQ-VAS */}
          <SharedEq5dCard
            testIdPrefix="shoulder-eq5d"
            dimensions={state.eq5dDimensions ?? {}}
            vas={state.eq5d_vas}
            helpTip={<HelpPopover entry={getShoulderHelp('eq5d_shoulder', lang)} />}
            onChangeDimensions={(next) => onChange({ eq5dDimensions: next })}
            onChangeVas={(vas) => onChange({ eq5d_vas: vas })}
            onClear={() => onChange({ eq5dDimensions: {}, eq5d_vas: null })}
            onOpenPatientMode={() => onOpenPatientMode('eq5d')}
            onPrintBlank={() => onTriggerDirectPrint('eq5d-blank')}
            onPrintFilled={() => onTriggerDirectPrint('eq5d-filled')}
          />
        </div>
      </SubAccordion>

      {/* SubAccordion 3: Escales Opcionals / Evolutives */}
      <SubAccordion
        dataTestId="sh-3a-optional"
        title={tr('Escales Opcionals / Evolutives (informatives · no alteren el triatge)', 'Escalas Opcionales / Evolutivas (informativas · no alteran el triaje)')}
        subtitle="painDETECT (-1..38) · QuickDASH · TSK-11 · PSEQ · PCS · PSFS"
        tone={
          state.paindetect_score !== null && state.paindetect_score >= 19
            ? 'warning'
            : optCount > 0
              ? 'info'
              : 'default'
        }
        pill={optCount > 0 ? `${optCount}/6` : undefined}
        isOpen={openSub === 'optional'}
        onToggle={() => setOpenSub((p) => (p === 'optional' ? null : 'optional'))}
      >
        <div className="space-y-3">
          <PainDetectCard
            testIdPrefix="shoulder-paindetect"
            value={pdForm.enabled ? pdForm : EMPTY_PAINDETECT_FORM}
            helpEntry={getShoulderHelp('paindetect', lang)}
            noteCa="A Espatlla, painDETECT ≥19 activa la bandera neuropàtica (P6 si fracàs 6–12 setm.)."
            noteEs="En Hombro, painDETECT ≥19 activa la bandera neuropática (P6 si fracaso 6–12 sem)."
            onChange={handlePainDetectChange}
            onClear={handlePainDetectClear}
            onOpenItems={() => onOpenPatientMode('paindetect')}
            onPrintBlank={() => onTriggerDirectPrint('paindetect-blank')}
            onPrintFilled={() => onTriggerDirectPrint('paindetect-filled')}
          />

          <OptionalScalesPanel
            testIdPrefix="shoulder-opt-scales"
            scales={optionalScales}
            values={{
              quickdash: extraOpt.quickdash,
              tsk11_score: state.tsk11_score,
              pseq_score: state.pseq_score,
              pcs_score: state.pcs_score,
              psfs: extraOpt.psfs,
            }}
            onChangeValue={(id, val) => {
              const num = typeof val === 'number' ? val : null;
              if (id === 'quickdash') {
                setExtraOpt((p) => ({ ...p, quickdash: num }));
              } else if (id === 'psfs') {
                setExtraOpt((p) => ({ ...p, psfs: num }));
              } else {
                onChange({ [id]: num });
              }
            }}
          />

          {state.tsk11_score !== null && state.tsk11_score >= 27 && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-xs font-semibold text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                {tr(
                  `Kinesiofòbia rellevant (TSK-11 ${state.tsk11_score}/44): prioritzar educació tranquil·litzadora i iniciar amb lliscament recolzat sobre taula en lloc de pèndols penjats.`,
                  `Kinesiofobia relevante (TSK-11 ${state.tsk11_score}/44): priorizar educación tranquilizadora e iniciar con deslizamiento apoyado en mesa en lugar de péndulos colgados.`
                )}
              </span>
            </div>
          )}
        </div>
      </SubAccordion>
    </div>
  );
};

export default ShoulderLevel3A;
