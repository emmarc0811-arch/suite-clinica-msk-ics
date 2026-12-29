/* Filtre CIF exprés compartido (1D · 6 pasos) para Lumbar, Espatlla, Cervical y EEII. */
import * as React from 'react';
import { Check } from 'lucide-react';
import { E as useLangRaw } from '../../engine/i18n';
import { Hp as LegacyInlineHelpDot } from './BrandAndHeader';

const InlineHelpDot = LegacyInlineHelpDot as unknown as React.ComponentType<{
  testId?: string;
  title: string;
  onClick: () => void;
}>;

export type ExpressCifPathology = 'lumbar' | 'shoulder' | 'cervical' | 'eeii';

export interface Peg3Values {
  p: number | null;
  e: number | null;
  g: number | null;
}

export interface Peg3Summary {
  answered: number;
  complete: boolean;
  sum: number;
  average: number;
  breaksLow: boolean;
}

export interface ExpressCifFilter1DProps {
  pathology: ExpressCifPathology;
  gestureValue: boolean | null;
  onGestureChange: (next: boolean | null) => void;
  eva: number | null;
  peg3: Peg3Values;
  peg3PManual: boolean;
  onPeg3Change: (next: Peg3Values, nextPManual: boolean) => void;
  commitment: boolean | null;
  onCommitmentChange: (next: boolean | null) => void;
  priorTreatments: string[];
  onPriorTreatmentsChange: (next: string[]) => void;
  failedFisioApicPrevio: boolean;
  onFailedFisioApicPrevioChange: (next: boolean) => void;
  diagnosticTests: string[];
  onDiagnosticTestsChange: (next: string[]) => void;
  diagnosticNote: string;
  onDiagnosticNoteChange: (next: string) => void;
  trajectoryOverride: string;
  autoTrajectoryLabel?: string;
  onTrajectoryOverrideChange: (next: string) => void;
  onOpenGuide: (guideId: string) => void;
  informativeOnlyNote?: boolean;
  portfolioExclusions?: React.ReactNode;
}

const PRIOR_TREATMENT_OPTIONS: ReadonlyArray<{ key: string; ca: string; es: string }> = [
  { key: 'Analgesia / AINEs', ca: 'Analgèsia / AINEs', es: 'Analgesia / AINEs' },
  { key: 'Infiltración', ca: 'Infiltració', es: 'Infiltración' },
  { key: 'Ejercicio domiciliario', ca: 'Exercici domiciliari', es: 'Ejercicio domiciliario' },
  { key: 'Fisioterapia previa', ca: 'Fisioteràpia prèvia', es: 'Fisioterapia previa' },
];

const DIAGNOSTIC_TEST_OPTIONS: ReadonlyArray<{ key: string; label: string }> = [
  { key: 'RX', label: 'RX' },
  { key: 'Eco', label: 'Eco' },
  { key: 'RMN', label: 'RMN' },
  { key: 'EMG', label: 'EMG' },
  { key: 'Analítica', label: 'Analítica' },
];

const SCORE_OPTIONS: ReadonlyArray<number> = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

interface LangHookValue {
  lang: 'ca' | 'es';
  tr: (ca: string, es: string) => string;
}

export function calcPeg3Summary(peg: Peg3Values): Peg3Summary {
  const vals = [peg.p, peg.e, peg.g].filter(
    (v): v is number => typeof v === 'number' && !Number.isNaN(v)
  );
  const answered = vals.length;
  const complete = answered === 3;
  const sum = vals.reduce((acc, v) => acc + v, 0);
  const average = answered > 0 ? Math.round((sum / answered) * 10) / 10 : 0;
  const breaksLow = complete ? sum >= 21 : answered > 0 && average >= 7;
  return { answered, complete, sum, average, breaksLow };
}

export function formatPeg3Short(summary: Peg3Summary): string {
  if (summary.answered === 0) return '';
  const avg = summary.average.toFixed(1).replace('.', ',');
  return summary.complete
    ? `PEG-3: ${avg}/10 (suma ${summary.sum}/30)`
    : `PEG-3: ${avg}/10 (${summary.answered}/3 · suma ${summary.sum})`;
}

