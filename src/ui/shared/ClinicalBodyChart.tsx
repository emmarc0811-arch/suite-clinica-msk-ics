/* Mapa corporal clínico interactivo SVG parametrizado (variant: lumbar | shoulder | cervical | eeii) con leyenda (///, ⚡/ZZZ, •••, XXX) e impresión A4. Lumbar y Espatlla mantienen sus trazados actuales intactos; Cervical y EEII disponen aquí de siluetas base listas para V3–V5. */
import * as React from 'react';
import { Eraser, Printer, Undo2 } from 'lucide-react';
import { E as useLang } from '../../engine/i18n';

export type ClinicalBodyChartVariant = 'lumbar' | 'shoulder' | 'cervical' | 'eeii';
export type BodyChartSymbolKind = 'ache' | 'electric' | 'pins' | 'numbness';
export type BodyChartViewSide = 'anterior' | 'posterior';

export interface BodyChartPoint {
  x: number;
  y: number;
}

export interface BodyChartStroke {
  id: string;
  view: BodyChartViewSide;
  kind: BodyChartSymbolKind;
  points: BodyChartPoint[];
}

export interface BodyChartLegendItem {
  kind: BodyChartSymbolKind;
  symbol: string;
  color: string;
  labelCa: string;
  labelEs: string;
}

export const BODY_CHART_LEGEND: BodyChartLegendItem[] = [
  { kind: 'ache', symbol: '///', color: '#DC2626', labelCa: 'Dolor sord / mecànic', labelEs: 'Dolor sordo / mecánico' },
  { kind: 'electric', symbol: '⚡/ZZZ', color: '#D97706', labelCa: 'Descàrrega / irradiat', labelEs: 'Descarga / irradiado' },
  { kind: 'pins', symbol: '•••', color: '#0284C7', labelCa: 'Formigueig / parestèsies', labelEs: 'Hormigueo / parestesias' },
  { kind: 'numbness', symbol: 'XXX', color: '#7C3AED', labelCa: 'Adormiment / hipoestèsia', labelEs: 'Adormecimiento / hipoestesia' },
];

export interface ClinicalBodyChartProps {
  variant?: ClinicalBodyChartVariant;
  strokes: BodyChartStroke[];
  onChangeStrokes: (next: BodyChartStroke[]) => void;
  titleCa?: string;
  titleEs?: string;
  onPrint?: () => void;
}

