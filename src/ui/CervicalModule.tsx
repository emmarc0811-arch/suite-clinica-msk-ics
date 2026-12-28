/* Módulo clínico Columna Cervical v1.0.0 (ICS · APiC / CatSalut) — 5 acordeones colapsados por defecto, Modo Paciente NPQ, CAL-CP, Prescriptor PDF Canal Salut S02–S07 y exportación eCAP/SOAP. */

import * as React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileText,
  LoaderCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import cervicalSchema from '../data/cervical.schema.json';
import painDetectData from '../data/shared/paindetect.json';
import cie11Data from '../data/shared/cie11_calcp.json';
import {
  CANAL_SALUT_CERVICAL_CATALOG,
  CERVICAL_OFFICIAL_PORTAL_URL,
} from '../exercises/canalSalutCatalog';
import {
  buildCervicalEcapText,
  createInitialCervicalState,
  evaluateCervical,
  type CervicalCim10,
  type CervicalEvaluation,
  type CervicalLang,
  type CervicalSessionId,
  type CervicalState,
  type Taula3Input,
} from '../engine/cervicalEngine';
import { E as useLang } from '../engine/i18n';
import { $t as IcsLogo, en as LanguageToggle } from './shared/BrandAndHeader';

export interface CervicalModuleProps {
  onGoHome?: () => void;
}

function toPdfAscii(text: string): string {
  return text
    ? text
        .replace(/≤/g, '<=')
        .replace(/≥/g, '>=')
        .replace(/→/g, '->')
        .replace(/←/g, '<-')
        .replace(/×/g, 'x')
        .replace(/[–—−]/g, '-')
        .replace(/•/g, '-')
        .replace(/[‘’]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/…/g, '...')
        .replace(/\u00AD/g, '')
        .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    : '';
}

function wrapPdfLines(
  text: string,
  font: { widthOfTextAtSize: (t: string, s: number) => number },
  size: number,
  maxWidth: number
): string[] {
  const clean = toPdfAscii(text).trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function generateCervicalPdfPack(
  state: CervicalState,
  ev: CervicalEvaluation,
  lang: CervicalLang
): Promise<{
  pdfBytes: Uint8Array;
  filename: string;
  officialPagesMerged: number;
  fetchWarning: string | null;
}> {
  const isCa = lang === 'ca';
  const sessionId = state.selectedSessionId ?? ev.recommendedSessionId;
  const session =
    CANAL_SALUT_CERVICAL_CATALOG.sessions.find((s) => s.level_id === sessionId) ??
    CANAL_SALUT_CERVICAL_CATALOG.sessions[0];

  const doc = await PDFDocument.create();
  doc.setTitle(
    toPdfAscii(`${isCa ? 'Prescripcio Cervical ICS' : 'Prescripcion Cervical ICS'} - ${session.session_code}`)
  );
  doc.setAuthor('Institut Catala de la Salut (ICS) - APiC / CatSalut');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const blue = rgb(0, 0.4, 161 / 255);
  const navy = rgb(0, 59 / 255, 92 / 255);
  const lightBg = rgb(0.957, 0.973, 0.984);
  const borderCol = rgb(0.796, 0.863, 0.922);
  const slate = rgb(0.28, 0.34, 0.42);
  const dark = rgb(0.06, 0.09, 0.16);
  const white = rgb(1, 1, 1);

  const page = doc.addPage([595.28, 841.89]);
  page.drawRectangle({ x: 0, y: 763.89, width: 595.28, height: 78, color: blue });
  page.drawText('Institut Catala de la Salut (ICS) - Atencio Primaria (APiC / CatSalut)', {
    x: 38,
    y: 814,
    size: 9.5,
    font: fontBold,
    color: rgb(0.85, 0.94, 1),
  });
  page.drawText(
    toPdfAscii(
      isCa
        ? "Prescripcio Personalitzada d'Exercici Terapeutic - Columna Cervical"
        : 'Prescripcion Personalizada de Ejercicio Terapeutico - Columna Cervical'
    ),
    { x: 38, y: 794, size: 12.2, font: fontBold, color: white }
  );
  page.drawText(
    toPdfAscii(
      `${isCa ? 'Data' : 'Fecha'}: ${new Date().toLocaleDateString(isCa ? 'ca-ES' : 'es-ES')} | ${
        isCa ? 'Sessio' : 'Sesion'
      }: ${session.session_code} | RPE ${session.rpe_target}`
    ),
    { x: 38, y: 776, size: 8.5, font, color: rgb(0.9, 0.96, 1) }
  );

  let y = 742;
  page.drawRectangle({ x: 38, y: y - 48, width: 519.28, height: 48, color: lightBg, borderColor: borderCol, borderWidth: 1 });
  page.drawText(
    toPdfAscii(isCa ? session.title_ca : session.title_es),
    { x: 48, y: y - 16, size: 11, font: fontBold, color: navy }
  );
  const focusLines = wrapPdfLines(isCa ? session.focus_ca : session.focus_es, font, 8.5, 498);
  let fy = y - 30;
  for (const ln of focusLines.slice(0, 2)) {
    page.drawText(ln, { x: 48, y: fy, size: 8.5, font, color: dark });
    fy -= 10.5;
  }
  y -= 62;

  const blocks = [
    {
      title: isCa ? 'DESTI I CRIBRATGE' : 'DESTINO Y CRIBADO',
      text: `${isCa ? ev.titleCa : ev.titleEs} | CIM-10: ${state.cim10} | NPTF ${ev.nptfGrade} | NPQ: ${
        ev.npq.percent !== null ? `${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore})` : 'NR'
      } | Wainner: ${ev.wainner.positiveCount}/4`,
    },
    {
      title: isCa ? 'SEMAFOR 24-48 H I DOSIFICACIO' : 'SEMAFORO 24-48 H Y DOSIFICACION',
      text: isCa ? ev.trafficLight.actionCa : ev.trafficLight.actionEs,
    },
    {
      title: isCa ? 'PAUTA DE CRISI ("BOTO DE VOLUM")' : 'PAUTA DE CRISIS ("BOTON DE VOLUMEN")',
      text: isCa
        ? cervicalSchema.hybrid_model_3_pillars.crisis_protocol_ca
        : cervicalSchema.hybrid_model_3_pillars.crisis_protocol_es,
    },
    {
      title: isCa ? 'MICRO-PAUSES I AEROBIC (ICS)' : 'MICRO-PAUSAS Y AEROBICO (ICS)',
      text: `${
        isCa
          ? cervicalSchema.hybrid_model_3_pillars.load_management_ca
          : cervicalSchema.hybrid_model_3_pillars.load_management_es
      } ${
        isCa
          ? cervicalSchema.hybrid_model_3_pillars.aerobic_ics_ca
          : cervicalSchema.hybrid_model_3_pillars.aerobic_ics_es
      }`,
    },
    ...(state.clinicianNote.trim()
      ? [{ title: isCa ? 'NOTES DEL PROFESSIONAL' : 'NOTAS DEL PROFESIONAL', text: state.clinicianNote.trim() }]
      : []),
  ];

  for (const b of blocks) {
    const lines = wrapPdfLines(b.text, font, 8.3, 498);
    const h = 22 + lines.length * 10.5;
    page.drawRectangle({ x: 38, y: y - h, width: 519.28, height: h, color: white, borderColor: borderCol, borderWidth: 0.8 });
    page.drawText(toPdfAscii(b.title), { x: 48, y: y - 13, size: 8, font: fontBold, color: blue });
    let ly = y - 25;
    for (const ln of lines) {
      page.drawText(ln, { x: 48, y: ly, size: 8.3, font, color: dark });
      ly -= 10.5;
    }
    y -= h + 8;
  }

  // Bloque QR portal oficial Canal Salut Cervical
  page.drawRectangle({ x: 38, y: y - 78, width: 441.28, height: 78, color: lightBg, borderColor: borderCol, borderWidth: 0.9 });
  page.drawText(
    toPdfAscii(
      isCa
        ? `FITXA OFICIAL CANAL SALUT ANNEXA: ${session.file}`
        : `FICHA OFICIAL CANAL SALUT ANEXA: ${session.file}`
    ),
    { x: 48, y: y - 18, size: 8.3, font: fontBold, color: navy }
  );
  const qrLines = wrapPdfLines(
    `${CERVICAL_OFFICIAL_PORTAL_URL} | ${CANAL_SALUT_CERVICAL_CATALOG.source_authority} (CC BY-NC-ND 4.0 · ProET-CFC).`,
    font,
    7.2,
    420
  );
  let qy = y - 32;
  for (const ln of qrLines) {
    page.drawText(ln, { x: 48, y: qy, size: 7.2, font, color: slate });
    qy -= 9.5;
  }
  page.drawRectangle({ x: 487.28, y: y - 78, width: 70, height: 78, color: white, borderColor: borderCol, borderWidth: 0.9 });
  try {
    const dataUrl = await QRCode.toDataURL(CERVICAL_OFFICIAL_PORTAL_URL, {
      margin: 1,
      width: 140,
      color: { dark: '#003B5C', light: '#FFFFFF' },
    });
    const base64 = dataUrl.split(',')[1] ?? '';
    const bin = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const png = await doc.embedPng(bin);
    page.drawImage(png, { x: 495.28, y: y - 62, width: 54, height: 54 });
  } catch {
    // QR opcional si falla el renderizado
  }
  page.drawText('Canal Salut', { x: 500, y: y - 72, size: 6.5, font: fontBold, color: blue });

  let officialPagesMerged = 0;
  let fetchWarning: string | null = null;
  try {
    const res = await fetch(session.pdf_raw_url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.byteLength < 512 || bytes[0] !== 37 || bytes[1] !== 80 || bytes[2] !== 68 || bytes[3] !== 70) {
      throw new Error(isCa ? 'Resposta buida o PDF incomplet' : 'Respuesta vacía o PDF incompleto');
    }
    const official = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const copied = await doc.copyPages(official, official.getPageIndices());
    for (const p of copied) doc.addPage(p);
    officialPagesMerged = copied.length;
  } catch (err) {
    const msg = err instanceof Error ? err.message : isCa ? 'Error de xarxa' : 'Error de red';
    fetchWarning = isCa
      ? `No s'ha pogut adjuntar el PDF oficial (${session.file}: ${msg}). S'ha generat la portada ICS amb QR al portal oficial.`
      : `No se pudo adjuntar el PDF oficial (${session.file}: ${msg}). Se ha generado la portada ICS con QR al portal oficial.`;
  }

  const pdfBytes = await doc.save();
  const filename = isCa
    ? `Prescripcio_Cervical_ICS_${session.session_code}.pdf`
    : `Prescripcion_Cervical_ICS_${session.session_code}.pdf`;
  return { pdfBytes, filename, officialPagesMerged, fetchWarning };
}