function getPeg3Band(
  summary: Peg3Summary,
  lang: 'ca' | 'es'
): { band: 'none' | 'mild' | 'moderate' | 'severe'; label: string; pillClasses: string } {
  const isCa = lang === 'ca';
  if (summary.answered === 0) {
    return {
      band: 'none',
      label: isCa ? 'Sense valorar' : 'Sin valorar',
      pillClasses: 'border-slate-200 bg-slate-100 text-slate-600',
    };
  }
  if (summary.breaksLow) {
    return {
      band: 'severe',
      label: isCa
        ? 'Impacte greu (trenca baixa complexitat → SR / AE)'
        : 'Impacto grave (rompe baja complejidad → SR / AE)',
      pillClasses: 'border-red-300 bg-[#DC2626] text-white',
    };
  }
  if (summary.average >= 4) {
    return {
      band: 'moderate',
      label: isCa
        ? 'Impacte moderat (zona frontera; confirmar amb PROM a FisioAPiC)'
        : 'Impacto moderado (zona frontera; confirmar con PROM en FisioAPiC)',
      pillClasses: 'border-amber-300 bg-amber-100 text-amber-950',
    };
  }
  return {
    band: 'mild',
    label: isCa ? 'Impacte lleu' : 'Impacto leve',
    pillClasses: 'border-emerald-300 bg-emerald-100 text-[#15803D]',
  };
}

function getGestureCopy(
  pathology: ExpressCifPathology,
  tr: (ca: string, es: string) => string
): { question: string; yesLabel: string; noLabel: string } {
  switch (pathology) {
    case 'lumbar':
      return {
        question: tr(
          'Gest-clau CIF (10 s) — Prova del terra: pot estirar-se i aixecar-se del terra sense ajuda?',
          'Gesto-clave CIF (10 s) — Prueba del suelo: ¿puede tumbarse y levantarse del suelo sin ayuda?'
        ),
        yesLabel: tr('Sí — apte grup', 'Sí — apto grupo'),
        noLabel: tr(
          'No — exclòs grup lumbar / valorar R54 o SR',
          'No — excluido grupo lumbar / valorar R54 o SR'
        ),
      };
    case 'shoulder':
      return {
        question: tr(
          'Gest-clau CIF (10 s) — Gest-clau funcional (Apley / Back Scratch): arriba a posar la mà al clatell i a la zona lumbar + flexió ≥ 100°?',
          'Gesto-clave CIF (10 s) — Gesto-clave funcional (Apley / Back Scratch): ¿llega a poner la mano en la nuca y en la zona lumbar + flexión ≥ 100°?'
        ),
        yesLabel: tr('Sí — rang funcional', 'Sí — rango funcional'),
        noLabel: tr(
          'No — limitació funcional / valorar SR',
          'No — limitación funcional / valorar SR'
        ),
      };
    case 'cervical':
      return {
        question: tr(
          'Gest-clau CIF (10 s) — Prova del terra / autonomia + rotació funcional cervical: pot aixecar-se del terra sense ajuda i girar el cap funcionalment?',
          'Gesto-clave CIF (10 s) — Prueba del suelo / autonomía + rotación funcional cervical: ¿puede levantarse del suelo sin ayuda y girar la cabeza funcionalmente?'
        ),
        yesLabel: tr('Sí — apte grup / rotació funcional', 'Sí — apto grupo / rotación funcional'),
        noLabel: tr(
          'No — exclòs grup cervical / valorar SR',
          'No — excluido grupo cervical / valorar SR'
        ),
      };
    case 'eeii':
      return {
        question: tr(
          'Gest-clau CIF (10 s) — Prova del terra / marxa funcional: pot estirar-se/aixecar-se del terra sense ajuda i fer marxa funcional?',
          'Gesto-clave CIF (10 s) — Prueba del suelo / marcha funcional: ¿puede tumbarse/levantarse del suelo sin ayuda y realizar marcha funcional?'
        ),
        yesLabel: tr('Sí — apte grup / marxa funcional', 'Sí — apto grupo / marcha funcional'),
        noLabel: tr(
          'No — exclòs grup EEII / valorar SR',
          'No — excluido grupo EEII / valorar SR'
        ),
      };
  }
}

