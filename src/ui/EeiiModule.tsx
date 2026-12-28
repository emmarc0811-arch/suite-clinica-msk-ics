/* Módulo clínico Extremidad Inferior (EEII v1.0.0 — ICS · APiC / CatSalut): selector Rodilla | Cadera | Mixto, 5 acordeones colapsados por defecto, WOMAC 0–96, badges de evidencia, BSA 2026, PDF Canal Salut S02–S07 y eCAP/SOAP. */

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
import sharedSchema from '../data/eeii/eeii.shared.schema.json';
import kneeSchema from '../data/eeii/knee.schema.json';
import hipSchema from '../data/eeii/hip.schema.json';
import painDetectData from '../data/shared/paindetect.json';
import {
  CANAL_SALUT_EEII_CATALOG,
  EEII_OFFICIAL_PORTAL_URL,
} from '../exercises/canalSalutCatalog';
import {
  buildEeiiEcapText,
  createInitialEeiiState,
  evaluateEeii,
  type EeiiCim10,
  type EeiiEvaluation,
  type EeiiJointMode,
  type EeiiLang,
  type EeiiSessionId,
  type EeiiState,
} from '../engine/eeiiEngine';
import type { Taula3Input } from '../engine/cervicalEngine';
import { E as useLang } from '../engine/i18n';
import { $t as IcsLogo, en as LanguageToggle } from './shared/BrandAndHeader';

