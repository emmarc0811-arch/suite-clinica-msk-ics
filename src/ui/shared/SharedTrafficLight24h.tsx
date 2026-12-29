/* Semáforo de carga 24–48 h compartido para las 4 regiones MSK (ICS · APiC / CatSalut).
 * TypeScript estricto, sin // @ts-nocheck.
 */
import React from 'react';
import { RotateCcw } from 'lucide-react';
import { evaluateTrafficLight24h, type TrafficLightResult } from '../../engine/sharedTriage';

export interface SharedTrafficLightInput {
  evaDuring: number | null;
  returnedToBaselineWithin24h: boolean | null;
  extraMorningStiffnessOrSwelling: boolean | null;
}

export interface SharedTrafficLight24hProps {
  lang: 'ca' | 'es';
  value: SharedTrafficLightInput;
  onChange: (next: SharedTrafficLightInput) => void;
  highIrritability?: boolean;
  /** Si se pasa desde el motor regional, se prioriza; si no, se calcula localmente con evaluateTrafficLight24h. */
  computedResult?: TrafficLightResult | null;
  helpTip?: React.ReactNode;
  testIdPrefix?: string;
}

export const SharedTrafficLight24h: React.FC<SharedTrafficLight24hProps> = ({
  lang,
  value,
  onChange,
  highIrritability = false,
  computedResult,
  helpTip,
  testIdPrefix = 'traffic-light',
}) => {
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  const result: TrafficLightResult | null = React.useMemo(() => {
    if (computedResult !== undefined) return computedResult;
    if (value.evaDuring === null || value.returnedToBaselineWithin24h === null) return null;
    return evaluateTrafficLight24h({
      evaDuring: value.evaDuring,
      returnedToBaselineWithin24h: value.returnedToBaselineWithin24h,
      extraMorningStiffnessOrSwelling: value.extraMorningStiffnessOrSwelling === true,
      highIrritability,
    });
  }, [computedResult, value, highIrritability]);

  const hasAnyValue =
    value.evaDuring !== null ||
    value.returnedToBaselineWithin24h !== null ||
    value.extraMorningStiffnessOrSwelling !== null;

  const badgeTone =
    result?.color === 'GREEN'
      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
      : result?.color === 'AMBER'
        ? 'border-amber-300 bg-amber-50 text-amber-950'
        : result?.color === 'RED'
          ? 'border-rose-300 bg-rose-50 text-rose-950'
          : 'border-[#CBDCEB] bg-[#F4F8FB] text-[#003B5C]';

  const verdictLabel =
    result?.color === 'GREEN'
      ? tr('VERD', 'VERDE')
      : result?.color === 'AMBER'
        ? tr('ÀMBAR', 'ÁMBAR')
        : result?.color === 'RED'
          ? tr('VERMELL', 'ROJO')
          : tr('Pendent', 'Pendiente');

  const btnCls = (active: boolean, tone: 'neutral' | 'emerald' | 'rose' = 'neutral'): string => {
    if (!active) return 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
    if (tone === 'emerald') return 'border-emerald-600 bg-emerald-600 text-white';
    if (tone === 'rose') return 'border-rose-600 bg-rose-600 text-white';
    return 'border-[#0066A1] bg-[#0066A1] text-white';
  };

  return (
    <div
      data-testid={`${testIdPrefix}-card`}
      className="space-y-3 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB]/70 p-3.5 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-extrabold text-[#003B5C]">
          <span>{tr('Semàfor de càrrega 24–48 h', 'Semáforo de carga 24–48 h')}</span>
          {helpTip}
        </div>
        <div className="flex items-center gap-2">
          <span
            data-testid={`${testIdPrefix}-verdict`}
            className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase ${badgeTone}`}
          >
            {verdictLabel}
          </span>
          {hasAnyValue && (
            <button
              type="button"
              onClick={() =>
                onChange({
                  evaDuring: null,
                  returnedToBaselineWithin24h: null,
                  extraMorningStiffnessOrSwelling: null,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-bold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{tr('Netejar', 'Limpiar')}</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 tarjetas de regla clara */}
      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
        <div
          className={`rounded-xl border bg-white p-2.5 text-[11px] ${
            result?.color === 'GREEN' ? 'border-emerald-500 ring-1 ring-emerald-400' : 'border-emerald-200'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold text-[#15803D]">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#15803D]" />
            <span>{tr('Verd (0–2/3)', 'Verde (0–2/3)')}</span>
          </div>
          <p className="mt-1 leading-snug text-slate-700">
            {tr(
              'Bona tolerància: mantenir o progressar càrrega / volum habitualment.',
              'Buena tolerancia: mantener o progresar carga / volumen habitualmente.'
            )}
          </p>
        </div>

        <div
          className={`rounded-xl border bg-white p-2.5 text-[11px] ${
            result?.color === 'AMBER' ? 'border-amber-500 ring-1 ring-amber-400' : 'border-amber-200'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold text-[#B45309]">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#D97706]" />
            <span>{tr('Àmbar (3–4/5)', 'Ámbar (3–4/5)')}</span>
          </div>
          <p className="mt-1 leading-snug text-slate-700">
            {tr(
              'Tolerable si torna al basal en ≤24 h (48 h si irritable) sense més vessament ni rigidesa.',
              'Tolerable si vuelve al basal en ≤24 h (48 h si irritable) sin más derrame ni rigidez.'
            )}
          </p>
        </div>

        <div
          className={`rounded-xl border bg-white p-2.5 text-[11px] ${
            result?.color === 'RED' ? 'border-rose-500 ring-1 ring-rose-400' : 'border-rose-200'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold text-[#DC2626]">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
            <span>{tr('Vermell (>5 o brot >24–48 h)', 'Rojo (>5 o brote >24–48 h)')}</span>
          </div>
          <p className="mt-1 leading-snug text-slate-700">
            {tr(
              'Hold / Step-back: reduir volum −20–30% durant 48–72 h sense repòs absolut.',
              'Hold / Step-back: reducir volumen −20–30% durante 48–72 h sin reposo absoluto.'
            )}
          </p>
        </div>
      </div>

      {/* Controles interactivos opcionales (vacíos/null de inicio) */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor={`${testIdPrefix}-eva`}
            className="mb-1 block text-[11px] font-bold text-[#003B5C]"
          >
            {tr("EVA durant l'exercici", 'EVA durante el ejercicio')}
          </label>
          <select
            id={`${testIdPrefix}-eva`}
            data-testid={`${testIdPrefix}-eva`}
            value={value.evaDuring === null ? '' : String(value.evaDuring)}
            onChange={(e) =>
              onChange({
                ...value,
                evaDuring: e.target.value === '' ? null : Number(e.target.value),
              })
            }
            className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 focus:border-[#0066A1] focus:bg-white focus:outline-none"
          >
            <option value="">{tr('No valorat', 'No valorado')}</option>
            {Array.from({ length: 11 }, (_, n) => (
              <option key={n} value={n}>
                {n}/10
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1 text-[11px] font-bold text-[#003B5C]">
            {tr('Retorn al basal ≤24 h', 'Retorno al basal ≤24 h')}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              data-testid={`${testIdPrefix}-return-yes`}
              onClick={() =>
                onChange({
                  ...value,
                  returnedToBaselineWithin24h: value.returnedToBaselineWithin24h === true ? null : true,
                })
              }
              className={`flex-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${btnCls(value.returnedToBaselineWithin24h === true, 'emerald')}`}
            >
              {tr('Sí', 'Sí')}
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-return-no`}
              onClick={() =>
                onChange({
                  ...value,
                  returnedToBaselineWithin24h: value.returnedToBaselineWithin24h === false ? null : false,
                })
              }
              className={`flex-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${btnCls(value.returnedToBaselineWithin24h === false, 'rose')}`}
            >
              {tr('No', 'No')}
            </button>
          </div>
        </div>

        <div>
          <div className="mb-1 text-[11px] font-bold text-[#003B5C]">
            {tr("Més rigidesa o vessament l'endemà", 'Más rigidez o derrame al día siguiente')}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              data-testid={`${testIdPrefix}-flare-no`}
              onClick={() =>
                onChange({
                  ...value,
                  extraMorningStiffnessOrSwelling:
                    value.extraMorningStiffnessOrSwelling === false ? null : false,
                })
              }
              className={`flex-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${btnCls(value.extraMorningStiffnessOrSwelling === false, 'emerald')}`}
            >
              {tr('No', 'No')}
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-flare-yes`}
              onClick={() =>
                onChange({
                  ...value,
                  extraMorningStiffnessOrSwelling:
                    value.extraMorningStiffnessOrSwelling === true ? null : true,
                })
              }
              className={`flex-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${btnCls(value.extraMorningStiffnessOrSwelling === true, 'rose')}`}
            >
              {tr('Sí', 'Sí')}
            </button>
          </div>
        </div>
      </div>

      {/* Veredicto en vivo */}
      <div
        data-testid={`${testIdPrefix}-action`}
        className={`rounded-lg border px-3 py-2 text-[11px] font-semibold ${badgeTone}`}
      >
        {result
          ? tr(result.actionCa, result.actionEs)
          : tr(
              "Opcional: introduïu EVA durant l'exercici i si torna al basal en ≤24 h per obtenir el veredicte del semàfor.",
              'Opcional: introduzca EVA durante el ejercicio y si vuelve al basal en ≤24 h para obtener el veredicto del semáforo.'
            )}
      </div>
    </div>
  );
};
