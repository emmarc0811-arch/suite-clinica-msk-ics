/* Componentes compartidos de escalas opcionales/evolutivas y painDETECT (-1..38, Freynhagen 2006). */
import * as React from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import painDetectJson from '../../data/shared/paindetect.json';
import { calcPainDetect } from '../../engine/sharedTriage';
import { E } from '../../engine/i18n';
import { HelpPopover, type HelpEntry } from './HelpPopover';

export interface PainDetectFormState {
  enabled: boolean;
  sensoryItems7: [number, number, number, number, number, number, number];
  courseScore: -1 | 0 | 1;
  radiates: boolean;
}

export const EMPTY_PAINDETECT_FORM: PainDetectFormState = {
  enabled: false,
  sensoryItems7: [0, 0, 0, 0, 0, 0, 0],
  courseScore: 0,
  radiates: false,
};

interface PainDetectSensoryItem {
  id: string;
  text_ca: string;
  text_es: string;
}

const SENSORY_ITEMS = (
  painDetectJson as unknown as { sensory_items: PainDetectSensoryItem[] }
).sensory_items;

export interface PainDetectCardProps {
  value: PainDetectFormState;
  onChange: (next: PainDetectFormState) => void;
  onClear?: () => void;
  helpEntry?: HelpEntry;
  noteCa?: string;
  noteEs?: string;
  onOpenItems?: () => void;
  onPrintBlank?: () => void;
  onPrintFilled?: () => void;
  testIdPrefix?: string;
}

