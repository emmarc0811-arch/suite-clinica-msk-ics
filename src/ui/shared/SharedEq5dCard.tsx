/* Tarjeta única compartida de EuroQoL-5D-5L + EQ-VAS (0–100) para las 4 regiones y Mode Pacient. */
import * as React from 'react';
import { Printer, RotateCcw, Smartphone } from 'lucide-react';
import { E } from '../../engine/i18n';

export type Eq5dCanonicalKey =
  | 'Movilidad'
  | 'Cuidado personal'
  | 'Actividades cotidianas'
  | 'Dolor/Malestar'
  | 'Ansiedad/Depresión';

export interface Eq5dDimensionDef {
  canonicalKey: Eq5dCanonicalKey;
  labelCa: string;
  labelEs: string;
}

export const EQ5D_DIMENSIONS: ReadonlyArray<Eq5dDimensionDef> = [
  { canonicalKey: 'Movilidad', labelCa: 'Mobilitat', labelEs: 'Movilidad' },
  { canonicalKey: 'Cuidado personal', labelCa: 'Cura personal', labelEs: 'Cuidado personal' },
  {
    canonicalKey: 'Actividades cotidianas',
    labelCa: 'Activitats quotidianes',
    labelEs: 'Actividades cotidianas',
  },
  { canonicalKey: 'Dolor/Malestar', labelCa: 'Dolor / Malestar', labelEs: 'Dolor / Malestar' },
  { canonicalKey: 'Ansiedad/Depresión', labelCa: 'Ansietat / Depressió', labelEs: 'Ansiedad / Depresión' },
];

export interface Eq5dLevelDef {
  value: 1 | 2 | 3 | 4 | 5;
  shortCa: string;
  shortEs: string;
  fullCa: string;
  fullEs: string;
}

export const EQ5D_LEVELS: ReadonlyArray<Eq5dLevelDef> = [
  { value: 1, shortCa: '1 · Cap', shortEs: '1 · Ning.', fullCa: '1 · Sense problemes', fullEs: '1 · Sin problemas' },
  { value: 2, shortCa: '2 · Lleu', shortEs: '2 · Leve', fullCa: '2 · Problemes lleus', fullEs: '2 · Problemas leves' },
  { value: 3, shortCa: '3 · Mod.', shortEs: '3 · Mod.', fullCa: '3 · Problemes moderats', fullEs: '3 · Problemas moderados' },
  { value: 4, shortCa: '4 · Greu', shortEs: '4 · Grave', fullCa: '4 · Problemes greus', fullEs: '4 · Problemas graves' },
  { value: 5, shortCa: '5 · Extr.', shortEs: '5 · Extr.', fullCa: '5 · Problemes extrems', fullEs: '5 · Problemas extremos' },
];

// Normalize small accent/spelling variants from legacy keys cleanly.
function readDimValue(dimensions: Record<string, number>, dim: Eq5dDimensionDef): number | null {
  const raw =
    dimensions[dim.canonicalKey] ??
    dimensions[dim.labelCa] ??
    dimensions[dim.labelEs] ??
    (dim.canonicalKey === 'Dolor/Malestar' ? dimensions['Dolor / Malestar'] : undefined) ??
    (dim.canonicalKey === 'Ansiedad/Depresión'
      ? dimensions['Ansietat/Depressió'] ?? dimensions['Ansiedad / Depresión']
      : undefined);
  if (typeof raw === 'number' && raw >= 1 && raw <= 5) return raw;
  return null;
}

export interface Eq5dSummary {
  answeredCount: number;
  maxLevel: number | null;
  hasAny: boolean;
  tone: 'empty' | 'ok' | 'amber' | 'red';
  profileCode: string;
}

export function calcEq5dSummary(
  dimensions: Record<string, number>,
  vas: number | null,
  fallbackMaxLevel?: number | null
): Eq5dSummary {
  const vals = EQ5D_DIMENSIONS.map((d) => readDimValue(dimensions, d));
  const valid = vals.filter((v): v is number => v !== null);
  const answeredCount = valid.length;
  const maxLevel = valid.length > 0 ? Math.max(...valid) : (fallbackMaxLevel ?? null);
  const hasAny = answeredCount > 0 || vas !== null || fallbackMaxLevel != null;
  const profileCode = vals.map((v) => (v === null ? '-' : String(v))).join('');

  if (!hasAny) {
    return { answeredCount, maxLevel: null, hasAny: false, tone: 'empty', profileCode };
  }
  if ((maxLevel !== null && maxLevel >= 4) || (vas !== null && vas < 40)) {
    return { answeredCount, maxLevel, hasAny: true, tone: 'red', profileCode };
  }
  if ((maxLevel !== null && maxLevel >= 3) || (vas !== null && vas < 60)) {
    return { answeredCount, maxLevel, hasAny: true, tone: 'amber', profileCode };
  }
  return { answeredCount, maxLevel, hasAny: true, tone: 'ok', profileCode };
}

