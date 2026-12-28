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

const EeiiDetailedSilhouette: React.FC<{ side: BodyChartViewSide; rightLabel: string; leftLabel: string }> = ({
  side,
  rightLabel,
  leftLabel,
}) => (
  <g stroke="#334155" strokeWidth="1.5" fill="#F8FAFC" strokeLinecap="round" strokeLinejoin="round">
    {/* Pelvis, muslos, rodillas, piernas, tobillos y pies */}
    <path d="M 55 24 C 55 17 125 17 125 24 C 132 38 135 55 133 72 C 131 87 126 104 123 119 C 122 127 123 136 121 148 C 119 162 116 175 115 186 L 122 195 C 125 198 123 202 118 202 L 105 202 C 102 202 101 198 102 193 L 103 185 C 101 171 98 156 97 142 L 96 122 C 95 104 93 84 90 72 C 87 84 85 104 84 122 L 83 142 C 82 156 79 171 77 185 L 78 193 C 79 198 78 202 75 202 L 62 202 C 57 202 55 198 58 195 L 65 186 C 64 175 61 162 59 148 C 57 136 58 127 57 119 C 54 104 49 87 47 72 C 45 55 48 38 55 24 Z" />
    {side === 'anterior' ? (
      <g stroke="#94A3B8" strokeWidth="1" fill="none">
        {/* Crestas ilíacas y pliegue inguinal */}
        <path d="M 56 34 Q 90 42 124 34" strokeDasharray="2 2" />
        <path d="M 60 44 L 87 68 M 120 44 L 93 68" />
        {/* Trocánter mayor (referencia lateral) */}
        <circle cx="49" cy="60" r="2.2" fill="#CBDCEB" stroke="#64748B" />
        <circle cx="131" cy="60" r="2.2" fill="#CBDCEB" stroke="#64748B" />
        <text x="41" y="62" textAnchor="end" fontSize="6" fontWeight="700" fill="#64748B" stroke="none">TM</text>
        <text x="139" y="62" textAnchor="start" fontSize="6" fontWeight="700" fill="#64748B" stroke="none">TM</text>
        {/* Rótulas y línea interarticular */}
        <ellipse cx="70" cy="121" rx="6.5" ry="7.5" fill="#F1F5F9" />
        <ellipse cx="110" cy="121" rx="6.5" ry="7.5" fill="#F1F5F9" />
        <path d="M 61 128 L 79 128 M 101 128 L 119 128" strokeDasharray="2 2" opacity="0.7" />
        {/* Tibias y maléolos */}
        <path d="M 70 131 L 70 182 M 110 131 L 110 182" opacity="0.45" />
        <path d="M 64 185 L 77 185 M 103 185 L 116 185" />
      </g>
    ) : (
      <g stroke="#94A3B8" strokeWidth="1" fill="none">
        {/* Columna lumbar baja / sacro / pliegue glúteo */}
        <path d="M 90 19 L 90 60" strokeDasharray="3 2" />
        <path d="M 79 34 Q 90 48 101 34" opacity="0.65" />
        <path d="M 52 63 Q 71 74 88 66 M 128 63 Q 109 74 92 66" />
        {/* Trocánter mayor */}
        <circle cx="49" cy="60" r="2.2" fill="#CBDCEB" stroke="#64748B" />
        <circle cx="131" cy="60" r="2.2" fill="#CBDCEB" stroke="#64748B" />
        {/* Huecos poplíteos */}
        <path d="M 59 120 Q 70 124 81 120 M 99 120 Q 110 124 121 120" strokeDasharray="2.5 2" />
        {/* Gemelos / tríceps sural y tendón de Aquiles */}
        <path d="M 62 142 Q 70 160 77 142 M 103 142 Q 110 160 118 142" opacity="0.55" />
        <path d="M 70 162 L 70 186 M 110 162 L 110 186" strokeWidth="1.2" opacity="0.7" />
        <path d="M 64 186 L 77 186 M 103 186 L 116 186" />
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
                  <EeiiDetailedSilhouette
                    side={view}
                    rightLabel={tr('D', 'D')}
                    leftLabel={tr('E', 'I')}
                  />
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