export interface EeiiModuleProps {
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
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) current = candidate;
    else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function generateEeiiPdfPack(
  state: EeiiState,
  ev: EeiiEvaluation,
  lang: EeiiLang
): Promise<{
  pdfBytes: Uint8Array;
  filename: string;
  officialPagesMerged: number;
  fetchWarning: string | null;
}> {
  const isCa = lang === 'ca';
  const sessionId = state.selectedSessionId ?? ev.recommendedSessionId;
  const session =
    CANAL_SALUT_EEII_CATALOG.sessions.find((s) => s.level_id === sessionId) ??
    CANAL_SALUT_EEII_CATALOG.sessions[0];

  const doc = await PDFDocument.create();
  doc.setTitle(toPdfAscii(`${isCa ? 'Prescripcio EEII ICS' : 'Prescripcion EEII ICS'} - ${session.session_code}`));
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
        ? "Prescripcio Personalitzada d'Exercici Terapeutic - Extremitat Inferior (EEII)"
        : 'Prescripcion Personalizada de Ejercicio Terapeutico - Extremidad Inferior (EEII)'
    ),
    { x: 38, y: 794, size: 11.6, font: fontBold, color: white }
  );
  page.drawText(
    toPdfAscii(
      `${isCa ? 'Data' : 'Fecha'}: ${new Date().toLocaleDateString(isCa ? 'ca-ES' : 'es-ES')} | ${
        session.phase
      } | ${session.session_code} | RPE ${session.rpe_target}`
    ),
    { x: 38, y: 776, size: 8.5, font, color: rgb(0.9, 0.96, 1) }
  );

  let y = 742;
  page.drawRectangle({ x: 38, y: y - 48, width: 519.28, height: 48, color: lightBg, borderColor: borderCol, borderWidth: 1 });
  page.drawText(toPdfAscii(isCa ? session.title_ca : session.title_es), {
    x: 48,
    y: y - 16,
    size: 11,
    font: fontBold,
    color: navy,
  });
  const fLines = wrapPdfLines(isCa ? session.focus_ca : session.focus_es, font, 8.5, 498);
  let fy = y - 30;
  for (const ln of fLines.slice(0, 2)) {
    page.drawText(ln, { x: 48, y: fy, size: 8.5, font, color: dark });
    fy -= 10.5;
  }
  y -= 62;

  const blocks = [
    {
      title: isCa ? 'DESTI, CIM-10 I WOMAC' : 'DESTINO, CIM-10 Y WOMAC',
      text: `${isCa ? ev.titleCa : ev.titleEs} | CIM-10: ${state.cim10} | WOMAC: ${ev.womac.rawScore}/96 (${
        ev.womac.percent ?? 'NR'
      }%) | EVA: ${state.eva}/10`,
    },
    {
      title: isCa ? 'SEMAFOR 24-48 H' : 'SEMAFORO 24-48 H',
      text: isCa ? ev.trafficLight.actionCa : ev.trafficLight.actionEs,
    },
    {
      title: isCa ? 'EDUCACIO NOCEBO-FREE' : 'EDUCACION NOCEBO-FREE',
      text: `${
        isCa
          ? sharedSchema.communication_scripts_nocebo_free.cartilage_sponge_ca
          : sharedSchema.communication_scripts_nocebo_free.cartilage_sponge_es
      } ${
        isCa
          ? sharedSchema.communication_scripts_nocebo_free.walk_fractioning_ca
          : sharedSchema.communication_scripts_nocebo_free.walk_fractioning_es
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

  page.drawRectangle({ x: 38, y: y - 78, width: 441.28, height: 78, color: lightBg, borderColor: borderCol, borderWidth: 0.9 });
  page.drawText(
    toPdfAscii(
      isCa
        ? `FITXA OFICIAL CANAL SALUT ANNEXA: ${session.file}`
        : `FICHA OFICIAL CANAL SALUT ANEXA: ${session.file}`
    ),
    { x: 48, y: y - 18, size: 8.3, font: fontBold, color: navy }
  );
  const qLines = wrapPdfLines(
    `${EEII_OFFICIAL_PORTAL_URL} | ${CANAL_SALUT_EEII_CATALOG.source_authority} (CC BY-NC-ND 4.0 · ProET-CFC).`,
    font,
    7.2,
    420
  );
  let qy = y - 32;
  for (const ln of qLines) {
    page.drawText(ln, { x: 48, y: qy, size: 7.2, font, color: slate });
    qy -= 9.5;
  }
  page.drawRectangle({ x: 487.28, y: y - 78, width: 70, height: 78, color: white, borderColor: borderCol, borderWidth: 0.9 });
  try {
    const dataUrl = await QRCode.toDataURL(EEII_OFFICIAL_PORTAL_URL, {
      margin: 1,
      width: 140,
      color: { dark: '#003B5C', light: '#FFFFFF' },
    });
    const base64 = dataUrl.split(',')[1] ?? '';
    const bin = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const png = await doc.embedPng(bin);
    page.drawImage(png, { x: 495.28, y: y - 62, width: 54, height: 54 });
  } catch {
    // QR opcional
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
    ? `Prescripcio_EEII_ICS_${session.session_code}.pdf`
    : `Prescripcion_EEII_ICS_${session.session_code}.pdf`;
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
      {isOpen ? <ChevronUp className="h-4 w-4 shrink-0 text-[#0066A1]" /> : <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />}
    </button>
    {isOpen && <div className="space-y-4 border-t border-[#CBDCEB]/70 p-4">{children}</div>}
  </section>
);

function evidenceBadgeClass(tone: string): string {
  if (tone === 'high') return 'bg-emerald-100 text-emerald-900 border-emerald-300';
  if (tone === 'moderate') return 'bg-sky-100 text-sky-900 border-sky-300';
  if (tone === 'red') return 'bg-red-100 text-red-900 border-red-300';
  return 'bg-amber-100 text-amber-900 border-amber-300';
}

export const EeiiModule: React.FC<EeiiModuleProps> = ({ onGoHome }) => {
  const langCtx = useLang() as { lang: EeiiLang };
  const lang: EeiiLang = langCtx?.lang === 'es' ? 'es' : 'ca';
  const isCa = lang === 'ca';
  const tr = (ca: string, es: string): string => (isCa ? ca : es);

  const [state, setState] = React.useState<EeiiState>(() => createInitialEeiiState('knee'));
  // Los 5 acordeones inician colapsados por defecto
  const [openAccordion, setOpenAccordion] = React.useState<number | null>(null);
  const [showPatientWomac, setShowPatientWomac] = React.useState<boolean>(false);
  const [copiedEcap, setCopiedEcap] = React.useState<boolean>(false);
  const [pdfBusy, setPdfBusy] = React.useState<boolean>(false);
  const [pdfStatus, setPdfStatus] = React.useState<string | null>(null);
  const [pdfWarning, setPdfWarning] = React.useState<string | null>(null);

  const ev = React.useMemo(() => evaluateEeii(state), [state]);
  const ecapText = React.useMemo(() => buildEeiiEcapText(state, ev, lang), [state, ev, lang]);
  const activeSessionId: EeiiSessionId = state.selectedSessionId ?? ev.recommendedSessionId;
  const activeSession =
    CANAL_SALUT_EEII_CATALOG.sessions.find((s) => s.level_id === activeSessionId) ??
    CANAL_SALUT_EEII_CATALOG.sessions[0];

  const handleToggle = (idx: number): void => {
    setOpenAccordion((prev) => (prev === idx ? null : idx));
  };

  const handleJointMode = (mode: EeiiJointMode): void => {
    setState((prev) => ({
      ...prev,
      jointMode: mode,
      cim10:
        mode === 'hip' && (prev.cim10 === 'M17' || prev.cim10 === 'M22')
          ? 'M16'
          : mode === 'knee' && (prev.cim10 === 'M16' || prev.cim10 === 'M70.6')
            ? 'M17'
            : prev.cim10,
    }));
  };

  const handleReset = (): void => {
    setState(createInitialEeiiState(state.jointMode));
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
      const result = await generateEeiiPdfPack(state, ev, lang);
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

  const updateTaula3 = <K extends keyof Taula3Input>(key: K, value: Taula3Input[K]): void => {
    setState((prev) => ({ ...prev, taula3: { ...prev.taula3, [key]: value } }));
  };

  const showKnee = state.jointMode === 'knee' || state.jointMode === 'mixed';
  const showHip = state.jointMode === 'hip' || state.jointMode === 'mixed';

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-slate-900">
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
                  {tr('Extremitat Inferior (EEII)', 'Extremidad Inferior (EEII)')}
                </h1>
                <span className="rounded-full bg-[#E6F2FA] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0066A1]">
                  v1.0.0 · Canal Salut S02–S07
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-600 sm:block">
                {tr(sharedSchema.metadata.title_ca, sharedSchema.metadata.title_es)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tr('Nou pacient', 'Nuevo paciente')}</span>
            </button>
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 lg:px-6">
        {/* Selector superior interno: Rodilla | Cadera / Ingle / Posterior | Mixto */}
        <div
          role="tablist"
          aria-label={tr('Selector articular EEII', 'Selector articular EEII')}
          className="mb-4 flex flex-wrap gap-2 rounded-2xl border border-[#CBDCEB] bg-white p-2 shadow-2xs"
        >
          {(
            [
              { id: 'knee', ca: 'Genoll', es: 'Rodilla' },
              { id: 'hip', ca: 'Maluc / Engonal / Posterior', es: 'Cadera / Ingle / Posterior' },
              { id: 'mixed', ca: 'Mixt (Cribratge creuat)', es: 'Mixto (Cribado cruzado)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={state.jointMode === tab.id}
              onClick={() => handleJointMode(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                state.jointMode === tab.id
                  ? 'bg-[#0066A1] text-white shadow-2xs'
                  : 'bg-[#F4F8FB] text-[#003B5C] hover:bg-[#E6F2FA]'
              }`}
            >
              {tr(tab.ca, tab.es)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* Columna izquierda: 5 acordeones colapsados por defecto */}
          <div className="space-y-3">
            {/* Acordeón 1: Filtro 0 */}
            <AccordionSection
              index={1}
              title={tr('Anamnesi RPS i Seguretat (Filtre 0)', 'Anamnesis RPS y Seguridad (Filtro 0)')}
              subtitle={tr('Health Seeking Question, Ottawa, Wells, SONK/SIFK i exclusions FisioAPiC', 'Health Seeking Question, Ottawa, Wells, SONK/SIFK y exclusiones FisioAPiC')}
              badge={ev.filterReached === 0 ? tr('BLOQUEIG', 'BLOQUEO') : `${state.durationWeeks} ${tr('setm.', 'sem')}`}
              isOpen={openAccordion === 1}
              onToggle={() => handleToggle(1)}
            >
              <label className="block text-xs font-bold text-slate-700">
                {tr('RPS · Health Seeking Question (escolta inicial sense interrompre)', 'RPS · Health Seeking Question (escucha inicial sin interrumpir)')}
                <input
                  type="text"
                  value={state.healthSeekingQuestion}
                  onChange={(e) => setState((p) => ({ ...p, healthSeekingQuestion: e.target.value }))}
                  placeholder={tr('Què espera resoldre avui?', '¿Qué espera resolver hoy?')}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-normal"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <label className="font-bold">
                  {tr('Edat', 'Edad')}
                  <input type="number" min={0} max={120} value={state.age} onChange={(e) => setState((p) => ({ ...p, age: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
                </label>
                <label className="font-bold">
                  {tr('Evolució (setm.)', 'Evolución (sem)')}
                  <input type="number" min={0} max={520} value={state.durationWeeks} onChange={(e) => setState((p) => ({ ...p, durationWeeks: Math.max(0, Number(e.target.value) || 0) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
                </label>
                <label className="font-bold">
                  {tr('Episodis/any', 'Episodios/año')}
                  <input type="number" min={1} max={20} value={state.episodesPerYear} onChange={(e) => setState((p) => ({ ...p, episodesPerYear: Math.max(1, Number(e.target.value) || 1) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
                </label>
                <label className="mt-4 flex items-center gap-1.5 rounded border border-amber-200 bg-amber-50 px-2 py-1.5 font-bold">
                  <input type="checkbox" checked={state.traumaMechanism} onChange={(e) => setState((p) => ({ ...p, traumaMechanism: e.target.checked }))} />
                  <span>{tr('Trauma', 'Trauma')}</span>
                </label>
              </div>

              <div className="rounded-xl border border-red-200 bg-red-50/60 p-3 space-y-1.5 text-xs">
                <div className="font-extrabold text-red-900">{tr('Banderes vermelles (bloqueig immediat)', 'Banderas rojas (bloqueo inmediato)')}</div>
                <label className="flex items-start gap-2"><input type="checkbox" checked={state.redFlags.septicArthritis} onChange={(e) => setState((p) => ({ ...p, redFlags: { ...p.redFlags, septicArthritis: e.target.checked } }))} /><span>{tr(sharedSchema.filter_0.red_flags[0].label_ca, sharedSchema.filter_0.red_flags[0].label_es)}</span></label>
                <label className="flex items-start gap-2"><input type="checkbox" checked={state.redFlags.vascularDvtIschemia} onChange={(e) => setState((p) => ({ ...p, redFlags: { ...p.redFlags, vascularDvtIschemia: e.target.checked } }))} /><span>{tr(sharedSchema.filter_0.red_flags[2].label_ca, sharedSchema.filter_0.red_flags[2].label_es)}</span></label>
                <label className="flex items-start gap-2"><input type="checkbox" checked={state.redFlags.neuroCaudaEquina} onChange={(e) => setState((p) => ({ ...p, redFlags: { ...p.redFlags, neuroCaudaEquina: e.target.checked } }))} /><span>{tr(sharedSchema.filter_0.red_flags[3].label_ca, sharedSchema.filter_0.red_flags[3].label_es)}</span></label>
                <label className="flex items-start gap-2"><input type="checkbox" checked={state.redFlags.sonkSifkAvascularStress} onChange={(e) => setState((p) => ({ ...p, redFlags: { ...p.redFlags, sonkSifkAvascularStress: e.target.checked } }))} /><span>{tr(sharedSchema.filter_0.red_flags[4].label_ca, sharedSchema.filter_0.red_flags[4].label_es)}</span></label>
                <label className="flex items-start gap-2"><input type="checkbox" checked={state.redFlags.neoplasiaBoneTumor} onChange={(e) => setState((p) => ({ ...p, redFlags: { ...p.redFlags, neoplasiaBoneTumor: e.target.checked } }))} /><span>{tr(sharedSchema.filter_0.red_flags[5].label_ca, sharedSchema.filter_0.red_flags[5].label_es)}</span></label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                  <div className="font-extrabold text-[#003B5C]">Ottawa Knee Rules ({ev.ottawaPositive ? '+' : '-'})</div>
                  {(
                    [
                      ['age55WithTrauma', sharedSchema.filter_0.ottawa_knee_rules[0]],
                      ['isolatedPatella', sharedSchema.filter_0.ottawa_knee_rules[1]],
                      ['fibularHead', sharedSchema.filter_0.ottawa_knee_rules[2]],
                      ['cannotFlex90', sharedSchema.filter_0.ottawa_knee_rules[3]],
                      ['cannotWalk4Steps', sharedSchema.filter_0.ottawa_knee_rules[4]],
                    ] as const
                  ).map(([k, item]) => (
                    <label key={k} className="flex items-start gap-2">
                      <input type="checkbox" checked={state.ottawa[k]} onChange={(e) => setState((p) => ({ ...p, ottawa: { ...p.ottawa, [k]: e.target.checked } }))} />
                      <span>{tr(item.label_ca, item.label_es)}</span>
                    </label>
                  ))}
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                  <div className="font-extrabold text-[#003B5C]">Wells / Isquèmia ({ev.wellsPositive ? '+' : '-'})</div>
                  {(
                    [
                      ['calfSwelling3cm', sharedSchema.filter_0.wells_dvt_triggers[0]],
                      ['warmthErythemaDeepPain', sharedSchema.filter_0.wells_dvt_triggers[1]],
                      ['immobilizationSurgeryCancer', sharedSchema.filter_0.wells_dvt_triggers[2]],
                      ['distalColdNoPulse', sharedSchema.filter_0.wells_dvt_triggers[3]],
                    ] as const
                  ).map(([k, item]) => (
                    <label key={k} className="flex items-start gap-2">
                      <input type="checkbox" checked={state.wells[k]} onChange={(e) => setState((p) => ({ ...p, wells: { ...p.wells, [k]: e.target.checked } }))} />
                      <span>{tr(item.label_ca, item.label_es)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs">
                <div className="mb-1.5 font-extrabold text-amber-950">{tr('Exclusions de cartera FisioAPiC', 'Exclusiones de cartera FisioAPiC')}</div>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {(
                    [
                      ['traumaAcuteOrSequelae', sharedSchema.filter_0.fisioapic_exclusions[0]],
                      ['activeEffusionWarmth', sharedSchema.filter_0.fisioapic_exclusions[1]],
                      ['trueMeniscalLock', sharedSchema.filter_0.fisioapic_exclusions[2]],
                      ['acutePrepatellarBursitis', sharedSchema.filter_0.fisioapic_exclusions[3]],
                      ['recentProsthesisZ96', sharedSchema.filter_0.fisioapic_exclusions[4]],
                      ['mriBoneEdemaMeniscalLigCondro4', sharedSchema.filter_0.fisioapic_exclusions[5]],
                      ['inflammatoryArthropathy', sharedSchema.filter_0.fisioapic_exclusions[6]],
                    ] as const
                  ).map(([k, item]) => (
                    <label key={k} className="flex items-start gap-2">
                      <input type="checkbox" checked={state.exclusions[k]} onChange={(e) => setState((p) => ({ ...p, exclusions: { ...p.exclusions, [k]: e.target.checked } }))} />
                      <span>{tr(item.label_ca, item.label_es)}</span>
                    </label>
                  ))}
                </div>
              </div>
            </AccordionSection>

            {/* Acordeón 2: Filtro 1A */}
            <AccordionSection
              index={2}
              title={tr('Patró 24 h i Fenotipat (Filtre 1A)', 'Patrón 24 h y Fenotipado (Filtro 1A)')}
              subtitle={tr('Rigidesa ≤30 vs >45–60 min, dolor nocturn, ASAS i painDETECT', 'Rigidez ≤30 vs >45–60 min, dolor nocturno, ASAS y painDETECT')}
              badge={`EVA ${state.eva}/10 · NICE ${ev.niceNg226Met ? '+' : '-'}`}
              isOpen={openAccordion === 2}
              onToggle={() => handleToggle(2)}
            >
              <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                <label className="font-bold">
                  {tr(`EVA actual: ${state.eva}/10`, `EVA actual: ${state.eva}/10`)}
                  <input type="range" min={0} max={10} value={state.eva} onChange={(e) => setState((p) => ({ ...p, eva: Number(e.target.value) }))} className="clinical-slider mt-2 w-full" />
                </label>
                <label className="font-bold">
                  {tr('Rigidesa matinal (min)', 'Rigidez matutina (min)')}
                  <input type="number" min={0} max={240} value={state.morningStiffnessMin} onChange={(e) => setState((p) => ({ ...p, morningStiffnessMin: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
                </label>
                <label className="font-bold">
                  ASAS (0–5)
                  <input type="number" min={0} max={5} value={state.asasCount} onChange={(e) => setState((p) => ({ ...p, asasCount: Math.max(0, Math.min(5, Number(e.target.value) || 0)) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
                </label>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-bold">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.activityRelatedJointPain} onChange={(e) => setState((p) => ({ ...p, activityRelatedJointPain: e.target.checked }))} /><span>{tr('Dolor amb activitat', 'Dolor con actividad')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.crepitusOrBonyEnlargement} onChange={(e) => setState((p) => ({ ...p, crepitusOrBonyEnlargement: e.target.checked }))} /><span>{tr('Crepitació / malalineació', 'Crepitación / malalineación')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.highIrritability} onChange={(e) => setState((p) => ({ ...p, highIrritability: e.target.checked }))} /><span>{tr('Alta irritabilitat', 'Alta irritabilidad')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.microcrystallineOrAutoimmune} onChange={(e) => setState((p) => ({ ...p, microcrystallineOrAutoimmune: e.target.checked }))} /><span>{tr('Microcristal·lina / autoimmune', 'Microcristalina / autoinmune')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.anteriorKneePain} onChange={(e) => setState((p) => ({ ...p, anteriorKneePain: e.target.checked }))} /><span>{tr('Dolor anterior genoll', 'Dolor anterior rodilla')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.posteriorHipPain} onChange={(e) => setState((p) => ({ ...p, posteriorHipPain: e.target.checked }))} /><span>{tr('Dolor posterior maluc/gluti', 'Dolor posterior cadera/glúteo')}</span></label>
              </div>
              <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3 text-xs">
                <label className="flex items-center gap-2 font-extrabold text-[#003B5C]">
                  <input type="checkbox" checked={state.painDetect.enabled} onChange={(e) => setState((p) => ({ ...p, painDetect: { ...p.painDetect, enabled: e.target.checked } }))} />
                  <span>painDETECT ({ev.painDetect.total} pts · {tr(ev.painDetect.labelCa, ev.painDetect.labelEs)})</span>
                </label>
                {state.painDetect.enabled && (
                  <div className="mt-2 space-y-1.5">
                    {painDetectData.sensory_items.map((item, idx) => (
                      <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-white p-1.5 text-[11px]">
                        <span>{item.id}. {tr(item.text_ca, item.text_es)}</span>
                        <select
                          value={state.painDetect.sensoryItems7[idx]}
                          onChange={(e) => {
                            const next = [...state.painDetect.sensoryItems7] as EeiiState['painDetect']['sensoryItems7'];
                            next[idx] = Number(e.target.value);
                            setState((p) => ({ ...p, painDetect: { ...p.painDetect, sensoryItems7: next } }));
                          }}
                          className="rounded border border-slate-300 px-1.5 py-0.5"
                        >
                          {painDetectData.sensory_scale_options.map((o) => (
                            <option key={o.value} value={o.value}>{tr(o.label_ca, o.label_es)}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </AccordionSection>

            {/* Acordeón 3: Filtro 1B — Capas y Clústers */}
            <AccordionSection
              index={3}
              title={tr('Exploració per Capes i Clústers (Filtre 1B)', 'Exploración por Capas y Clústers (Filtro 1B)')}
              subtitle={tr('Capes 1–4 filtrades per articulació, badges d’evidència i DDx', 'Capas 1–4 filtradas por articulación, badges de evidencia y DDx')}
              badge={state.jointMode.toUpperCase()}
              isOpen={openAccordion === 3}
              onToggle={() => handleToggle(3)}
            >
              {(ev.crossScreenHipForKnee || ev.crossScreenLumbarLaslettForHip) && (
                <div className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-2 text-[11px] font-bold text-sky-950">
                  {ev.crossScreenHipForKnee && tr('Cribratge creuat: valorar maluc (FADDIR/FABER) en dolor anterior de genoll. ', 'Cribado cruzado: valorar cadera (FADDIR/FABER) en dolor anterior de rodilla. ')}
                  {ev.crossScreenLumbarLaslettForHip && tr('Cribratge creuat: valorar lumbar L4–S1 i clúster Laslett SIJ en dolor posterior.', 'Cribado cruzado: valorar lumbar L4–S1 y clúster Laslett SIJ en dolor posterior.')}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <label className="font-bold">MRC mín.
                  <select value={state.mrcMin} onChange={(e) => setState((p) => ({ ...p, mrcMin: Number(e.target.value) as EeiiState['mrcMin'] }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono">
                    {[5, 4, 3, 2, 1, 0].map((v) => <option key={v} value={v}>{v}/5</option>)}
                  </select>
                </label>
                {showKnee && (
                  <label className="font-bold">{tr('Flex. genoll (°)', 'Flex. rodilla (°)')}
                    <input type="number" min={0} max={160} value={state.kneeFlexionDeg} onChange={(e) => setState((p) => ({ ...p, kneeFlexionDeg: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
                  </label>
                )}
                {showHip && (
                  <label className="font-bold">{tr('Flex. maluc (°)', 'Flex. cadera (°)')}
                    <input type="number" min={0} max={150} value={state.hipFlexionDeg} onChange={(e) => setState((p) => ({ ...p, hipFlexionDeg: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
                  </label>
                )}
                {showHip && (
                  <label className="font-bold">Copenhagen (0–10)
                    <input type="number" min={0} max={10} value={state.copenhagenSqueezeScore ?? ''} onChange={(e) => setState((p) => ({ ...p, copenhagenSqueezeScore: e.target.value === '' ? null : Number(e.target.value) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" />
                  </label>
                )}
              </div>

              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.instabilityOrGivingWay} onChange={(e) => setState((p) => ({ ...p, instabilityOrGivingWay: e.target.checked }))} /><span>{tr('Inestabilitat / fallades', 'Inestabilidad / fallos')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.frankTrendelenburg} onChange={(e) => setState((p) => ({ ...p, frankTrendelenburg: e.target.checked }))} /><span>Trendelenburg</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.oaGrade34SurgicalOrInjection} onChange={(e) => setState((p) => ({ ...p, oaGrade34SurgicalOrInjection: e.target.checked }))} /><span>{tr('OA III–IV quirúrgica/infiltrable', 'OA III–IV quirúrgica/infiltrable')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.severeCoxarthrosisOrYoung} onChange={(e) => setState((p) => ({ ...p, severeCoxarthrosisOrYoung: e.target.checked }))} /><span>{tr('Coxartrosi severa / jove', 'Coxartrosis severa / joven')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.failedWhoStep3} onChange={(e) => setState((p) => ({ ...p, failedWhoStep3: e.target.checked }))} /><span>{tr('Refractari 3r escaló OMS', 'Refractario 3.er escalón OMS')}</span></label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.verySevereAbvdOrInvalidatingIt} onChange={(e) => setState((p) => ({ ...p, verySevereAbvdOrInvalidatingIt: e.target.checked }))} /><span>{tr('ABVD molt greu / IT invalidant', 'ABVD muy grave / IT invalidante')}</span></label>
              </div>

              {showKnee && (
                <div className="space-y-2 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3 text-[11px]">
                  <div className="text-xs font-extrabold text-[#003B5C]">{tr('Rodilla — Capes 1–4 i Clústers amb badges', 'Rodilla — Capas 1–4 y Clústers con badges')}</div>
                  <ul className="list-disc space-y-0.5 pl-4 text-slate-700">
                    {kneeSchema.layering_concept.map((l) => <li key={l.layer}>{tr(l.ca, l.es)}</li>)}
                  </ul>
                  <div className="space-y-1.5">
                    {kneeSchema.tests_and_clusters.map((t) => (
                      <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2">
                        <div>
                          <span className="font-bold text-slate-900">{t.entity}:</span> {tr(t.name_ca, t.name_es)}
                          <span className="ml-1.5 font-mono text-[10px] text-slate-500">{t.metrics}</span>
                        </div>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${evidenceBadgeClass(t.badge_tone)}`}>
                          {tr(t.badge_ca, t.badge_es)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showHip && (
                <div className="space-y-2 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3 text-[11px]">
                  <div className="text-xs font-extrabold text-[#003B5C]">{tr('Maluc / Engonal / Posterior — Capes 1–4 i Clústers', 'Cadera / Ingle / Posterior — Capas 1–4 y Clústers')}</div>
                  <ul className="list-disc space-y-0.5 pl-4 text-slate-700">
                    {hipSchema.layering_concept.map((l) => <li key={l.layer}>{tr(l.ca, l.es)}</li>)}
                  </ul>
                  <div className="space-y-1.5">
                    {hipSchema.tests_and_clusters.map((t) => (
                      <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2">
                        <div>
                          <span className="font-bold text-slate-900">{t.entity}:</span> {tr(t.name_ca, t.name_es)}
                          <span className="ml-1.5 font-mono text-[10px] text-slate-500">{t.metrics}</span>
                        </div>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${evidenceBadgeClass(t.badge_tone)}`}>
                          {tr(t.badge_ca, t.badge_es)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </AccordionSection>

            {/* Acordeón 4: Filtro 2 */}
            <AccordionSection
              index={4}
              title={tr('Banderes, PROMs i Codificació (Filtre 2)', 'Banderas, PROMs y Codificación (Filtro 2)')}
              subtitle={tr('Mode Pacient WOMAC (0–96), opcionals, CIM-10, CIF i CIE-11 CAL-CP', 'Modo Paciente WOMAC (0–96), opcionales, CIM-10, CIF y CIE-11 CAL-CP')}
              badge={`WOMAC ${ev.womac.rawScore}/96`}
              isOpen={openAccordion === 4}
              onToggle={() => handleToggle(4)}
            >
              <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-[#003B5C]">
                      WOMAC {ev.womac.rawScore}/96 ({ev.womac.percent ?? '—'}% · CIF {ev.womac.cifQualifier ?? 'NR'})
                    </div>
                    <p className="text-[11px] text-slate-600">{tr(ev.womac.interpretationCa, ev.womac.interpretationEs)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPatientWomac((v) => !v)}
                    className="rounded-lg bg-[#0066A1] px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#003B5C]"
                  >
                    {showPatientWomac ? tr('Ocultar 24 ítems', 'Ocultar 24 ítems') : tr('Mode Pacient WOMAC', 'Modo Paciente WOMAC')}
                  </button>
                </div>
                {showPatientWomac && (
                  <div className="mt-3 max-h-80 space-y-1.5 overflow-auto pr-1">
                    {sharedSchema.womac_questionnaire.items.map((item, idx) => (
                      <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-white p-1.5 text-[11px]">
                        <span>{tr(item.ca, item.es)}</span>
                        <select
                          value={state.womacItems[idx] ?? 0}
                          onChange={(e) => {
                            const next = [...state.womacItems];
                            next[idx] = Number(e.target.value);
                            setState((p) => ({ ...p, womacItems: next }));
                          }}
                          className="rounded border border-slate-300 px-1.5 py-0.5"
                        >
                          {sharedSchema.womac_questionnaire.scale_labels.map((s) => (
                            <option key={s.value} value={s.value}>{tr(s.ca, s.es)}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <label className="font-bold">Barthel<input type="number" min={0} max={100} value={state.barthel} onChange={(e) => setState((p) => ({ ...p, barthel: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" /></label>
                <label className="font-bold">EQ-5D máx.<select value={state.eq5dMaxLevel} onChange={(e) => setState((p) => ({ ...p, eq5dMaxLevel: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono">{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
                <label className="font-bold">EQ-VAS<input type="number" min={0} max={100} value={state.eq5dVas} onChange={(e) => setState((p) => ({ ...p, eq5dVas: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-mono" /></label>
                <label className="mt-4 flex items-center gap-1.5 font-bold"><input type="checkbox" checked={state.floorTestAutonomous} onChange={(e) => setState((p) => ({ ...p, floorTestAutonomous: e.target.checked }))} /><span>{tr('Sòl autònom', 'Suelo autónomo')}</span></label>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                {(['akpsKujala', 'koos', 'hoos', 'oarsiCoreSet', 'psfs', 'tsk11', 'pseq'] as const).map((k) => (
                  <label key={k} className="font-bold text-slate-600 uppercase">
                    {k}
                    <input
                      type="text"
                      value={state.optionalProms[k]}
                      onChange={(e) => setState((p) => ({ ...p, optionalProms: { ...p.optionalProms, [k]: e.target.value } }))}
                      placeholder={tr('Opc.', 'Opc.')}
                      className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 font-mono text-[11px] font-normal"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <label className="font-bold">CIM-10
                  <select value={state.cim10} onChange={(e) => setState((p) => ({ ...p, cim10: e.target.value as EeiiCim10 }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5">
                    {sharedSchema.cim10_options.map((o) => <option key={o.code} value={o.code}>{tr(o.label_ca, o.label_es)}</option>)}
                  </select>
                </label>
                <div className="flex flex-wrap items-end gap-3 font-bold">
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.hasOsteoarthritis} onChange={(e) => setState((p) => ({ ...p, hasOsteoarthritis: e.target.checked }))} /><span>OA (MG30.31)</span></label>
                  <label>Distress: {state.calCpDistress}<input type="range" min={0} max={10} value={state.calCpDistress} onChange={(e) => setState((p) => ({ ...p, calCpDistress: Number(e.target.value) }))} className="clinical-slider ml-1 w-16" /></label>
                  <label>Int.: {state.calCpInterference}<input type="range" min={0} max={10} value={state.calCpInterference} onChange={(e) => setState((p) => ({ ...p, calCpInterference: Number(e.target.value) }))} className="clinical-slider ml-1 w-16" /></label>
                </div>
              </div>

              {ev.calCpActive && ev.cie11Suggestions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 p-2.5 text-[11px]">
                  {ev.cie11Suggestions.map((s) => (
                    <span key={`${s.code}-${s.foundationId ?? ''}`} className="rounded-lg border border-indigo-200 bg-white px-2 py-1 font-bold text-indigo-950">
                      {s.code}{s.foundationId ? ` (ID ${s.foundationId})` : ''} — {tr(s.labelCa, s.labelEs)}
                    </span>
                  ))}
                </div>
              )}
            </AccordionSection>

            {/* Acordeón 5: Filtro 3 */}
            <AccordionSection
              index={5}
              title={tr('Estratificació, Imatge i Prescripció (Filtre 3)', 'Estratificación, Imagen y Prescripción (Filtro 3)')}
              subtitle={tr('Taula 3, Choosing Wisely (3 danys), BSA 2026, PDF Canal Salut S02–S07 i eCAP', 'Taula 3, Choosing Wisely (3 daños), BSA 2026, PDF Canal Salut S02–S07 y eCAP')}
              badge={`Taula 3: ${ev.taula3.total}/19`}
              isOpen={openAccordion === 5}
              onToggle={() => handleToggle(5)}
            >
              <div className="rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3 text-xs">
                <div className="mb-1.5 flex items-center justify-between font-extrabold text-[#003B5C]">
                  <span>Taula 3 CatSalut (6–19 pts)</span>
                  <span className="font-mono text-[#0066A1]">{ev.taula3.total}/19 pts</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {sharedSchema.taula_3_catsalut.dimensions.map((dim) => {
                    const key = dim.key as keyof Taula3Input;
                    return (
                      <label key={dim.key} className="font-bold text-slate-700">
                        {tr(dim.label_ca, dim.label_es)}
                        <select value={state.taula3[key]} onChange={(e) => updateTaula3(key, Number(e.target.value) as Taula3Input[typeof key])} className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-normal">
                          {dim.options.map((o) => <option key={o.value} value={o.value}>{tr(o.label_ca, o.label_es)}</option>)}
                        </select>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Choosing Wisely (3 daños) + BSA 2026 */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-[11px]">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                  <div className="font-extrabold text-emerald-950">{tr('Choosing Wisely — 3 danys de la imatge inapropiada', 'Choosing Wisely — 3 daños de la imagen inapropiada')}</div>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                    {(isCa ? sharedSchema.choosing_wisely_and_bsa.three_harms_ca : sharedSchema.choosing_wisely_and_bsa.three_harms_es).map((h) => <li key={h}>{h}</li>)}
                  </ul>
                </div>
                <div className={`rounded-xl border p-3 ${ev.bsa2026Status.required && !ev.bsa2026Status.complete ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-slate-50'}`}>
                  <div className="font-extrabold text-[#003B5C]">{tr(sharedSchema.choosing_wisely_and_bsa.bsa_2026_hip_cot.label_ca, sharedSchema.choosing_wisely_and_bsa.bsa_2026_hip_cot.label_es)}</div>
                  <div className="mt-1.5 space-y-1">
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.bsa2026.rxPelvisWeightBearing} onChange={(e) => setState((p) => ({ ...p, bsa2026: { ...p.bsa2026, rxPelvisWeightBearing: e.target.checked } }))} /><span>{tr('RX pelvis en càrrega', 'RX pelvis en carga')}</span></label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.bsa2026.rxAxialHip} onChange={(e) => setState((p) => ({ ...p, bsa2026: { ...p.bsa2026, rxAxialHip: e.target.checked } }))} /><span>{tr('RX axial de maluc', 'RX axial de cadera')}</span></label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={state.bsa2026.priorConservativeDone} onChange={(e) => setState((p) => ({ ...p, bsa2026: { ...p.bsa2026, priorConservativeDone: e.target.checked } }))} /><span>{tr('Maneig conservador previ', 'Manejo conservador previo')}</span></label>
                  </div>
                </div>
              </div>

              {/* Guiones nocebo-free por fenotipo */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3 text-[11px] space-y-1">
                <div className="font-extrabold text-[#003B5C]">{tr('Guions nocebo-free i estratègies per fenotip', 'Guiones nocebo-free y estrategias por fenotipo')}</div>
                <p>{tr(sharedSchema.communication_scripts_nocebo_free.cartilage_sponge_ca, sharedSchema.communication_scripts_nocebo_free.cartilage_sponge_es)}</p>
                {showKnee && kneeSchema.phenotype_protocols.slice(0, 3).map((p) => <p key={p.id}><strong>{tr(p.title_ca, p.title_es)}:</strong> {tr(p.detail_ca, p.detail_es)}</p>)}
                {showHip && hipSchema.phenotype_protocols.map((p) => <p key={p.id}><strong>{tr(p.title_ca, p.title_es)}:</strong> {tr(p.detail_ca, p.detail_es)}</p>)}
              </div>

              {/* Prescriptor PDF Canal Salut S02–S07 */}
              <div className="space-y-2.5 rounded-xl border-2 border-[#0066A1] bg-[#E6F2FA]/60 p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-extrabold text-[#003B5C]">{tr('Prescriptor PDF Canal Salut EEII (S02–S07)', 'Prescriptor PDF Canal Salut EEII (S02–S07)')}</div>
                    <div className="text-[11px] text-slate-600">{tr(`Prefix singular · Suggerit: ${ev.recommendedSessionId}`, `Prefijo singular · Sugerido: ${ev.recommendedSessionId}`)}</div>
                  </div>
                  <select value={activeSessionId} onChange={(e) => setState((p) => ({ ...p, selectedSessionId: e.target.value as EeiiSessionId }))} className="rounded-lg border border-[#0066A1] bg-white px-2.5 py-1.5 font-bold text-[#003B5C]">
                    {CANAL_SALUT_EEII_CATALOG.sessions.map((s) => (
                      <option key={s.level_id} value={s.level_id}>{s.session_code} · {tr(s.level_badge_ca, s.level_badge_es)} (RPE {s.rpe_target})</option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] text-slate-700">{activeSession.phase} — {tr(activeSession.focus_ca, activeSession.focus_es)}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" disabled={pdfBusy || ev.blockedImmediately} onClick={() => void handleBuildPdf()} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066A1] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#003B5C] disabled:opacity-50">
                    {pdfBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    <span>{tr('Generar Pack PDF Imprimible', 'Generar Pack PDF Imprimible')}</span>
                  </button>
                  <a href={activeSession.pdf_raw_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-[#0066A1] bg-white px-3 py-2 text-xs font-bold text-[#0066A1]">
                    <FileText className="h-3.5 w-3.5" />
                    <span>{activeSession.file}</span>
                  </a>
                  <a href={EEII_OFFICIAL_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700">
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Canal Salut</span>
                  </a>
                </div>
                {pdfStatus && <div className="rounded bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800">{pdfStatus}</div>}
                {pdfWarning && <div className="rounded bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-950">{pdfWarning}</div>}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#003B5C]">{tr('Exportació eCAP / SOAP', 'Exportación eCAP / SOAP')}</span>
                  <button type="button" onClick={() => void handleCopyEcap()} className="inline-flex items-center gap-1 rounded-lg bg-[#0066A1] px-2.5 py-1 text-[11px] font-bold text-white">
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
                  {ev.blockedImmediately ? <ShieldAlert className="h-4 w-4" /> : ev.destination === 'FISIOAPIC' ? <ShieldCheck className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                  {tr(`Filtre ${ev.filterReached}`, `Filtro ${ev.filterReached}`)}
                </span>
                <span className="rounded-md bg-white/80 px-2 py-0.5 font-mono text-[10px] font-extrabold">{ev.ecapCode}</span>
              </div>
              <div className="text-sm font-extrabold leading-snug">{tr(ev.titleCa, ev.titleEs)}</div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px]">
                {(isCa ? ev.reasonsCa : ev.reasonsEs).map((r) => <li key={r}>{r}</li>)}
              </ul>
              {ev.bsa2026Status.required && !ev.bsa2026Status.complete && (
                <div className="mt-2.5 rounded-lg bg-amber-600 px-2.5 py-1.5 text-[11px] font-bold text-white">
                  {tr(`BSA 2026 pendent: ${ev.bsa2026Status.missingCa.join(', ')}`, `BSA 2026 pendiente: ${ev.bsa2026Status.missingEs.join(', ')}`)}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#CBDCEB] bg-white p-4 shadow-2xs space-y-2.5 text-xs">
              <div className="flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                <Activity className="h-4 w-4 text-[#0066A1]" />
                <span>{tr('Resum en viu EEII', 'Resumen en vivo EEII')}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-[#F4F8FB] p-2"><span className="text-slate-500">WOMAC</span><div className="font-mono font-extrabold text-[#003B5C]">{ev.womac.rawScore}/96 ({ev.womac.cifQualifier ?? 'NR'})</div></div>
                <div className="rounded-lg bg-[#F4F8FB] p-2"><span className="text-slate-500">Taula 3</span><div className="font-mono font-extrabold text-[#003B5C]">{ev.taula3.total}/19 pts</div></div>
                <div className="rounded-lg bg-[#F4F8FB] p-2"><span className="text-slate-500">NICE NG226</span><div className="font-mono font-extrabold text-[#003B5C]">{ev.niceNg226Met ? 'POS' : 'NEG'}</div></div>
                <div className="rounded-lg bg-[#F4F8FB] p-2"><span className="text-slate-500">Canal Salut</span><div className="font-mono font-extrabold text-[#003B5C]">{activeSession.session_code}</div></div>
              </div>
              <button type="button" onClick={() => void handleCopyEcap()} className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0066A1] px-3 py-2 text-xs font-extrabold text-white hover:bg-[#003B5C]">
                {copiedEcap ? <Check className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                <span>{copiedEcap ? tr('eCAP / SOAP copiat', 'eCAP / SOAP copiado') : tr('Copiar eCAP / SOAP', 'Copiar eCAP / SOAP')}</span>
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default EeiiModule;