function triggerPdfDownload(bytes: Uint8Array, filename: string): void {
  const safeBytes = new Uint8Array(bytes.byteLength);
  safeBytes.set(bytes);
  const blob = new Blob([safeBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener noreferrer';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 500);
}

interface AccordionSectionProps {
  index: number;
  title: string;
  subtitle: string;
  badge?: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const AccordionSection: React.FC<AccordionSectionProps> = ({
  index,
  title,
  subtitle,
  badge,
  isOpen,
  onToggle,
  children,
}) => (
  <section className="overflow-hidden rounded-2xl border border-[#CBDCEB] bg-white shadow-2xs">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[#F4F8FB]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0066A1] text-xs font-extrabold text-white">
          {index}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-extrabold text-[#003B5C]">{title}</h2>
            {badge && (
              <span className="rounded-full bg-[#E6F2FA] px-2 py-0.5 text-[10px] font-bold text-[#0066A1]">
                {badge}
              </span>
            )}
          </div>
          <p className="truncate text-[11px] text-slate-600">{subtitle}</p>
        </div>
      </div>
      {isOpen ? (
        <ChevronUp className="h-4 w-4 shrink-0 text-[#0066A1]" />
      ) : (
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
      )}
    </button>
    {isOpen && <div className="space-y-4 border-t border-[#CBDCEB]/70 p-4">{children}</div>}
  </section>
);

export const CervicalModule: React.FC<CervicalModuleProps> = ({ onGoHome }) => {
  const langCtx = useLang() as { lang: CervicalLang };
  const lang: CervicalLang = langCtx?.lang === 'es' ? 'es' : 'ca';
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  const [state, setState] = React.useState<CervicalState>(() => createInitialCervicalState());
  // Los 5 acordeones inician colapsados por defecto
  const [openAccordion, setOpenAccordion] = React.useState<number | null>(null);
  const [showPatientNpq, setShowPatientNpq] = React.useState<boolean>(false);
  const [openSubmodule, setOpenSubmodule] = React.useState<'radic' | 'dizziness' | 'crisis' | null>(null);
  const [copiedEcap, setCopiedEcap] = React.useState<boolean>(false);
  const [pdfBusy, setPdfBusy] = React.useState<boolean>(false);
  const [pdfStatus, setPdfStatus] = React.useState<string | null>(null);
  const [pdfWarning, setPdfWarning] = React.useState<string | null>(null);

  const ev = React.useMemo(() => evaluateCervical(state), [state]);
  const ecapText = React.useMemo(() => buildCervicalEcapText(state, ev, lang), [state, ev, lang]);
  const activeSessionId: CervicalSessionId = state.selectedSessionId ?? ev.recommendedSessionId;
  const activeSession =
    CANAL_SALUT_CERVICAL_CATALOG.sessions.find((s) => s.level_id === activeSessionId) ??
    CANAL_SALUT_CERVICAL_CATALOG.sessions[0];

  const handleToggle = (idx: number): void => {
    setOpenAccordion((prev) => (prev === idx ? null : idx));
  };

  const handleReset = (): void => {
    setState(createInitialCervicalState());
    setPdfStatus(null);
    setPdfWarning(null);
    setCopiedEcap(false);
  };

  const handleCopyEcap = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(ecapText);
      setCopiedEcap(true);
      setTimeout(() => setCopiedEcap(false), 2000);
    } catch {
      setCopiedEcap(false);
    }
  };

  const handleBuildPdf = async (): Promise<void> => {
    setPdfBusy(true);
    setPdfStatus(null);
    setPdfWarning(null);
    try {
      const result = await generateCervicalPdfPack(state, ev, lang);
      triggerPdfDownload(result.pdfBytes, result.filename);
      setPdfStatus(
        tr(
          `Generat ${result.filename} (${result.officialPagesMerged} pàgines oficials adjuntades).`,
          `Generado ${result.filename} (${result.officialPagesMerged} páginas oficiales adjuntadas).`
        )
      );
      setPdfWarning(result.fetchWarning);
    } catch (err) {
      setPdfWarning(err instanceof Error ? err.message : tr('Error generant PDF', 'Error generando PDF'));
    } finally {
      setPdfBusy(false);
    }
  };

  const destStyle =
    ev.destination === 'URGENCIES'
      ? 'border-red-500 bg-red-50 text-red-900'
      : ev.destination === 'COT_PREFERENT' || ev.destination === 'REUMATOLOGIA' || ev.destination === 'UNITAT_DOLOR'
        ? 'border-amber-500 bg-amber-50 text-amber-950'
        : ev.destination === 'SR' || ev.destination === 'COT_ORDINARIA'
          ? 'border-orange-400 bg-orange-50 text-orange-950'
          : ev.destination === 'FISIOAPIC'
            ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
            : 'border-sky-500 bg-sky-50 text-sky-950';

  const trafficColorClass =
    ev.trafficLight.color === 'GREEN'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
      : ev.trafficLight.color === 'AMBER'
        ? 'bg-amber-100 text-amber-900 border-amber-300'
        : 'bg-red-100 text-red-900 border-red-300';

  const updateTaula3 = <K extends keyof Taula3Input>(key: K, value: Taula3Input[K]): void => {
    setState((prev) => ({ ...prev, taula3: { ...prev.taula3, [key]: value } }));
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-slate-900">
      {/* Cabecera institucional ICS */}
      <header className="no-print sticky top-0 z-30 border-b border-[#CBDCEB] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-6">
          <div className="flex items-center gap-3">
            {onGoHome && (
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] px-2.5 py-1.5 text-xs font-bold text-[#003B5C] transition hover:bg-[#E6F2FA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{tr('Inici / Patologia', 'Inicio / Patología')}</span>
              </button>
            )}
            <IcsLogo compact />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-sm font-extrabold text-[#003B5C] sm:text-base">
                  {tr('Columna Cervical', 'Columna Cervical')}
                </h1>
                <span className="rounded-full bg-[#E6F2FA] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0066A1]">
                  v1.0.0 · Canal Salut S02–S07
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-600 sm:block">
                {tr(cervicalSchema.metadata.title_ca, cervicalSchema.metadata.title_es)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tr('Nou pacient', 'Nuevo paciente')}</span>
            </button>
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-6">
        {/* Columna izquierda: 5 acordeones colapsados por defecto */}
        <div className="space-y-3">
          {/* Acordeón 1: Filtro 0 */}
          <AccordionSection
            index={1}
            title={tr('Anamnesi i Seguretat (Filtre 0)', 'Anamnesis y Seguridad (Filtro 0)')}
            subtitle={tr(
              'Cronologia, trauma S13.4, banderes vermelles, 5D-3N (VBI), mielopatia i inestabilitat cervical alta',
              'Cronología, trauma S13.4, red flags, 5D-3N (VBI), mielopatía e inestabilidad cervical alta'
            )}
            badge={ev.filterReached === 0 ? tr('BLOQUEIG', 'BLOQUEO') : `${state.durationWeeks} ${tr('setm.', 'sem')}`}
            isOpen={openAccordion === 1}
            onToggle={() => handleToggle(1)}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-xs font-bold text-slate-700">
                {tr('Evolució (setmanes)', 'Evolución (semanas)')}
                <input
                  type="number"
                  min={0}
                  max={520}
                  value={state.durationWeeks}
                  onChange={(e) => setState((p) => ({ ...p, durationWeeks: Math.max(0, Number(e.target.value) || 0) }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                />
              </label>
              <label className="block text-xs font-bold text-slate-700">
                {tr('Episodis/any', 'Episodios/año')}
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={state.episodesPerYear}
                  onChange={(e) => setState((p) => ({ ...p, episodesPerYear: Math.max(1, Number(e.target.value) || 1) }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                />
              </label>
              <label className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950">
                <input
                  type="checkbox"
                  checked={state.traumaS134}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      traumaS134: e.target.checked,
                      cim10: e.target.checked ? 'S13.4' : p.cim10 === 'S13.4' ? 'M54.2' : p.cim10,
                    }))
                  }
                />
                <span>{tr('Trauma / fuetada S13.4', 'Trauma / latigazo S13.4')}</span>
              </label>
            </div>

            <div className="rounded-xl border border-red-200 bg-red-50/60 p-3">
              <div className="mb-2 text-xs font-extrabold text-red-900">
                {tr('A. Banderes vermelles sistèmiques / traumàtiques → Urgències', 'A. Banderas rojas sistémicas / traumáticas → Urgencias')}
              </div>
              <div className="space-y-1.5 text-xs text-slate-800">
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={state.systemicRedFlags.highEnergyTrauma}
                    onChange={(e) =>
                      setState((p) => ({ ...p, systemicRedFlags: { ...p.systemicRedFlags, highEnergyTrauma: e.target.checked } }))
                    }
                  />
                  <span>{tr(cervicalSchema.filter_0.systemic_traumatic_red_flags[0].label_ca, cervicalSchema.filter_0.systemic_traumatic_red_flags[0].label_es)}</span>
                </label>
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={state.systemicRedFlags.infectionSigns}
                    onChange={(e) =>
                      setState((p) => ({ ...p, systemicRedFlags: { ...p.systemicRedFlags, infectionSigns: e.target.checked } }))
                    }
                  />
                  <span>{tr(cervicalSchema.filter_0.systemic_traumatic_red_flags[1].label_ca, cervicalSchema.filter_0.systemic_traumatic_red_flags[1].label_es)}</span>
                </label>
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={state.systemicRedFlags.oncologySigns}
                    onChange={(e) =>
                      setState((p) => ({ ...p, systemicRedFlags: { ...p.systemicRedFlags, oncologySigns: e.target.checked } }))
                    }
                  />
                  <span>{tr(cervicalSchema.filter_0.systemic_traumatic_red_flags[2].label_ca, cervicalSchema.filter_0.systemic_traumatic_red_flags[2].label_es)}</span>
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
              <div className="mb-2 text-xs font-extrabold text-rose-900">
                {tr(cervicalSchema.filter_0.vbi_5d_3n.title_ca, cervicalSchema.filter_0.vbi_5d_3n.title_es)}
              </div>
              <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                {cervicalSchema.filter_0.vbi_5d_3n.items.map((item) => {
                  const key = item.id === 'drop_attacks' ? 'dropAttacks' : (item.id as keyof CervicalState['vbi5d3n']);
                  return (
                    <label key={item.id} className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={state.vbi5d3n[key]}
                        onChange={(e) =>
                          setState((p) => ({ ...p, vbi5d3n: { ...p.vbi5d3n, [key]: e.target.checked } }))
                        }
                      />
                      <span>
                        <strong>{item.code}:</strong> {tr(item.label_ca, item.label_es)}
                      </span>
                    </label>
                  );
                })}
                <label className="flex items-start gap-2 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={state.vbi5d3n.extRotTestPositive}
                    onChange={(e) =>
                      setState((p) => ({ ...p, vbi5d3n: { ...p.vbi5d3n, extRotTestPositive: e.target.checked } }))
                    }
                  />
                  <span>
                    {tr(
                      cervicalSchema.filter_0.vbi_5d_3n.extension_rotation_test.label_ca,
                      cervicalSchema.filter_0.vbi_5d_3n.extension_rotation_test.label_es
                    )}
                  </span>
                </label>
              </div>
              <p className="mt-2 text-[11px] text-rose-900/90">
                {tr(
                  cervicalSchema.filter_0.vbi_5d_3n.extension_rotation_test.note_ca,
                  cervicalSchema.filter_0.vbi_5d_3n.extension_rotation_test.note_es
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div className="mb-2 font-extrabold text-[#003B5C]">
                  {tr('Mielopatia cervical (via llarga)', 'Mielopatía cervical (vía larga)')}
                </div>
                <div className="space-y-1.5">
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={state.myelopathy.acuteOnsetOrSphincter}
                      onChange={(e) =>
                        setState((p) => ({ ...p, myelopathy: { ...p.myelopathy, acuteOnsetOrSphincter: e.target.checked } }))
                      }
                    />
                    <span className="font-semibold text-red-800">
                      {tr('Inici sobtat / trastorns esfinterians (Urgències)', 'Inicio súbito / trastornos esfinterianos (Urgencias)')}
                    </span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={state.myelopathy.subacuteSymptomsOrSigns}
                      onChange={(e) =>
                        setState((p) => ({ ...p, myelopathy: { ...p.myelopathy, subacuteSymptomsOrSigns: e.target.checked } }))
                      }
                    />
                    <span>
                      {tr('Maldestresa fina / caminar sobre cotó / curs subagut (COT Pref.)', 'Torpeza fina / caminar sobre algodón / curso subagudo (COT Pref.)')}
                    </span>
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div className="mb-2 font-extrabold text-[#003B5C]">
                  {tr('Inestabilitat cervical superior (~0,6%)', 'Inestabilidad cervical superior (~0,6%)')}
                </div>
                <div className="space-y-1.5">
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={state.upperInstability.riskFactorPresent}
                      onChange={(e) =>
                        setState((p) => ({ ...p, upperInstability: { ...p.upperInstability, riskFactorPresent: e.target.checked } }))
                      }
                    />
                    <span>{tr('Factor risc (AR, EA, Down, Marfan, trauma)', 'Factor riesgo (AR, EA, Down, Marfan, trauma)')}</span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={state.upperInstability.transverseLigamentPositive}
                      onChange={(e) =>
                        setState((p) => ({
                          ...p,
                          upperInstability: { ...p.upperInstability, transverseLigamentPositive: e.target.checked },
                        }))
                      }
                    />
                    <span>{tr('Anterior Shear (+) (Sn 65%, Sp 99%)', 'Anterior Shear (+) (Sn 65%, Sp 99%)')}</span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={state.upperInstability.acuteSevere}
                      onChange={(e) =>
                        setState((p) => ({ ...p, upperInstability: { ...p.upperInstability, acuteSevere: e.target.checked } }))
                      }
                    />
                    <span className="font-semibold text-red-800">{tr('Inestabilitat aguda greu', 'Inestabilidad aguda grave')}</span>
                  </label>
                </div>
              </div>
            </div>
          </AccordionSection>

          {/* Acordeón 2: Filtro 1A */}
          <AccordionSection
            index={2}
            title={tr('Patró del Dolor i Cribratge Inflamatori (Filtre 1A)', 'Patrón del Dolor y Cribado Inflamatorio (Filtro 1A)')}
            subtitle={tr('Mecànic vs. ASAS/Braun, localització, irritabilitat i painDETECT (-1..38)', 'Mecánico vs. ASAS/Braun, localización, irritabilidad y painDETECT (-1..38)')}
            badge={`EVA ${state.eva}/10 · ASAS ${ev.asasCount}/7`}
            isOpen={openAccordion === 2}
            onToggle={() => handleToggle(2)}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-xs font-bold text-slate-700">
                {tr('Localització', 'Localización')}
                <select
                  value={state.painLocation}
                  onChange={(e) =>
                    setState((p) => ({ ...p, painLocation: e.target.value as CervicalState['painLocation'] }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  <option value="axial">{tr('Axial cervical', 'Axial cervical')}</option>
                  <option value="scapular">{tr('Periescapular', 'Periescapular')}</option>
                  <option value="radicular_arm">{tr('Irradiat a braç', 'Irradiado a brazo')}</option>
                  <option value="cervicogenic_headache">{tr('Cefalea cervicogènica', 'Cefalea cervicogénica')}</option>
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-700">
                {tr(`EVA actual: ${state.eva}/10`, `EVA actual: ${state.eva}/10`)}
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={state.eva}
                  onChange={(e) => setState((p) => ({ ...p, eva: Number(e.target.value) }))}
                  className="clinical-slider mt-2.5 w-full"
                />
              </label>
              <label className="mt-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={state.highIrritability}
                  onChange={(e) => setState((p) => ({ ...p, highIrritability: e.target.checked }))}
                />
                <span>{tr('Alta irritabilitat (48 h)', 'Alta irritabilidad (48 h)')}</span>
              </label>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-950">
                  {tr('Criteris inflamatoris axials ASAS / Braun (≥ 3–4 → Reumatologia)', 'Criterios inflamatorios axiales ASAS / Braun (≥ 3–4 → Reumatología)')}
                </span>
                <span className="font-mono text-xs font-extrabold text-amber-900">{ev.asasCount}/7</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                {cervicalSchema.asas_braun_criteria.items.map((item) => {
                  const keyMap: Record<string, keyof CervicalState['asasCriteria']> = {
                    age_lt_45: 'ageLt45',
                    insidious_onset: 'insidiousOnset',
                    morning_stiffness_gt_30: 'morningStiffnessGt30',
                    second_half_night_pain: 'secondHalfNightPain',
                    improves_exercise_not_rest: 'improvesExerciseNotRest',
                    nsaid_response_48h: 'nsaidResponse48h',
                    extraarticular_or_hla: 'extraarticularOrHla',
                  };
                  const k = keyMap[item.id];
                  return (
                    <label key={item.id} className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={state.asasCriteria[k]}
                        onChange={(e) =>
                          setState((p) => ({ ...p, asasCriteria: { ...p.asasCriteria, [k]: e.target.checked } }))
                        }
                      />
                      <span>{tr(item.label_ca, item.label_es)}</span>
                    </label>
                  );
                })}
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={state.vsgPcrElevated}
                    onChange={(e) => setState((p) => ({ ...p, vsgPcrElevated: e.target.checked }))}
                  />
                  <span>{tr('VSG / PCR elevats', 'VSG / PCR elevados')}</span>
                </label>
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={state.hlaB27Positive}
                    onChange={(e) => setState((p) => ({ ...p, hlaB27Positive: e.target.checked }))}
                  />
                  <span>HLA-B27 (+)</span>
                </label>
              </div>
            </div>

            {/* Selector interactivo painDETECT (-1..38) */}
            <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs font-extrabold text-[#003B5C]">
                  <input
                    type="checkbox"
                    checked={state.painDetect.enabled}
                    onChange={(e) =>
                      setState((p) => ({ ...p, painDetect: { ...p.painDetect, enabled: e.target.checked } }))
                    }
                  />
                  <span>
                    painDETECT (Freynhagen 2006 · {ev.painDetect.total} pts · {tr(ev.painDetect.labelCa, ev.painDetect.labelEs)})
                  </span>
                </label>
                <span className="font-mono text-[10px] text-slate-600">
                  Sn {(painDetectData.reference.validation_paper.sensitivity * 100).toFixed(0)}% · Sp{' '}
                  {(painDetectData.reference.validation_paper.specificity * 100).toFixed(0)}% · VPP{' '}
                  {(painDetectData.reference.validation_paper.ppv * 100).toFixed(0)}%
                </span>
              </div>
              {state.painDetect.enabled && (
                <div className="space-y-2.5 text-xs">
                  {painDetectData.sensory_items.map((item, idx) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2">
                      <span className="max-w-md text-[11px] font-medium text-slate-700">
                        {item.id}. {tr(item.text_ca, item.text_es)}
                      </span>
                      <select
                        value={state.painDetect.sensoryItems7[idx]}
                        onChange={(e) => {
                          const next = [...state.painDetect.sensoryItems7] as CervicalState['painDetect']['sensoryItems7'];
                          next[idx] = Number(e.target.value);
                          setState((p) => ({ ...p, painDetect: { ...p.painDetect, sensoryItems7: next } }));
                        }}
                        className="rounded border border-slate-300 px-2 py-1 text-[11px]"
                      >
                        {painDetectData.sensory_scale_options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {tr(opt.label_ca, opt.label_es)}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label className="block rounded-lg bg-white p-2 text-[11px] font-bold">
                      {tr('Patró temporal (-1 / 0 / +1)', 'Patrón temporal (-1 / 0 / +1)')}
                      <select
                        value={state.painDetect.courseScore}
                        onChange={(e) =>
                          setState((p) => ({
                            ...p,
                            painDetect: { ...p.painDetect, courseScore: Number(e.target.value) as -1 | 0 | 1 },
                          }))
                        }
                        className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-[11px] font-normal"
                      >
                        <option value={0}>{tr('Persistent amb lleugeres fluctuacions (0)', 'Persistente con ligeras fluctuaciones (0)')}</option>
                        <option value={-1}>{tr('Persistent amb atacs (-1)', 'Persistente con ataques (-1)')}</option>
                        <option value={1}>{tr('Atacs amb o sense dolor entre ells (+1)', 'Ataques con o sin dolor entre ellos (+1)')}</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-2 rounded-lg bg-white p-2 text-[11px] font-bold">
                      <input
                        type="checkbox"
                        checked={state.painDetect.radiates}
                        onChange={(e) =>
                          setState((p) => ({ ...p, painDetect: { ...p.painDetect, radiates: e.target.checked } }))
                        }
                      />
                      <span>{tr('Dolor irradiat a altres zones (+2 pts)', 'Dolor irradiado a otras zonas (+2 pts)')}</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </AccordionSection>

          {/* Acordeón 3: Filtro 1B */}
          <AccordionSection
            index={3}
            title={tr('Exploració, Wainner i Diagnòstic Diferencial (Filtre 1B)', 'Exploración, Wainner y Diagnóstico Diferencial (Filtro 1B)')}
            subtitle={tr('AROM, Wainner, Arm Squeeze, Davidson, Valsalva, C5–T1, via llarga i DDx', 'AROM, Wainner, Arm Squeeze, Davidson, Valsalva, C5–T1, vía larga y DDx')}
            badge={`Wainner ${ev.wainner.positiveCount}/4 · NPTF ${ev.nptfGrade}`}
            isOpen={openAccordion === 3}
            onToggle={() => handleToggle(3)}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-xs font-bold text-slate-700">
                {tr('Rotació ipsilateral (°)', 'Rotación ipsilateral (°)')}
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={state.aromRotationIpsiDeg ?? ''}
                  onChange={(e) => {
                    const deg = e.target.value === '' ? null : Number(e.target.value);
                    setState((p) => ({
                      ...p,
                      aromRotationIpsiDeg: deg,
                      wainner: { ...p.wainner, rotIpsiLt60: deg !== null && deg < 60 },
                    }));
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                />
                {state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60 && (
                  <span className="mt-0.5 block text-[10px] font-bold text-amber-800">
                    {tr('Alerta: rotació < 60° (criteri Wainner)', 'Alerta: rotación < 60° (criterio Wainner)')}
                  </span>
                )}
              </label>
              <label className="block text-xs font-bold text-slate-700">
                {tr('MRC mínim C5–T1', 'MRC mínimo C5–T1')}
                <select
                  value={state.mrcMin}
                  onChange={(e) => setState((p) => ({ ...p, mrcMin: Number(e.target.value) as CervicalState['mrcMin'] }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                >
                  {[5, 4, 3, 2, 1, 0].map((v) => (
                    <option key={v} value={v}>
                      {v}/5
                    </option>
                  ))}
                </select>
              </label>
              <div className="space-y-1.5 pt-1 text-xs">
                <label className="flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={state.radiatingPain}
                    onChange={(e) => setState((p) => ({ ...p, radiatingPain: e.target.checked }))}
                  />
                  <span>{tr('Dolor irradiat a EESS', 'Dolor irradiado a EESS')}</span>
                </label>
                <label className="flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={state.neuroDeficitC5T1}
                    onChange={(e) => setState((p) => ({ ...p, neuroDeficitC5T1: e.target.checked }))}
                  />
                  <span>{tr('Dèficit neurològic C5–T1', 'Déficit neurológico C5–T1')}</span>
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#003B5C]">
                  {tr(cervicalSchema.clinical_tests.wainner_cluster.title_ca, cervicalSchema.clinical_tests.wainner_cluster.title_es)}
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#0066A1]">
                  {ev.wainner.positiveCount}/4{ev.wainner.lrPlus ? ` · LR+ ${ev.wainner.lrPlus}` : ''}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                {cervicalSchema.clinical_tests.wainner_cluster.items.map((item) => {
                  const keyMap: Record<string, keyof CervicalState['wainner']> = {
                    ultt1: 'ultt1',
                    rot_ipsi_lt_60: 'rotIpsiLt60',
                    distraction: 'distraction',
                    spurling_stepped: 'spurlingStepped',
                  };
                  const k = keyMap[item.id];
                  return (
                    <label key={item.id} className="rounded-lg bg-white p-2">
                      <div className="flex items-start gap-2 font-bold text-slate-800">
                        <input
                          type="checkbox"
                          checked={state.wainner[k]}
                          onChange={(e) =>
                            setState((p) => ({ ...p, wainner: { ...p.wainner, [k]: e.target.checked } }))
                          }
                        />
                        <span>{tr(item.label_ca, item.label_es)}</span>
                      </div>
                      <div className="ml-5 text-[10px] text-slate-500">{item.metrics}</div>
                    </label>
                  );
                })}
              </div>
              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-950">
                {tr(cervicalSchema.clinical_tests.wainner_cluster.warning_ca, cervicalSchema.clinical_tests.wainner_cluster.warning_es)}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
              <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-2">
                <input
                  type="checkbox"
                  checked={state.armSqueezePositive}
                  onChange={(e) => setState((p) => ({ ...p, armSqueezePositive: e.target.checked }))}
                />
                <span>
                  <strong>Arm Squeeze (+)</strong>
                  <span className="block text-[10px] text-slate-500">Gumina 2013 · Sn 96% / Sp 91–100%</span>
                </span>
              </label>
              <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-2">
                <input
                  type="checkbox"
                  checked={state.shoulderAbductionRelief}
                  onChange={(e) => setState((p) => ({ ...p, shoulderAbductionRelief: e.target.checked }))}
                />
                <span>
                  <strong>Davidson (+)</strong>
                  <span className="block text-[10px] text-slate-500">Sn 17% / Sp 75–92%</span>
                </span>
              </label>
              <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-2">
                <input
                  type="checkbox"
                  checked={state.valsalvaPositive}
                  onChange={(e) => setState((p) => ({ ...p, valsalvaPositive: e.target.checked }))}
                />
                <span>
                  <strong>Valsalva (+)</strong>
                  <span className="block text-[10px] text-slate-500">Sn 22% · {tr('alta esp.', 'alta esp.')}</span>
                </span>
              </label>
            </div>

            {/* Signos de vía larga & AE */}
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              {(['hoffman', 'babinski', 'ankleClonus', 'lhermitte'] as const).map((k) => (
                <label key={k} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold">
                  <input
                    type="checkbox"
                    checked={state.myelopathy[k]}
                    onChange={(e) => setState((p) => ({ ...p, myelopathy: { ...p.myelopathy, [k]: e.target.checked } }))}
                  />
                  <span className="capitalize">{k === 'ankleClonus' ? 'Clonus' : k}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:grid-cols-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={state.progressiveMotorDeficit} onChange={(e) => setState((p) => ({ ...p, progressiveMotorDeficit: e.target.checked }))} />
                <span>{tr('Dèficit motor progressiu (<6–8 setm.)', 'Déficit motor progresivo (<6–8 sem)')}</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={state.refractoryCervicobrachialgiaMri} onChange={(e) => setState((p) => ({ ...p, refractoryCervicobrachialgiaMri: e.target.checked }))} />
                <span>{tr('Cervicobraquiàlgia >6 setm. + RM concordant', 'Cervicobraquialgia >6 sem + RM concordante')}</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={state.failedWhoStep3} onChange={(e) => setState((p) => ({ ...p, failedWhoStep3: e.target.checked }))} />
                <span>{tr('Refractari 3r escaló OMS', 'Refractario 3.er escalón OMS')}</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={state.priorRhbDone} onChange={(e) => setState((p) => ({ ...p, priorRhbDone: e.target.checked }))} />
                <span>{tr('RHB prèvia completada', 'RHB previa completada')}</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={state.oralIntoleranceOrInterventional} onChange={(e) => setState((p) => ({ ...p, oralIntoleranceOrInterventional: e.target.checked }))} />
                <span>{tr('Intolerància oral / intervencionisme (UD)', 'Intolerancia oral / intervencionismo (UD)')}</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={state.cervicogenicDizzinessActive} onChange={(e) => setState((p) => ({ ...p, cervicogenicDizzinessActive: e.target.checked }))} />
                <span>{tr('Mareig cervicogènic associat', 'Mareo cervicogénico asociado')}</span>
              </label>
            </div>

            <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-950">
              {tr(
                cervicalSchema.clinical_tests.neuro_c5_t1.dermatome_warning_ca,
                cervicalSchema.clinical_tests.neuro_c5_t1.dermatome_warning_es
              )}
            </p>

            <details className="rounded-xl border border-slate-200 bg-white">
              <summary className="cursor-pointer px-3 py-2 text-xs font-extrabold text-[#003B5C]">
                {tr('Matriu de Diagnòstic Diferencial (9 entitats)', 'Matriz de Diagnóstico Diferencial (9 entidades)')}
              </summary>
              <div className="divide-y divide-slate-100 border-t border-slate-200 text-[11px]">
                {cervicalSchema.differential_diagnosis.map((row) => (
                  <div key={row.id} className="grid grid-cols-1 gap-1 px-3 py-2 sm:grid-cols-[200px_1fr]">
                    <span className="font-bold text-slate-900">{tr(row.entity_ca, row.entity_es)}</span>
                    <span className="text-slate-600">{tr(row.key_clue_ca, row.key_clue_es)}</span>
                  </div>
                ))}
              </div>
            </details>
          </AccordionSection>

          {/* Acordeón 4: Filtro 2 */}
          <AccordionSection
            index={4}
            title={tr('Banderes, PROMs i Codificació (Filtre 2)', 'Banderas, PROMs y Codificación (Filtro 2)')}
            subtitle={tr('Amarilles/azules/negras, Modo Pacient NPQ (/36 vs /32), CIM-10, CIF i CIE-11 CAL-CP', 'Amarillas/azules/negras, Modo Paciente NPQ (/36 vs /32), CIM-10, CIF y CIE-11 CAL-CP')}
            badge={ev.npq.percent !== null ? `NPQ ${ev.npq.percent}%` : 'NPQ NR'}
            isOpen={openAccordion === 4}
            onToggle={() => handleToggle(4)}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <label className="block font-bold">
                {tr('Banderes grogues (0–4)', 'Banderas amarillas (0–4)')}
                <input
                  type="number"
                  min={0}
                  max={4}
                  value={state.yellowFlagsCount}
                  onChange={(e) => setState((p) => ({ ...p, yellowFlagsCount: Math.max(0, Math.min(4, Number(e.target.value) || 0)) }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="block font-bold">
                {tr('Banderes blaves (0–3)', 'Banderas azules (0–3)')}
                <input
                  type="number"
                  min={0}
                  max={3}
                  value={state.blueFlagsCount}
                  onChange={(e) => setState((p) => ({ ...p, blueFlagsCount: Math.max(0, Math.min(3, Number(e.target.value) || 0)) }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="block font-bold">
                {tr('Banderes negres (0–3)', 'Banderas negras (0–3)')}
                <input
                  type="number"
                  min={0}
                  max={3}
                  value={state.blackFlagsCount}
                  onChange={(e) => setState((p) => ({ ...p, blackFlagsCount: Math.max(0, Math.min(3, Number(e.target.value) || 0)) }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5">
                <input type="checkbox" checked={state.activeIt} onChange={(e) => setState((p) => ({ ...p, activeIt: e.target.checked }))} />
                <span>{tr('IT activa', 'IT activa')}</span>
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5">
                <input type="checkbox" checked={state.moodDecompensated} onChange={(e) => setState((p) => ({ ...p, moodDecompensated: e.target.checked }))} />
                <span>{tr('Ànim descompensat / PHQ-9 alt', 'Ánimo descompensado / PHQ-9 alto')}</span>
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5">
                <input type="checkbox" checked={state.floorTestAutonomous} onChange={(e) => setState((p) => ({ ...p, floorTestAutonomous: e.target.checked }))} />
                <span>{tr('Prova de sòl autònoma', 'Prueba de suelo autónoma')}</span>
              </label>
            </div>

            {/* Modo Paciente NPQ */}
            <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[#003B5C]">
                    NPQ (Northwick Park) —{' '}
                    {ev.npq.percent !== null
                      ? `${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore} · CIF ${ev.npq.cifQualifier})`
                      : tr('incomplet', 'incompleto')}
                  </div>
                  <p className="text-[11px] text-slate-600">
                    {tr(ev.npq.interpretationCa, ev.npq.interpretationEs)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#003B5C] shadow-2xs">
                    <input
                      type="checkbox"
                      checked={state.npqDrives}
                      onChange={(e) => setState((p) => ({ ...p, npqDrives: e.target.checked }))}
                    />
                    <span>{state.npqDrives ? tr('Condueix (/36)', 'Conduce (/36)') : tr('No condueix (/32)', 'No conduce (/32)')}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPatientNpq((v) => !v)}
                    className="rounded-lg bg-[#0066A1] px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#003B5C]"
                  >
                    {showPatientNpq ? tr('Ocultar ítems', 'Ocultar ítems') : tr('Mode Pacient NPQ', 'Modo Paciente NPQ')}
                  </button>
                </div>
              </div>

              {showPatientNpq && (
                <div className="mt-3 space-y-2">
                  {cervicalSchema.npq_questionnaire.items.map((item, idx) => {
                    const disabled = Boolean(item.optional_driving && !state.npqDrives);
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2 text-xs ${disabled ? 'opacity-45' : ''}`}
                      >
                        <span className="font-semibold text-slate-800">{tr(item.ca, item.es)}</span>
                        <select
                          disabled={disabled}
                          value={state.npqItems[idx] ?? 0}
                          onChange={(e) => {
                            const next = [...state.npqItems];
                            next[idx] = Number(e.target.value);
                            setState((p) => ({ ...p, npqItems: next }));
                          }}
                          className="rounded border border-slate-300 px-2 py-1 text-[11px]"
                        >
                          {cervicalSchema.npq_questionnaire.scale_labels.map((s) => (
                            <option key={s.value} value={s.value}>
                              {tr(s.ca, s.es)}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <label className="block font-bold">
                Barthel
                <input type="number" min={0} max={100} value={state.barthel} onChange={(e) => setState((p) => ({ ...p, barthel: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono" />
              </label>
              <label className="block font-bold">
                EQ-5D-5L máx.
                <select value={state.eq5dMaxLevel} onChange={(e) => setState((p) => ({ ...p, eq5dMaxLevel: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 }))} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block font-bold">
                EQ-VAS
                <input type="number" min={0} max={100} value={state.eq5dVas} onChange={(e) => setState((p) => ({ ...p, eq5dVas: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono" />
              </label>
              <label className="block font-bold">
                CIF d máx.
                <select value={state.cifActivitiesMax} onChange={(e) => setState((p) => ({ ...p, cifActivitiesMax: Number(e.target.value) as 0 | 1 | 2 | 3 | 4 }))} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono">
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      .{n}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <label className="block font-bold">
                CIM-10
                <select
                  value={state.cim10}
                  onChange={(e) => setState((p) => ({ ...p, cim10: e.target.value as CervicalCim10 }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                >
                  {cervicalSchema.cim10_options.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {tr(opt.label_ca, opt.label_es)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-col justify-end gap-1.5">
                <label className="flex items-center gap-2 font-bold">
                  <input type="checkbox" checked={state.hasSpondylosis} onChange={(e) => setState((p) => ({ ...p, hasSpondylosis: e.target.checked }))} />
                  <span>{tr('Espondilosi clínica/RX (MG30.31)', 'Espondilosis clínica/RX (MG30.31)')}</span>
                </label>
                <label className="flex items-center gap-2 font-bold">
                  <input type="checkbox" checked={state.headacheOrOrofacialPrimary} onChange={(e) => setState((p) => ({ ...p, headacheOrOrofacialPrimary: e.target.checked }))} />
                  <span>{tr('Cefalea / orofacial (excloure CAL-CP → ICHD-3/ICOP)', 'Cefalea / orofacial (excluir CAL-CP → ICHD-3/ICOP)')}</span>
                </label>
              </div>
            </div>

            {/* CIE-11 CAL-CP si > 3 meses */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 text-xs">
              <div className="mb-1.5 font-extrabold text-indigo-950">
                CIE-11 CAL-CP ({state.durationWeeks > 12 ? tr('ACTIU > 3 mesos', 'ACTIVO > 3 meses') : tr('No actiu ≤ 12 setm.', 'No activo ≤ 12 sem')})
              </div>
              {ev.calCpExcludedHeadache ? (
                <p className="text-[11px] text-indigo-900">
                  {tr(
                    cie11Data.prerequisites.exclusions.headache_or_orofacial.note_ca,
                    cie11Data.prerequisites.exclusions.headache_or_orofacial.note_es
                  )}
                </p>
              ) : ev.calCpActive ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label className="font-bold">
                      Distress (NRS 0–10): {state.calCpDistress}
                      <input type="range" min={0} max={10} value={state.calCpDistress} onChange={(e) => setState((p) => ({ ...p, calCpDistress: Number(e.target.value) }))} className="clinical-slider mt-1 w-full" />
                    </label>
                    <label className="font-bold">
                      {tr('Interferència (NRS 0–10)', 'Interferencia (NRS 0–10)')}: {state.calCpInterference}
                      <input type="range" min={0} max={10} value={state.calCpInterference} onChange={(e) => setState((p) => ({ ...p, calCpInterference: Number(e.target.value) }))} className="clinical-slider mt-1 w-full" />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ev.cie11Suggestions.map((s) => (
                      <span key={`${s.code}-${s.foundationId ?? ''}`} className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-[11px] font-bold text-indigo-950">
                        {s.code}
                        {s.foundationId ? ` (ID ${s.foundationId})` : ''} — {tr(s.labelCa, s.labelEs)}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-600">
                  {tr(cie11Data.prerequisites.if_not_met.label_ca, cie11Data.prerequisites.if_not_met.label_es)}
                </p>
              )}
            </div>
          </AccordionSection>

          {/* Acordeón 5: Filtro 3 */}
          <AccordionSection
            index={5}
            title={tr('Estratificació, Imatge i Prescripció (Filtre 3)', 'Estratificación, Imagen y Prescripción (Filtro 3)')}
            subtitle={tr('Taula 3 CatSalut (6–19), Choosing Wisely, PDF Canal Salut S02–S07, submòduls i eCAP', 'Taula 3 CatSalut (6–19), Choosing Wisely, PDF Canal Salut S02–S07, submódulos y eCAP')}
            badge={`Taula 3: ${ev.taula3.total}/19`}
            isOpen={openAccordion === 5}
            onToggle={() => handleToggle(5)}
          >
            {/* Taula 3 CatSalut */}
            <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#003B5C]">
                  {tr('Taula 3 CatSalut (6–19 pts)', 'Taula 3 CatSalut (6–19 pts)')}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#0066A1]">
                  {ev.taula3.total}/19 pts
                </span>
              </div>
              <p className="mb-2 text-[10px] text-slate-600">
                {tr(cervicalSchema.taula_3_catsalut.note_ca, cervicalSchema.taula_3_catsalut.note_es)}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                {cervicalSchema.taula_3_catsalut.dimensions.map((dim) => {
                  const key = dim.key as keyof Taula3Input;
                  return (
                    <label key={dim.key} className="block font-bold text-slate-700">
                      {tr(dim.label_ca, dim.label_es)}
                      <select
                        value={state.taula3[key]}
                        onChange={(e) => updateTaula3(key, Number(e.target.value) as Taula3Input[typeof key])}
                        className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-normal"
                      >
                        {dim.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {tr(opt.label_ca, opt.label_es)}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5">
                <input type="checkbox" checked={state.groupCommitment} onChange={(e) => setState((p) => ({ ...p, groupCommitment: e.target.checked }))} />
                <span>{tr('Compromís grupal', 'Compromiso grupal')}</span>
              </label>
              <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5">
                <input type="checkbox" checked={state.priorGroupLast12m} onChange={(e) => setState((p) => ({ ...p, priorGroupLast12m: e.target.checked }))} />
                <span>{tr('Grup <12m', 'Grupo <12m')}</span>
              </label>
              <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5">
                <input type="checkbox" checked={state.failedFisioApicGroup} onChange={(e) => setState((p) => ({ ...p, failedFisioApicGroup: e.target.checked }))} />
                <span>{tr('Fracàs FisioAPiC', 'Fracaso FisioAPiC')}</span>
              </label>
              <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5">
                <input type="checkbox" checked={state.relapsePostSr3m} onChange={(e) => setState((p) => ({ ...p, relapsePostSr3m: e.target.checked }))} />
                <span>{tr('Recaiguda ≥3m post-SR', 'Recaída ≥3m post-SR')}</span>
              </label>
            </div>

            {/* Choosing Wisely + Guion nocebo-free */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className={`rounded-xl border p-3 text-xs ${ev.imagingAdvice.blockedRoutineImage ? 'border-emerald-300 bg-emerald-50/70' : 'border-amber-300 bg-amber-50/70'}`}>
                <div className="font-extrabold text-slate-900">{tr(ev.imagingAdvice.labelCa, ev.imagingAdvice.labelEs)}</div>
                <p className="mt-1 text-[11px] text-slate-700">{tr(ev.imagingAdvice.detailCa, ev.imagingAdvice.detailEs)}</p>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs">
                <div className="font-extrabold text-[#003B5C]">
                  {tr(cervicalSchema.communication_script_nocebo_free.title_ca, cervicalSchema.communication_script_nocebo_free.title_es)}
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] text-slate-700">
                  {(isCa
                    ? cervicalSchema.communication_script_nocebo_free.points_ca
                    : cervicalSchema.communication_script_nocebo_free.points_es
                  ).map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Semáforo 24–48 h */}
            <div className={`rounded-xl border p-3 text-xs ${trafficColorClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold">
                  {tr('Semàfor del Dolor 24–48 h', 'Semáforo del Dolor 24–48 h')}: {ev.trafficLight.color}
                </span>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <label className="flex items-center gap-1">
                    EVA:
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={state.trafficLightInput.evaDuring}
                      onChange={(e) =>
                        setState((p) => ({
                          ...p,
                          trafficLightInput: { ...p.trafficLightInput, evaDuring: Math.max(0, Math.min(10, Number(e.target.value) || 0)) },
                        }))
                      }
                      className="w-12 rounded border border-current/30 bg-white px-1 py-0.5 font-mono text-slate-900"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={state.trafficLightInput.returnedToBaselineWithin24h}
                      onChange={(e) =>
                        setState((p) => ({
                          ...p,
                          trafficLightInput: { ...p.trafficLightInput, returnedToBaselineWithin24h: e.target.checked },
                        }))
                      }
                    />
                    <span>≤{ev.trafficLight.baselineWindowHours}h</span>
                  </label>
                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={state.trafficLightInput.extraMorningStiffnessOrSwelling}
                      onChange={(e) =>
                        setState((p) => ({
                          ...p,
                          trafficLightInput: { ...p.trafficLightInput, extraMorningStiffnessOrSwelling: e.target.checked },
                        }))
                      }
                    />
                    <span>{tr('+rigidesa', '+rigidez')}</span>
                  </label>
                </div>
              </div>
              <p className="mt-1 text-[11px]">{tr(ev.trafficLight.actionCa, ev.trafficLight.actionEs)}</p>
            </div>

            {/* Prescriptor PDF Canal Salut S02–S07 */}
            <div className="space-y-2.5 rounded-xl border-2 border-[#0066A1] bg-[#E6F2FA]/60 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-extrabold text-[#003B5C]">
                    {tr('Prescriptor PDF Canal Salut Cervical (S02–S07)', 'Prescriptor PDF Canal Salut Cervical (S02–S07)')}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {tr(`Suggerit: ${ev.recommendedSessionId} · Portada ICS + pdf-lib + QR fallback`, `Sugerido: ${ev.recommendedSessionId} · Portada ICS + pdf-lib + QR fallback`)}
                  </div>
                </div>
                <select
                  value={activeSessionId}
                  onChange={(e) => setState((p) => ({ ...p, selectedSessionId: e.target.value as CervicalSessionId }))}
                  className="rounded-lg border border-[#0066A1] bg-white px-2.5 py-1.5 font-bold text-[#003B5C]"
                >
                  {CANAL_SALUT_CERVICAL_CATALOG.sessions.map((s) => (
                    <option key={s.level_id} value={s.level_id}>
                      {s.session_code} · {tr(s.level_badge_ca, s.level_badge_es)} (RPE {s.rpe_target})
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-slate-700">{tr(activeSession.focus_ca, activeSession.focus_es)}</p>
              <input
                type="text"
                value={state.clinicianNote}
                onChange={(e) => setState((p) => ({ ...p, clinicianNote: e.target.value }))}
                placeholder={tr('Nota personalitzada a la portada PDF...', 'Nota personalizada en la portada PDF...')}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={pdfBusy || ev.blockedImmediately}
                  onClick={() => void handleBuildPdf()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066A1] px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-[#003B5C] disabled:opacity-50"
                >
                  {pdfBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  <span>{tr('Generar Pack PDF Imprimible', 'Generar Pack PDF Imprimible')}</span>
                </button>
                <a
                  href={activeSession.pdf_raw_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0066A1] bg-white px-3 py-2 text-xs font-bold text-[#0066A1] hover:bg-[#F4F8FB]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{activeSession.file}</span>
                </a>
                <a
                  href={CERVICAL_OFFICIAL_PORTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Canal Salut</span>
                </a>
              </div>
              {pdfStatus && <div className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800">{pdfStatus}</div>}
              {pdfWarning && <div className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-950">{pdfWarning}</div>}
            </div>

            {/* Activadores de Submódulos */}
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setOpenSubmodule((s) => (s === 'radic' ? null : 'radic'))}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${openSubmodule === 'radic' ? 'border-[#0066A1] bg-[#0066A1] text-white' : 'border-slate-300 bg-white text-slate-700'}`}
                >
                  {tr('Submòdul Radiculopatia (Thoomes)', 'Submódulo Radiculopatía (Thoomes)')}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenSubmodule((s) => (s === 'dizziness' ? null : 'dizziness'))}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${openSubmodule === 'dizziness' ? 'border-[#0066A1] bg-[#0066A1] text-white' : 'border-slate-300 bg-white text-slate-700'}`}
                >
                  {tr('Submòdul Mareig Cervicogènic', 'Submódulo Mareo Cervicogénico')}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenSubmodule((s) => (s === 'crisis' ? null : 'crisis'))}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${openSubmodule === 'crisis' ? 'border-[#0066A1] bg-[#0066A1] text-white' : 'border-slate-300 bg-white text-slate-700'}`}
                >
                  {tr('Pauta de crisi + Alta SEFID', 'Pauta de crisis + Alta SEFID')}
                </button>
              </div>
              {openSubmodule === 'radic' && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-[11px] space-y-1.5">
                  <div className="font-extrabold text-[#003B5C]">{tr(cervicalSchema.submodules.radiculopathy_thoomes.title_ca, cervicalSchema.submodules.radiculopathy_thoomes.title_es)}</div>
                  <p>{tr(cervicalSchema.submodules.radiculopathy_thoomes.acute_ca, cervicalSchema.submodules.radiculopathy_thoomes.acute_es)}</p>
                  <p>{tr(cervicalSchema.submodules.radiculopathy_thoomes.subacute_chronic_ca, cervicalSchema.submodules.radiculopathy_thoomes.subacute_chronic_es)}</p>
                  <div className="rounded-lg border border-red-300 bg-red-50 p-2 font-bold text-red-900">
                    {tr('Bloqueig «No Fer»:', 'Bloqueo «No Hacer»:')}
                    <ul className="mt-1 list-disc pl-4">
                      {(isCa ? cervicalSchema.submodules.radiculopathy_thoomes.do_not_do_ca : cervicalSchema.submodules.radiculopathy_thoomes.do_not_do_es).map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
              {openSubmodule === 'dizziness' && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-3 text-[11px] space-y-1.5">
                  <div className="font-extrabold text-[#003B5C]">{tr(cervicalSchema.submodules.cervicogenic_dizziness.title_ca, cervicalSchema.submodules.cervicogenic_dizziness.title_es)}</div>
                  <ul className="list-disc space-y-1 pl-4">
                    {cervicalSchema.submodules.cervicogenic_dizziness.phases.map((ph) => (
                      <li key={ph.phase}>{tr(ph.ca, ph.es)}</li>
                    ))}
                  </ul>
                  <p className="rounded-lg border border-amber-300 bg-amber-50 p-2 font-bold text-amber-950">
                    {tr(cervicalSchema.submodules.cervicogenic_dizziness.stop_alert_ca, cervicalSchema.submodules.cervicogenic_dizziness.stop_alert_es)}
                  </p>
                </div>
              )}
              {openSubmodule === 'crisis' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-[11px] space-y-1.5">
                  <p className="font-bold text-emerald-950">{tr(cervicalSchema.hybrid_model_3_pillars.crisis_protocol_ca, cervicalSchema.hybrid_model_3_pillars.crisis_protocol_es)}</p>
                  <p>{tr(cervicalSchema.discharge_criteria_sefid.ca, cervicalSchema.discharge_criteria_sefid.es)}</p>
                </div>
              )}
            </div>

            {/* Exportación eCAP / SOAP */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#003B5C]">
                  {tr('Exportació eCAP / SOAP', 'Exportación eCAP / SOAP')}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyEcap()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0066A1] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#003B5C]"
                >
                  {copiedEcap ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedEcap ? tr('Copiat', 'Copiado') : tr('Copiar', 'Copiar')}</span>
                </button>
              </div>
              <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-[10px] leading-relaxed text-slate-800">
                {ecapText}
              </pre>
            </div>
          </AccordionSection>
        </div>

        {/* Panel derecho sticky: Dictamen en vivo */}
        <aside className="space-y-3 lg:sticky lg:top-20 lg:self-start">
          <div className={`rounded-2xl border-2 p-4 shadow-sm ${destStyle}`}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider">
                {ev.blockedImmediately ? (
                  <ShieldAlert className="h-4 w-4" />
                ) : ev.destination === 'FISIOAPIC' ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                {tr(`Filtre ${ev.filterReached}`, `Filtro ${ev.filterReached}`)}
              </span>
              <span className="rounded-md bg-white/80 px-2 py-0.5 font-mono text-[10px] font-extrabold">{ev.ecapCode}</span>
            </div>
            <div className="text-sm font-extrabold leading-snug">{tr(ev.titleCa, ev.titleEs)}</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px]">
              {(isCa ? ev.reasonsCa : ev.reasonsEs).map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            {ev.manipulationContraindicated && (
              <div className="mt-2.5 rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white">
                {tr('CONTRAINDICACIÓ ABSOLUTA DE MANIPULACIÓ CERVICAL', 'CONTRAINDICACIÓN ABSOLUTA DE MANIPULACIÓN CERVICAL')}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#CBDCEB] bg-white p-4 shadow-2xs space-y-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-[#003B5C]">
              <Activity className="h-4 w-4 text-[#0066A1]" />
              <span>{tr('Resum en viu', 'Resumen en vivo')}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg bg-[#F4F8FB] p-2">
                <span className="text-slate-500">NPQ</span>
                <div className="font-mono font-extrabold text-[#003B5C]">
                  {ev.npq.percent !== null ? `${ev.npq.percent}% (${ev.npq.cifQualifier})` : 'NR'}
                </div>
              </div>
              <div className="rounded-lg bg-[#F4F8FB] p-2">
                <span className="text-slate-500">Wainner</span>
                <div className="font-mono font-extrabold text-[#003B5C]">
                  {ev.wainner.positiveCount}/4{ev.wainner.lrPlus ? ` · ${ev.wainner.lrPlus}` : ''}
                </div>
              </div>
              <div className="rounded-lg bg-[#F4F8FB] p-2">
                <span className="text-slate-500">painDETECT</span>
                <div className="font-mono font-extrabold text-[#003B5C]">{ev.painDetect.total} pts</div>
              </div>
              <div className="rounded-lg bg-[#F4F8FB] p-2">
                <span className="text-slate-500">Taula 3</span>
                <div className="font-mono font-extrabold text-[#003B5C]">{ev.taula3.total}/19 pts</div>
              </div>
              <div className="rounded-lg bg-[#F4F8FB] p-2">
                <span className="text-slate-500">NPTF / AP</span>
                <div className="font-mono font-extrabold text-[#003B5C]">
                  {ev.nptfGrade} · {ev.apPattern}
                </div>
              </div>
              <div className="rounded-lg bg-[#F4F8FB] p-2">
                <span className="text-slate-500">{tr('Canal Salut', 'Canal Salut')}</span>
                <div className="font-mono font-extrabold text-[#003B5C]">{activeSession.session_code}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyEcap()}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0066A1] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#003B5C]"
            >
              {copiedEcap ? <Check className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              <span>{copiedEcap ? tr('eCAP / SOAP copiat', 'eCAP / SOAP copiado') : tr('Copiar eCAP / SOAP', 'Copiar eCAP / SOAP')}</span>
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default CervicalModule;