export const ExpressCifFilter1D: React.FC<ExpressCifFilter1DProps> = ({
  pathology,
  gestureValue,
  onGestureChange,
  eva,
  peg3,
  peg3PManual,
  onPeg3Change,
  commitment,
  onCommitmentChange,
  priorTreatments,
  onPriorTreatmentsChange,
  failedFisioApicPrevio,
  onFailedFisioApicPrevioChange,
  diagnosticTests,
  onDiagnosticTestsChange,
  diagnosticNote,
  onDiagnosticNoteChange,
  trajectoryOverride,
  autoTrajectoryLabel,
  onTrajectoryOverrideChange,
  onOpenGuide,
  informativeOnlyNote = false,
  portfolioExclusions,
}) => {
  const { lang, tr } = useLangRaw() as LangHookValue;
  const isCa = lang === 'ca';
  const summary = calcPeg3Summary(peg3);
  const band = getPeg3Band(summary, lang);
  const shortPeg = formatPeg3Short(summary);
  const gestureCopy = getGestureCopy(pathology, tr);

  const toggleItem = (
    list: string[],
    item: string,
    setter: (next: string[]) => void
  ): void => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handlePegChange = (field: keyof Peg3Values, raw: string): void => {
    const val = raw === '' ? null : Number(raw);
    const nextPeg: Peg3Values = { ...peg3, [field]: val };
    onPeg3Change(nextPeg, field === 'p' ? val !== null : peg3PManual);
  };

  return (
    <div className="space-y-3" data-testid={`express-cif-1d-${pathology}`}>
      {/* 1. Gest-clau CIF (10 s) */}
      <div className="rounded-xl border border-[#CBDCEB] bg-white p-3.5">
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#E6F2FA] text-[10px] font-black text-[#003B5C]">
            1
          </span>
          <span className="text-xs font-extrabold text-[#003B5C]">{gestureCopy.question}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid={`cif1d-gest-${pathology}-yes`}
            onClick={() => onGestureChange(gestureValue === true ? null : true)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              gestureValue === true
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#CBDCEB] bg-white text-[#003B5C] hover:border-emerald-400'
            }`}
          >
            {gestureCopy.yesLabel}
          </button>
          <button
            type="button"
            data-testid={`cif1d-gest-${pathology}-no`}
            onClick={() => onGestureChange(gestureValue === false ? null : false)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              gestureValue === false
                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                : 'border-[#CBDCEB] bg-white text-[#003B5C] hover:border-red-400'
            }`}
          >
            {gestureCopy.noLabel}
          </button>
        </div>
      </div>

      {/* 2. Escala verbal PEG-3 */}
      <div className="rounded-xl border border-[#CBDCEB] bg-white p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#E6F2FA] text-[10px] font-black text-[#003B5C]">
              2
            </span>
            <span className="text-xs font-extrabold text-[#003B5C]">
              {tr(
                'Escala verbal PEG-3 (3 ítems 0–10 · última setmana)',
                'Escala verbal PEG-3 (3 ítems 0–10 · última semana)'
              )}
            </span>
            <InlineHelpDot
              testId="cif1d-help-peg3"
              title={tr('Obrir guia visual PEG-3', 'Abrir guía visual PEG-3')}
              onClick={() => onOpenGuide('peg3_guide')}
            />
          </div>
          {summary.answered > 0 && (
            <span
              data-testid="cif1d-peg3-pill"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${band.pillClasses}`}
            >
              <span>{shortPeg}</span>
              <span className="opacity-80">· {band.label}</span>
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="flex flex-col justify-between gap-1.5">
            <label
              htmlFor={`peg3-p-${pathology}`}
              className="flex flex-wrap items-start justify-between gap-1 text-[11px] font-bold leading-snug text-[#003B5C]"
            >
              <span>
                {tr(
                  "(P) Quin dolor mitjà ha tingut l'última setmana? (0–10)",
                  '(P) ¿Qué dolor medio ha tenido la última semana? (0–10)'
                )}
              </span>
              {!peg3PManual && eva !== null && peg3.p === eva && (
                <span className="shrink-0 rounded bg-[#E6F2FA] px-1.5 py-0.5 text-[9px] font-bold text-[#0066A1]">
                  Auto EVA
                </span>
              )}
            </label>
            <select
              id={`peg3-p-${pathology}`}
              data-testid="peg3-p-select"
              value={peg3.p ?? ''}
              onChange={(e) => handlePegChange('p', e.target.value)}
              className="w-full rounded-lg border border-[#CBDCEB] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#0066A1] focus:outline-none"
            >
              <option value="">—</option>
              {SCORE_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-between gap-1.5">
            <label
              htmlFor={`peg3-e-${pathology}`}
              className="block text-[11px] font-bold leading-snug text-[#003B5C]"
            >
              {tr(
                '(E) Fins a quin punt ha interferit en el gaudi / qualitat de vida?',
                '(E) ¿Hasta qué punto ha interferido en el disfrute / calidad de vida?'
              )}
            </label>
            <select
              id={`peg3-e-${pathology}`}
              data-testid="peg3-e-select"
              value={peg3.e ?? ''}
              onChange={(e) => handlePegChange('e', e.target.value)}
              className="w-full rounded-lg border border-[#CBDCEB] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#0066A1] focus:outline-none"
            >
              <option value="">—</option>
              {SCORE_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-between gap-1.5">
            <label
              htmlFor={`peg3-g-${pathology}`}
              className="block text-[11px] font-bold leading-snug text-[#003B5C]"
            >
              {tr(
                "(G) Fins a quin punt ha interferit en l'activitat general diària?",
                '(G) ¿Hasta qué punto ha interferido en la actividad general diaria?'
              )}
            </label>
            <select
              id={`peg3-g-${pathology}`}
              data-testid="peg3-g-select"
              value={peg3.g ?? ''}
              onChange={(e) => handlePegChange('g', e.target.value)}
              className="w-full rounded-lg border border-[#CBDCEB] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#0066A1] focus:outline-none"
            >
              <option value="">—</option>
              {SCORE_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
        {informativeOnlyNote && (
          <p className="mt-2 text-[10.5px] text-slate-500">
            {tr(
              "Registre informatiu eCAP en aquesta versió (no altera els destins automàtics del motor actual).",
              'Registro informativo eCAP en esta versión (no altera los destinos automáticos del motor actual).'
            )}
          </p>
        )}
      </div>

      {/* 3. Compromís actiu explícit */}
      <div className="rounded-xl border border-[#CBDCEB] bg-white p-3.5">
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#E6F2FA] text-[10px] font-black text-[#003B5C]">
            3
          </span>
          <span className="text-xs font-extrabold text-[#003B5C]">
            {tr(
              'Compromís actiu explícit del pacient amb exercici terapèutic / dinàmica grupal',
              'Compromiso activo explícito del paciente con ejercicio terapéutico / dinámica grupal'
            )}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="cif1d-compromis-yes"
            onClick={() => onCommitmentChange(commitment === true ? null : true)}
            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              commitment === true
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#CBDCEB] bg-white text-[#003B5C] hover:border-emerald-400'
            }`}
          >
            {commitment === true && <Check className="h-3.5 w-3.5" />}
            {tr('Sí — compromès', 'Sí — comprometido')}
          </button>
          <button
            type="button"
            data-testid="cif1d-compromis-no"
            onClick={() => onCommitmentChange(commitment === false ? null : false)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              commitment === false
                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                : 'border-[#CBDCEB] bg-white text-[#003B5C] hover:border-red-400'
            }`}
          >
            {tr('No — trenca baixa complexitat', 'No — rompe baja complejidad')}
          </button>
        </div>
      </div>

      {/* 4. Tractaments previs */}
      <div className="rounded-xl border border-[#CBDCEB] bg-white p-3.5">
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#E6F2FA] text-[10px] font-black text-[#003B5C]">
            4
          </span>
          <span className="text-xs font-extrabold text-[#003B5C]">
            {tr(
              'Tractaments previs realitzats i control de fisioteràpia activa',
              'Tratamientos previos realizados y control de fisioterapia activa'
            )}
          </span>
        </div>
        <div className="mb-2.5 flex flex-wrap gap-2">
          {PRIOR_TREATMENT_OPTIONS.map((opt) => {
            const active = priorTreatments.includes(opt.key);
            return (
              <label
                key={opt.key}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'border-[#0066A1] bg-[#E6F2FA] text-[#003B5C]'
                    : 'border-[#CBDCEB] bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    toggleItem(priorTreatments, opt.key, onPriorTreatmentsChange)
                  }
                  className="h-3.5 w-3.5 accent-[#0066A1]"
                />
                <span>{isCa ? opt.ca : opt.es}</span>
              </label>
            );
          })}
        </div>
        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-[11px] font-bold text-amber-950">
          <input
            type="checkbox"
            data-testid="cif1d-failed-fisioapic"
            checked={failedFisioApicPrevio}
            onChange={(e) => onFailedFisioApicPrevioChange(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 accent-amber-600"
          />
          <span>
            {tr(
              'Ha completat grup FisioAPiC + 8 setmanes de consolidació domiciliària sense millora',
              'Ha completado grupo FisioAPiC + 8 semanas de consolidación domiciliaria sin mejoría'
            )}
          </span>
        </label>
      </div>

      {/* 5. Proves diagnòstiques */}
      <div className="rounded-xl border border-[#CBDCEB] bg-white p-3.5">
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#E6F2FA] text-[10px] font-black text-[#003B5C]">
            5
          </span>
          <span className="text-xs font-extrabold text-[#003B5C]">
            {tr('Proves diagnòstiques', 'Pruebas diagnósticas')}
          </span>
          <InlineHelpDot
            testId="cif1d-help-choosing-wisely"
            title={tr(
              'Obrir guia Essencial / Choosing Wisely · JOSPT 2025',
              'Abrir guía Essencial / Choosing Wisely · JOSPT 2025'
            )}
            onClick={() => onOpenGuide('choosing_wisely')}
          />
        </div>
        <div className="mb-2 flex flex-wrap gap-2">
          {DIAGNOSTIC_TEST_OPTIONS.map((opt) => {
            const active = diagnosticTests.includes(opt.key);
            return (
              <label
                key={opt.key}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'border-[#0066A1] bg-[#E6F2FA] text-[#003B5C]'
                    : 'border-[#CBDCEB] bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    toggleItem(diagnosticTests, opt.key, onDiagnosticTestsChange)
                  }
                  className="h-3.5 w-3.5 accent-[#0066A1]"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
        <input
          type="text"
          value={diagnosticNote}
          onChange={(e) => onDiagnosticNoteChange(e.target.value)}
          placeholder={tr(
            'Troballa breu opcional (ex. RX normal, Eco tendinopatia calcificant 6 mm...)',
            'Hallazgo breve opcional (ej. RX normal, Eco tendinopatía calcificante 6 mm...)'
          )}
          className="w-full rounded-lg border border-[#CBDCEB] bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#0066A1] focus:outline-none"
        />
      </div>

      {/* 6. Derivació a — Trajectòries A–D */}
      <div className="rounded-xl border border-[#CBDCEB] bg-white p-3.5">
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#E6F2FA] text-[10px] font-black text-[#003B5C]">
            6
          </span>
          <span className="text-xs font-extrabold text-[#003B5C]">
            {tr('Derivació a', 'Derivación a')}
          </span>
          <InlineHelpDot
            testId="cif1d-help-trajectories"
            title={tr(
              'Obrir esquema visual Trajectòries A–D',
              'Abrir esquema visual Trayectorias A–D'
            )}
            onClick={() => onOpenGuide('trajectories_ad')}
          />
        </div>
        <select
          data-testid="cif1d-trajectory-select"
          value={trajectoryOverride}
          onChange={(e) => onTrajectoryOverrideChange(e.target.value)}
          className="w-full rounded-lg border border-[#CBDCEB] bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-[#0066A1] focus:outline-none"
        >
          <option value="">
            {autoTrajectoryLabel
              ? `${tr('Automàtica', 'Automática')} (${autoTrajectoryLabel})`
              : tr(
                  'Automàtica (calculada pel motor)',
                  'Automática (calculada por el motor)'
                )}
          </option>
          <option value="A">
            {tr(
              'Derivació a: FisioAPiC (Baixa complexitat)',
              'Derivación a: FisioAPiC (Baja complejidad)'
            )}
          </option>
          <option value="B">
            {tr(
              'Derivació a: Servei de Rehabilitació — SR (Salt funcional/psicosocial)',
              'Derivación a: Servicio de Rehabilitación — SR (Salto funcional/psicosocial)'
            )}
          </option>
          <option value="C">
            {tr(
              'Derivació a: AE — SR / COT (Exclusió estructural)',
              'Derivación a: AE — SR / COT (Exclusión estructural)'
            )}
          </option>
          <option value="D">
            {tr(
              'Derivació a: FisioAPiC (Retorn estabilitzat post-AE)',
              'Derivación a: FisioAPiC (Retorno estabilizado post-AE)'
            )}
          </option>
        </select>
        {informativeOnlyNote && trajectoryOverride && (
          <p className="mt-1.5 text-[10.5px] text-amber-800">
            {tr(
              `Trajectòria ${trajectoryOverride} anotada com a orientació eCAP (no modifica el destí automàtic del motor).`,
              `Trayectoria ${trajectoryOverride} anotada como orientación eCAP (no modifica el destino automático del motor).`
            )}
          </p>
        )}
      </div>

      {portfolioExclusions}
    </div>
  );
};