export const PainDetectCard: React.FC<PainDetectCardProps> = ({
  value,
  onChange,
  onClear,
  helpEntry,
  noteCa,
  noteEs,
  onOpenItems,
  onPrintBlank,
  onPrintFilled,
  testIdPrefix = 'paindetect',
}) => {
  const { lang } = E() as { lang: 'ca' | 'es' };
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  const result = value.enabled
    ? calcPainDetect({
        sensoryItems7: value.sensoryItems7,
        courseScore: value.courseScore,
        radiates: value.radiates,
      })
    : null;

  const badgeCls = !result
    ? 'bg-slate-100 text-slate-600'
    : result.total >= 19
      ? 'bg-violet-100 text-violet-900'
      : result.total >= 13
        ? 'bg-amber-100 text-amber-950'
        : 'bg-emerald-100 text-[#15803D]';

  const badgeText = !result
    ? tr('No valorat', 'No valorado')
    : result.total >= 19
      ? `${result.total}/38 · ${tr('Probable (>90%)', 'Probable (>90%)')}`
      : result.total >= 13
        ? `${result.total}/38 · ${tr('Dubtós (13–18)', 'Dudoso (13–18)')}`
        : `${result.total}/38 · ${tr('Improbable (<15%)', 'Improbable (<15%)')}`;

  return (
    <div
      data-testid={`${testIdPrefix}-card`}
      className="space-y-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-bold text-[#003B5C]">
          <span>painDETECT (-1 a 38)</span>
          {helpEntry && <HelpPopover entry={helpEntry} />}
          <span className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold ${badgeCls}`}>
            {badgeText}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-[10.5px] text-slate-500">Freynhagen 2006</span>
          {onOpenItems && (
            <button
              type="button"
              onClick={onOpenItems}
              className="rounded-md border border-[#CBDCEB] bg-white px-2 py-0.5 text-[10px] font-bold text-[#0066A1] hover:bg-[#E6F2FA]"
            >
              {tr('Ítems', 'Ítems')}
            </button>
          )}
          {onPrintBlank && (
            <button
              type="button"
              onClick={onPrintBlank}
              className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
            >
              <Printer className="h-3 w-3 text-[#0066A1]" />
              <span>A4</span>
            </button>
          )}
          {onPrintFilled && result && (
            <button
              type="button"
              onClick={onPrintFilled}
              className="inline-flex items-center gap-0.5 rounded-md bg-[#0066A1] px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-[#003B5C]"
            >
              <Printer className="h-3 w-3" />
              <span>{tr('Respostes', 'Respuestas')}</span>
            </button>
          )}
          {value.enabled && (
            <button
              type="button"
              onClick={() => (onClear ? onClear() : onChange(EMPTY_PAINDETECT_FORM))}
              className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-slate-500 underline hover:text-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{tr('Netejar', 'Limpiar')}</span>
            </button>
          )}
        </div>
      </div>

      {(noteCa || noteEs) && (
        <p className="text-[10.5px] text-slate-500">{tr(noteCa ?? '', noteEs ?? '')}</p>
      )}

      <div className="grid gap-1.5 sm:grid-cols-2">
        {SENSORY_ITEMS.map((it, idx) => (
          <label
            key={it.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
          >
            <span className="min-w-0 text-[11px] leading-snug text-slate-700">
              {tr(it.text_ca, it.text_es)}
            </span>
            <select
              value={value.sensoryItems7[idx]}
              onChange={(e) => {
                const next = [...value.sensoryItems7] as [
                  number,
                  number,
                  number,
                  number,
                  number,
                  number,
                  number,
                ];
                next[idx] = Number(e.target.value);
                onChange({ ...value, enabled: true, sensoryItems7: next });
              }}
              className="shrink-0 rounded border border-slate-300 bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[11px] font-bold"
            >
              {[0, 1, 2, 3, 4, 5].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
        <label className="flex items-center gap-1.5 font-semibold text-slate-700">
          <span>{tr('Patró evolutiu:', 'Patrón evolutivo:')}</span>
          <select
            value={value.courseScore}
            onChange={(e) =>
              onChange({
                ...value,
                enabled: true,
                courseScore: Number(e.target.value) as -1 | 0 | 1,
              })
            }
            className="rounded border border-slate-300 bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[11px]"
          >
            <option value={-1}>-1</option>
            <option value={0}>0</option>
            <option value={1}>+1</option>
          </select>
        </label>
        <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={value.radiates}
            onChange={(e) =>
              onChange({ ...value, enabled: true, radiates: e.target.checked })
            }
            className="h-4 w-4 accent-[#0066A1]"
          />
          <span>{tr('Irradiació (+2)', 'Irradiación (+2)')}</span>
        </label>
        <span className="ml-auto text-[10.5px] font-semibold text-slate-500">
          {tr('Talls: ≤12 · 13–18 · ≥19', 'Cortes: ≤12 · 13–18 · ≥19')}
        </span>
      </div>
    </div>
  );
};

export interface OptionalScaleInterpretation {
  text: string;
  cls: string;
}

export interface OptionalScaleDef {
  id: string;
  label: string;
  min?: number;
  max?: number;
  isText?: boolean;
  placeholderCa?: string;
  placeholderEs?: string;
  cutoffCa: string;
  cutoffEs: string;
  mcidCa?: string;
  mcidEs?: string;
  group?: 'knee' | 'hip' | 'common';
  helpKey?: string;
  helpEntry?: HelpEntry;
  interpret?: (val: number, isCa: boolean) => OptionalScaleInterpretation;
  onOpenItems?: () => void;
  onPrintBlank?: () => void;
  onPrintFilled?: () => void;
}

export interface OptionalScalesPanelProps {
  scales: ReadonlyArray<OptionalScaleDef>;
  values: Record<string, string | number | null | undefined>;
  onChangeValue: (id: string, val: string | number | null) => void;
  groupTabs?: ReadonlyArray<{ id: 'all' | 'knee' | 'hip' | 'common'; labelCa: string; labelEs: string }>;
  testIdPrefix?: string;
}

export const OptionalScalesPanel: React.FC<OptionalScalesPanelProps> = ({
  scales,
  values,
  onChangeValue,
  groupTabs,
  testIdPrefix = 'optional-scales',
}) => {
  const { lang } = E() as { lang: 'ca' | 'es' };
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  const [groupFilter, setGroupFilter] = React.useState<'all' | 'knee' | 'hip' | 'common'>('all');

  const visible =
    groupTabs && groupFilter !== 'all'
      ? scales.filter((s) => !s.group || s.group === groupFilter)
      : scales;

  return (
    <div data-testid={testIdPrefix} className="space-y-3 text-xs">
      {groupTabs && groupTabs.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {groupTabs.map((t) => {
            const active = groupFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setGroupFilter(t.id)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'border-[#0066A1] bg-[#0066A1] text-white'
                    : 'border-slate-200 bg-white text-[#003B5C] hover:bg-[#E6F2FA]'
                }`}
              >
                {tr(t.labelCa, t.labelEs)}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {visible.map((sc) => {
          const rawVal = values[sc.id];
          const numVal = typeof rawVal === 'number' ? rawVal : null;
          const strVal = typeof rawVal === 'string' ? rawVal : '';
          const hasValue = sc.isText ? strVal.trim().length > 0 : numVal !== null;
          const interp = !sc.isText && numVal !== null && sc.interpret ? sc.interpret(numVal, isCa) : null;
          const min = sc.min ?? 0;
          const max = sc.max ?? 100;

          return (
            <div
              key={sc.id}
              data-testid={`${testIdPrefix}-${sc.id}`}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3"
            >
              <div className="mb-1.5 flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-800">
                  <span>{sc.label}</span>
                  {sc.helpKey && <HelpPopover helpKey={sc.helpKey} />}
                  {!sc.helpKey && sc.helpEntry && <HelpPopover entry={sc.helpEntry} />}
                </div>
                {hasValue && (
                  <button
                    type="button"
                    onClick={() => onChangeValue(sc.id, sc.isText ? '' : null)}
                    className="shrink-0 text-[10px] font-semibold text-slate-500 underline hover:text-slate-800"
                  >
                    {tr('Netejar', 'Limpiar')}
                  </button>
                )}
              </div>

              {sc.isText ? (
                <input
                  type="text"
                  value={strVal}
                  placeholder={tr(
                    sc.placeholderCa ?? 'Puntuació / registre opcional (buit si no valorat)',
                    sc.placeholderEs ?? 'Puntuación / registro opcional (vacío si no valorado)'
                  )}
                  onChange={(e) => onChangeValue(sc.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-[#0066A1] focus:outline-none"
                />
              ) : (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={min}
                    max={max}
                    value={numVal ?? min}
                    aria-label={sc.label}
                    onChange={(e) => onChangeValue(sc.id, Number(e.target.value))}
                    className="h-2 flex-1 cursor-pointer accent-[#0066A1]"
                  />
                  <input
                    type="number"
                    min={min}
                    max={max}
                    placeholder="NR"
                    aria-label={`${sc.label} numeric`}
                    value={numVal ?? ''}
                    onChange={(e) => {
                      if (e.target.value === '') {
                        onChangeValue(sc.id, null);
                        return;
                      }
                      const parsed = Number(e.target.value);
                      if (!Number.isNaN(parsed)) {
                        onChangeValue(sc.id, Math.max(min, Math.min(max, parsed)));
                      }
                    }}
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono text-xs font-bold focus:border-[#0066A1] focus:outline-none"
                  />
                </div>
              )}

              <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                {interp ? (
                  <span className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold ${interp.cls}`}>
                    {interp.text}
                  </span>
                ) : hasValue && sc.isText ? (
                  <span className="rounded-md bg-[#E6F2FA] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#003B5C]">
                    {strVal.trim()}
                  </span>
                ) : (
                  <span className="text-[10.5px] text-slate-400">
                    {tr('No emplenat', 'No cumplimentado')}
                  </span>
                )}
                <div className="flex items-center gap-1">
                  {sc.onOpenItems && (
                    <button
                      type="button"
                      onClick={sc.onOpenItems}
                      className="rounded-md border border-[#CBDCEB] bg-white px-2 py-0.5 text-[10px] font-bold text-[#0066A1] hover:bg-[#E6F2FA]"
                    >
                      {tr('Ítems', 'Ítems')}
                    </button>
                  )}
                  {(sc.onPrintBlank || sc.onPrintFilled) && (
                    <button
                      type="button"
                      onClick={() => (hasValue && sc.onPrintFilled ? sc.onPrintFilled() : sc.onPrintBlank?.())}
                      title={tr('Imprimir escala en A4', 'Imprimir escala en A4')}
                      className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      <Printer className="h-3 w-3 text-[#0066A1]" />
                      <span>A4</span>
                    </button>
                  )}
                </div>
              </div>

              <p className="mt-1.5 text-[10.5px] leading-snug text-slate-500">
                {tr(sc.cutoffCa, sc.cutoffEs)}
                {sc.mcidCa || sc.mcidEs ? ` · ${tr(sc.mcidCa ?? '', sc.mcidEs ?? '')}` : ''}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OptionalScalesPanel;
