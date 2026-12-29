/* Tarjeta EVA 0–10 unificada (molde visual Lumbar) para las 4 regiones MSK (ICS · APiC / CatSalut). */
import * as React from 'react';
import { E as useLangRaw } from '../../engine/i18n';
import { GuideIconButton } from './GuideDrawer';

export interface EvaSliderCardProps {
  value: number | null;
  onChange: (value: number | null) => void;
  label?: string;
  helpTip?: React.ReactNode;
  guideId?: string;
  onOpenGuide?: (guideId: string) => void;
  testId?: string;
}

export const EvaSliderCard: React.FC<EvaSliderCardProps> = ({
  value,
  onChange,
  label,
  helpTip,
  guideId,
  onOpenGuide,
  testId = 'eva-slider-card',
}) => {
  const { tr } = useLangRaw() as { tr: (ca: string, es: string) => string };

  const titleText =
    label ??
    tr(
      'I - Intensitat dolor actual (EVA 0–10 · Barem FisioAPiC ≤ 6)',
      'I - Intensidad dolor actual (EVA 0–10 · Baremo FisioAPiC ≤ 6)'
    );

  const badgeClass =
    value === null
      ? 'bg-slate-100 text-slate-500'
      : value >= 7
        ? 'bg-red-100 text-[#DC2626]'
        : value >= 4
          ? 'bg-amber-100 text-amber-900'
          : 'bg-emerald-100 text-[#15803D]';

  return (
    <div
      data-testid={testId}
      className="rounded-xl border border-slate-200 bg-white p-3.5"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-800">
          <span>{titleText}</span>
          {helpTip}
          {guideId && onOpenGuide && (
            <GuideIconButton guideId={guideId} onOpenGuide={onOpenGuide} />
          )}
          <span
            className={`rounded-lg px-2 py-0.5 text-[11px] ${
              value === null ? 'font-semibold' : 'font-mono text-xs font-extrabold'
            } ${badgeClass}`}
          >
            {value === null ? tr('No valorat', 'No valorado') : `${value} / 10`}
          </span>
        </div>
        {value !== null && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-[11px] font-semibold text-slate-500 underline hover:text-slate-800"
          >
            {tr('Netejar EVA', 'Limpiar EVA')}
          </button>
        )}
      </div>

      <input
        type="range"
        min={0}
        max={10}
        step={1}
        aria-label={tr(
          'Intensitat dolor actual EVA 0-10',
          'Intensidad dolor actual EVA 0-10'
        )}
        value={value ?? 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer accent-[#0066A1]"
      />

      <div className="mt-1 flex flex-wrap justify-between gap-1 font-mono text-[10px] text-slate-400">
        <span>{tr('0 (Sense dolor)', '0 (Sin dolor)')}</span>
        <span>{tr('1–3 (Lleu)', '1–3 (Leve)')}</span>
        <span>{tr('4–6 (Moderat · APiC ≤6)', '4–6 (Moderado · APiC ≤6)')}</span>
        <span>{tr('7–10 (Intens · >6 SR)', '7–10 (Intenso · >6 SR)')}</span>
      </div>
    </div>
  );
};

export default EvaSliderCard;