export interface SharedEq5dCardProps {
  dimensions: Record<string, number>;
  vas: number | null;
  fallbackMaxLevel?: number | null;
  onChangeDimensions: (next: Record<string, number>) => void;
  onChangeVas: (vas: number | null) => void;
  onClear: () => void;
  helpTip?: React.ReactNode;
  onOpenPatientMode?: () => void;
  onPrintBlank?: () => void;
  onPrintFilled?: () => void;
  touchMode?: boolean;
  testIdPrefix?: string;
}

export const SharedEq5dCard: React.FC<SharedEq5dCardProps> = ({
  dimensions,
  vas,
  fallbackMaxLevel = null,
  onChangeDimensions,
  onChangeVas,
  onClear,
  helpTip,
  onOpenPatientMode,
  onPrintBlank,
  onPrintFilled,
  touchMode = false,
  testIdPrefix = 'shared-eq5d',
}) => {
  const { lang } = E() as { lang: 'ca' | 'es' };
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  const summary = calcEq5dSummary(dimensions, vas, fallbackMaxLevel);

  const handleToggleDim = (dim: Eq5dDimensionDef, val: 1 | 2 | 3 | 4 | 5): void => {
    const current = readDimValue(dimensions, dim);
    const next: Record<string, number> = { ...dimensions };
    delete next[dim.labelCa];
    if (dim.canonicalKey === 'Dolor/Malestar') delete next['Dolor / Malestar'];
    if (dim.canonicalKey === 'Ansiedad/Depresión') {
      delete next['Ansietat/Depressió'];
      delete next['Ansiedad / Depresión'];
    }
    if (current === val) {
      delete next[dim.canonicalKey];
    } else {
      next[dim.canonicalKey] = val;
    }
    onChangeDimensions(next);
  };

  const badgeCls =
    summary.tone === 'red'
      ? 'border-rose-300 bg-rose-100 text-rose-800'
      : summary.tone === 'amber'
        ? 'border-amber-300 bg-amber-100 text-amber-950'
        : summary.tone === 'ok'
          ? 'border-emerald-300 bg-emerald-100 text-[#15803D]'
          : 'border-slate-200 bg-slate-100 text-slate-600';

  const badgeText =
    summary.tone === 'empty'
      ? tr('No valorat', 'No valorado')
      : summary.tone === 'ok'
        ? tr(
            `Nivells ${summary.maxLevel !== null ? `1–${Math.max(1, summary.maxLevel)}` : '—'} · ${vas !== null ? `VAS ${vas}` : 'VAS —'} (Compatible APiC)`,
            `Niveles ${summary.maxLevel !== null ? `1–${Math.max(1, summary.maxLevel)}` : '—'} · ${vas !== null ? `VAS ${vas}` : 'VAS —'} (Compatible APiC)`
          )
        : tr(
            `Màx. ${summary.maxLevel ?? '—'} · ${vas !== null ? `VAS ${vas}` : 'VAS —'} (Alerta ≥3 / <60)`,
            `Máx. ${summary.maxLevel ?? '—'} · ${vas !== null ? `VAS ${vas}` : 'VAS —'} (Alerta ≥3 / <60)`
          );

  return (
    <div
      data-testid={`${testIdPrefix}-card`}
      className="rounded-xl border border-[#CBDCEB] bg-[#F8FAFC] p-3.5 text-xs shadow-2xs"
    >
      {/* Cabecera unificada */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#003B5C]">
            <span>{tr('EuroQoL-5D-5L + EQ-VAS (0–100)', 'EuroQoL-5D-5L + EQ-VAS (0–100)')}</span>
            {helpTip}
            <span
              data-testid={`${testIdPrefix}-badge`}
              className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-bold ${badgeCls}`}
            >
              {badgeText}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {tr(
              '1 = sense problemes · 5 = extrems · Tall FisioAPiC: nivells 1–2 i EQ-VAS ≥ 60/100.',
              '1 = sin problemas · 5 = extremos · Corte FisioAPiC: niveles 1–2 y EQ-VAS ≥ 60/100.'
            )}
            {summary.answeredCount > 0 ? ` · ${tr('Perfil', 'Perfil')}: ${summary.profileCode}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {onOpenPatientMode && (
            <button
              type="button"
              onClick={onOpenPatientMode}
              className="inline-flex items-center gap-1 rounded-md border border-[#0D9488]/40 bg-[#F0FDFA] px-2 py-1 text-[10.5px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/60"
            >
              <Smartphone className="h-3 w-3" />
              <span>{tr('Mode Pacient', 'Modo Paciente')}</span>
            </button>
          )}
          {onPrintBlank && (
            <button
              type="button"
              onClick={onPrintBlank}
              title={tr('Imprimir EuroQoL-5D en blanc', 'Imprimir EuroQoL-5D en blanco')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Printer className="h-3 w-3 text-[#0066A1]" />
              <span>{tr('En blanc', 'En blanco')}</span>
            </button>
          )}
          {onPrintFilled && summary.hasAny && (
            <button
              type="button"
              onClick={onPrintFilled}
              title={tr('Imprimir EuroQoL-5D emplenat', 'Imprimir EuroQoL-5D rellenado')}
              className="inline-flex items-center gap-1 rounded-md bg-[#0066A1] px-2 py-1 text-[10.5px] font-bold text-white hover:bg-[#003B5C]"
            >
              <Printer className="h-3 w-3" />
              <span>{tr('Respostes', 'Respuestas')}</span>
            </button>
          )}
          {summary.hasAny && (
            <button
              type="button"
              data-testid={`${testIdPrefix}-clear`}
              onClick={onClear}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-500 hover:text-slate-900"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{tr('Netejar', 'Limpiar')}</span>
            </button>
          )}
        </div>
      </div>

      {summary.answeredCount === 0 && fallbackMaxLevel !== null && (
        <div className="mb-2.5 rounded-lg border border-[#CBDCEB] bg-[#E6F2FA]/70 px-2.5 py-1.5 text-[11px] font-semibold text-[#003B5C]">
          {tr(
            `Valor agregat carregat: nivell màx. ${fallbackMaxLevel}/5 (podeu detallar les 5 dimensions a sota).`,
            `Valor agregado cargado: nivel máx. ${fallbackMaxLevel}/5 (puede detallar las 5 dimensiones abajo).`
          )}
        </div>
      )}

      {/* 5 Dimensiones EQ-5D-5L */}
      <div className={touchMode ? 'space-y-3' : 'space-y-2'}>
        {EQ5D_DIMENSIONS.map((dim) => {
          const val = readDimValue(dimensions, dim);
          return (
            <div
              key={dim.canonicalKey}
              className={`rounded-lg border border-slate-200 bg-white ${touchMode ? 'p-3.5' : 'p-2.5'}`}
            >
              <div className={`mb-1.5 flex items-center justify-between gap-2 ${touchMode ? 'text-sm' : 'text-[11px]'} font-bold text-[#003B5C]`}>
                <span>{tr(dim.labelCa, dim.labelEs)}</span>
                <span className="font-mono text-[10.5px] text-slate-500">
                  {val === null ? tr('No valorat', 'No valorado') : `${val}/5`}
                </span>
              </div>
              <div className={`grid gap-1.5 ${touchMode ? 'grid-cols-1 sm:grid-cols-5' : 'grid-cols-5'}`}>
                {EQ5D_LEVELS.map((lvl) => {
                  const selected = val === lvl.value;
                  const activeCls =
                    lvl.value >= 4
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : lvl.value === 3
                        ? 'border-amber-500 bg-amber-500 text-white'
                        : 'border-[#0D9488] bg-[#0D9488] text-white';
                  return (
                    <button
                      key={lvl.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleToggleDim(dim, lvl.value)}
                      title={tr(lvl.fullCa, lvl.fullEs)}
                      className={`rounded-lg border font-bold transition ${
                        touchMode ? 'min-h-[44px] px-3 py-2 text-xs' : 'px-1.5 py-1.5 text-[10.5px]'
                      } ${
                        selected
                          ? activeCls
                          : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-[#0066A1]/50 hover:bg-white'
                      }`}
                    >
                      {touchMode ? tr(lvl.fullCa, lvl.fullEs) : tr(lvl.shortCa, lvl.shortEs)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* EQ-VAS (0–100) */}
      <div className={`mt-3 rounded-lg border border-slate-200 bg-white ${touchMode ? 'p-4' : 'p-2.5'}`}>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className={`${touchMode ? 'text-sm' : 'text-[11px]'} font-bold text-[#003B5C]`}>
            {touchMode
              ? tr('La vostra salut AVUI (EQ-VAS: 0 = pitjor · 100 = millor)', 'Su salud HOY (EQ-VAS: 0 = peor · 100 = mejor)')
              : tr('EQ-VAS (0–100 · Tall ≥ 60)', 'EQ-VAS (0–100 · Corte ≥ 60)')}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-extrabold ${
              vas === null
                ? 'bg-slate-100 text-slate-600'
                : vas < 40
                  ? 'bg-rose-100 text-rose-800'
                  : vas < 60
                    ? 'bg-amber-100 text-amber-950'
                    : 'bg-emerald-100 text-[#15803D]'
            }`}
          >
            {vas === null ? tr('No valorat', 'No valorado') : `${vas} / 100`}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            aria-label="EQ-VAS (0–100)"
            value={vas ?? 50}
            onChange={(e) => onChangeVas(Number(e.target.value))}
            className="clinical-slider flex-1"
          />
          <input
            type="number"
            min={0}
            max={100}
            placeholder="NR"
            aria-label="EQ-VAS numeric"
            data-testid={`${testIdPrefix}-vas-input`}
            value={vas ?? ''}
            onChange={(e) => {
              if (e.target.value === '') {
                onChangeVas(null);
                return;
              }
              const parsed = Number(e.target.value);
              if (!Number.isNaN(parsed)) {
                onChangeVas(Math.max(0, Math.min(100, Math.round(parsed))));
              }
            }}
            className={`w-16 rounded-lg border border-slate-300 bg-[#F8FAFC] px-2 text-center font-mono text-xs font-bold focus:border-[#0066A1] focus:bg-white focus:outline-none ${
              touchMode ? 'min-h-[44px]' : 'py-1'
            }`}
          />
        </div>
      </div>
    </div>
  );
};

export default SharedEq5dCard;