function pointsToPath(points: BodyChartPoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y} l 0.1 0.1`;
  return points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

const CervicalUpperLimbSilhouette: React.FC<{ side: BodyChartViewSide }> = ({ side }) => (
  <g stroke="#334155" strokeWidth="1.6" fill="#F8FAFC" strokeLinecap="round" strokeLinejoin="round">
    {/* Cabeza y cuello */}
    <ellipse cx="90" cy="34" rx="18" ry="22" />
    <path d="M 80 55 L 80 72 M 100 55 L 100 72" />
    {/* Hombros, tronco superior y EESS */}
    <path d="M 80 72 C 56 76 42 84 36 102 L 26 160 L 20 198 L 32 200 L 40 162 L 50 116 L 54 185 L 126 185 L 130 116 L 140 162 L 148 200 L 160 198 L 154 160 L 144 102 C 138 84 124 76 100 72 Z" />
    {side === 'posterior' && (
      <g stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" fill="none">
        <path d="M 90 56 L 90 175" />
        <path d="M 62 104 L 84 134 M 118 104 L 96 134" />
      </g>
    )}
    <text x="90" y="216" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569" stroke="none">
      {side === 'anterior' ? 'Anterior' : 'Posterior'}
    </text>
  </g>
);

const EeiiLowerLimbSilhouette: React.FC<{ side: BodyChartViewSide }> = ({ side }) => (
  <g stroke="#334155" strokeWidth="1.6" fill="#F8FAFC" strokeLinecap="round" strokeLinejoin="round">
    {/* Pelvis y extremidades inferiores */}
    <path d="M 52 24 C 52 16 128 16 128 24 L 134 62 L 124 120 L 120 186 L 128 200 L 106 200 L 102 186 L 98 118 L 90 76 L 82 118 L 78 186 L 74 200 L 52 200 L 60 186 L 56 120 L 46 62 Z" />
    {side === 'posterior' ? (
      <g stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" fill="none">
        <path d="M 54 58 Q 90 74 126 58" />
        <path d="M 62 122 L 80 122 M 100 122 L 118 122" />
      </g>
    ) : (
      <g stroke="#94A3B8" strokeWidth="1" fill="none">
        <circle cx="69" cy="122" r="7" />
        <circle cx="111" cy="122" r="7" />
      </g>
    )}
    <text x="90" y="216" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569" stroke="none">
      {side === 'anterior' ? 'Anterior' : 'Posterior'}
    </text>
  </g>
);

export const ClinicalBodyChart: React.FC<ClinicalBodyChartProps> = ({
  variant = 'cervical',
  strokes,
  onChangeStrokes,
  titleCa,
  titleEs,
  onPrint,
}) => {
  const { tr } = useLang() as { tr: (ca: string, es: string) => string };
  const [activeKind, setActiveKind] = React.useState<BodyChartSymbolKind>('ache');
  const [activeStroke, setActiveStroke] = React.useState<BodyChartStroke | null>(null);

  const legendItem = (kind: BodyChartSymbolKind): BodyChartLegendItem =>
    BODY_CHART_LEGEND.find((item) => item.kind === kind) ?? BODY_CHART_LEGEND[0];

  const getSvgCoords = (event: React.PointerEvent<SVGSVGElement>): BodyChartPoint => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 180,
      y: ((event.clientY - rect.top) / rect.height) * 224,
    };
  };

  const handleDown = (view: BodyChartViewSide, event: React.PointerEvent<SVGSVGElement>): void => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setActiveStroke({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      view,
      kind: activeKind,
      points: [getSvgCoords(event)],
    });
  };

  const handleMove = (view: BodyChartViewSide, event: React.PointerEvent<SVGSVGElement>): void => {
    if (!activeStroke || activeStroke.view !== view) return;
    const pt = getSvgCoords(event);
    setActiveStroke((prev) => (prev ? { ...prev, points: [...prev.points, pt] } : null));
  };

  const handleUp = (): void => {
    if (!activeStroke) return;
    onChangeStrokes([...strokes, activeStroke]);
    setActiveStroke(null);
  };

  const handlePrint = (): void => {
    if (onPrint) onPrint();
    else window.print();
  };

  return (
    <div className="rounded-2xl border border-[#CBDCEB] bg-white p-3.5 shadow-2xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-extrabold text-[#003B5C]">
          {tr(
            titleCa ??
              (variant === 'eeii'
                ? 'Mapa Corporal EEII (Maluc / Genoll / Cama)'
                : variant === 'cervical'
                  ? 'Mapa Corporal Cervical i EESS'
                  : 'Mapa Corporal Clínic'),
            titleEs ??
              (variant === 'eeii'
                ? 'Mapa Corporal EEII (Cadera / Rodilla / Pierna)'
                : variant === 'cervical'
                  ? 'Mapa Corporal Cervical y EESS'
                  : 'Mapa Corporal Clínico')
          )}
        </div>
        <div className="no-print flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={() => onChangeStrokes(strokes.slice(0, -1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>{tr('Desfer', 'Deshacer')}</span>
          </button>
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={() => onChangeStrokes([])}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 disabled:opacity-40"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>{tr('Netejar', 'Limpiar')}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1 rounded-lg border border-[#CBDCEB] bg-[#F4F8FB] px-2 py-1 text-[11px] font-bold text-[#003B5C]"
          >
            <Printer className="h-3.5 w-3.5 text-[#0066A1]" />
            <span>A4</span>
          </button>
        </div>
      </div>

      {/* Leyenda de símbolos */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {BODY_CHART_LEGEND.map((item) => (
          <button
            key={item.kind}
            type="button"
            onClick={() => setActiveKind(item.kind)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
              activeKind === item.kind
                ? 'border-[#0066A1] bg-[#E6F2FA] text-[#003B5C]'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white'
            }`}
          >
            <span className="font-mono font-extrabold" style={{ color: item.color }}>
              {item.symbol}
            </span>
            <span>{tr(item.labelCa, item.labelEs)}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(['anterior', 'posterior'] as const).map((view) => {
          const viewStrokes = [
            ...strokes.filter((s) => s.view === view),
            ...(activeStroke && activeStroke.view === view ? [activeStroke] : []),
          ];
          return (
            <div key={view} className="overflow-hidden rounded-xl border border-[#CBDCEB] bg-[#FAFDFE] p-2">
              <svg
                viewBox="0 0 180 224"
                onPointerDown={(e) => handleDown(view, e)}
                onPointerMove={(e) => handleMove(view, e)}
                onPointerUp={handleUp}
                className="mx-auto block h-56 w-auto cursor-crosshair touch-none select-none"
              >
                {variant === 'eeii' ? (
                  <EeiiLowerLimbSilhouette side={view} />
                ) : (
                  <CervicalUpperLimbSilhouette side={view} />
                )}
                {viewStrokes.map((st) => {
                  const cfg = legendItem(st.kind);
                  return (
                    <path
                      key={st.id}
                      d={pointsToPath(st.points)}
                      fill="none"
                      stroke={cfg.color}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={st.kind === 'pins' ? '2 5' : st.kind === 'numbness' ? '6 4' : undefined}
                      opacity="0.88"
                    />
                  );
                })}
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClinicalBodyChart;
