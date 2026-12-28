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

const CervicalDetailedSilhouette: React.FC<{ side: BodyChartViewSide; rightLabel: string; leftLabel: string }> = ({
  side,
  rightLabel,
  leftLabel,
}) => (
  <g stroke="#334155" strokeWidth="1.5" fill="#F8FAFC" strokeLinecap="round" strokeLinejoin="round">
    {/* Orejas */}
    <ellipse cx="73" cy="31" rx="2.8" ry="6" fill="#F1F5F9" />
    <ellipse cx="107" cy="31" rx="2.8" ry="6" fill="#F1F5F9" />
    {/* Cabeza */}
    <path d="M 74 30 C 74 16 106 16 106 30 C 106 43 99 53 90 54 C 81 53 74 43 74 30 Z" />
    {/* Cuello, hombros, torso superior, brazos, antebrazos y manos */}
    <path d="M 81 52 L 81 67 C 63 70 48 77 41 91 C 36 101 33 116 30 135 L 22 170 L 18 184 C 16 189 19 196 24 196 C 27 196 28 190 29 186 L 32 189 C 35 190 36 186 34 179 L 33 171 L 42 138 L 52 108 L 56 126 L 56 184 L 124 184 L 124 126 L 128 108 L 138 138 L 147 171 L 146 179 C 144 186 145 190 148 189 L 151 186 C 152 190 153 196 156 196 C 161 196 164 189 162 184 L 158 170 L 150 135 C 147 116 144 101 139 91 C 132 77 117 70 99 67 L 99 52" />
    {/* Detalles anatómicos de referencia (no invasivos) */}
    {side === 'anterior' ? (
      <g stroke="#94A3B8" strokeWidth="1" fill="none">
        {/* ECM y escotadura esternal */}
        <path d="M 81 57 L 89 72 M 99 57 L 91 72" />
        <path d="M 86 73 Q 90 76 94 73" />
        {/* Clavículas */}
        <path d="M 86 73 Q 68 72 51 82" />
        <path d="M 94 73 Q 112 72 129 82" />
        {/* Contorno pectoral y codos */}
        <path d="M 59 102 Q 74 112 88 104 M 121 102 Q 106 112 92 104" opacity="0.65" />
        <path d="M 33 136 L 41 138 M 147 136 L 139 138" strokeDasharray="2 2" />
        {/* Mandíbula / rostro neutro */}
        <path d="M 84 44 Q 90 47 96 44" opacity="0.5" />
      </g>
    ) : (
      <g stroke="#94A3B8" strokeWidth="1" fill="none">
        {/* Línea occipital / nuca y columna cervical-dorsal */}
        <path d="M 78 36 Q 90 44 102 36" opacity="0.6" />
        <path d="M 90 48 L 90 176" strokeDasharray="3 2.5" />
        {/* Apófisis C7 */}
        <circle cx="90" cy="69" r="2.2" fill="#CBDCEB" stroke="#64748B" />
        <text x="95" y="68" fontSize="6.5" fontWeight="700" fill="#64748B" stroke="none">
          C7
        </text>
        {/* Escápulas */}
        <path d="M 60 88 L 83 84 L 80 120 Q 67 118 60 88 Z" fill="#F1F5F9" fillOpacity="0.65" />
        <path d="M 120 88 L 97 84 L 100 120 Q 113 118 120 88 Z" fill="#F1F5F9" fillOpacity="0.65" />
        {/* Espinas escapulares */}
        <path d="M 60 95 L 81 91 M 120 95 L 99 91" />
        {/* Codos posteriores */}
        <path d="M 33 136 L 41 138 M 147 136 L 139 138" strokeDasharray="2 2" />
      </g>
    )}
    {/* Lateralidad */}
    <text x="16" y="20" fontSize="7.5" fontWeight="700" fill="#64748B" stroke="none">
      {side === 'anterior' ? rightLabel : leftLabel}
    </text>
    <text x="164" y="20" textAnchor="end" fontSize="7.5" fontWeight="700" fill="#64748B" stroke="none">
      {side === 'anterior' ? leftLabel : rightLabel}
    </text>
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
    <div className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-3.5 shadow-2xs">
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
            <span>{tr('Esborrar', 'Limpiar')}</span>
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
                data-testid={`bodychart-svg-${variant}-${view}`}
                onPointerDown={(e) => handleDown(view, e)}
                onPointerMove={(e) => handleMove(view, e)}
                onPointerUp={handleUp}
                onPointerCancel={handleUp}
                className="mx-auto block h-56 w-auto cursor-crosshair touch-none select-none"
              >
                {variant === 'eeii' ? (
                  <EeiiLowerLimbSilhouette side={view} />
                ) : variant === 'cervical' ? (
                  <CervicalDetailedSilhouette
                    side={view}
                    rightLabel={tr('D', 'D')}
                    leftLabel={tr('E', 'I')}
                  />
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
