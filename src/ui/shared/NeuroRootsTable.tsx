/* Tabla compartida de exploración neurológica por raíces (molde exacto L2–S1 de Lumbar).
 * TypeScript estricto (sin @ts-nocheck). Todos los valores arrancan vacíos ('') / sin valorar.
 */
import * as React from 'react';
import { E as useLangRaw } from '../../engine/i18n';
import { GuideIconButton } from './GuideDrawer';

function useLangTyped(): { lang: 'ca' | 'es'; tr: (ca: string, es: string) => string } {
  return (useLangRaw as unknown as () => { lang: 'ca' | 'es'; tr: (ca: string, es: string) => string })();
}

export type NeuroRootMrc = '' | '5/5' | '4/5' | '≤3/5';
export type NeuroRootSensory = '' | 'Normal' | 'Hipo' | 'Hiper';
export type NeuroRootReflex = '' | 'Normal' | 'Alt';

export interface NeuroRootValue {
  mrc: NeuroRootMrc;
  sensory: NeuroRootSensory;
  reflex: NeuroRootReflex;
}

export interface NeuroRootRowDef {
  root: string;
  myotome: string;
  dermatome: string;
  reflex: string;
  reflexNotApplicable?: boolean;
  extraNote?: string;
  guideId?: string;
}

export interface NeuroRootsTableProps {
  roots: NeuroRootRowDef[];
  values: Record<string, NeuroRootValue>;
  onChangeRoot: (root: string, patch: Partial<NeuroRootValue>) => void;
  onClearAll: () => void;
  onOpenGuide?: (guideId: string) => void;
  dermatomeWarning?: string;
  dataTestId?: string;
  extraControls?: React.ReactNode;
}

const MRC_OPTIONS: NeuroRootMrc[] = ['5/5', '4/5', '≤3/5'];
const SENSORY_OPTIONS: Array<{ value: Exclude<NeuroRootSensory, ''>; ca: string; es: string }> = [
  { value: 'Normal', ca: 'Normal', es: 'Normal' },
  { value: 'Hipo', ca: 'Hipo/Parest.', es: 'Hipo/Parest.' },
  { value: 'Hiper', ca: 'Híper/Al·lod.', es: 'Hiper/Alod.' },
];
const REFLEX_OPTIONS: Array<{ value: Exclude<NeuroRootReflex, ''>; ca: string; es: string }> = [
  { value: 'Normal', ca: 'Normal', es: 'Normal' },
  { value: 'Alt', ca: 'Dism./Abol.', es: 'Dism./Abol.' },
];

export const NeuroRootsTable: React.FC<NeuroRootsTableProps> = ({
  roots,
  values,
  onChangeRoot,
  onClearAll,
  onOpenGuide,
  dermatomeWarning,
  dataTestId = 'neuro-roots-table',
  extraControls,
}) => {
  const { tr } = useLangTyped();

  return (
    <div data-testid={dataTestId} className="space-y-3">
      {dermatomeWarning && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] leading-relaxed text-amber-950">
          {dermatomeWarning}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500">
          {tr(
            'Cliqueu cada botó per registrar (re-cliqueu per deixar en blanc / no valorat).',
            'Pulse cada botón para registrar (vuelva a pulsar para dejar en blanco / no valorado).'
          )}
        </span>
        <button
          type="button"
          onClick={onClearAll}
          className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-white"
        >
          {tr('Netejar', 'Limpiar')}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[10.5px] font-bold uppercase text-slate-500">
              <th className="px-2.5 py-2">{tr('Arrel', 'Raíz')}</th>
              <th className="px-2.5 py-2">{tr('Miotom i Força MRC', 'Miotoma y Fuerza MRC')}</th>
              <th className="px-2.5 py-2">{tr('Dermatom i Sensibilitat', 'Dermatoma y Sensibilidad')}</th>
              <th className="px-2.5 py-2">{tr('Reflex (ROT)', 'Reflejo (ROT)')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {roots.map((row) => {
              const val: NeuroRootValue = values[row.root] ?? { mrc: '', sensory: '', reflex: '' };
              const isSevere = val.mrc === '≤3/5';
              return (
                <tr key={row.root} className={isSevere ? 'bg-red-50/80' : 'hover:bg-[#F8FAFC]'}>
                  <td className="px-2.5 py-2.5 align-top">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`inline-flex h-7 w-9 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                          isSevere
                            ? 'bg-[#DC2626] text-white'
                            : val.mrc === '4/5'
                              ? 'bg-amber-500 text-white'
                              : val.mrc === '5/5'
                                ? 'bg-teal-100 text-[#0F766E]'
                                : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {row.root}
                      </span>
                      {row.guideId && onOpenGuide && (
                        <GuideIconButton guideId={row.guideId} onOpenGuide={onOpenGuide} />
                      )}
                      {row.extraNote && (
                        <span className="max-w-[110px] text-[10px] leading-tight text-slate-400">
                          {row.extraNote}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-2.5 py-2.5 align-top">
                    <div className="mb-1 text-[11px] font-medium text-slate-800">{row.myotome}</div>
                    <div className="flex flex-wrap gap-1">
                      {MRC_OPTIONS.map((opt) => {
                        const active = val.mrc === opt;
                        const cls = active
                          ? opt === '≤3/5'
                            ? 'border-[#DC2626] bg-[#DC2626] text-white'
                            : opt === '4/5'
                              ? 'border-amber-600 bg-amber-500 text-white'
                              : 'border-[#0D9488] bg-[#0D9488] text-white'
                          : opt === '≤3/5'
                            ? 'border-red-200 bg-white text-red-700 hover:bg-red-50'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300';
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => onChangeRoot(row.root, { mrc: active ? '' : opt })}
                            className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-bold transition ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </td>

                  <td className="px-2.5 py-2.5 align-top">
                    <div className="mb-1 text-[10.5px] text-slate-500">{row.dermatome}</div>
                    <div className="flex flex-wrap gap-1">
                      {SENSORY_OPTIONS.map((opt) => {
                        const active = val.sensory === opt.value;
                        const cls = active
                          ? opt.value === 'Normal'
                            ? 'border-[#0D9488] bg-teal-50 text-[#0F766E]'
                            : 'border-amber-600 bg-amber-100 text-amber-950'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300';
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onChangeRoot(row.root, { sensory: active ? '' : opt.value })}
                            className={`rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold transition ${cls}`}
                          >
                            {tr(opt.ca, opt.es)}
                          </button>
                        );
                      })}
                    </div>
                  </td>

                  <td className="px-2.5 py-2.5 align-top">
                    <div className="mb-1 text-[10.5px] text-slate-500">{row.reflex}</div>
                    {row.reflexNotApplicable ? (
                      <span className="text-[10.5px] text-slate-400">{tr('No aplica', 'No aplica')}</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {REFLEX_OPTIONS.map((opt) => {
                          const active = val.reflex === opt.value;
                          const cls = active
                            ? opt.value === 'Normal'
                              ? 'border-[#0D9488] bg-teal-50 text-[#0F766E]'
                              : 'border-amber-600 bg-amber-100 text-amber-950'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300';
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => onChangeRoot(row.root, { reflex: active ? '' : opt.value })}
                              className={`rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold transition ${cls}`}
                            >
                              {tr(opt.ca, opt.es)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {extraControls}
    </div>
  );
};
