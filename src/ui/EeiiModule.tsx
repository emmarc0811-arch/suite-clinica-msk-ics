/* Módulo clínico Extremidad Inferior (EEII v1.0.0 — ICS · APiC / CatSalut) — Molde maestro 4 Niveles (1A–4B),
 * selector limpio Genoll | Maluc + interruptor de dolor concomitant, LiveSummarySidebar en vivo,
 * Vista 2 Informe Completo eCAP, Body Chart EEII, 12 esquemas SVG, modales compartidos, PDF S02–S07 y guarda F5.
 */
import * as React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Flame,
  GlassWater,
  LoaderCircle,
  Printer,
  Route,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import sharedSchema from '../data/eeii/eeii.shared.schema.json';
import kneeSchema from '../data/eeii/knee.schema.json';
import hipSchema from '../data/eeii/hip.schema.json';
import painDetectData from '../data/shared/paindetect.json';
import cie11Data from '../data/shared/cie11_calcp.json';
import { EEII_HELP_CA, EEII_HELP_ES, type EeiiHelpKey } from '../data/eeii/eeiiHelp.ts';
import { EEII_GUIDES } from '../data/eeii/eeiiGuides.ts';
import {
  eeiiBibliography,
  eeiiEducation,
  eeiiReferralTable,
} from '../data/eeii/eeiiEducationAndRefs.ts';
import { EEII_DEMO_CASES, buildDemoEeiiState } from '../data/eeii/eeiiDemoCases.ts';
import {
  CANAL_SALUT_EEII_CATALOG,
  EEII_OFFICIAL_PORTAL_URL,
} from '../exercises/canalSalutCatalog.ts';
import {
  buildEeiiEcapText,
  createInitialEeiiState,
  evaluateEeii,
  type EeiiCim10,
  type EeiiDestination,
  type EeiiEvaluation,
  type EeiiLang,
  type EeiiSessionId,
  type EeiiState,
} from '../engine/eeiiEngine.ts';
import type { Taula3Input } from '../engine/cervicalEngine.ts';
import { E as useLangRaw } from '../engine/i18n';
import { $t as IcsLogo } from './shared/BrandAndHeader';
import {
  clearSessionDraft,
  loadSessionDraft,
  saveSessionDraft,
  useUnsavedSessionGuard,
} from '../engine/useUnsavedSessionGuard.ts';
import {
  AppHeader as LegacyAppHeader,
  ClinicalBodyChart,
  ClinicalModal,
  ExpressCifFilter1D,
  GuideDrawer,
  HelpPopover,
  LiveSummarySidebar,
  ReportViewShell,
  SectionAccordion,
  StratifiedLayout,
  SubAccordion,
  TierBarHeader,
  TierFlowBar,
  type AccordionStatus,
  type BodyChartStroke,
  type CutoffAuditItem,
  type PendingReminderItem,
  type TierDefinition,
} from './shared';

export interface EeiiModuleProps {
  onGoHome?: () => void;
}

interface StrictAppHeaderProps {
  title: string;
  versionBadge: string;
  referralButtonLabel: string;
  demoCases: Array<{ id: string; label: string }>;
  activeDemoId: string;
  onSelectDemoCase: (id: string) => void;
  onOpenGuides: () => void;
  guidesCount: number;
  onOpenEducation: () => void;
  onOpenBibliography: () => void;
  onOpenReferralTable: () => void;
  onNewPatient: () => void;
  onGoHome?: () => void;
}

const AppHeader = LegacyAppHeader as unknown as React.ComponentType<StrictAppHeaderProps>;

function useLangTyped(): { lang: EeiiLang; tr: (ca: string, es: string) => string } {
  return (useLangRaw as unknown as () => { lang: EeiiLang; tr: (ca: string, es: string) => string })();
}

const EEII_DRAFT_KEY = 'ics_msk_draft_eeii_v1';

interface EeiiCifDomains {
  bPain: 0 | 1 | 2 | 3 | 4;
  bMobility: 0 | 1 | 2 | 3 | 4;
  bStrength: 0 | 1 | 2 | 3 | 4;
  sJoint: 0 | 1 | 2 | 3 | 4;
  dWalking: 0 | 1 | 2 | 3 | 4;
  dStairs: 0 | 1 | 2 | 3 | 4;
  dAvdWork: 0 | 1 | 2 | 3 | 4;
  eEnvironment: -4 | -3 | -2 | -1 | 0 | 1 | 2 | 3 | 4;
}

interface EeiiDraftPayload {
  state: EeiiState;
  primaryJoint: 'knee' | 'hip';
  concomitantEnabled: boolean;
  bodyChartStrokes: BodyChartStroke[];
  sdmGoal: string;
  yellowMythsCount: number;
  pinkFlagsCount: number;
  filter0ReviewedNormal: boolean;
  cifDomains: EeiiCifDomains;
  activeDemoId: string;
}

const INITIAL_CIF_DOMAINS: EeiiCifDomains = {
  bPain: 1,
  bMobility: 1,
  bStrength: 0,
  sJoint: 1,
  dWalking: 1,
  dStairs: 1,
  dAvdWork: 1,
  eEnvironment: 0,
};

const EMPTY_DRAFT_SIGNATURE = JSON.stringify({
  state: createInitialEeiiState('knee'),
  primaryJoint: 'knee',
  concomitantEnabled: false,
  bodyChartStrokes: [],
  sdmGoal: '',
  yellowMythsCount: 0,
  pinkFlagsCount: 0,
  filter0ReviewedNormal: false,
  cifDomains: INITIAL_CIF_DOMAINS,
});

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

function getDestinationVisuals(dest: EeiiDestination): { color: string; badge: string } {
  switch (dest) {
    case 'URGENCIES':
      return { color: '#DC2626', badge: 'URG' };
    case 'COT_PREFERENT':
      return { color: '#B45309', badge: 'COT-P' };
    case 'COT_ORDINARIA':
      return { color: '#D97706', badge: 'COT-O' };
    case 'REUMATOLOGIA':
      return { color: '#7C3AED', badge: 'REU' };
    case 'UNITAT_DOLOR':
      return { color: '#9333EA', badge: 'UD' };
    case 'SR':
      return { color: '#D97706', badge: 'SR' };
    case 'EAP':
      return { color: '#0066A1', badge: 'EAP' };
    case 'FISIOAPIC':
      return { color: '#15803D', badge: 'APiC' };
  }
}

function evidenceBadgeClass(tone: string): string {
  switch (tone) {
    case 'high':
      return 'bg-emerald-100 text-emerald-900 border-emerald-200';
    case 'moderate':
      return 'bg-sky-100 text-[#003B5C] border-sky-200';
    case 'red':
      return 'bg-rose-100 text-rose-800 border-rose-300';
    default:
      return 'bg-amber-100 text-amber-900 border-amber-200';
  }
}

function getCifLabel(score: number, isCa: boolean): string {
  switch (score) {
    case 0:
      return isCa ? '.0 Sense problema (0–4%)' : '.0 Sin problema (0–4%)';
    case 1:
      return isCa ? '.1 Lleu (5–24%)' : '.1 Leve (5–24%)';
    case 2:
      return isCa ? '.2 Moderat (25–49%)' : '.2 Moderado (25–49%)';
    case 3:
      return isCa ? '.3 Greu (50–95%) · Trenca APiC' : '.3 Grave (50–95%) · Rompe APiC';
    case 4:
      return isCa ? '.4 Complet (96–100%) · Trenca APiC' : '.4 Completo (96–100%) · Rompe APiC';
    default:
      return `.${score}`;
  }
}

function formatJointMode(mode: EeiiState['jointMode'], isCa: boolean): string {
  if (mode === 'mixed') return isCa ? 'Genoll + Maluc' : 'Rodilla + Cadera';
  if (mode === 'hip') return isCa ? 'Maluc' : 'Cadera';
  return isCa ? 'Genoll' : 'Rodilla';
}

function buildCompactEcap(state: EeiiState, ev: EeiiEvaluation, lang: EeiiLang, sdmGoal: string): string {
  const isCa = lang === 'ca';
  const lines = [
    `[EEII v1.0.0 · ${isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente')}] ${isCa ? ev.titleCa : ev.titleEs}`,
    `CIM-10: ${state.cim10} | ${formatJointMode(state.jointMode, isCa)} | ${state.durationWeeks} ${isCa ? 'setm.' : 'sem'} | EVA ${state.eva}/10`,
    `WOMAC: ${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%) | NICE: ${ev.niceNg226Met ? '+' : '-'} | Ottawa: ${ev.ottawaPositive ? '+' : '-'} | T3: ${ev.taula3.total}/19`,
    `${isCa ? 'Imatge' : 'Imagen'}: ${ev.imagingBlockedRoutine ? (isCa ? 'No rutinària (CW)' : 'No rutinaria (CW)') : isCa ? 'Dirigida' : 'Dirigida'}${ev.bsa2026Status.required ? ` | BSA 2026: ${ev.bsa2026Status.complete ? 'OK' : 'PEND'}` : ''}.`,
  ];
  if (sdmGoal.trim()) lines.push(`SDM: ${sdmGoal.trim()}`);
  return lines.join('\n');
}

function buildVolant7(state: EeiiState, ev: EeiiEvaluation, lang: EeiiLang, sdmGoal: string): string {
  const isCa = lang === 'ca';
  const session =
    CANAL_SALUT_EEII_CATALOG.sessions.find(
      (s) => s.level_id === (state.selectedSessionId ?? ev.recommendedSessionId)
    ) ?? CANAL_SALUT_EEII_CATALOG.sessions[0];
  return [
    isCa ? 'VOLANT 7 DADES — EXTREM. INFERIOR (EEII · ICS)' : 'VOLANTE 7 DATOS — EXTREM. INFERIOR (EEII · ICS)',
    `1. ${isCa ? 'Destí' : 'Destino'}: ${isCa ? ev.titleCa : ev.titleEs} [${ev.ecapCode}]`,
    `2. CIM-10: ${state.cim10} (${formatJointMode(state.jointMode, isCa)})`,
    `3. ${isCa ? 'Cronologia / EVA' : 'Cronología / EVA'}: ${state.durationWeeks} ${isCa ? 'setm.' : 'sem'} · EVA ${state.eva}/10`,
    `4. ${isCa ? 'Seguretat' : 'Seguridad'}: Red Flags=${ev.blockedImmediately ? 'Sí' : 'No'} · Ottawa=${ev.ottawaPositive ? '+' : '-'} · Wells=${ev.wellsPositive ? '+' : '-'}`,
    `5. ${isCa ? 'Escales' : 'Escalas'}: WOMAC ${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%) · EQ-VAS ${state.eq5dVas}/100 · Barthel ${state.barthel} · ${isCa ? 'Sòl' : 'Suelo'} ${state.floorTestAutonomous ? 'Sí' : 'No'}`,
    `6. ${isCa ? 'Exploració' : 'Exploración'}: MRC ${state.mrcMin}/5 · ${isCa ? 'Genoll' : 'Rodilla'} ${state.kneeFlexionDeg}° · ${isCa ? 'Maluc' : 'Cadera'} ${state.hipFlexionDeg}° · ASAS ${state.asasCount}/5`,
    `7. ${isCa ? 'Pla' : 'Plan'}: Canal Salut ${session.session_code} (${session.file})${ev.bsa2026Status.required ? ` · BSA 2026: ${ev.bsa2026Status.complete ? 'OK' : 'PEND'}` : ''}${sdmGoal.trim() ? ` · SDM: ${sdmGoal.trim()}` : ''}`,
  ].join('\n');
}

export const EeiiModule: React.FC<EeiiModuleProps> = ({ onGoHome }) => {
  const { lang, tr } = useLangTyped();
  const isCa = lang === 'ca';

  const initialDraft = React.useMemo(() => loadSessionDraft<EeiiDraftPayload>(EEII_DRAFT_KEY), []);

  const [primaryJoint, setPrimaryJoint] = React.useState<'knee' | 'hip'>(
    () => initialDraft?.primaryJoint ?? 'knee'
  );
  const [concomitantEnabled, setConcomitantEnabled] = React.useState<boolean>(
    () => initialDraft?.concomitantEnabled ?? false
  );
  const [state, setState] = React.useState<EeiiState>(() =>
    initialDraft?.state ? initialDraft.state : createInitialEeiiState('knee')
  );
  const [bodyChartStrokes, setBodyChartStrokes] = React.useState<BodyChartStroke[]>(
    () => initialDraft?.bodyChartStrokes ?? []
  );
  const [sdmGoal, setSdmGoal] = React.useState<string>(() => initialDraft?.sdmGoal ?? '');
  const [yellowMythsCount, setYellowMythsCount] = React.useState<number>(() => initialDraft?.yellowMythsCount ?? 0);
  const [pinkFlagsCount, setPinkFlagsCount] = React.useState<number>(() => initialDraft?.pinkFlagsCount ?? 0);
  const [filter0ReviewedNormal, setFilter0ReviewedNormal] = React.useState<boolean>(
    () => initialDraft?.filter0ReviewedNormal ?? false
  );
  const [cifDomains, setCifDomains] = React.useState<EeiiCifDomains>(
    () => initialDraft?.cifDomains ?? INITIAL_CIF_DOMAINS
  );
  const [activeDemoId, setActiveDemoId] = React.useState<string>(() => initialDraft?.activeDemoId ?? '');

  // Navegación estratificada (arranca colapsado en Vista 1, Nivel 1)
  const [viewMode, setViewMode] = React.useState<'sheet' | 'report'>('sheet');
  const [activeTier, setActiveTier] = React.useState<number>(1);
  const [openSection, setOpenSection] = React.useState<string | null>(null);
  const [openSub, setOpenSub] = React.useState<string | null>(null);
  const [openRfGroup, setOpenRfGroup] = React.useState<string | null>(null);
  const [eeii1cOk, setEeii1cOk] = React.useState<boolean>(false);
  const [eeii2bOk, setEeii2bOk] = React.useState<boolean>(false);
  const [eeii2cOk, setEeii2cOk] = React.useState<boolean>(false);
  const [eeii2dOk, setEeii2dOk] = React.useState<boolean>(false);

  // Modales y cajón de esquemas SVG
  const [guidesOpen, setGuidesOpen] = React.useState<boolean>(false);
  const [initialGuideId, setInitialGuideId] = React.useState<string | null>(null);
  const [eduOpen, setEduOpen] = React.useState<boolean>(false);
  const [refOpen, setRefOpen] = React.useState<boolean>(false);
  const [bibOpen, setBibOpen] = React.useState<boolean>(false);

  // eCAP en vivo
  const [meapFormat, setMeapFormat] = React.useState<'minims' | 'full' | 'volant'>('full');
  const [meapOutputLang, setMeapOutputLang] = React.useState<EeiiLang>(lang);
  const [reportCopied, setReportCopied] = React.useState<boolean>(false);
  const [demoNotice, setDemoNotice] = React.useState<string | null>(null);

  // PDF
  const [pdfBusy, setPdfBusy] = React.useState<boolean>(false);
  const [pdfNotice, setPdfNotice] = React.useState<string | null>(null);
  const [patientModeOpen, setPatientModeOpen] = React.useState<boolean>(false);
  const [patientModeTab, setPatientModeTab] = React.useState<'womac' | 'paindetect' | 'eq5d'>('womac');
  const [patientPrintJob, setPatientPrintJob] = React.useState<{
    scale: 'womac' | 'paindetect' | 'eq5d';
    filled: boolean;
  } | null>(null);
  const [promsTab, setPromsTab] = React.useState<'womac' | 'paindetect' | 'eq5d' | 'optional'>('womac');

  React.useEffect(() => {
    setMeapOutputLang(lang);
    if (activeDemoId) {
      const demo = EEII_DEMO_CASES.find((d) => d.id === activeDemoId);
      if (demo) {
        const otherLang: EeiiLang = lang === 'ca' ? 'es' : 'ca';
        setState((prev) => ({
          ...prev,
          ...(demo.clinicianNoteBi && prev.clinicianNote === demo.clinicianNoteBi[otherLang]
            ? { clinicianNote: demo.clinicianNoteBi[lang] }
            : {}),
          ...(demo.healthSeekingQuestionBi && prev.healthSeekingQuestion === demo.healthSeekingQuestionBi[otherLang]
            ? { healthSeekingQuestion: demo.healthSeekingQuestionBi[lang] }
            : {}),
        }));
      }
    }
  }, [lang, activeDemoId]);

  React.useEffect(() => {
    if (!patientModeOpen) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setPatientModeOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [patientModeOpen]);

  React.useEffect(() => {
    const clearPrint = (): void => setPatientPrintJob(null);
    window.addEventListener('afterprint', clearPrint);
    return () => window.removeEventListener('afterprint', clearPrint);
  }, []);

  const triggerPatientPrint = (scale: 'womac' | 'paindetect' | 'eq5d', filled: boolean): void => {
    setPatientPrintJob({ scale, filled });
    window.setTimeout(() => {
      window.print();
    }, 90);
  };

  const currentSignature = React.useMemo(
    () =>
      JSON.stringify({
        state,
        primaryJoint,
        concomitantEnabled,
        bodyChartStrokes,
        sdmGoal,
        yellowMythsCount,
        pinkFlagsCount,
        filter0ReviewedNormal,
        cifDomains,
      }),
    [state, primaryJoint, concomitantEnabled, bodyChartStrokes, sdmGoal, yellowMythsCount, pinkFlagsCount, filter0ReviewedNormal, cifDomains]
  );

  const isDirty = currentSignature !== EMPTY_DRAFT_SIGNATURE;
  useUnsavedSessionGuard(isDirty);

  React.useEffect(() => {
    if (!isDirty) {
      clearSessionDraft(EEII_DRAFT_KEY);
      return;
    }
    saveSessionDraft<EeiiDraftPayload>(EEII_DRAFT_KEY, {
      state,
      primaryJoint,
      concomitantEnabled,
      bodyChartStrokes,
      sdmGoal,
      yellowMythsCount,
      pinkFlagsCount,
      filter0ReviewedNormal,
      cifDomains,
      activeDemoId,
    });
  }, [isDirty, state, primaryJoint, concomitantEnabled, bodyChartStrokes, sdmGoal, yellowMythsCount, pinkFlagsCount, filter0ReviewedNormal, cifDomains, activeDemoId]);

  const ev = React.useMemo(() => evaluateEeii(state), [state]);
  const visuals = getDestinationVisuals(ev.destination);

  const showKnee = state.jointMode === 'knee' || state.jointMode === 'mixed';
  const showHip = state.jointMode === 'hip' || state.jointMode === 'mixed';

  const selectPrimaryJoint = (joint: 'knee' | 'hip'): void => {
    setPrimaryJoint(joint);
    if (!concomitantEnabled) {
      setState((prev) => ({ ...prev, jointMode: joint }));
    }
  };

  const toggleConcomitant = (enabled: boolean): void => {
    setConcomitantEnabled(enabled);
    setState((prev) => ({ ...prev, jointMode: enabled ? 'mixed' : primaryJoint }));
  };

  const hasAnyFilter0Flag =
    ev.blockedImmediately ||
    ev.ottawaPositive ||
    ev.wellsPositive ||
    Object.values(state.redFlags).some(Boolean) ||
    Object.values(state.exclusions).some(Boolean);

  const activeSessionId: EeiiSessionId = state.selectedSessionId ?? ev.recommendedSessionId;
  const activeSession =
    CANAL_SALUT_EEII_CATALOG.sessions.find((s) => s.level_id === activeSessionId) ??
    CANAL_SALUT_EEII_CATALOG.sessions[0];
  const recommendedSession =
    CANAL_SALUT_EEII_CATALOG.sessions.find((s) => s.level_id === ev.recommendedSessionId) ??
    CANAL_SALUT_EEII_CATALOG.sessions[0];
  const sessionDiffersFromRecommended =
    state.selectedSessionId !== null && state.selectedSessionId !== ev.recommendedSessionId;

  const helpDict = isCa ? EEII_HELP_CA : EEII_HELP_ES;
  const help = (key: EeiiHelpKey): React.ReactNode => <HelpPopover entry={helpDict[key]} />;
  const openGuide = (guideId: string): void => {
    setInitialGuideId(guideId);
    setGuidesOpen(true);
  };

  const openMappedGuide = (guideId: string): void => {
    const map: Record<string, string> = {
      peg3_guide: 'eeii_womac_oarsi_calcp',
      choosing_wisely: 'eeii_bsa_choosing_wisely',
      trajectories_ad: 'eeii_layering_concept',
    };
    openGuide(map[guideId] ?? guideId);
  };

  const toggleSection = (id: string): void => {
    setOpenSection((prev) => (prev === id ? null : id));
    setOpenSub(null);
  };
  const toggleSub = (id: string): void => setOpenSub((prev) => (prev === id ? null : id));

  const jumpTo = (tier: number, sectionId: string): void => {
    setViewMode('sheet');
    setActiveTier(tier);
    setOpenSection(sectionId);
    setOpenSub(null);
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleSelectDemo = (id: string): void => {
    if (!id) return;
    const found = EEII_DEMO_CASES.find((d) => d.id === id);
    if (!found) return;
    const nextState = buildDemoEeiiState(found, lang);
    setState(nextState);
    if (nextState.jointMode === 'mixed') {
      setConcomitantEnabled(true);
      setPrimaryJoint('knee');
    } else {
      setConcomitantEnabled(false);
      setPrimaryJoint(nextState.jointMode);
    }
    setBodyChartStrokes([]);
    setFilter0ReviewedNormal(
      !(
        Object.values(nextState.redFlags).some(Boolean) ||
        Object.values(nextState.exclusions).some(Boolean) ||
        (nextState.traumaMechanism && Object.values(nextState.ottawa).some(Boolean))
      )
    );
    setEeii1cOk(false);
    setEeii2bOk(false);
    setEeii2cOk(false);
    setEeii2dOk(false);
    setOpenRfGroup(null);
    setOpenSub(null);
    setSdmGoal(
      isCa
        ? 'Caminar 30–40 min i pujar escales sense brot posterior > 24 h.'
        : 'Caminar 30–40 min y subir escaleras sin brote posterior > 24 h.'
    );
    setCifDomains({ ...INITIAL_CIF_DOMAINS, dWalking: nextState.cifActivitiesMax });
    setActiveDemoId(id);
    setViewMode('sheet');
    setActiveTier(1);
    setOpenSection(null);
    setDemoNotice(tr(found.summary.ca, found.summary.es));
    window.setTimeout(() => setDemoNotice(null), 6500);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewPatient = (): void => {
    clearSessionDraft(EEII_DRAFT_KEY);
    setPrimaryJoint('knee');
    setConcomitantEnabled(false);
    setState(createInitialEeiiState('knee'));
    setBodyChartStrokes([]);
    setSdmGoal('');
    setYellowMythsCount(0);
    setPinkFlagsCount(0);
    setFilter0ReviewedNormal(false);
    setEeii1cOk(false);
    setEeii2bOk(false);
    setEeii2cOk(false);
    setEeii2dOk(false);
    setOpenRfGroup(null);
    setCifDomains(INITIAL_CIF_DOMAINS);
    setActiveDemoId('');
    setGuidesOpen(false);
    setEduOpen(false);
    setRefOpen(false);
    setBibOpen(false);
    setPdfNotice(null);
    setDemoNotice(null);
    setPatientModeOpen(false);
    setPatientPrintJob(null);
    setViewMode('sheet');
    setActiveTier(1);
    setOpenSection(null);
    setOpenSub(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkFilter0Normal = (): void => {
    const next = !filter0ReviewedNormal;
    setFilter0ReviewedNormal(next);
    if (next) {
      setState((prev) => ({
        ...prev,
        redFlags: {
          septicArthritis: false,
          vascularDvtIschemia: false,
          neuroCaudaEquina: false,
          sonkSifkAvascularStress: false,
          neoplasiaBoneTumor: false,
        },
        ottawa: {
          age55WithTrauma: false,
          isolatedPatella: false,
          fibularHead: false,
          cannotFlex90: false,
          cannotWalk4Steps: false,
        },
        wells: {
          calfSwelling3cm: false,
          warmthErythemaDeepPain: false,
          immobilizationSurgeryCancer: false,
          distalColdNoPulse: false,
        },
        exclusions: {
          traumaAcuteOrSequelae: false,
          activeEffusionWarmth: false,
          trueMeniscalLock: false,
          acutePrepatellarBursitis: false,
          recentProsthesisZ96: false,
          mriBoneEdemaMeniscalLigCondro4: false,
          inflammatoryArthropathy: false,
        },
      }));
    }
  };

  const handleAutoFillCif = (): void => {
    const painD: 0 | 1 | 2 | 3 | 4 = state.eva >= 8 ? 3 : state.eva >= 5 ? 2 : state.eva >= 2 ? 1 : 0;
    const actD: 0 | 1 | 2 | 3 | 4 =
      ev.womac.rawScore >= 48 ? 3 : ev.womac.rawScore >= 24 ? 2 : 1;
    const mobD: 0 | 1 | 2 | 3 | 4 =
      state.kneeFlexionDeg < 90 || state.hipFlexionDeg < 95 ? 3 : 1;
    setCifDomains({
      bPain: painD,
      bMobility: mobD,
      bStrength: state.mrcMin <= 3 ? 3 : state.mrcMin === 4 ? 2 : 0,
      sJoint: state.hasOsteoarthritis ? 2 : 1,
      dWalking: actD,
      dStairs: actD,
      dAvdWork: actD,
      eEnvironment: yellowMythsCount >= 2 ? -2 : pinkFlagsCount >= 1 ? 2 : 0,
    });
    setState((prev) => ({
      ...prev,
      cifActivitiesMax: Math.max(actD, prev.cifActivitiesMax) as 0 | 1 | 2 | 3 | 4,
    }));
  };

  const updateCifDomain = <K extends keyof EeiiCifDomains>(key: K, value: EeiiCifDomains[K]): void => {
    setCifDomains((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'dWalking' || key === 'dStairs' || key === 'dAvdWork') {
        const maxD = Math.max(next.dWalking, next.dStairs, next.dAvdWork) as 0 | 1 | 2 | 3 | 4;
        setState((s) => ({ ...s, cifActivitiesMax: maxD }));
      }
      return next;
    });
  };

  const handleGeneratePdf = async (): Promise<void> => {
    setPdfBusy(true);
    setPdfNotice(null);
    try {
      const result = await generateEeiiPdfPack(state, ev, lang);
      triggerPdfDownload(result.pdfBytes, result.filename);
      setPdfNotice(
        result.fetchWarning ??
          tr(
            `PDF generat (${result.filename}) amb portada ICS + ${result.officialPagesMerged} pàg. oficials Canal Salut.`,
            `PDF generado (${result.filename}) con portada ICS + ${result.officialPagesMerged} pág. oficiales Canal Salut.`
          )
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : tr('Error inesperat', 'Error inesperado');
      setPdfNotice(tr(`No s'ha pogut generar el PDF: ${msg}`, `No se pudo generar el PDF: ${msg}`));
    } finally {
      setPdfBusy(false);
    }
  };

  const fullEcapText = React.useMemo(() => {
    const base = buildEeiiEcapText(state, ev, meapOutputLang);
    if (!sdmGoal.trim()) return base;
    return `${base}\n${meapOutputLang === 'ca' ? 'Objectiu SDM' : 'Objetivo SDM'}: ${sdmGoal.trim()}`;
  }, [state, ev, meapOutputLang, sdmGoal]);

  const liveMeapText = React.useMemo(() => {
    if (meapFormat === 'minims') return buildCompactEcap(state, ev, meapOutputLang, sdmGoal);
    if (meapFormat === 'volant') return buildVolant7(state, ev, meapOutputLang, sdmGoal);
    return fullEcapText;
  }, [meapFormat, state, ev, meapOutputLang, sdmGoal, fullEcapText]);

  const handleCopyFullReport = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(fullEcapText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = fullEcapText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setReportCopied(true);
    window.setTimeout(() => setReportCopied(false), 2000);
  };

  // Auditoría de 8 baremos
  const cutoffAudit: CutoffAuditItem[] = [
    {
      id: 'filter0',
      dimension: tr('Filtre 0 / Ottawa / Wells', 'Filtro 0 / Ottawa / Wells'),
      patientValue: hasAnyFilter0Flag ? tr('ALERTA ACTIVA', 'ALERTA ACTIVA') : filter0ReviewedNormal ? tr('Revisat normal', 'Revisado normal') : tr('Sense marcar', 'Sin marcar'),
      verdictState: hasAnyFilter0Flag ? 'FAIL_LOW' : filter0ReviewedNormal ? 'PASS_LOW' : 'PENDING',
      jumpTier: 1,
      jumpCard: 'eeii_1b',
    },
    {
      id: 'chrono',
      dimension: tr('Cronologia / Trauma', 'Cronología / Trauma'),
      patientValue: `${state.durationWeeks} ${tr('setm.', 'sem')} · T=${state.traumaMechanism ? 'Sí' : 'No'}`,
      verdictState: state.exclusions.traumaAcuteOrSequelae ? 'FAIL_LOW' : state.durationWeeks >= 6 ? 'PASS_LOW' : 'PENDING',
      jumpTier: 1,
      jumpCard: 'eeii_1a',
    },
    {
      id: 'eva',
      dimension: tr('EVA (llindar ≤ 6)', 'EVA (umbral ≤ 6)'),
      patientValue: `${state.eva}/10`,
      verdictState: state.eva > 6 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'eeii_1a',
    },
    {
      id: 'womac',
      dimension: 'WOMAC (0–96)',
      patientValue: `${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%)`,
      verdictState: ev.womac.rawScore >= 36 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 3,
      jumpCard: 'eeii_3a',
    },
    {
      id: 'eq5d',
      dimension: 'EQ-5D-5L / EQ-VAS',
      patientValue: `${tr('Màx.', 'Máx.')} ${state.eq5dMaxLevel} · VAS ${state.eq5dVas}`,
      verdictState: state.eq5dMaxLevel >= 3 || state.eq5dVas < 60 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 3,
      jumpCard: 'eeii_3a',
    },
    {
      id: 'floor_barthel',
      dimension: tr('Sòl / Barthel (≥ 80)', 'Suelo / Barthel (≥ 80)'),
      patientValue: `${state.floorTestAutonomous ? tr('Autònom', 'Autónomo') : tr('No autònom', 'No autónomo')} · B=${state.barthel}`,
      verdictState: !state.floorTestAutonomous || state.barthel < 80 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'eeii_1d',
    },
    {
      id: 'rom_mrc',
      dimension: tr('Flexió / MRC (5/5)', 'Flexión / MRC (5/5)'),
      patientValue: `G=${state.kneeFlexionDeg}° · M=${state.hipFlexionDeg}° · MRC ${state.mrcMin}`,
      verdictState:
        state.mrcMin <= 4 ||
        (showKnee && state.kneeFlexionDeg < 90) ||
        (showHip && state.hipFlexionDeg < 95) ||
        state.frankTrendelenburg
          ? 'FAIL_LOW'
          : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'eeii_1c',
    },
    {
      id: 'taula3_bsa',
      dimension: ev.bsa2026Status.required ? tr('Taula 3 / BSA 2026', 'Tabla 3 / BSA 2026') : tr('Taula 3 CatSalut (6–19)', 'Tabla 3 CatSalut (6–19)'),
      patientValue: ev.bsa2026Status.required
        ? `T3=${ev.taula3.total} · BSA ${ev.bsa2026Status.complete ? 'OK' : 'PEND'}`
        : `${ev.taula3.total}/19`,
      verdictState: ev.taula3.total >= 11 || (ev.bsa2026Status.required && !ev.bsa2026Status.complete) ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 4,
      jumpCard: ev.bsa2026Status.required ? 'eeii_4b' : 'eeii_4a',
    },
  ];

  const pendingReminders: PendingReminderItem[] = [];
  if (!hasAnyFilter0Flag && !filter0ReviewedNormal) {
    pendingReminders.push({ id: 'rem_f0', text: tr('Revisar Filtre 0', 'Revisar Filtro 0'), jumpTier: 1, jumpCard: 'eeii_1b' });
  }
  if (ev.bsa2026Status.required && !ev.bsa2026Status.complete) {
    pendingReminders.push({ id: 'rem_bsa', text: 'BSA 2026', jumpTier: 4, jumpCard: 'eeii_4b' });
  }
  if (!sdmGoal.trim()) {
    pendingReminders.push({ id: 'rem_sdm', text: tr('Objectiu SDM', 'Objetivo SDM'), jumpTier: 3, jumpCard: 'eeii_3b' });
  }

  const passCount = cutoffAudit.filter((c) => c.verdictState === 'PASS_LOW').length;
  const maxD = Math.max(cifDomains.dWalking, cifDomains.dStairs, cifDomains.dAvdWork);

  const s1bStatus: AccordionStatus = hasAnyFilter0Flag ? 'critical' : filter0ReviewedNormal ? 'ok' : 'empty';
  const s1cStatus: AccordionStatus =
    state.mrcMin <= 4 || (showKnee && state.kneeFlexionDeg < 90) || (showHip && state.hipFlexionDeg < 95) || state.frankTrendelenburg
      ? 'warn'
      : 'ok';
  const s1dStatus: AccordionStatus =
    !state.floorTestAutonomous || state.barthel < 80 || state.priorGroupLast12m || state.failedFisioApicGroup || state.relapsePostSr3m || !state.groupCommitment
      ? 'warn'
      : 'ok';

  const tiers: TierDefinition[] = [
    {
      tier: 1,
      title: tr('Cribratge', 'Cribado'),
      subtitle: tr('1A–1D · F0, Ottawa/Wells, CIF', '1A–1D · F0, Ottawa/Wells, CIF'),
      badgeText: hasAnyFilter0Flag ? '!' : 'OK',
      suggestedDot: hasAnyFilter0Flag,
    },
    {
      tier: 2,
      title: 'Clústers',
      subtitle: tr('2A–2D · Genoll, Maluc, DDx', '2A–2D · Rodilla, Cadera, DDx'),
      badgeText: concomitantEnabled ? 'G+M' : primaryJoint === 'knee' ? tr('Gen', 'Rod') : tr('Mal', 'Cad'),
      suggestedDot: state.asasCount >= 4 || ev.crossScreenHipForKnee || ev.crossScreenLumbarLaslettForHip,
    },
    {
      tier: 3,
      title: 'PROMs',
      subtitle: tr('3A–3C · WOMAC, CIM, CAL-CP', '3A–3C · WOMAC, CIM, CAL-CP'),
      badgeText: `${ev.womac.rawScore}/96`,
      suggestedDot: ev.womac.rawScore >= 36,
    },
    {
      tier: 4,
      title: tr('Pla/PDF', 'Plan/PDF'),
      subtitle: tr('4A–4B · S02–S07, BSA 2026', '4A–4B · S02–S07, BSA 2026'),
      badgeText: activeSession.session_code,
      suggestedDot: ev.bsa2026Status.required && !ev.bsa2026Status.complete,
    },
  ];

  const headerDemoCases = React.useMemo(
    () => EEII_DEMO_CASES.map((d) => ({ id: d.id, label: tr(d.label.ca, d.label.es) })),
    [tr]
  );

  const womacPainItems = sharedSchema.womac_questionnaire.items.slice(0, 5);
  const womacStiffItems = sharedSchema.womac_questionnaire.items.slice(5, 7);
  const womacFuncItems = sharedSchema.womac_questionnaire.items.slice(7, 24);

  return (
    <>
    <div className={`min-h-screen bg-[#F4F8FB] text-slate-900 ${patientPrintJob ? 'no-print' : ''}`}>
      <AppHeader
        title={tr('Extremitat Inferior · EEII', 'Extremidad Inferior · EEII')}
        versionBadge="v1.0.0 · Canal Salut S02–S07"
        referralButtonLabel={tr('Derivació AP-AE', 'Derivación AP-AE')}
        demoCases={headerDemoCases}
        activeDemoId={activeDemoId}
        onSelectDemoCase={handleSelectDemo}
        onOpenGuides={() => {
          setInitialGuideId(EEII_GUIDES[0]?.id ?? null);
          setGuidesOpen(true);
        }}
        guidesCount={EEII_GUIDES.length}
        onOpenEducation={() => setEduOpen(true)}
        onOpenBibliography={() => setBibOpen(true)}
        onOpenReferralTable={() => setRefOpen(true)}
        onNewPatient={handleNewPatient}
        onGoHome={onGoHome}
      />

      {demoNotice && viewMode === 'sheet' && (
        <div className="no-print mx-auto max-w-[1440px] px-4 pt-3 lg:px-6">
          <div className="flex items-start justify-between gap-2 rounded-xl border border-[#0066A1]/30 bg-[#E6F2FA] px-3.5 py-2 text-xs text-[#003B5C]">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066A1]" />
              <span>{demoNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setDemoNotice(null)}
              className="text-[11px] font-bold text-[#0066A1] hover:underline"
            >
              {tr('Tancar', 'Cerrar')}
            </button>
          </div>
        </div>
      )}

      {viewMode === 'sheet' ? (
        <StratifiedLayout
          sidebar={
            <LiveSummarySidebar
              priorityBadge={visuals.badge}
              ecapCode={isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente')}
              verdictTitle={tr(ev.titleCa, ev.titleEs)}
              verdictColor={visuals.color}
              resolvedDestination={
                ev.bsa2026Status.required && !ev.bsa2026Status.complete
                  ? tr('ALERTA BSA 2026: pendent RX / conservador', 'ALERTA BSA 2026: pendiente RX / conservador')
                  : ev.imagingBlockedRoutine
                    ? tr('Sense imatge rutinària (Choosing Wisely)', 'Sin imagen rutinaria (Choosing Wisely)')
                    : tr('Valorar imatge dirigida', 'Valorar imagen dirigida')
              }
              scoreBand={`T3: ${ev.taula3.total}/19`}
              cimLabel={`${state.cim10} · W ${ev.womac.rawScore}/96`}
              onJumpToCim={() => jumpTo(3, 'eeii_3b')}
              trajectory={{
                code: state.jointMode,
                badge: concomitantEnabled
                  ? tr('Genoll + Maluc', 'Rodilla + Cadera')
                  : primaryJoint === 'knee'
                    ? tr('Genoll', 'Rodilla')
                    : tr('Maluc', 'Cadera'),
                label: ev.painMechanism,
                tone: ev.blockedImmediately ? 'red' : ev.destination === 'FISIOAPIC' ? 'green' : 'amber',
              }}
              extraBadge={
                ev.bsa2026Status.required && !ev.bsa2026Status.complete
                  ? { label: 'BSA 2026!', color: '#B45309' }
                  : ev.womac.directExclusionApic
                    ? { label: 'WOMAC ≥48', color: '#DC2626' }
                    : ev.niceNg226Met && showKnee
                      ? { label: 'NICE OA+', color: '#0D9488' }
                      : null
              }
              groupInclusionSummary={{
                compatibleCount: passCount,
                totalCount: cutoffAudit.length,
                onJumpToGroup: () => jumpTo(1, 'eeii_1d'),
              }}
              cutoffAudit={cutoffAudit}
              pendingReminders={pendingReminders}
              onJumpTo={jumpTo}
              meapFormat={meapFormat}
              onChangeMeapFormat={(f) => setMeapFormat(f as 'minims' | 'full' | 'volant')}
              meapText={liveMeapText}
              meapOutputLang={meapOutputLang}
              onChangeMeapOutputLang={(l) => setMeapOutputLang(l as EeiiLang)}
              clinicianNote={state.clinicianNote}
              previousTreatmentsNote=""
              complementaryTestsNote=""
              onUpdateNotes={(patch) => {
                if (patch.clinicianNote !== undefined) {
                  setState((prev) => ({ ...prev, clinicianNote: patch.clinicianNote ?? '' }));
                }
              }}
              onPrintA4={() => {
                setViewMode('report');
                window.setTimeout(() => window.print(), 120);
              }}
              onOpenFullReport={() => {
                setViewMode('report');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          }
        >
          <TierBarHeader labelCa="EEII v1.0.0" labelEs="EEII v1.0.0" />

          {/* Selector limpio Genoll | Maluc + interruptor discreto dolor concomitant (SIN pestaña Mixto) */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#CBDCEB] bg-white px-3.5 py-2.5 shadow-2xs">
            <div className="inline-flex items-center gap-1 rounded-xl bg-[#F4F8FB] p-1">
              <button
                type="button"
                data-testid="eeii-joint-knee"
                onClick={() => selectPrimaryJoint('knee')}
                aria-pressed={primaryJoint === 'knee'}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                  primaryJoint === 'knee'
                    ? 'bg-[#0066A1] text-white shadow-2xs'
                    : 'text-[#003B5C] hover:bg-[#E6F2FA]'
                }`}
              >
                {tr('Genoll', 'Rodilla')}
              </button>
              <button
                type="button"
                data-testid="eeii-joint-hip"
                onClick={() => selectPrimaryJoint('hip')}
                aria-pressed={primaryJoint === 'hip'}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                  primaryJoint === 'hip'
                    ? 'bg-[#0066A1] text-white shadow-2xs'
                    : 'text-[#003B5C] hover:bg-[#E6F2FA]'
                }`}
              >
                {tr('Maluc', 'Cadera')}
              </button>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FBFE] px-3 py-1.5 font-semibold text-[#003B5C] transition hover:border-[#0066A1]/40">
                <input
                  type="checkbox"
                  data-testid="eeii-concomitant-toggle"
                  checked={concomitantEnabled}
                  onChange={(e) => toggleConcomitant(e.target.checked)}
                />
                <span>
                  {tr(
                    "+ Afegir l'altra articulació / Dolor concomitant",
                    '+ Añadir la otra articulación / Dolor concomitante'
                  )}
                </span>
              </label>
              {help('concomitant_joint')}
            </div>
          </div>

          {/* Alerta crítica superior Filtre 0 */}
          {ev.blockedImmediately && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-red-700 bg-[#DC2626] p-4 text-xs text-white shadow-sm"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <div className="font-extrabold uppercase tracking-wider">
                    {tr(
                      'Alerta Crítica Activa — Bloqueig Filtre 0 / Derivació Urgent',
                      'Alerta Crítica Activa — Bloqueo Filtro 0 / Derivación Urgente'
                    )}
                  </div>
                  <p className="mt-1 text-red-50">{(isCa ? ev.reasonsCa : ev.reasonsEs).join(' · ')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setViewMode('report');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#DC2626] shadow-xs transition hover:bg-red-50"
              >
                <span>{tr('Obrir Informe Urgent eCAP', 'Abrir Informe Urgente eCAP')}</span>
              </button>
            </div>
          )}

          {/* Alerta BSA 2026 si aplica */}
          {ev.bsa2026Status.required && !ev.bsa2026Status.complete && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  {tr(
                    `Protocol BSA 2026 (COT maluc) pendent: ${ev.bsa2026Status.missingCa.join(', ')}.`,
                    `Protocolo BSA 2026 (COT cadera) pendiente: ${ev.bsa2026Status.missingEs.join(', ')}.`
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => jumpTo(4, 'eeii_4b')}
                className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
              >
                {tr('Completar a 4B →', 'Completar en 4B →')}
              </button>
            </div>
          )}

          <TierFlowBar tiers={tiers} activeTier={activeTier} onSelectTier={setActiveTier}>
            {/* ================= NIVEL 1 ================= */}
            {activeTier === 1 && (
              <>
                <SectionAccordion
                  id="eeii_1a"
                  code="1A"
                  title={tr(
                    'Perfil, pregunta RPS, mecanisme traumàtic, evolució i EVA',
                    'Perfil, pregunta RPS, mecanismo traumático, evolución y EVA'
                  )}
                  subtitle={tr(
                    'Health Seeking Question, edat, sexe, costat, IT, inici, nit, EVA i irritabilitat.',
                    'Health Seeking Question, edad, sexo, lado, IT, inicio, noche, EVA e irritabilidad.'
                  )}
                  isOpen={openSection === 'eeii_1a'}
                  onToggle={() => toggleSection('eeii_1a')}
                  status={state.traumaMechanism || state.eva > 6 ? 'warn' : 'ok'}
                  badges={[
                    `${state.age} ${tr('anys', 'años')}`,
                    `${state.durationWeeks} ${tr('setm.', 'sem')}`,
                    `EVA ${state.eva}/10`,
                  ]}
                  helpTip={help('section_1a')}
                >
                  <div className="space-y-3 text-xs">
                    <label className="block font-semibold text-slate-700">
                      {tr('Pregunta RPS (Health Seeking Question)', 'Pregunta RPS (Health Seeking Question)')}
                      <input
                        type="text"
                        value={state.healthSeekingQuestion}
                        onChange={(e) => setState((st) => ({ ...st, healthSeekingQuestion: e.target.value }))}
                        placeholder={tr(
                          'Què li preocupa més i què voldria tornar a fer?',
                          '¿Qué le preocupa más y qué querría volver a hacer?'
                        )}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="font-semibold text-slate-700">
                        <label className="block">
                          {tr('Edat (anys)', 'Edad (años)')}
                          <input
                            type="number"
                            min={14}
                            max={105}
                            value={state.age}
                            onChange={(e) => setState((st) => ({ ...st, age: Number(e.target.value) || 0 }))}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                          />
                        </label>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {([
                            [35, '<45'],
                            [48, 'NICE ≥45'],
                            [58, 'Ottawa ≥55'],
                            [70, '≥65'],
                          ] as const).map(([preset, lbl]) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setState((st) => ({ ...st, age: preset }))}
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold transition ${
                                state.age === preset
                                  ? 'border-[#0066A1] bg-[#0066A1] text-white'
                                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-[#0066A1]/40'
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="font-semibold text-slate-700">
                        {tr('Sexe', 'Sexo')}
                        <select
                          value={state.sex ?? ''}
                          onChange={(e) => setState((st) => ({ ...st, sex: e.target.value as EeiiState['sex'] }))}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                          <option value="female">{tr('Dona', 'Mujer')}</option>
                          <option value="male">{tr('Home', 'Hombre')}</option>
                          <option value="other">{tr('Altre / No especificat', 'Otro / No especificado')}</option>
                        </select>
                      </label>
                      <label className="font-semibold text-slate-700">
                        {tr('Costat afectat', 'Lado afectado')}
                        <select
                          value={state.affectedSide ?? ''}
                          onChange={(e) => setState((st) => ({ ...st, affectedSide: e.target.value as EeiiState['affectedSide'] }))}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                          <option value="right">{tr('Dret', 'Derecho')}</option>
                          <option value="left">{tr('Esquerre', 'Izquierdo')}</option>
                          <option value="bilateral">{tr('Bilateral', 'Bilateral')}</option>
                        </select>
                      </label>
                      <label className="font-semibold text-slate-700">
                        {tr('Situació laboral / IT', 'Situación laboral / IT')}
                        <select
                          value={state.workStatus ?? (state.activeIt ? 'active_it' : 'active_no_it')}
                          onChange={(e) => {
                            const val = e.target.value as NonNullable<EeiiState['workStatus']>;
                            setState((st) => ({ ...st, workStatus: val, activeIt: val === 'active_it' }));
                          }}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="active_no_it">{tr('Actiu sense IT', 'Activo sin IT')}</option>
                          <option value="active_it">{tr('En IT per dolor EEII', 'En IT por dolor EEII')}</option>
                          <option value="retired_other">{tr('Jubilat / altres', 'Jubilado / otros')}</option>
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="font-semibold text-slate-700">
                        <label className="block">
                          {tr('Evolució (setmanes)', 'Evolución (semanas)')}
                          <input
                            type="number"
                            min={0}
                            max={520}
                            value={state.durationWeeks}
                            onChange={(e) => setState((st) => ({ ...st, durationWeeks: Math.max(0, Number(e.target.value) || 0) }))}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                          />
                        </label>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {([
                            [3, '<6 s'],
                            [8, '6–12 s'],
                            [16, '>12 s'],
                          ] as const).map(([wk, lbl]) => (
                            <button
                              key={wk}
                              type="button"
                              onClick={() => setState((st) => ({ ...st, durationWeeks: wk }))}
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold transition ${
                                state.durationWeeks === wk
                                  ? 'border-[#0066A1] bg-[#0066A1] text-white'
                                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-[#0066A1]/40'
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="font-semibold text-slate-700">
                        {tr('Recurrència 12 m (episodis/any)', 'Recurrencia 12 m (episodios/año)')}
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={state.episodesPerYear}
                          onChange={(e) => setState((st) => ({ ...st, episodesPerYear: Math.max(1, Number(e.target.value) || 1) }))}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                        />
                      </label>
                      <label className="font-semibold text-slate-700">
                        {tr('Inici i mecanisme', 'Inicio y mecanismo')}
                        <select
                          value={state.onsetMechanism ?? (state.traumaMechanism ? 'trauma' : '')}
                          onChange={(e) => {
                            const val = e.target.value as NonNullable<EeiiState['onsetMechanism']>;
                            setState((st) => ({
                              ...st,
                              onsetMechanism: val,
                              ...(val === 'trauma' || val === 'twist'
                                ? { traumaMechanism: true }
                                : val !== ''
                                  ? { traumaMechanism: false }
                                  : {}),
                            }));
                          }}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                          <option value="insidious">{tr('Insidiós / sense trauma', 'Insidioso / sin trauma')}</option>
                          <option value="overload">{tr('Sobrecàrrega progressiva', 'Sobrecarga progresiva')}</option>
                          <option value="twist">{tr('Torçada / gir (activa Ottawa)', 'Torsión / giro (activa Ottawa)')}</option>
                          <option value="trauma">{tr('Traumatisme / caiguda (activa Ottawa)', 'Traumatismo / caída (activa Ottawa)')}</option>
                        </select>
                      </label>
                      <label className="font-semibold text-slate-700">
                        {tr('Comportament nocturn', 'Comportamiento nocturno')}
                        <select
                          value={state.nightBehavior ?? ''}
                          onChange={(e) => setState((st) => ({ ...st, nightBehavior: e.target.value as EeiiState['nightBehavior'] }))}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                          <option value="no_night">{tr('No molesta a la nit', 'No molesta por la noche')}</option>
                          <option value="positional">{tr('Dolor en girar-se / lateral (GTPS)', 'Dolor al girarse / lateral (GTPS)')}</option>
                          <option value="second_half">{tr('Desperta 2a meitat de nit (inflam.)', 'Despierta 2.ª mitad de noche (inflam.)')}</option>
                          <option value="constant">{tr('Dolor nocturn constant / no calma', 'Dolor nocturno constante / no calma')}</option>
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-2">
                      {/* Tarjeta EVA con Netejar EVA */}
                      <div className="rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-extrabold text-[#003B5C]">
                            <span>EVA {tr('basal', 'basal')}: {state.eva}/10</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                state.eva >= 7
                                  ? 'bg-rose-100 text-rose-800'
                                  : state.eva >= 4
                                    ? 'bg-amber-100 text-amber-900'
                                    : state.eva >= 1
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {state.eva === 0
                                ? tr('Sense dolor', 'Sin dolor')
                                : state.eva <= 3
                                  ? tr('Lleu (1–3)', 'Leve (1–3)')
                                  : state.eva <= 6
                                    ? tr('Moderat (4–6)', 'Moderado (4–6)')
                                    : tr('Greu (≥ 7)', 'Grave (≥ 7)')}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setState((st) => ({ ...st, eva: 0 }))}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-bold text-slate-600 hover:bg-slate-100"
                          >
                            {tr('Netejar EVA', 'Limpiar EVA')}
                          </button>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={10}
                          value={state.eva}
                          onChange={(e) => setState((st) => ({ ...st, eva: Number(e.target.value) }))}
                          className="clinical-slider mt-2 w-full"
                        />
                        <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
                          <span>0</span>
                          <span>3</span>
                          <span>6</span>
                          <span>10</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                            state.highIrritability || state.eva >= 7
                              ? 'border-amber-300 bg-amber-50 text-amber-950'
                              : 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                          }`}
                        >
                          <label className="flex cursor-pointer items-center gap-2 font-bold">
                            <input
                              type="checkbox"
                              checked={state.highIrritability}
                              onChange={(e) => setState((st) => ({ ...st, highIrritability: e.target.checked }))}
                            />
                            <span>{tr('Irritabilitat alta (> 24 h / fàcil provocació)', 'Irritabilidad alta (> 24 h / fácil provocación)')}</span>
                          </label>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase">
                            {state.highIrritability || state.eva >= 7 ? tr('ALTA', 'ALTA') : tr('MOD-BAIXA', 'MOD-BAJA')}
                          </span>
                        </div>
                        <label className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 font-semibold text-amber-950">
                          <input
                            type="checkbox"
                            checked={state.traumaMechanism}
                            onChange={(e) =>
                              setState((st) => ({
                                ...st,
                                traumaMechanism: e.target.checked,
                                onsetMechanism: e.target.checked ? 'trauma' : st.onsetMechanism === 'trauma' || st.onsetMechanism === 'twist' ? '' : st.onsetMechanism,
                              }))
                            }
                          />
                          <span>{tr('Mecanisme traumàtic / caiguda (activa Ottawa)', 'Mecanismo traumático / caída (activa Ottawa)')}</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_1b"
                  code="1B"
                  title={tr(
                    'Seguretat Filtre 0 — Sèptica, Ottawa, Wells, SONK i exclusions APiC',
                    'Seguridad Filtro 0 — Séptica, Ottawa, Wells, SONK y exclusiones APiC'
                  )}
                  subtitle={tr(
                    'Bloqueig immediat abans de puntuar WOMAC o prescriure exercici.',
                    'Bloqueo inmediato antes de puntuar WOMAC o prescribir ejercicio.'
                  )}
                  isOpen={openSection === 'eeii_1b'}
                  onToggle={() => toggleSection('eeii_1b')}
                  status={s1bStatus}
                  badges={[
                    hasAnyFilter0Flag ? tr('ALERTA', 'ALERTA') : filter0ReviewedNormal ? 'Normal' : tr('Pendent', 'Pendiente'),
                  ]}
                  helpTip={help('section_1b')}
                  guideIds={[{ id: 'eeii_red_flags_ottawa_wells', label: 'Ottawa/Wells' }]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-eeii_1b',
                    isNormal: filter0ReviewedNormal && !hasAnyFilter0Flag,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: handleMarkFilter0Normal,
                  }}
                >
                  {(() => {
                    const rfCount = Object.values(state.redFlags).filter(Boolean).length;
                    const ottCount = Object.values(state.ottawa).filter(Boolean).length;
                    const wellsCount = Object.values(state.wells).filter(Boolean).length;
                    const exclCount = Object.values(state.exclusions).filter(Boolean).length;
                    const rfOpen = rfCount > 0 || openRfGroup === 'rf';
                    const ottOpen = ottCount > 0 || openRfGroup === 'ott';
                    const wellsOpen = wellsCount > 0 || openRfGroup === 'wells';
                    const exclOpen = exclCount > 0 || openRfGroup === 'excl';

                    return (
                      <div className="space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBDCEB] bg-white px-3.5 py-2.5">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0D9488]" />
                            <span>
                              {tr(
                                'Tots els ítems parteixen negatius per defecte. Obriu només el bloc que sospiteu.',
                                'Todos los ítems parten negativos por defecto. Abra únicamente el bloque que sospeche.'
                              )}
                            </span>
                            {help('section_1b')}
                          </span>
                        </div>

                        {ev.blockedImmediately && (
                          <div
                            role="alert"
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-red-700 bg-[#DC2626] p-4 text-white shadow-sm"
                          >
                            <div className="flex items-start gap-3">
                              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                              <div className="text-xs">
                                <div className="font-extrabold uppercase tracking-wider">
                                  {tr(
                                    'Alerta Crítica Activa — Derivació Urgent / COT Preferent',
                                    'Alerta Crítica Activa — Derivación Urgente / COT Preferente'
                                  )}
                                </div>
                                <p className="mt-1 text-red-50">
                                  {(isCa ? ev.reasonsCa : ev.reasonsEs).join(' · ')}.{' '}
                                  {tr('FisioAPiC CONTRAINDICAT.', 'FisioAPiC CONTRAINDICADO.')}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setViewMode('report');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#DC2626] shadow-xs transition hover:bg-red-50"
                            >
                              <span>{tr('Obrir Informe Urgent eCAP', 'Abrir Informe Urgente eCAP')}</span>
                            </button>
                          </div>
                        )}

                        <div className="space-y-2.5">
                          {/* Bloque 1: Red flags críticas */}
                          <div
                            data-rf-group="eeii_rf"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              rfCount > 0 ? 'border-red-300 shadow-2xs' : 'border-red-200/80'
                            }`}
                          >
                            <div
                              onClick={(e) => {
                                if ((e.target as HTMLElement).closest('button, [role="tooltip"]')) return;
                                setOpenRfGroup((g) => (g === 'rf' ? null : 'rf'));
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAFC]"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-expanded={rfOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRfGroup((g) => (g === 'rf' ? null : 'rf'));
                                  }}
                                  className="cursor-pointer rounded text-left text-xs font-extrabold text-[#DC2626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                                >
                                  {tr('Banderes vermelles crítiques', 'Banderas rojas críticas')}
                                </button>
                                {help('septic_arthritis')}
                                {help('sonk_sifk')}
                                {rfCount > 0 ? (
                                  <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {rfCount} {tr('marcada(es)', 'marcada(s)')}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                    5 ítems
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${rfOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {rfOpen && (
                              <div className="grid gap-1.5 border-t border-slate-100 bg-[#F8FAFC]/60 p-3">
                                {(
                                  [
                                    ['septicArthritis', tr('Infecció / Artritis sèptica (Urgències)', 'Infección / Artritis séptica (Urgencias)')],
                                    ['vascularDvtIschemia', tr('Vascular: TVP / Isquèmia distal (Urgències)', 'Vascular: TVP / Isquemia distal (Urgencias)')],
                                    ['neuroCaudaEquina', tr('Neurològic / Cauda equina (Urgències)', 'Neurológico / Cauda equina (Urgencias)')],
                                    ['sonkSifkAvascularStress', tr('SONK / SIFK / necrosi avascular / fractura estrès (COT Pref.)', 'SONK / SIFK / necrosis avascular / fractura estrés (COT Pref.)')],
                                    ['neoplasiaBoneTumor', tr('Neoplàsia / tumor ossi (COT Pref.)', 'Neoplasia / tumor óseo (COT Pref.)')],
                                  ] as const
                                ).map(([k, lbl]) => (
                                  <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.redFlags[k]}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({ ...s, redFlags: { ...s.redFlags, [k]: e.target.checked } }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                    />
                                    <span>{lbl}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Bloque 2: Ottawa Knee Rules */}
                          <div
                            data-rf-group="eeii_ottawa"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              ottCount > 0 ? 'border-red-300 shadow-2xs' : 'border-red-200/80'
                            }`}
                          >
                            <div
                              onClick={(e) => {
                                if ((e.target as HTMLElement).closest('button, [role="tooltip"]')) return;
                                setOpenRfGroup((g) => (g === 'ott' ? null : 'ott'));
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAFC]"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-expanded={ottOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRfGroup((g) => (g === 'ott' ? null : 'ott'));
                                  }}
                                  className="cursor-pointer rounded text-left text-xs font-extrabold text-[#DC2626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                                >
                                  Ottawa Knee Rules
                                </button>
                                {help('ottawa_rules')}
                                {ottCount > 0 ? (
                                  <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {ottCount} {tr('marcada(es)', 'marcada(s)')}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                    5 ítems
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${ottOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {ottOpen && (
                              <div className="grid gap-1.5 border-t border-slate-100 bg-[#F8FAFC]/60 p-3 sm:grid-cols-2">
                                {(
                                  [
                                    ['age55WithTrauma', sharedSchema.filter_0.ottawa_knee_rules[0]],
                                    ['isolatedPatella', sharedSchema.filter_0.ottawa_knee_rules[1]],
                                    ['fibularHead', sharedSchema.filter_0.ottawa_knee_rules[2]],
                                    ['cannotFlex90', sharedSchema.filter_0.ottawa_knee_rules[3]],
                                    ['cannotWalk4Steps', sharedSchema.filter_0.ottawa_knee_rules[4]],
                                  ] as const
                                ).map(([k, item]) => (
                                  <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.ottawa[k]}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({ ...s, ottawa: { ...s.ottawa, [k]: e.target.checked } }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                    />
                                    <span>{tr(item.label_ca, item.label_es)}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Bloque 3: Wells TVP / Isquèmia */}
                          <div
                            data-rf-group="eeii_wells"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              wellsCount > 0 ? 'border-red-300 shadow-2xs' : 'border-red-200/80'
                            }`}
                          >
                            <div
                              onClick={(e) => {
                                if ((e.target as HTMLElement).closest('button, [role="tooltip"]')) return;
                                setOpenRfGroup((g) => (g === 'wells' ? null : 'wells'));
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAFC]"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-expanded={wellsOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRfGroup((g) => (g === 'wells' ? null : 'wells'));
                                  }}
                                  className="cursor-pointer rounded text-left text-xs font-extrabold text-[#DC2626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                                >
                                  {tr('Wells TVP / Isquèmia', 'Wells TVP / Isquemia')}
                                </button>
                                {help('wells_tvp')}
                                {wellsCount > 0 ? (
                                  <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {wellsCount} {tr('marcada(es)', 'marcada(s)')}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                    4 ítems
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${wellsOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {wellsOpen && (
                              <div className="grid gap-1.5 border-t border-slate-100 bg-[#F8FAFC]/60 p-3 sm:grid-cols-2">
                                {(
                                  [
                                    ['calfSwelling3cm', sharedSchema.filter_0.wells_dvt_triggers[0]],
                                    ['warmthErythemaDeepPain', sharedSchema.filter_0.wells_dvt_triggers[1]],
                                    ['immobilizationSurgeryCancer', sharedSchema.filter_0.wells_dvt_triggers[2]],
                                    ['distalColdNoPulse', sharedSchema.filter_0.wells_dvt_triggers[3]],
                                  ] as const
                                ).map(([k, item]) => (
                                  <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.wells[k]}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({ ...s, wells: { ...s.wells, [k]: e.target.checked } }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                    />
                                    <span>{tr(item.label_ca, item.label_es)}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Bloque 4: Exclusiones cartera FisioAPiC */}
                          <div
                            data-rf-group="eeii_excl"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              exclCount > 0 ? 'border-amber-300 shadow-2xs' : 'border-amber-200'
                            }`}
                          >
                            <div
                              onClick={(e) => {
                                if ((e.target as HTMLElement).closest('button, [role="tooltip"]')) return;
                                setOpenRfGroup((g) => (g === 'excl' ? null : 'excl'));
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAFC]"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-expanded={exclOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRfGroup((g) => (g === 'excl' ? null : 'excl'));
                                  }}
                                  className="cursor-pointer rounded text-left text-xs font-extrabold text-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                                >
                                  {tr('Exclusions de cartera FisioAPiC (NO APiC)', 'Exclusiones de cartera FisioAPiC (NO APiC)')}
                                </button>
                                {exclCount > 0 ? (
                                  <span className="rounded-full bg-amber-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {exclCount} {tr('marcada(es)', 'marcada(s)')}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                    7 ítems
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${exclOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {exclOpen && (
                              <div className="grid gap-1.5 border-t border-slate-100 bg-[#F8FAFC]/60 p-3 sm:grid-cols-2">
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
                                  <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.exclusions[k]}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({ ...s, exclusions: { ...s.exclusions, [k]: e.target.checked } }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-amber-600"
                                    />
                                    <span>{tr(item.label_ca, item.label_es)}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_1c"
                  code="1C"
                  title={tr(
                    'Capa 1 ràpida — Marxa, ROM (90°/95°), MRC i cribratge creuat',
                    'Capa 1 rápida — Marcha, ROM (90°/95°), MRC y cribado cruzado'
                  )}
                  subtitle={tr(
                    'Layering Concept: valorar rang funcional, Trendelenburg i dolor referit.',
                    'Layering Concept: valorar rango funcional, Trendelenburg y dolor referido.'
                  )}
                  isOpen={openSection === 'eeii_1c'}
                  onToggle={() => toggleSection('eeii_1c')}
                  status={s1cStatus}
                  badges={[`G=${state.kneeFlexionDeg}°`, `M=${state.hipFlexionDeg}°`, `MRC ${state.mrcMin}/5`]}
                  helpTip={help('section_1c')}
                  guideIds={[{ id: 'eeii_layering_concept', label: tr('Capes 1–4', 'Capas 1–4') }]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-eeii_1c',
                    isNormal:
                      eeii1cOk &&
                      state.kneeFlexionDeg >= 90 &&
                      state.hipFlexionDeg >= 95 &&
                      state.mrcMin === 5 &&
                      !state.instabilityOrGivingWay &&
                      !state.frankTrendelenburg &&
                      !state.hipInternalRotLimited,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        kneeFlexionDeg: 120,
                        hipFlexionDeg: 110,
                        mrcMin: 5,
                        instabilityOrGivingWay: false,
                        frankTrendelenburg: false,
                        hipInternalRotLimited: false,
                      }));
                      setEeii1cOk(true);
                    },
                  }}
                >
                  {(() => {
                    const crossCount =
                      (state.instabilityOrGivingWay ? 1 : 0) +
                      (state.frankTrendelenburg ? 1 : 0) +
                      (state.hipInternalRotLimited ? 1 : 0) +
                      (state.anteriorKneePain ? 1 : 0) +
                      (state.posteriorHipPain ? 1 : 0);
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          id="sub_eeii_1c_rom"
                          dataTestId="sub-eeii-1c-rom"
                          title={tr('Rang articular funcional (90°/95°) i força MRC mínima', 'Rango articular funcional (90°/95°) y fuerza MRC mínima')}
                          subtitle={tr('Flexió genoll ≥ 90°, flexió maluc ≥ 95° i força clau 0–5', 'Flexión rodilla ≥ 90°, flexión cadera ≥ 95° y fuerza clave 0–5')}
                          pill={`G ${state.kneeFlexionDeg}° · M ${state.hipFlexionDeg}°`}
                          isOpen={openSub === '1c_rom'}
                          onToggle={() => toggleSub('1c_rom')}
                          tone={
                            state.mrcMin <= 4 ||
                            (showKnee && state.kneeFlexionDeg < 90) ||
                            (showHip && state.hipFlexionDeg < 95)
                              ? 'warning'
                              : 'info'
                          }
                        >
                          <div className="grid gap-3 sm:grid-cols-3">
                            <label className="font-semibold">
                              {tr('Flexió genoll (° · APiC ≥ 90°)', 'Flexión rodilla (° · APiC ≥ 90°)')}
                              <input
                                type="number"
                                min={0}
                                max={150}
                                value={state.kneeFlexionDeg}
                                onChange={(e) => {
                                  setEeii1cOk(false);
                                  setState((s) => ({ ...s, kneeFlexionDeg: Number(e.target.value) || 0 }));
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                              />
                            </label>
                            <label className="font-semibold">
                              {tr('Flexió maluc (° · APiC ≥ 95°)', 'Flexión cadera (° · APiC ≥ 95°)')}
                              <input
                                type="number"
                                min={0}
                                max={140}
                                value={state.hipFlexionDeg}
                                onChange={(e) => {
                                  setEeii1cOk(false);
                                  setState((s) => ({ ...s, hipFlexionDeg: Number(e.target.value) || 0 }));
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                              />
                            </label>
                            <label className="font-semibold">
                              {tr('Força MRC mínima (0–5)', 'Fuerza MRC mínima (0–5)')}
                              <select
                                value={state.mrcMin}
                                onChange={(e) => {
                                  setEeii1cOk(false);
                                  setState((s) => ({ ...s, mrcMin: Number(e.target.value) as 0 | 1 | 2 | 3 | 4 | 5 }));
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                              >
                                {[5, 4, 3, 2, 1, 0].map((v) => (
                                  <option key={v} value={v}>
                                    MRC {v}/5 {v <= 4 ? tr('(→ SR)', '(→ SR)') : ''}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_eeii_1c_cross"
                          dataTestId="sub-eeii-1c-cross"
                          title={tr('Inestabilitat, Trendelenburg i cribratge creuat', 'Inestabilidad, Trendelenburg y cribado cruzado')}
                          subtitle={tr('Maluc en dolor anterior de genoll · Lumbar/Laslett en maluc posterior', 'Cadera en dolor anterior de rodilla · Lumbar/Laslett en cadera posterior')}
                          pill={`${crossCount}/5`}
                          isOpen={openSub === '1c_cross'}
                          onToggle={() => toggleSub('1c_cross')}
                          tone={state.frankTrendelenburg || state.instabilityOrGivingWay ? 'warning' : 'default'}
                        >
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {(
                              [
                                ['instabilityOrGivingWay', tr('Inestabilitat / fallades articulars', 'Inestabilidad / fallos articulares')],
                                ['frankTrendelenburg', tr('Signe de Trendelenburg franc', 'Signo de Trendelenburg franco')],
                                ['hipInternalRotLimited', tr('Limitació RI de maluc (capsular)', 'Limitación RI de cadera (capsular)')],
                                ['anteriorKneePain', tr('Dolor anterior de genoll (cribrar maluc)', 'Dolor anterior rodilla (cribar cadera)')],
                                ['posteriorHipPain', tr('Dolor posterior/gluti (cribrar lumbar/Laslett)', 'Dolor posterior/glúteo (cribar lumbar/Laslett)')],
                              ] as const
                            ).map(([k, lbl]) => (
                              <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white p-2">
                                <input
                                  type="checkbox"
                                  checked={state[k]}
                                  onChange={(e) => {
                                    setEeii1cOk(false);
                                    setState((s) => ({ ...s, [k]: e.target.checked }));
                                  }}
                                  className="mt-0.5"
                                />
                                <span>{lbl}</span>
                              </label>
                            ))}
                          </div>
                        </SubAccordion>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_1d"
                  code="1D"
                  title={tr(
                    'Filtre CIF exprés (< 30 s) — Idoneïtat APiC vs. SR',
                    'Filtro CIF exprés (< 30 s) — Idoneidad APiC vs. SR'
                  )}
                  subtitle={tr(
                    'Gest-clau CIF, PEG-3, compromís actiu, tractaments previs, proves i trajectòria A–D.',
                    'Gesto-clave CIF, PEG-3, compromiso activo, tratamientos previos, pruebas y trayectoria A–D.'
                  )}
                  isOpen={openSection === 'eeii_1d'}
                  onToggle={() => toggleSection('eeii_1d')}
                  status={s1dStatus}
                  badges={[
                    state.floorTestAutonomous ? tr('Sòl OK', 'Suelo OK') : tr('No sòl', 'No suelo'),
                    `B=${state.barthel}`,
                    `W=${ev.womac.rawScore}/96`,
                  ]}
                  helpTip={help('section_1d')}
                >
                  <div className="space-y-3">
                    <ExpressCifFilter1D
                      pathology="eeii"
                      gestureValue={state.floorTestAutonomous}
                      onGestureChange={(val) =>
                        setState((s) => ({ ...s, floorTestAutonomous: val === false ? false : true }))
                      }
                      eva={state.eva}
                      peg3={
                        state.peg3PManual
                          ? state.peg3 ?? { p: null, e: null, g: null }
                          : { p: state.eva, e: state.peg3?.e ?? null, g: state.peg3?.g ?? null }
                      }
                      peg3PManual={!!state.peg3PManual}
                      onPeg3Change={(peg3, peg3PManual) =>
                        setState((s) => ({ ...s, peg3, peg3PManual }))
                      }
                      commitment={state.groupCommitment}
                      onCommitmentChange={(val) =>
                        setState((s) => ({ ...s, groupCommitment: val === false ? false : true }))
                      }
                      priorTreatments={state.priorTreatments ?? []}
                      onPriorTreatmentsChange={(priorTreatments) =>
                        setState((s) => ({ ...s, priorTreatments }))
                      }
                      failedFisioApicPrevio={state.failedFisioApicGroup}
                      onFailedFisioApicPrevioChange={(failedFisioApicGroup) =>
                        setState((s) => ({ ...s, failedFisioApicGroup }))
                      }
                      diagnosticTests={state.diagnosticTests ?? []}
                      onDiagnosticTestsChange={(diagnosticTests) =>
                        setState((s) => ({ ...s, diagnosticTests }))
                      }
                      diagnosticNote={state.diagnosticNote ?? ''}
                      onDiagnosticNoteChange={(diagnosticNote) =>
                        setState((s) => ({ ...s, diagnosticNote }))
                      }
                      trajectoryOverride={state.trajectoryOverride ?? ''}
                      autoTrajectoryLabel={ev.destination}
                      onTrajectoryOverrideChange={(trajectoryOverride) =>
                        setState((s) => ({
                          ...s,
                          trajectoryOverride: trajectoryOverride as '' | 'A' | 'B' | 'C' | 'D',
                        }))
                      }
                      onOpenGuide={openMappedGuide}
                      informativeOnlyNote
                    />

                    <div className="grid gap-2.5 rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] p-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                      <label className="rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                        Barthel (0–100)
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={state.barthel}
                          onChange={(e) => setState((s) => ({ ...s, barthel: Number(e.target.value) || 0 }))}
                          className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      </label>
                      <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                        <input
                          type="checkbox"
                          checked={state.priorGroupLast12m}
                          onChange={(e) => setState((s) => ({ ...s, priorGroupLast12m: e.target.checked }))}
                        />
                        <span>{tr('Mateix grup < 12 mesos', 'Mismo grupo < 12 meses')}</span>
                      </label>
                      <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                        <input
                          type="checkbox"
                          checked={state.relapsePostSr3m}
                          onChange={(e) => setState((s) => ({ ...s, relapsePostSr3m: e.target.checked }))}
                        />
                        <span>{tr('Recaiguda ≥ 3 m post-SR', 'Recaída ≥ 3 m post-SR')}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => jumpTo(3, 'eeii_3a')}
                        className="flex items-center justify-between rounded-lg border border-[#0066A1]/30 bg-[#E6F2FA] px-3 py-2 font-bold text-[#003B5C] hover:bg-[#d7eaf7] sm:col-span-2 lg:col-span-3"
                      >
                        <span>
                          WOMAC: {ev.womac.rawScore}/96 ({ev.womac.percent ?? '—'}%) —{' '}
                          {ev.womac.directExclusionApic
                            ? tr('Exclusió directa APiC (≥ 48)', 'Exclusión directa APiC (≥ 48)')
                            : ev.womac.breaksLowComplexity
                              ? tr('Zona de tall SR (36–47)', 'Zona de corte SR (36–47)')
                              : tr('Compatible amb FisioAPiC (≤ 35)', 'Compatible con FisioAPiC (≤ 35)')}
                        </span>
                        <span className="text-[#0066A1]">3A →</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                      {help('taula3_golden_rule')}
                      <span>{`${tr('Taula 3', 'Tabla 3')}: ${ev.taula3.total}/19 pts`}</span>
                    </div>
                  </div>
                </SectionAccordion>
              </>
            )}

            {/* ================= NIVEL 2 ================= */}
            {activeTier === 2 && (
              <>
                <SectionAccordion
                  id="eeii_2a"
                  code="2A"
                  title={tr(
                    'Patró 24 h, Body Chart EEII, factors modificables i mites',
                    'Patrón 24 h, Body Chart EEII, factores modificables y mitos'
                  )}
                  subtitle={tr(
                    'Rigidesa matinal (≤ 30 vs > 45–60 min), mapa corporal interactiu i creences.',
                    'Rigidez matinal (≤ 30 vs > 45–60 min), mapa corporal interactivo y creencias.'
                  )}
                  isOpen={openSection === 'eeii_2a'}
                  onToggle={() => toggleSection('eeii_2a')}
                  status="info"
                  badges={[`${state.morningStiffnessMin} min`, `${bodyChartStrokes.length} ${tr('traços', 'trazos')}`]}
                  helpTip={help('section_2a')}
                >
                  {(() => {
                    const pat24Count =
                      (state.activityRelatedJointPain ? 1 : 0) +
                      (state.crepitusOrBonyEnlargement ? 1 : 0) +
                      (state.nightPainDisturbsSleep ? 1 : 0) +
                      (state.highIrritability ? 1 : 0);
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          id="sub_eeii_2a_pattern"
                          dataTestId="sub-eeii-2a-pattern"
                          title={tr('ALÍCIA / Localització, rigidesa matinal i patró 24 h', 'ALÍCIA / Localización, rigidez matinal y patrón 24 h')}
                          subtitle={tr('≤ 30 min mecànic / OA vs > 45–60 min inflamatori', '≤ 30 min mecánico / OA vs > 45–60 min inflamatorio')}
                          pill={`${state.morningStiffnessMin}m · ${pat24Count}/4`}
                          isOpen={openSub === '2a_pattern'}
                          onToggle={() => toggleSub('2a_pattern')}
                          tone={state.morningStiffnessMin > 45 ? 'warning' : 'info'}
                        >
                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <label className="font-semibold">
                              {tr('Rigidesa matinal (min)', 'Rigidez matinal (min)')}
                              <input
                                type="number"
                                min={0}
                                max={240}
                                value={state.morningStiffnessMin}
                                onChange={(e) => setState((s) => ({ ...s, morningStiffnessMin: Number(e.target.value) || 0 }))}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                              />
                            </label>
                            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                              <input
                                type="checkbox"
                                checked={state.activityRelatedJointPain}
                                onChange={(e) => setState((s) => ({ ...s, activityRelatedJointPain: e.target.checked }))}
                              />
                              <span>{tr('Dolor amb activitat (NICE OA)', 'Dolor con actividad (NICE OA)')}</span>
                            </label>
                            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                              <input
                                type="checkbox"
                                checked={state.crepitusOrBonyEnlargement}
                                onChange={(e) => setState((s) => ({ ...s, crepitusOrBonyEnlargement: e.target.checked }))}
                              />
                              <span>{tr('Crepitació / engrossiment ossi', 'Crepitación / engrosamiento óseo')}</span>
                            </label>
                            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                              <input
                                type="checkbox"
                                checked={state.nightPainDisturbsSleep}
                                onChange={(e) => setState((s) => ({ ...s, nightPainDisturbsSleep: e.target.checked }))}
                              />
                              <span>{tr('Dolor nocturn que desperta', 'Dolor nocturno que despierta')}</span>
                            </label>
                            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                              <input
                                type="checkbox"
                                checked={state.highIrritability}
                                onChange={(e) => setState((s) => ({ ...s, highIrritability: e.target.checked }))}
                              />
                              <span>{tr('Alta irritabilitat / brot 24 h', 'Alta irritabilidad / brote 24 h')}</span>
                            </label>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_bodychart_eeii"
                          dataTestId="sub-bodychart-eeii"
                          title={tr('Mapa Corporal EEII (Pelvis / Maluc / Genoll / Cama / Peu)', 'Mapa Corporal EEII (Pelvis / Cadera / Rodilla / Pierna / Pie)')}
                          subtitle={tr('Dibuixar dolor sord, descàrrega, parestèsies o adormiment (anterior/posterior).', 'Dibujar dolor sordo, descarga, parestesias o adormecimiento (anterior/posterior).')}
                          pill={`${bodyChartStrokes.length} ${tr('traços', 'trazos')}`}
                          isOpen={openSub === 'bodychart'}
                          onToggle={() => toggleSub('bodychart')}
                          tone="info"
                        >
                          <ClinicalBodyChart
                            variant="eeii"
                            strokes={bodyChartStrokes}
                            onChangeStrokes={setBodyChartStrokes}
                          />
                        </SubAccordion>

                        <SubAccordion
                          id="sub_eeii_2a_factors"
                          dataTestId="sub-eeii-2a-factors"
                          title={tr('Factors modificables, mites («os amb os») i banderes roses', 'Factores modificables, mitos («hueso con hueso») y banderas rosas')}
                          subtitle={tr('Creences a desactivar en comunicació nocebo-free i facilitadors actius', 'Creencias a desactivar en comunicación nocebo-free y facilitadores activos')}
                          pill={`${yellowMythsCount}/${sharedSchema.flags.yellow_myths.length}`}
                          isOpen={openSub === '2a_factors'}
                          onToggle={() => toggleSub('2a_factors')}
                          tone={yellowMythsCount > 0 ? 'warning' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <div className="grid gap-1.5 sm:grid-cols-3">
                              {sharedSchema.flags.yellow_myths.map((m) => (
                                <div key={m.id} className="rounded-lg border border-amber-200 bg-amber-50/60 p-2 text-[11px] text-amber-950">
                                  {tr(m.label_ca, m.label_es)}
                                </div>
                              ))}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#CBDCEB] bg-[#F8FBFE] px-3 py-2 text-[11px]">
                              <span>
                                {tr(
                                  `Registre actiu a 3A: ${yellowMythsCount} mites grocs · ${pinkFlagsCount} banderes roses.`,
                                  `Registro activo en 3A: ${yellowMythsCount} mitos amarillos · ${pinkFlagsCount} banderas rosas.`
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => jumpTo(3, 'eeii_3a')}
                                className="font-bold text-[#0066A1] hover:underline"
                              >
                                {tr('Editar a 3A →', 'Editar en 3A →')}
                              </button>
                            </div>
                          </div>
                        </SubAccordion>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_2b"
                  code="2B"
                  title={tr('Clústers de Genoll (OA, DFP, TR, Menisc, Llig. / SBIT)', 'Clústeres de Rodilla (OA, DFP, TR, Menisco, Lig. / SBIT)')}
                  subtitle={tr(
                    'Badges d’evidència/limitació. Aviso vermell sobre Clarke aïllat.',
                    'Badges de evidencia/limitación. Aviso rojo sobre Clarke aislado.'
                  )}
                  isOpen={openSection === 'eeii_2b'}
                  onToggle={() => toggleSection('eeii_2b')}
                  status={showKnee ? 'info' : 'empty'}
                  badges={[showKnee ? tr('Actiu', 'Activo') : tr('Inactiu', 'Inactivo'), ...(ev.niceNg226Met && showKnee ? ['NICE+'] : [])]}
                  helpTip={help('section_2b')}
                  guideIds={[
                    { id: 'eeii_knee_oa_clusters', label: 'OA' },
                    { id: 'eeii_dfp_squat_herrington', label: 'DFP' },
                    { id: 'eeii_tr_meniscus', label: 'TR/Men.' },
                    { id: 'eeii_knee_ligaments', label: 'Llig.' },
                  ]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-eeii_2b',
                    isNormal: eeii2bOk && !state.anteriorKneePain && !state.crepitusOrBonyEnlargement,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        anteriorKneePain: false,
                        crepitusOrBonyEnlargement: false,
                      }));
                      setEeii2bOk(true);
                    },
                  }}
                >
                  {!showKnee ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#CBDCEB] bg-white p-3.5 text-xs text-slate-700">
                      <span>
                        {tr(
                          'Actualment el focus principal és Maluc. Si hi ha dolor anterior de genoll o sospita concomitant, activeu el bloc de Genoll.',
                          'Actualmente el foco principal es Cadera. Si existe dolor anterior de rodilla o sospecha concomitante, active el bloque de Rodilla.'
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleConcomitant(true)}
                        className="rounded-lg bg-[#0066A1] px-3 py-1.5 font-bold text-white hover:bg-[#003B5C]"
                      >
                        {tr('Activar dolor concomitant de genoll', 'Activar dolor concomitante de rodilla')}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-900">
                        {help('clarke_warning')}
                        <span className="font-bold">
                          {tr(
                            'Clarke aïllat desaconsellat (falsos positius). Prioritzar NICE NG226, Décary, Squat/Herrington i clúster Lowery.',
                            'Clarke aislado desaconsejado (falsos positivos). Priorizar NICE NG226, Décary, Squat/Herrington y clúster Lowery.'
                          )}
                        </span>
                      </div>
                      <SubAccordion
                        id="sub_eeii_2b_tests"
                        dataTestId="sub-eeii-2b-tests"
                        title={tr('Bateria clínica de Genoll (OA, DFP, TR, Menisc, Llig. / SBIT)', 'Batería clínica de Rodilla (OA, DFP, TR, Menisco, Lig. / SBIT)')}
                        subtitle={tr('Mètriques exactes i badges d’evidència/limitació', 'Métricas exactas y badges de evidencia/limitación')}
                        pill={`${(ev.niceNg226Met ? 1 : 0) + (state.anteriorKneePain ? 1 : 0)}/${kneeSchema.tests_and_clusters.length}`}
                        isOpen={openSub === '2b_tests'}
                        onToggle={() => toggleSub('2b_tests')}
                        tone="info"
                      >
                        <div className="grid gap-2 sm:grid-cols-2">
                          {kneeSchema.tests_and_clusters.map((t) => (
                            <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-2.5">
                              <div className="flex flex-wrap items-start justify-between gap-1.5">
                                <span className="font-extrabold text-[#003B5C]">{t.entity}</span>
                                <span className={`rounded-full border px-2 py-0.5 text-[9.5px] font-bold ${evidenceBadgeClass(t.badge_tone)}`}>
                                  {tr(t.badge_ca, t.badge_es)}
                                </span>
                              </div>
                              <div className="mt-1 font-semibold text-slate-800">{tr(t.name_ca, t.name_es)}</div>
                              <div className="mt-0.5 text-[10.5px] text-slate-500">{t.metrics}</div>
                            </div>
                          ))}
                        </div>
                      </SubAccordion>
                    </div>
                  )}
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_2c"
                  code="2C"
                  title={tr(
                    'Clústers de Maluc, Engonal i Posterior (FAI, GTPS, Doha, HCLK)',
                    'Clústeres de Cadera, Ingle y Posterior (FAI, GTPS, Doha, HCLK)'
                  )}
                  subtitle={tr(
                    'Badges d’evidència/limitació. FADDIR només descarta · HCLK qüestionable.',
                    'Badges de evidencia/limitación. FADDIR solo descarta · HCLK cuestionable.'
                  )}
                  isOpen={openSection === 'eeii_2c'}
                  onToggle={() => toggleSection('eeii_2c')}
                  status={showHip ? 'info' : 'empty'}
                  badges={[showHip ? tr('Actiu', 'Activo') : tr('Inactiu', 'Inactivo'), ...(ev.copenhagenLight ? [`Copen.: ${ev.copenhagenLight}`] : [])]}
                  helpTip={help('section_2c')}
                  guideIds={[
                    { id: 'eeii_hip_fai_warwick', label: 'FAI' },
                    { id: 'eeii_gtps_falvey', label: 'GTPS' },
                    { id: 'eeii_groin_copenhagen', label: 'Doha' },
                    { id: 'eeii_hamstring_dgp_fulcrum', label: 'Isq./Fulcr.' },
                  ]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-eeii_2c',
                    isNormal:
                      eeii2cOk &&
                      state.copenhagenSqueezeScore === null &&
                      !state.frankTrendelenburg &&
                      !state.hipInternalRotLimited &&
                      !state.posteriorHipPain,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        copenhagenSqueezeScore: null,
                        frankTrendelenburg: false,
                        hipInternalRotLimited: false,
                        posteriorHipPain: false,
                      }));
                      setEeii2cOk(true);
                    },
                  }}
                >
                  {!showHip ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#CBDCEB] bg-white p-3.5 text-xs text-slate-700">
                      <span>
                        {tr(
                          'Actualment el focus principal és Genoll. Si sospiteu dolor referit de maluc o coexistència, activeu el bloc de Maluc.',
                          'Actualmente el foco principal es Rodilla. Si sospecha dolor referido de cadera o coexistencia, active el bloque de Cadera.'
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleConcomitant(true)}
                        className="rounded-lg bg-[#0066A1] px-3 py-1.5 font-bold text-white hover:bg-[#003B5C]"
                      >
                        {tr('Activar dolor concomitant de maluc', 'Activar dolor concomitante de cadera')}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-950">
                        {help('faddir_rule_out')}
                        {help('hclk_warning')}
                        <span className="font-bold">
                          {tr('FADDIR (Sp 5%): només descarta FAI · HCLK: evidència qüestionable.', 'FADDIR (Sp 5%): solo descarta FAI · HCLK: evidencia cuestionable.')}
                        </span>
                      </div>

                      <SubAccordion
                        id="sub_eeii_2c_copenhagen"
                        dataTestId="sub-eeii-2c-copenhagen"
                        title={tr('Copenhagen Squeeze Test (semàfor 0–10)', 'Copenhagen Squeeze Test (semáforo 0–10)')}
                        subtitle={tr('0–2 verd · 3–5 ambre · > 6 vermell (Doha / aductors)', '0–2 verde · 3–5 ámbar · > 6 rojo (Doha / aductores)')}
                        pill={state.copenhagenSqueezeScore !== null ? `${state.copenhagenSqueezeScore}/10` : '0/1'}
                        helpTip={help('copenhagen_traffic_light')}
                        isOpen={openSub === '2c_copen'}
                        onToggle={() => toggleSub('2c_copen')}
                        tone={ev.copenhagenLight === 'RED' ? 'critical' : ev.copenhagenLight === 'AMBER' ? 'warning' : 'default'}
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="flex items-center gap-2 font-bold text-[#003B5C]">
                            <span>Copenhagen Squeeze (0–10):</span>
                            <input
                              type="number"
                              min={0}
                              max={10}
                              value={state.copenhagenSqueezeScore ?? ''}
                              onChange={(e) => {
                                setEeii2cOk(false);
                                setState((s) => ({
                                  ...s,
                                  copenhagenSqueezeScore:
                                    e.target.value === '' ? null : Math.max(0, Math.min(10, Number(e.target.value))),
                                }));
                              }}
                              className="w-16 rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                          </label>
                          {ev.copenhagenLight && (
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-extrabold ${
                                ev.copenhagenLight === 'GREEN'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : ev.copenhagenLight === 'AMBER'
                                    ? 'bg-amber-100 text-amber-900'
                                    : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {ev.copenhagenLight}
                            </span>
                          )}
                        </div>
                      </SubAccordion>

                      <SubAccordion
                        id="sub_eeii_2c_tests"
                        dataTestId="sub-eeii-2c-tests"
                        title={tr('Bateria clínica Maluc / Engonal / Posterior (FAI, GTPS, HCLK, Fulcrum)', 'Batería clínica Cadera / Ingle / Posterior (FAI, GTPS, HCLK, Fulcrum)')}
                        subtitle={tr('Mètriques exactes i progressió isquiosural proximal', 'Métricas exactas y progresión isquiosural proximal')}
                        pill={`0/${hipSchema.tests_and_clusters.length}`}
                        isOpen={openSub === '2c_tests'}
                        onToggle={() => toggleSub('2c_tests')}
                        tone="info"
                      >
                        <div className="space-y-2.5">
                          <div className="grid gap-2 sm:grid-cols-2">
                            {hipSchema.tests_and_clusters.map((t) => (
                              <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-2.5">
                                <div className="flex flex-wrap items-start justify-between gap-1.5">
                                  <span className="font-extrabold text-[#003B5C]">{t.entity}</span>
                                  <span className={`rounded-full border px-2 py-0.5 text-[9.5px] font-bold ${evidenceBadgeClass(t.badge_tone)}`}>
                                    {tr(t.badge_ca, t.badge_es)}
                                  </span>
                                </div>
                                <div className="mt-1 font-semibold text-slate-800">{tr(t.name_ca, t.name_es)}</div>
                                <div className="mt-0.5 text-[10.5px] text-slate-500">{t.metrics}</div>
                              </div>
                            ))}
                          </div>
                          <div className="rounded-xl border border-slate-200 bg-[#F8FBFE] p-2.5 text-[11px] text-slate-700">
                            <div>{tr(hipSchema.hamstring_tendinopathy.progression_ca, hipSchema.hamstring_tendinopathy.progression_es)}</div>
                            <div className="mt-1 font-semibold text-slate-600">DDx: {tr(hipSchema.hamstring_tendinopathy.ddx_ca, hipSchema.hamstring_tendinopathy.ddx_es)}</div>
                          </div>
                        </div>
                      </SubAccordion>
                    </div>
                  )}
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_2d"
                  code="2D"
                  title={tr(
                    'Cribratge inflamatori ASAS, solapament i diagnòstic diferencial',
                    'Cribado inflamatorio ASAS, solapamiento y diagnóstico diferencial'
                  )}
                  subtitle={tr(
                    'ASAS ≥ 4/5 o rigidesa > 45–60 min + VSG/PCR → Reumatologia (OC AD00001).',
                    'ASAS ≥ 4/5 o rigidez > 45–60 min + VSG/PCR → Reumatología (OC AD00001).'
                  )}
                  isOpen={openSection === 'eeii_2d'}
                  onToggle={() => toggleSection('eeii_2d')}
                  status={state.asasCount >= 4 || state.microcrystallineOrAutoimmune ? 'warn' : 'info'}
                  badges={[`ASAS ${state.asasCount}/5`]}
                  helpTip={help('section_2d')}
                  normalAction={{
                    testId: 'normal-btn-eeii_2d',
                    isNormal:
                      eeii2dOk &&
                      state.asasCount === 0 &&
                      !state.vsgPcrElevated &&
                      !state.hlaB27Positive &&
                      !state.microcrystallineOrAutoimmune &&
                      !state.oaGrade34SurgicalOrInjection &&
                      !state.severeCoxarthrosisOrYoung &&
                      !state.postTraumaticSecondaryOa &&
                      !state.symptomaticDeformity &&
                      !state.surgicalPatellofemoral &&
                      !state.refractoryTrochanteritisAfterRhb &&
                      !state.verySevereAbvdOrInvalidatingIt &&
                      !state.failedWhoStep3 &&
                      !state.oralIntoleranceOrInterventional,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        asasCount: 0,
                        vsgPcrElevated: false,
                        hlaB27Positive: false,
                        microcrystallineOrAutoimmune: false,
                        oaGrade34SurgicalOrInjection: false,
                        severeCoxarthrosisOrYoung: false,
                        postTraumaticSecondaryOa: false,
                        symptomaticDeformity: false,
                        surgicalPatellofemoral: false,
                        refractoryTrochanteritisAfterRhb: false,
                        verySevereAbvdOrInvalidatingIt: false,
                        failedWhoStep3: false,
                        oralIntoleranceOrInterventional: false,
                      }));
                      setEeii2dOk(true);
                    },
                  }}
                >
                  {(() => {
                    const reumaExtraCount =
                      (state.vsgPcrElevated ? 1 : 0) +
                      (state.hlaB27Positive ? 1 : 0) +
                      (state.microcrystallineOrAutoimmune ? 1 : 0);
                    const cotUdKeys = [
                      'oaGrade34SurgicalOrInjection',
                      'severeCoxarthrosisOrYoung',
                      'postTraumaticSecondaryOa',
                      'symptomaticDeformity',
                      'surgicalPatellofemoral',
                      'refractoryTrochanteritisAfterRhb',
                      'verySevereAbvdOrInvalidatingIt',
                      'failedWhoStep3',
                      'oralIntoleranceOrInterventional',
                    ] as const;
                    const cotUdCount = cotUdKeys.filter((k) => state[k]).length;
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          id="sub_eeii_2d_asas"
                          dataTestId="sub-eeii-2d-asas"
                          title={tr('Criteris ASAS i biomarcadors inflamatoris', 'Criterios ASAS y biomarcadores inflamatorios')}
                          subtitle={tr('ASAS 0–5, VSG/PCR, HLA-B27 i microcristal·lins/autoimmunes', 'ASAS 0–5, VSG/PCR, HLA-B27 y microcristalinos/autoinmunes')}
                          pill={`${state.asasCount}/5 · ${reumaExtraCount}/3`}
                          isOpen={openSub === '2d_asas'}
                          onToggle={() => toggleSub('2d_asas')}
                          tone={state.asasCount >= 4 || state.microcrystallineOrAutoimmune ? 'warning' : 'default'}
                        >
                          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                            <label className="rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              ASAS (0–5)
                              <input
                                type="number"
                                min={0}
                                max={5}
                                value={state.asasCount}
                                onChange={(e) => {
                                  setEeii2dOk(false);
                                  setState((s) => ({
                                    ...s,
                                    asasCount: Math.max(0, Math.min(5, Number(e.target.value) || 0)),
                                  }));
                                }}
                                className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.vsgPcrElevated}
                                onChange={(e) => {
                                  setEeii2dOk(false);
                                  setState((s) => ({ ...s, vsgPcrElevated: e.target.checked }));
                                }}
                              />
                              <span>{tr('VSG / PCR elevats', 'VSG / PCR elevados')}</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.hlaB27Positive}
                                onChange={(e) => {
                                  setEeii2dOk(false);
                                  setState((s) => ({ ...s, hlaB27Positive: e.target.checked }));
                                }}
                              />
                              <span>HLA-B27 (+)</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.microcrystallineOrAutoimmune}
                                onChange={(e) => {
                                  setEeii2dOk(false);
                                  setState((s) => ({ ...s, microcrystallineOrAutoimmune: e.target.checked }));
                                }}
                              />
                              <span>{tr('Microcrist. / autoimmune', 'Microcrist. / autoinmune')}</span>
                            </label>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_eeii_2d_ddx"
                          dataTestId="sub-eeii-2d-ddx"
                          title={tr('Diagnòstic diferencial de Genoll / Maluc', 'Diagnóstico diferencial de Rodilla / Cadera')}
                          subtitle={tr('Hoffa, plica, pota d’ànec, Osgood-Schlatter i dolor referit', 'Hoffa, plica, pata de ganso, Osgood-Schlatter y dolor referido')}
                          pill={`${kneeSchema.differential_diagnosis.length} DDx`}
                          isOpen={openSub === '2d_ddx'}
                          onToggle={() => toggleSub('2d_ddx')}
                          tone="default"
                        >
                          <div className="grid gap-2 sm:grid-cols-2">
                            {kneeSchema.differential_diagnosis.map((row) => (
                              <div key={row.id} className="rounded-lg border border-slate-200 bg-white p-2 text-[11px] text-slate-700">
                                {tr(row.ca, row.es)}
                              </div>
                            ))}
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_eeii_2d_cot"
                          dataTestId="sub-eeii-2d-cot"
                          title={tr('Criteris específics de derivació COT / Unitat del Dolor (UD)', 'Criterios específicos de derivación COT / Unidad del Dolor (UD)')}
                          subtitle={tr('OA III–IV, coxartrosi severa/jove, BSA 2026 o refractari 3r escaló OMS', 'OA III–IV, coxartrosis severa/joven, BSA 2026 o refractario 3.er escalón OMS')}
                          pill={`${cotUdCount}/9`}
                          isOpen={openSub === '2d_cot'}
                          onToggle={() => toggleSub('2d_cot')}
                          tone={cotUdCount > 0 ? 'warning' : 'default'}
                        >
                          <div className="grid gap-1.5 sm:grid-cols-2">
                            {(
                              [
                                ['oaGrade34SurgicalOrInjection', tr('OA grau III–IV quirúrgica/infiltrable (COT Ord.)', 'OA grado III–IV quirúrgica/infiltrable (COT Ord.)')],
                                ['severeCoxarthrosisOrYoung', tr('Coxartrosi severa o jove (COT Ord. + BSA 2026)', 'Coxartrosis severa o joven (COT Ord. + BSA 2026)')],
                                ['postTraumaticSecondaryOa', tr('Artrosi secundària postraumàtica (COT Ord.)', 'Artrosis secundaria postraumática (COT Ord.)')],
                                ['symptomaticDeformity', tr('Deformitat articular simptomàtica (COT Ord.)', 'Deformidad articular sintomática (COT Ord.)')],
                                ['surgicalPatellofemoral', tr('Patologia femoropatel·lar quirúrgica (COT Ord.)', 'Patología femoropatelar quirúrgica (COT Ord.)')],
                                ['refractoryTrochanteritisAfterRhb', tr('Trocanteritis refractària post-RHB (COT Ord.)', 'Trocanteritis refractaria post-RHB (COT Ord.)')],
                                ['verySevereAbvdOrInvalidatingIt', tr('Limitació molt greu ABVD / IT invalidant (COT Pref.)', 'Limitación muy grave ABVD / IT invalidante (COT Pref.)')],
                                ['failedWhoStep3', tr('Refractari 3r escaló OMS (UD)', 'Refractario 3.er escalón OMS (UD)')],
                                ['oralIntoleranceOrInterventional', tr('Intolerància oral / intervencionisme (UD)', 'Intolerancia oral / intervencionismo (UD)')],
                              ] as const
                            ).map(([k, lbl]) => (
                              <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white p-2 text-[11px]">
                                <input
                                  type="checkbox"
                                  checked={state[k]}
                                  onChange={(e) => {
                                    setEeii2dOk(false);
                                    setState((s) => ({ ...s, [k]: e.target.checked }));
                                  }}
                                  className="mt-0.5"
                                />
                                <span>{lbl}</span>
                              </label>
                            ))}
                          </div>
                        </SubAccordion>
                      </div>
                    );
                  })()}
                </SectionAccordion>
              </>
            )}

            {/* ================= NIVEL 3 ================= */}
            {activeTier === 3 && (
              <>
                <SectionAccordion
                  id="eeii_3a"
                  code="3A"
                  title={tr(
                    'Banderes, painDETECT (-1..38), Mode Pacient WOMAC (0–96) i opcionals',
                    'Banderas, painDETECT (-1..38), Modo Paciente WOMAC (0–96) y opcionales'
                  )}
                  subtitle={tr(
                    'Barems oficials FisioAPiC (≤ 23 / 24–35 / 36–47 / ≥ 48), EQ-5D i seguiment opcional.',
                    'Baremos oficiales FisioAPiC (≤ 23 / 24–35 / 36–47 / ≥ 48), EQ-5D y seguimiento opcional.'
                  )}
                  isOpen={openSection === 'eeii_3a'}
                  onToggle={() => toggleSection('eeii_3a')}
                  status={ev.womac.rawScore >= 36 || ev.painDetect.category === 'likely' ? 'warn' : 'ok'}
                  badges={[`WOMAC ${ev.womac.rawScore}/96`, `PD ${ev.painDetect.total}`, `VAS ${state.eq5dVas}`]}
                  helpTip={help('section_3a')}
                  guideIds={[{ id: 'eeii_womac_oarsi_calcp', label: 'WOMAC / OARSI' }]}
                  onOpenGuide={openGuide}
                >
                  <div className="space-y-3 text-xs">
                    {/* Franja superior verde-teal Mode Pacient */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#0D9488]/35 bg-[#F0FDFA] p-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D9488] text-white">
                          <Smartphone className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-[#0F766E]">
                            {tr('Mode Pacient (Mòbil / Tablet + Impressió A4)', 'Modo Paciente (Móvil / Tablet + Impresión A4)')}
                          </div>
                          <p className="text-[11px] text-[#115E59]">
                            {tr(
                              'Respostes tàctils grans (WOMAC · painDETECT · EQ-5D) sincronitzades amb el full clínic.',
                              'Respuestas táctiles grandes (WOMAC · painDETECT · EQ-5D) sincronizadas con la hoja clínica.'
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="eeii-patient-mode-btn"
                          onClick={() => {
                            setPatientModeTab('womac');
                            setPatientModeOpen(true);
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0D9488] px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-[#0F766E]"
                        >
                          <Smartphone className="h-3.5 w-3.5" />
                          <span>{tr('Obrir Mode Pacient', 'Abrir Modo Paciente')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerPatientPrint('womac', false)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0D9488]/35 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>{tr('A4 en blanc', 'A4 en blanco')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerPatientPrint('womac', true)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0D9488]/35 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>{tr('A4 emplenat', 'A4 rellenado')}</span>
                        </button>
                      </div>
                    </div>

                    {/* SubAccordion 1: Banderes biopsicosocials / mites i roses */}
                    <SubAccordion
                      id="sub_eeii_3a_flags"
                      dataTestId="eeii-3a-flags"
                      title={tr('Banderes grogues / mites i banderes roses', 'Banderas amarillas / mitos y banderas rosas')}
                      subtitle={tr('Creences («os amb os»), por al desgast i fortaleses protectores', 'Creencias («hueso con hueso»), miedo al desgaste y fortalezas protectoras')}
                      pill={`${yellowMythsCount + pinkFlagsCount}/5`}
                      tone={yellowMythsCount > 0 ? 'warning' : 'default'}
                      isOpen={openSub === '3a_flags'}
                      onToggle={() => toggleSub('3a_flags')}
                    >
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="rounded-lg border border-amber-200 bg-amber-50/70 p-2 font-semibold text-amber-900">
                          {tr('Banderes grogues / mites (0–3)', 'Banderas amarillas / mitos (0–3)')}
                          <input
                            type="number"
                            min={0}
                            max={3}
                            value={yellowMythsCount}
                            onChange={(e) => setYellowMythsCount(Math.max(0, Math.min(3, Number(e.target.value) || 0)))}
                            className="mt-1 w-full rounded border border-amber-300 bg-white px-2 py-1 text-xs"
                          />
                        </label>
                        <label className="rounded-lg border border-pink-200 bg-pink-50/70 p-2 font-semibold text-pink-900">
                          {tr('Banderes roses / fortaleses (0–2)', 'Banderas rosas / fortalezas (0–2)')}
                          <input
                            type="number"
                            min={0}
                            max={2}
                            value={pinkFlagsCount}
                            onChange={(e) => setPinkFlagsCount(Math.max(0, Math.min(2, Number(e.target.value) || 0)))}
                            className="mt-1 w-full rounded border border-pink-300 bg-white px-2 py-1 text-xs"
                          />
                        </label>
                      </div>
                    </SubAccordion>

                    {/* SubAccordion 2: Escales Clíniques i PROMs */}
                    <SubAccordion
                      id="sub_eeii_3a_proms"
                      dataTestId="eeii-3a-proms"
                      title={tr('Escales Clíniques i PROMs (WOMAC · painDETECT · EQ-5D · Opcionals)', 'Escalas Clínicas y PROMs (WOMAC · painDETECT · EQ-5D · Opcionales)')}
                      subtitle={tr('WOMAC 24 ítems (0–96), Freynhagen 2006, Barthel i opcionals OARSI/KOOS/HOOS', 'WOMAC 24 ítems (0–96), Freynhagen 2006, Barthel y opcionales OARSI/KOOS/HOOS')}
                      pill={`${state.womacItems.filter((v) => v !== null).length}/24 W`}
                      tone={ev.womac.rawScore >= 36 || ev.painDetect.category === 'likely' ? 'warning' : 'default'}
                      isOpen={openSub === '3a_proms'}
                      onToggle={() => toggleSub('3a_proms')}
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2">
                          {([
                            ['womac', `WOMAC (${ev.womac.rawScore}/96)`],
                            ['paindetect', `painDETECT (${ev.painDetect.total}/38)`],
                            ['eq5d', `EQ-5D / Barthel (${state.eq5dVas})`],
                            ['optional', tr('Opcionals', 'Opcionales')],
                          ] as const).map(([tabKey, tabLbl]) => (
                            <button
                              key={tabKey}
                              type="button"
                              onClick={() => setPromsTab(tabKey)}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                                promsTab === tabKey
                                  ? 'border-[#0066A1] bg-[#0066A1] text-white'
                                  : 'border-slate-200 bg-white text-[#003B5C] hover:bg-[#E6F2FA]'
                              }`}
                            >
                              {tabLbl}
                            </button>
                          ))}
                        </div>

                        {promsTab === 'womac' && (
                          <div className="rounded-xl border border-[#CBDCEB] bg-white p-3">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                                <span>{tr('WOMAC (24 ítems · 0–96)', 'WOMAC (24 ítems · 0–96)')}</span>
                                {help('womac_cutoffs')}
                              </div>
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-extrabold ${
                                  ev.womac.directExclusionApic
                                    ? 'bg-rose-100 text-rose-800'
                                    : ev.womac.breaksLowComplexity
                                      ? 'bg-amber-100 text-amber-900'
                                      : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {ev.womac.rawScore}/96 ({ev.womac.percent ?? '—'}% · CIF {ev.womac.cifQualifier ?? 'NR'})
                              </span>
                            </div>
                            <div className="mb-2 grid grid-cols-3 gap-1.5 text-[10.5px] font-bold text-[#003B5C]">
                              <div className="rounded bg-[#F4F8FB] px-2 py-1">{tr('Dolor', 'Dolor')}: {ev.womac.painScore}/20</div>
                              <div className="rounded bg-[#F4F8FB] px-2 py-1">{tr('Rigidesa', 'Rigidez')}: {ev.womac.stiffnessScore}/8</div>
                              <div className="rounded bg-[#F4F8FB] px-2 py-1">{tr('Funció', 'Función')}: {ev.womac.functionScore}/68</div>
                            </div>
                            <div className="space-y-2">
                              {[
                                { label: tr('Dolor (5 ítems)', 'Dolor (5 ítems)'), items: womacPainItems, offset: 0 },
                                { label: tr('Rigidesa (2 ítems)', 'Rigidez (2 ítems)'), items: womacStiffItems, offset: 5 },
                                { label: tr('Funció física (17 ítems)', 'Función física (17 ítems)'), items: womacFuncItems, offset: 7 },
                              ].map((grp) => (
                                <div key={grp.label}>
                                  <div className="mb-1 text-[10.5px] font-extrabold uppercase text-slate-500">{grp.label}</div>
                                  <div className="grid gap-1.5 sm:grid-cols-2">
                                    {grp.items.map((it, i) => {
                                      const idx = grp.offset + i;
                                      return (
                                        <label key={it.id} className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-[#F8FBFE] px-2 py-1">
                                          <span className="min-w-0 text-[11px] leading-snug">{tr(it.ca, it.es)}</span>
                                          <select
                                            value={state.womacItems[idx] ?? 0}
                                            onChange={(e) => {
                                              const next = [...state.womacItems];
                                              next[idx] = Number(e.target.value);
                                              setState((st) => ({ ...st, womacItems: next }));
                                            }}
                                            className="shrink-0 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px]"
                                          >
                                            {sharedSchema.womac_questionnaire.scale_labels.map((sc) => (
                                              <option key={sc.value} value={sc.value}>
                                                {sc.value}
                                              </option>
                                            ))}
                                          </select>
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {promsTab === 'paindetect' && (
                          <div className="space-y-2 rounded-xl border border-[#CBDCEB] bg-white p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                                <span>painDETECT (-1 a 38)</span>
                                {help('paindetect')}
                              </div>
                              <span className="text-[11px] text-slate-500">Freynhagen 2006 · Sn 85% / Sp 80%</span>
                            </div>
                            <div className="grid gap-1.5 sm:grid-cols-2">
                              {painDetectData.sensory_items.map((it, idx) => (
                                <label key={it.id} className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2 py-1">
                                  <span className="text-[11px]">{tr(it.text_ca, it.text_es)}</span>
                                  <select
                                    value={state.painDetect.sensoryItems7[idx]}
                                    onChange={(e) => {
                                      const next = [...state.painDetect.sensoryItems7] as [number, number, number, number, number, number, number];
                                      next[idx] = Number(e.target.value);
                                      setState((st) => ({ ...st, painDetect: { ...st.painDetect, enabled: true, sensoryItems7: next } }));
                                    }}
                                    className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px]"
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
                            <div className="flex flex-wrap items-center gap-3 rounded border border-slate-200 bg-[#F8FBFE] p-2">
                              <label className="flex items-center gap-1.5 font-semibold">
                                <span>{tr('Patró:', 'Patrón:')}</span>
                                <select
                                  value={state.painDetect.courseScore}
                                  onChange={(e) => setState((st) => ({ ...st, painDetect: { ...st.painDetect, enabled: true, courseScore: Number(e.target.value) as -1 | 0 | 1 } }))}
                                  className="rounded border border-slate-300 px-1.5 py-0.5 text-[11px]"
                                >
                                  <option value={-1}>-1</option>
                                  <option value={0}>0</option>
                                  <option value={1}>+1</option>
                                </select>
                              </label>
                              <label className="flex items-center gap-1.5 font-semibold">
                                <input
                                  type="checkbox"
                                  checked={state.painDetect.radiates}
                                  onChange={(e) => setState((st) => ({ ...st, painDetect: { ...st.painDetect, enabled: true, radiates: e.target.checked } }))}
                                />
                                <span>{tr('Irradiació (+2)', 'Irradiación (+2)')}</span>
                              </label>
                              <span className="ml-auto font-extrabold text-[#003B5C]">
                                Total: {ev.painDetect.total}/38 ({ev.painDetect.category})
                              </span>
                            </div>
                          </div>
                        )}

                        {promsTab === 'eq5d' && (
                          <div className="grid gap-2.5 sm:grid-cols-3">
                            <label className="rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              EQ-5D-5L {tr('màx.', 'máx.')}
                              <select
                                value={state.eq5dMaxLevel}
                                onChange={(e) => setState((st) => ({ ...st, eq5dMaxLevel: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 }))}
                                className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                              >
                                {[1, 2, 3, 4, 5].map((v) => (
                                  <option key={v} value={v}>
                                    {v} {v >= 3 ? tr('(trenca APiC)', '(rompe APiC)') : ''}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              EQ-VAS (0–100)
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={state.eq5dVas}
                                onChange={(e) => setState((st) => ({ ...st, eq5dVas: Number(e.target.value) || 0 }))}
                                className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                            </label>
                            <label className="rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              Barthel (0–100)
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={state.barthel}
                                onChange={(e) => setState((st) => ({ ...st, barthel: Number(e.target.value) || 0 }))}
                                className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                            </label>
                          </div>
                        )}

                        {promsTab === 'optional' && (
                          <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4">
                            {(
                              [
                                ['akpsKujala', 'AKPS / Kujala'],
                                ['koos', 'KOOS'],
                                ['hoos', 'HOOS'],
                                ['oarsiCoreSet', 'Core Set OARSI'],
                                ['psfs', 'PSFS'],
                                ['tsk11', 'TSK-11 (>27)'],
                                ['pseq', 'PSEQ (>40)'],
                              ] as const
                            ).map(([k, lbl]) => (
                              <label key={k} className="text-[11px] font-semibold">
                                {lbl}
                                <input
                                  type="text"
                                  value={state.optionalProms[k]}
                                  onChange={(e) => setState((st) => ({ ...st, optionalProms: { ...st.optionalProms, [k]: e.target.value } }))}
                                  className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-[11px]"
                                />
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    </SubAccordion>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_3b"
                  code="3B"
                  title={tr('CIM-10, CIE-11 CAL-CP (> 3 m) / Budapest i Objectiu SDM', 'CIM-10, CIE-11 CAL-CP (> 3 m) / Budapest y Objetivo SDM')}
                  subtitle={tr('Codificació diagnòstica precisa per a eCAP i fita pactada.', 'Codificación diagnóstica precisa para eCAP y meta pactada.')}
                  isOpen={openSection === 'eeii_3b'}
                  onToggle={() => toggleSection('eeii_3b')}
                  status={['M17', 'M16', 'M22', 'M70.6'].includes(state.cim10) ? 'ok' : 'warn'}
                  badges={[state.cim10, ...(ev.calCpActive ? ['CAL-CP'] : [])]}
                  helpTip={help('section_3b')}
                >
                  <div className="space-y-3 text-xs">
                    <label className="block font-semibold text-slate-700">
                      {tr('Codi CIM-10 principal', 'Código CIM-10 principal')}
                      <select
                        value={state.cim10}
                        onChange={(e) => setState((s) => ({ ...s, cim10: e.target.value as EeiiCim10 }))}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                      >
                        {sharedSchema.cim10_options.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {tr(opt.label_ca, opt.label_es)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-center gap-2 font-semibold">
                      <input type="checkbox" checked={state.hasOsteoarthritis} onChange={(e) => setState((s) => ({ ...s, hasOsteoarthritis: e.target.checked }))} />
                      <span>{tr('Artrosi confirmada / clínica (activa MG30.31)', 'Artrosis confirmada / clínica (activa MG30.31)')}</span>
                    </label>

                    <div className="rounded-xl border border-[#CBDCEB] bg-white p-3">
                      <div className="mb-1.5 flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                        <span>CIE-11 · CAL-CP ({cie11Data.source})</span>
                        {help('cal_cp_cie11')}
                      </div>
                      {!ev.calCpActive ? (
                        <p className="text-slate-600">
                          {tr(`No actiu: evolució de ${state.durationWeeks} setm. (cal > 12 setm.).`, `No activo: evolución de ${state.durationWeeks} sem (requiere > 12 sem).`)}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="font-semibold">
                              Distress (0–10): {state.calCpDistress}
                              <input type="range" min={0} max={10} value={state.calCpDistress} onChange={(e) => setState((s) => ({ ...s, calCpDistress: Number(e.target.value) }))} className="clinical-slider mt-1 w-full" />
                            </label>
                            <label className="font-semibold">
                              {tr('Interferència (0–10)', 'Interferencia (0–10)')}: {state.calCpInterference}
                              <input type="range" min={0} max={10} value={state.calCpInterference} onChange={(e) => setState((s) => ({ ...s, calCpInterference: Number(e.target.value) }))} className="clinical-slider mt-1 w-full" />
                            </label>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-3 text-[11px]">
                            <label className="font-semibold">
                              Budapest {tr('símpt. (0–4)', 'sínt. (0–4)')}
                              <input type="number" min={0} max={4} value={state.budapestSymptomCategories} onChange={(e) => setState((s) => ({ ...s, budapestSymptomCategories: Math.max(0, Math.min(4, Number(e.target.value) || 0)) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1" />
                            </label>
                            <label className="font-semibold">
                              Budapest {tr('signes (0–4)', 'signos (0–4)')}
                              <input type="number" min={0} max={4} value={state.budapestSignCategories} onChange={(e) => setState((s) => ({ ...s, budapestSignCategories: Math.max(0, Math.min(4, Number(e.target.value) || 0)) }))} className="mt-1 w-full rounded border border-slate-300 px-2 py-1" />
                            </label>
                            <label className="flex items-center gap-1.5 pt-4 font-semibold">
                              <input type="checkbox" checked={state.budapestDiscreteNerveInjury} onChange={(e) => setState((s) => ({ ...s, budapestDiscreteNerveInjury: e.target.checked }))} />
                              <span>{tr('Lesió nerv. (Tipus II)', 'Lesión nerv. (Tipo II)')}</span>
                            </label>
                          </div>
                          <div className="space-y-1.5">
                            {ev.cie11Suggestions.map((sg) => (
                              <div key={sg.code} className="rounded-lg border border-sky-200 bg-[#E6F2FA]/70 px-3 py-2">
                                <div className="font-extrabold text-[#003B5C]">
                                  {sg.code} {sg.foundationId ? `(ID ${sg.foundationId})` : ''} — {tr(sg.labelCa, sg.labelEs)}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <label className="block font-semibold text-slate-700">
                      {tr('Objectiu funcional pactat (SDM)', 'Objetivo funcional pactado (SDM)')}
                      <input
                        type="text"
                        value={sdmGoal}
                        onChange={(e) => setSdmGoal(e.target.value)}
                        placeholder={tr('Ex.: caminar 30 min o pujar 2 pisos sense brot > 24 h.', 'Ej.: caminar 30 min o subir 2 pisos sin brote > 24 h.')}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                      />
                    </label>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_3c"
                  code="3C"
                  title={tr('Matriu Funcional CIF Explicada (b · s · d · e)', 'Matriz Funcional CIF Explicada (b · s · d · e)')}
                  subtitle={tr('Desplegable per domini. Activitat d ≥ .3 trenca baixa complexitat.', 'Desplegable por dominio. Actividad d ≥ .3 rompe baja complejidad.')}
                  isOpen={openSection === 'eeii_3c'}
                  onToggle={() => toggleSection('eeii_3c')}
                  status={maxD >= 3 ? 'warn' : 'info'}
                  badges={[`d máx. .${maxD}`]}
                  helpTip={help('section_3c')}
                >
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-end">
                      <button type="button" onClick={handleAutoFillCif} className="rounded-lg border border-[#0066A1]/30 bg-[#E6F2FA] px-3 py-1.5 text-[11px] font-bold text-[#003B5C] hover:bg-[#d5e9f7]">
                        {tr('Autosuggerir CIF des d’anamnesi / WOMAC', 'Autosugerir CIF desde anamnesis / WOMAC')}
                      </button>
                    </div>
                    <SubAccordion title={tr('Funcions (b280, b710, b730)', 'Funciones (b280, b710, b730)')} pill={`b.${Math.max(cifDomains.bPain, cifDomains.bMobility, cifDomains.bStrength)}`} isOpen={openSub === 'cif_b'} onToggle={() => toggleSub('cif_b')}>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {([['bPain', 'b280 · Dolor'], ['bMobility', tr('b710 · Mobilitat', 'b710 · Movilidad')], ['bStrength', tr('b730 · Força', 'b730 · Fuerza')]] as const).map(([k, lbl]) => (
                          <label key={k} className="font-semibold">
                            {lbl}
                            <select value={cifDomains[k]} onChange={(e) => updateCifDomain(k, Number(e.target.value) as 0 | 1 | 2 | 3 | 4)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]">
                              {[0, 1, 2, 3, 4].map((v) => <option key={v} value={v}>{getCifLabel(v, isCa)}</option>)}
                            </select>
                          </label>
                        ))}
                      </div>
                    </SubAccordion>
                    <SubAccordion title={tr('Estructures (s750)', 'Estructuras (s750)')} pill={`s.${cifDomains.sJoint}`} isOpen={openSub === 'cif_s'} onToggle={() => toggleSub('cif_s')}>
                      <label className="block font-semibold">
                        {tr('s750 · Extremitat inferior (maluc / genoll)', 's750 · Extremidad inferior (cadera / rodilla)')}
                        <select value={cifDomains.sJoint} onChange={(e) => updateCifDomain('sJoint', Number(e.target.value) as 0 | 1 | 2 | 3 | 4)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]">
                          {[0, 1, 2, 3, 4].map((v) => <option key={v} value={v}>{getCifLabel(v, isCa)}</option>)}
                        </select>
                      </label>
                    </SubAccordion>
                    <SubAccordion title={tr('Activitats (d — Tall CatSalut ≥ .3)', 'Actividades (d — Corte CatSalut ≥ .3)')} pill={`d.${maxD}`} tone={maxD >= 3 ? 'warning' : 'default'} isOpen={openSub === 'cif_d'} onToggle={() => toggleSub('cif_d')}>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {([['dWalking', tr('d450 · Caminar', 'd450 · Caminar')], ['dStairs', tr('d4551 · Escales', 'd4551 · Escaleras')], ['dAvdWork', tr('d850 · Feina / AVD', 'd850 · Trabajo / AVD')]] as const).map(([k, lbl]) => (
                          <label key={k} className="font-semibold">
                            {lbl}
                            <select value={cifDomains[k]} onChange={(e) => updateCifDomain(k, Number(e.target.value) as 0 | 1 | 2 | 3 | 4)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]">
                              {[0, 1, 2, 3, 4].map((v) => <option key={v} value={v}>{getCifLabel(v, isCa)}</option>)}
                            </select>
                          </label>
                        ))}
                      </div>
                    </SubAccordion>
                    <SubAccordion title={tr('Factors Ambientals (e · -4 a +4)', 'Factores Ambientales (e · -4 a +4)')} pill={`e.${cifDomains.eEnvironment}`} isOpen={openSub === 'cif_e'} onToggle={() => toggleSub('cif_e')}>
                      <label className="block font-semibold">
                        {tr('Entorn / barreres / suport', 'Entorno / barreras / apoyo')}: {cifDomains.eEnvironment}
                        <input type="range" min={-4} max={4} value={cifDomains.eEnvironment} onChange={(e) => updateCifDomain('eEnvironment', Number(e.target.value) as -4 | -3 | -2 | -1 | 0 | 1 | 2 | 3 | 4)} className="clinical-slider mt-1 w-full" />
                      </label>
                    </SubAccordion>
                  </div>
                </SectionAccordion>
              </>
            )}

            {/* ================= NIVEL 4 ================= */}
            {activeTier === 4 && (
              <>
                <SectionAccordion
                  id="eeii_4a"
                  code="4A"
                  title={tr(
                    'Taula 3 (6–19), Prescriptor PDF S02–S07 i Sub-regles per fenotip',
                    'Tabla 3 (6–19), Prescriptor PDF S02–S07 y Sub-reglas por fenotipo'
                  )}
                  subtitle={tr(
                    'Prefix singular exercici-extremitat-inferior-, portada ICS + QR i guies OA/DFP/TR/GTPS/FAI.',
                    'Prefijo singular exercici-extremitat-inferior-, portada ICS + QR y guías OA/DFP/TR/GTPS/FAI.'
                  )}
                  isOpen={openSection === 'eeii_4a'}
                  onToggle={() => toggleSection('eeii_4a')}
                  status="info"
                  badges={[activeSession.session_code, `T3 ${ev.taula3.total}/19`]}
                  helpTip={help('section_4a')}
                  guideIds={[
                    { id: 'eeii_womac_oarsi_calcp', label: 'WOMAC / OARSI' },
                    { id: 'eeii_bsa_choosing_wisely', label: 'CW / BSA' },
                  ]}
                  onOpenGuide={openGuide}
                >
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-[#CBDCEB] bg-white p-3">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-extrabold text-[#003B5C]">{tr('Taula 3 CatSalut (6–19 pts)', 'Tabla 3 CatSalut (6–19 pts)')}: {ev.taula3.total}/19</span>
                        <span className="rounded-full bg-[#E6F2FA] px-2.5 py-0.5 text-[10.5px] font-bold text-[#003B5C]">
                          {ev.taula3.band === 'LOW' ? tr('7–10 Baixa', '7–10 Baja') : tr('11–19 Mitjana-Alta', '11–19 Media-Alta')}
                        </span>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {sharedSchema.taula_3_catsalut.dimensions.map((dim) => {
                          const key = dim.key as keyof Taula3Input;
                          return (
                            <label key={dim.key} className="text-[11px] font-semibold text-slate-700">
                              {tr(dim.label_ca, dim.label_es)}
                              <select
                                value={state.taula3[key]}
                                onChange={(e) => setState((s) => ({ ...s, taula3: { ...s.taula3, [key]: Number(e.target.value) as 1 | 2 | 3 | 4 } }))}
                                className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]"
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

                    {/* Prescriptor PDF S02–S07 */}
                    <div className="rounded-xl border border-[#CBDCEB] bg-white p-3">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-extrabold text-[#003B5C]">
                          {tr('Prescriptor PDF Canal Salut (S02–S07)', 'Prescriptor PDF Canal Salut (S02–S07)')}
                        </span>
                        <a
                          href={EEII_OFFICIAL_PORTAL_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0066A1] hover:underline"
                        >
                          <span>{tr('Portal oficial', 'Portal oficial')}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                        {CANAL_SALUT_EEII_CATALOG.sessions.map((sess) => {
                          const selected = activeSessionId === sess.level_id;
                          return (
                            <button
                              key={sess.level_id}
                              type="button"
                              onClick={() => setState((s) => ({ ...s, selectedSessionId: sess.level_id as EeiiSessionId }))}
                              className={`rounded-xl border p-2.5 text-left transition ${
                                selected ? 'border-[#0066A1] bg-[#E6F2FA] text-[#003B5C] ring-1 ring-[#0066A1]/40' : 'border-slate-200 bg-[#F8FBFE] hover:border-[#0066A1]/50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 font-extrabold">
                                <span>{sess.session_code}</span>
                                <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-[#0066A1]">RPE {sess.rpe_target}</span>
                              </div>
                              <div className="mt-0.5 line-clamp-2 text-[10.5px] text-slate-600">{tr(sess.focus_ca, sess.focus_es)}</div>
                            </button>
                          );
                        })}
                      </div>
                      {sessionDiffersFromRecommended && (
                        <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-900">
                          {tr(
                            `Nota: sessió seleccionada manualment (${activeSession.session_code}); la suggerida automàticament pel motor és ${recommendedSession.session_code}.`,
                            `Nota: sesión seleccionada manualmente (${activeSession.session_code}); la sugerida automáticamente por el motor es ${recommendedSession.session_code}.`
                          )}
                        </div>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={pdfBusy}
                          onClick={() => void handleGeneratePdf()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066A1] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#003B5C] disabled:opacity-60"
                        >
                          {pdfBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                          <span>{tr(`Generar PDF (Portada ICS + ${activeSession.session_code})`, `Generar PDF (Portada ICS + ${activeSession.session_code})`)}</span>
                        </button>
                        {pdfNotice && <span className="text-[11px] text-slate-700">{pdfNotice}</span>}
                      </div>
                    </div>

                    {/* Sub-reglas por fenotipo */}
                    <div className="grid gap-2 sm:grid-cols-2">
                      {showKnee &&
                        kneeSchema.phenotype_protocols.map((p) => (
                          <div key={p.id} className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5">
                            <div className="font-extrabold text-emerald-900">{tr(p.title_ca, p.title_es)}</div>
                            <p className="mt-0.5 text-[11px] text-emerald-950">{tr(p.detail_ca, p.detail_es)}</p>
                          </div>
                        ))}
                      {showHip &&
                        hipSchema.phenotype_protocols.map((p) => (
                          <div key={p.id} className="rounded-xl border border-sky-200 bg-sky-50/50 p-2.5">
                            <div className="font-extrabold text-[#003B5C]">{tr(p.title_ca, p.title_es)}</div>
                            <p className="mt-0.5 text-[11px] text-slate-800">{tr(p.detail_ca, p.detail_es)}</p>
                          </div>
                        ))}
                    </div>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_4b"
                  code="4B"
                  title={tr(
                    'Factors Modificables, Choosing Wisely, BSA 2026 i Xarxa de Seguretat',
                    'Factores Modificables, Choosing Wisely, BSA 2026 y Red de Seguridad'
                  )}
                  subtitle={tr(
                    'Consells actius, evitar RX/RM rutinària, checklist COT maluc i senyals d’alarma.',
                    'Consejos activos, evitar RX/RM rutinaria, checklist COT cadera y señales de alarma.'
                  )}
                  isOpen={openSection === 'eeii_4b'}
                  onToggle={() => toggleSection('eeii_4b')}
                  status={ev.bsa2026Status.required && !ev.bsa2026Status.complete ? 'warn' : 'ok'}
                  badges={[ev.trafficLight.color, ...(ev.bsa2026Status.required ? ['BSA 2026'] : [])]}
                  helpTip={help('section_4b')}
                  guideIds={[{ id: 'eeii_bsa_choosing_wisely', label: 'CW / BSA' }]}
                  onOpenGuide={openGuide}
                >
                  <div className="space-y-3 text-xs">
                    {/* 1. Factores modificables / consejos activos */}
                    <div className="space-y-2 rounded-2xl border border-[#CBDCEB] bg-[#F4F8FB]/70 p-3.5">
                      <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#003B5C]">
                        <Sparkles className="h-4 w-4 text-[#0066A1]" />
                        <span>{tr('1. Factors Modificables i Consells Actius', '1. Factores Modificables y Consejos Activos')}</span>
                      </h4>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {eeiiEducation.actionableRecommendations.filter((item) => item.id !== 'safety_net').map((item) => (
                          <div key={item.id} className="rounded-xl border border-teal-200 bg-white p-2.5 shadow-2xs">
                            <div className="flex items-center gap-1.5 font-extrabold text-[#0F766E]">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                              <span>{tr(item.factor.ca, item.factor.es)}</span>
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-700">{tr(item.recommendation.ca, item.recommendation.es)}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 2. Choosing Wisely (3 daños) + BSA 2026 */}
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                      <div className="mb-1 flex items-center gap-1.5 font-extrabold text-amber-900">
                        <span>{tr('2. Choosing Wisely — Els 3 danys de la imatge inapropiada', '2. Choosing Wisely — Los 3 daños de la imagen inapropiada')}</span>
                        {help('choosing_wisely_3_harms')}
                      </div>
                      <ul className="list-disc space-y-0.5 pl-4 text-[11px] text-amber-950">
                        {(isCa ? sharedSchema.choosing_wisely_and_bsa.three_harms_ca : sharedSchema.choosing_wisely_and_bsa.three_harms_es).map((ln) => (
                          <li key={ln}>{ln}</li>
                        ))}
                      </ul>
                    </div>

                    <div className={`rounded-xl border p-3 ${ev.bsa2026Status.required && !ev.bsa2026Status.complete ? 'border-amber-300 bg-amber-50' : 'border-[#CBDCEB] bg-white'}`}>
                      <div className="mb-1.5 flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                        <span>{tr(sharedSchema.choosing_wisely_and_bsa.bsa_2026_hip_cot.label_ca, sharedSchema.choosing_wisely_and_bsa.bsa_2026_hip_cot.label_es)}</span>
                        {help('bsa_2026')}
                      </div>
                      <div className="grid gap-1.5 sm:grid-cols-3">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={state.bsa2026.rxPelvisWeightBearing} onChange={(e) => setState((st) => ({ ...st, bsa2026: { ...st.bsa2026, rxPelvisWeightBearing: e.target.checked } }))} />
                          <span>{tr('RX pelvis en càrrega', 'RX pelvis en carga')}</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={state.bsa2026.rxAxialHip} onChange={(e) => setState((st) => ({ ...st, bsa2026: { ...st.bsa2026, rxAxialHip: e.target.checked } }))} />
                          <span>{tr('RX axial de maluc', 'RX axial de cadera')}</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={state.bsa2026.priorConservativeDone} onChange={(e) => setState((st) => ({ ...st, bsa2026: { ...st.bsa2026, priorConservativeDone: e.target.checked } }))} />
                          <span>{tr('Conservador / RHB previ', 'Conservador / RHB previo')}</span>
                        </label>
                      </div>
                    </div>

                    {/* 3. Historia natural / SEFID + Semáforo 24–48 h */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-emerald-950">
                      <div className="font-extrabold text-[#15803D]">
                        {tr('3. ', '3. ')}{tr(eeiiEducation.naturalHistory.title.ca, eeiiEducation.naturalHistory.title.es)}
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px]">
                        {eeiiEducation.naturalHistory.points.map((pt, i) => <li key={i}>{tr(pt.ca, pt.es)}</li>)}
                      </ul>
                      <p className="mt-2 border-t border-emerald-200 pt-1.5 text-[11px] font-semibold">
                        {tr(sharedSchema.discharge_criteria_sefid.ca, sharedSchema.discharge_criteria_sefid.es)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="mb-2 flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                        <span>{tr('Semàfor de càrrega 24–48 h', 'Semáforo de carga 24–48 h')}: {ev.trafficLight.color}</span>
                        {help('traffic_light_24h')}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <label className="font-semibold">
                          EVA {tr('durant exercici', 'durante ejercicio')}: {state.trafficLightInput.evaDuring}/10
                          <input type="range" min={0} max={10} value={state.trafficLightInput.evaDuring} onChange={(e) => setState((st) => ({ ...st, trafficLightInput: { ...st.trafficLightInput, evaDuring: Number(e.target.value) } }))} className="clinical-slider mt-1 w-full" />
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={state.trafficLightInput.returnedToBaselineWithin24h} onChange={(e) => setState((st) => ({ ...st, trafficLightInput: { ...st.trafficLightInput, returnedToBaselineWithin24h: e.target.checked } }))} />
                          <span>{tr('Torna al basal ≤ 24 h', 'Vuelve al basal ≤ 24 h')}</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={state.trafficLightInput.extraMorningStiffnessOrSwelling} onChange={(e) => setState((st) => ({ ...st, trafficLightInput: { ...st.trafficLightInput, extraMorningStiffnessOrSwelling: e.target.checked } }))} />
                          <span>{tr('Vessament / rigidesa extra', 'Derrame / rigidez extra')}</span>
                        </label>
                      </div>
                      <p className="mt-2 rounded-lg bg-[#F4F8FB] px-2.5 py-1.5 text-[11px] text-slate-700">
                        {isCa ? ev.trafficLight.actionCa : ev.trafficLight.actionEs}
                      </p>
                    </div>

                    {/* 4. Xarxa de seguretat obligatòria (siempre al final) */}
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 p-3 text-rose-950">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <div>
                        <div className="font-extrabold uppercase">
                          {tr('4. Xarxa de Seguretat Obligatòria', '4. Red de Seguridad Obligatoria')}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed">
                          {tr(
                            'Reconsultar urgentment si apareixen febre amb articulació calenta o molt inflada, incapacitat per carregar pes / bloqueig real, inflor asimètrica o dolor al panxell (TVP), cama freda o pàl·lida, dolor nocturn insuportable o pèrdua de força neurològica.',
                            'Reconsultar urgentemente si aparecen fiebre con articulación caliente o muy hinchada, incapacidad para apoyar peso / bloqueo real, hinchazón asimétrica o dolor en pantorrilla (TVP), pierna fría o pálida, dolor nocturno insoportable o pérdida de fuerza neurológica.'
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </SectionAccordion>
              </>
            )}
          </TierFlowBar>
        </StratifiedLayout>
      ) : (
        /* ================= VISTA 2 — INFORME COMPLETO eCAP ================= */
        <ReportViewShell
          title={tr('Informe Clínic eCAP — Extremitat Inferior (EEII v1.0.0)', 'Informe Clínico eCAP — Extremidad Inferior (EEII v1.0.0)')}
          subtitle={`${tr(ev.titleCa, ev.titleEs)} · ${ev.ecapCode}`}
          onBackToSheet={() => {
            setViewMode('sheet');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          ecapText={fullEcapText}
          onPrintClinicalReport={() => window.print()}
          onPrintPatientSheet={() => void handleGeneratePdf()}
        >
          {pdfNotice && (
            <div className="no-print rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3.5 py-2 text-xs text-[#003B5C]">
              {pdfNotice}
            </div>
          )}
          <div className="print-container space-y-4">
            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                    {tr('1. Dictamen de complexitat (Taula 3 + Regla d’Or)', '1. Dictamen de complejidad (Tabla 3 + Regla de Oro)')}
                  </div>
                  <h3 className="mt-0.5 text-base font-extrabold text-[#003B5C]">{tr(ev.titleCa, ev.titleEs)}</h3>
                </div>
                <span className="rounded-xl px-3 py-1.5 text-xs font-extrabold text-white" style={{ backgroundColor: visuals.color }}>
                  {ev.ecapCode} · T3 {ev.taula3.total}/19
                </span>
              </div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {(isCa ? ev.reasonsCa : ev.reasonsEs).map((r, i) => <li key={i}>{r}</li>)}
              </ul>
              <details className="mt-3 rounded-xl border border-slate-200 bg-[#F8FBFE] p-3 text-xs">
                <summary className="cursor-pointer font-bold text-[#003B5C]">
                  {tr(`Auditoria de barems (${passCount}/${cutoffAudit.length} compleixen baixa complexitat)`, `Auditoría de baremos (${passCount}/${cutoffAudit.length} cumplen baja complejidad)`)}
                </summary>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {cutoffAudit.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 rounded border border-slate-100 bg-white px-2.5 py-1.5">
                      <span className="font-semibold text-slate-700">{item.dimension}</span>
                      <span className={item.verdictState === 'FAIL_LOW' ? 'font-bold text-rose-700' : item.verdictState === 'PASS_LOW' ? 'font-bold text-emerald-700' : 'text-slate-500'}>
                        {item.patientValue}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            </section>

            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 text-xs shadow-2xs">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                {tr('2. Resum de dades, perfil CIF i CIE-11 CAL-CP', '2. Resumen de datos, perfil CIF y CIE-11 CAL-CP')}
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>CIM-10 / {tr('Mode', 'Modo')}:</strong> {state.cim10} ({formatJointMode(state.jointMode, isCa)})</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>WOMAC:</strong> {ev.womac.rawScore}/96 ({ev.womac.percent ?? '—'}%)</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>EVA / {tr('Evolució', 'Evolución')}:</strong> {state.eva}/10 · {state.durationWeeks} {tr('setm.', 'sem')}</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>ROM / MRC:</strong> G {state.kneeFlexionDeg}° · M {state.hipFlexionDeg}° · MRC {state.mrcMin}</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>NICE / Ottawa:</strong> {ev.niceNg226Met ? '+' : '-'} / {ev.ottawaPositive ? '+' : '-'}</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>painDETECT:</strong> {ev.painDetect.total}/38 ({ev.painDetect.category})</div>
              </div>
              <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
                <strong>{tr('Perfil CIF decodificat:', 'Perfil CIF decodificado:')}</strong>{' '}
                b280.{cifDomains.bPain} · b710.{cifDomains.bMobility} · b730.{cifDomains.bStrength} · s750.{cifDomains.sJoint} · d450.{cifDomains.dWalking} · d4551.{cifDomains.dStairs} · d850.{cifDomains.dAvdWork} · e.{cifDomains.eEnvironment}
              </div>
              {ev.calCpActive && ev.cie11Suggestions.length > 0 && (
                <div className="mt-2 rounded-xl border border-sky-200 bg-[#E6F2FA] p-3">
                  <strong>CIE-11 CAL-CP (&gt; 3 mesos):</strong>{' '}
                  {ev.cie11Suggestions.map((s) => `${s.code}${s.foundationId ? ` (ID ${s.foundationId})` : ''}`).join(' · ')}
                </div>
              )}
              {sdmGoal.trim() && (
                <div className="mt-2 text-slate-700"><strong>{tr('Objectiu SDM:', 'Objetivo SDM:')}</strong> {sdmGoal}</div>
              )}
            </section>

            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 text-xs shadow-2xs">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                {tr('3. Requisits i proves del destí (Choosing Wisely / BSA 2026)', '3. Requisitos y pruebas del destino (Choosing Wisely / BSA 2026)')}
              </div>
              <p className="mt-2 font-bold text-[#003B5C]">
                {ev.imagingBlockedRoutine ? tr('Evitar RX/RM rutinària (Choosing Wisely).', 'Evitar RX/RM rutinaria (Choosing Wisely).') : tr('Valorar imatge dirigida segons sospita clínica.', 'Valorar imagen dirigida según sospecha clínica.')}
              </p>
              {ev.bsa2026Status.required && (
                <div className={`mt-2 rounded-xl border p-3 ${ev.bsa2026Status.complete ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>
                  <strong>{ev.bsa2026Status.complete ? tr('Protocol BSA 2026: COMPLET.', 'Protocolo BSA 2026: COMPLETO.') : tr(`ALERTA BSA 2026 — pendent: ${ev.bsa2026Status.missingCa.join(', ')}.`, `ALERTA BSA 2026 — pendiente: ${ev.bsa2026Status.missingEs.join(', ')}.`)}</strong>
                </div>
              )}
            </section>

            <section className="print-card space-y-2.5 rounded-2xl border border-[#CBDCEB] bg-white p-5 text-xs shadow-2xs">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                {tr('4. Pla d’acció, Canal Salut S02–S07 i xarxa de seguretat', '4. Plan de acción, Canal Salut S02–S07 y red de seguridad')}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
                <div>
                  <div className="font-extrabold text-[#003B5C]">
                    {activeSession.session_code} — {tr(activeSession.title_ca, activeSession.title_es)} (RPE {activeSession.rpe_target})
                  </div>
                  <div className="text-[11px] text-slate-600">{activeSession.file}</div>
                </div>
                <button type="button" disabled={pdfBusy} onClick={() => void handleGeneratePdf()} className="no-print inline-flex items-center gap-1.5 rounded-xl bg-[#0066A1] px-3 py-2 text-[11px] font-extrabold text-white hover:bg-[#003B5C]">
                  <Download className="h-3.5 w-3.5" />
                  <span>PDF {activeSession.session_code}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-700">
                {tr(sharedSchema.communication_scripts_nocebo_free.cartilage_sponge_ca, sharedSchema.communication_scripts_nocebo_free.cartilage_sponge_es)}
              </p>
            </section>

            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 shadow-2xs">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{tr('5. Text estructurat eCAP / SOAP', '5. Texto estructurado eCAP / SOAP')}</span>
                </div>
                <div className="no-print flex items-center gap-2">
                  <div className="inline-flex rounded-lg border border-[#CBDCEB] bg-[#F4F8FB] p-0.5 text-[10px] font-bold">
                    {(['ca', 'es'] as const).map((l) => (
                      <button key={l} type="button" onClick={() => setMeapOutputLang(l)} className={`rounded px-2 py-0.5 ${meapOutputLang === l ? 'bg-[#0066A1] text-white' : 'text-[#003B5C]'}`}>
                        {l.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={() => void handleCopyFullReport()} className="rounded-lg bg-[#0066A1] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#003B5C]">
                    {reportCopied ? <span className="inline-flex items-center gap-1"><Check className="h-3 w-3" /> {tr('Copiat!', '¡Copiado!')}</span> : tr('Copiar', 'Copiar')}
                  </button>
                </div>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] p-3.5 font-mono text-[11px] leading-relaxed text-slate-800">
                {fullEcapText}
              </pre>
            </section>
          </div>
        </ReportViewShell>
      )}

      {/* Cajón lateral de 12 esquemas SVG animados */}
      <GuideDrawer
        open={guidesOpen}
        onClose={() => setGuidesOpen(false)}
        guides={EEII_GUIDES}
        initialGuideId={initialGuideId}
        regionLabel={tr(
          `Extremitat Inferior (EEII v1.0.0) · ${EEII_GUIDES.length} guies i esquemes animats`,
          `Extremidad Inferior (EEII v1.0.0) · ${EEII_GUIDES.length} guías y esquemas animados`
        )}
      />

      {/* Modal: Metàfores */}
      <ClinicalModal
        isOpen={eduOpen}
        onClose={() => setEduOpen(false)}
        title={tr('Educació i Metàfores — Extremitat Inferior (EEII)', 'Educación y Metáforas — Extremidad Inferior (EEII)')}
        subtitle={tr('Comunicació nocebo-free i gestió de càrregues (GLA:D / PEAK / Grimaldi)', 'Comunicación nocebo-free y gestión de cargas (GLA:D / PEAK / Grimaldi)')}
        icon={<GlassWater className="h-5 w-5 text-white" />}
        testId="eeii-modal-education"
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-emerald-950">
            <h3 className="font-extrabold text-[#15803D]">{tr(eeiiEducation.naturalHistory.title.ca, eeiiEducation.naturalHistory.title.es)}</h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              {eeiiEducation.naturalHistory.points.map((pt, idx) => <li key={idx}>{tr(pt.ca, pt.es)}</li>)}
            </ul>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {eeiiEducation.metaphors.map((m) => (
              <div key={m.id} className="rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] p-3.5">
                <span className="inline-block rounded-full bg-[#E6F2FA] px-2 py-0.5 text-[10px] font-bold text-[#0066A1]">
                  {tr(m.badge.ca, m.badge.es)}
                </span>
                <h4 className="mt-1.5 flex items-center gap-1.5 text-sm font-extrabold text-[#003B5C]">
                  <Flame className="h-4 w-4 text-[#0066A1]" />
                  <span>{tr(m.title.ca, m.title.es)}</span>
                </h4>
                <p className="mt-1 text-[11px] text-slate-600">{tr(m.clinicalIdea.ca, m.clinicalIdea.es)}</p>
                <blockquote className="mt-2 rounded-lg border-l-3 border-[#0066A1] bg-white p-2.5 italic text-slate-800">
                  {tr(m.patientScript.ca, m.patientScript.es)}
                </blockquote>
                <p className="mt-2 text-[11px] font-semibold text-[#0F766E]">{tr(m.microAction.ca, m.microAction.es)}</p>
              </div>
            ))}
          </div>
        </div>
      </ClinicalModal>

      {/* Modal: Derivació AP-AE */}
      <ClinicalModal
        isOpen={refOpen}
        onClose={() => setRefOpen(false)}
        title={tr(eeiiReferralTable.title.ca, eeiiReferralTable.title.es)}
        subtitle={tr(eeiiReferralTable.subtitle.ca, eeiiReferralTable.subtitle.es)}
        icon={<Route className="h-5 w-5 text-white" />}
        testId="eeii-modal-referral"
      >
        <div className="space-y-2.5 text-xs">
          {eeiiReferralTable.rows.map((row) => {
            const toneClass =
              row.tone === 'red'
                ? 'border-rose-200 bg-rose-50/70'
                : row.tone === 'amber'
                  ? 'border-amber-200 bg-amber-50/60'
                  : row.tone === 'teal'
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-[#CBDCEB] bg-[#F8FBFE]';
            return (
              <div key={row.destination} className={`rounded-xl border p-3.5 ${toneClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold text-[#003B5C]">{tr(row.label.ca, row.label.es)}</div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-[#0066A1]">
                      {tr(row.priorityBadge.ca, row.priorityBadge.es)}
                    </span>
                    <span className="rounded bg-[#003B5C] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      {row.ecapCode}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-slate-800">{tr(row.criteria.ca, row.criteria.es)}</p>
                <p className="mt-1 text-[11px] font-semibold text-slate-600">{tr(row.imagingAndEcap.ca, row.imagingAndEcap.es)}</p>
              </div>
            );
          })}
        </div>
      </ClinicalModal>

      {/* Modal: Biblio */}
      <ClinicalModal
        isOpen={bibOpen}
        onClose={() => setBibOpen(false)}
        title={tr('Guies Clíniques i Bibliografia — EEII', 'Guías Clínicas y Bibliografía — EEII')}
        subtitle={tr('Ordenades per any descendent · Sense DOIs/anys no verificats', 'Ordenadas por año descendente · Sin DOIs/años no verificados')}
        icon={<BookOpen className="h-5 w-5 text-white" />}
        testId="eeii-modal-biblio"
      >
        <div className="space-y-2.5 text-xs">
          {eeiiBibliography.map((ref) => (
            <div key={ref.id} className="rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-[#003B5C] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  {ref.year ?? tr('Ref.', 'Ref.')}
                </span>
                <span className="text-[10.5px] font-semibold text-slate-500">{ref.source}</span>
              </div>
              <div className="mt-1 font-extrabold text-[#003B5C]">{ref.title}</div>
              <div className="text-[11px] text-slate-600">{ref.authors}</div>
              <p className="mt-1 text-[11px] text-slate-700">{tr(ref.summary.ca, ref.summary.es)}</p>
              {ref.url && (
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#0066A1] hover:underline">
                  <span>{tr('Obrir portal oficial', 'Abrir portal oficial')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </ClinicalModal>

      {/* Modal Mode Pacient a pantalla completa (touch ≥ 44 px, Escape, sincronizado) */}
      {patientModeOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-0 sm:p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={tr('Mode Pacient — Extremitat Inferior (EEII)', 'Modo Paciente — Extremidad Inferior (EEII)')}
          data-testid="eeii-patient-mode-modal"
          onClick={() => setPatientModeOpen(false)}
        >
          <div
            className="flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[92vh] sm:max-w-3xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F766E] px-4 py-3 text-white">
              <div>
                <h2 className="text-base font-extrabold">{tr('Mode Pacient — Extremitat Inferior (EEII)', 'Modo Paciente — Extremidad Inferior (EEII)')}</h2>
                <p className="text-[11px] text-teal-100">
                  {tr('Respongui tocant la seva opció (0 = cap dificultat, 4 = extrema).', 'Responda tocando su opción (0 = ninguna dificultad, 4 = extrema).')}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => triggerPatientPrint(patientModeTab, false)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-white/15 px-2.5 text-[11px] font-bold hover:bg-white/25"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tr('Imprimir en blanc', 'Imprimir en blanco')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerPatientPrint(patientModeTab, true)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-white/15 px-2.5 text-[11px] font-bold hover:bg-white/25"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tr('Imprimir emplenat', 'Imprimir rellenado')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPatientModeOpen(false)}
                  aria-label={tr('Tancar Mode Pacient', 'Cerrar Modo Paciente')}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white/20 hover:bg-white/30"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex gap-1.5 border-b border-slate-200 bg-[#F4F8FB] px-4 py-2.5">
              {([
                ['womac', `WOMAC (${ev.womac.rawScore}/96)`],
                ['paindetect', `painDETECT (${ev.painDetect.total})`],
                ['eq5d', `EQ-VAS (${state.eq5dVas})`],
              ] as const).map(([tk, tl]) => (
                <button
                  key={tk}
                  type="button"
                  onClick={() => setPatientModeTab(tk)}
                  className={`min-h-[44px] flex-1 rounded-xl border px-3 text-xs font-extrabold transition ${
                    patientModeTab === tk
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-slate-200 bg-white text-[#003B5C]'
                  }`}
                >
                  {tl}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 text-sm space-y-4">
              {patientModeTab === 'womac' && (
                <>
                  {[
                    { label: tr('Dolor (5 ítems)', 'Dolor (5 ítems)'), items: womacPainItems, offset: 0 },
                    { label: tr('Rigidesa (2 ítems)', 'Rigidez (2 ítems)'), items: womacStiffItems, offset: 5 },
                    { label: tr('Funció física (17 ítems)', 'Función física (17 ítems)'), items: womacFuncItems, offset: 7 },
                  ].map((grp) => (
                    <div key={grp.label} className="space-y-2.5">
                      <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0066A1]">{grp.label}</h3>
                      {grp.items.map((it, i) => {
                        const idx = grp.offset + i;
                        const val = state.womacItems[idx];
                        return (
                          <div key={it.id} className="rounded-xl border border-slate-200 bg-[#F8FBFE] p-3">
                            <div className="mb-2 font-bold text-[#003B5C]">{tr(it.ca, it.es)}</div>
                            <div className="grid grid-cols-5 gap-1.5">
                              {[0, 1, 2, 3, 4].map((score) => (
                                <button
                                  key={score}
                                  type="button"
                                  onClick={() => {
                                    const next = [...state.womacItems];
                                    next[idx] = score;
                                    setState((st) => ({ ...st, womacItems: next }));
                                  }}
                                  className={`min-h-[46px] rounded-xl border text-base font-extrabold transition ${
                                    val === score
                                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                      : 'border-slate-300 bg-white text-slate-700'
                                  }`}
                                >
                                  {score}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </>
              )}

              {patientModeTab === 'paindetect' && (
                <div className="space-y-3">
                  {painDetectData.sensory_items.map((it, idx) => {
                    const val = state.painDetect.sensoryItems7[idx];
                    return (
                      <div key={it.id} className="rounded-xl border border-slate-200 bg-[#F8FBFE] p-3">
                        <div className="mb-2 font-bold text-[#003B5C]">{tr(it.text_ca, it.text_es)}</div>
                        <div className="grid grid-cols-6 gap-1.5">
                          {[0, 1, 2, 3, 4, 5].map((score) => (
                            <button
                              key={score}
                              type="button"
                              onClick={() => {
                                const next = [...state.painDetect.sensoryItems7] as [number, number, number, number, number, number, number];
                                next[idx] = score;
                                setState((st) => ({
                                  ...st,
                                  painDetect: { ...st.painDetect, enabled: true, sensoryItems7: next },
                                }));
                              }}
                              className={`min-h-[46px] rounded-xl border text-base font-extrabold transition ${
                                val === score
                                  ? 'border-[#0066A1] bg-[#0066A1] text-white'
                                  : 'border-slate-300 bg-white text-slate-700'
                              }`}
                            >
                              {score}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 font-bold">
                    <span>{tr('El dolor s’irradia per la cama?', '¿El dolor se irradia por la pierna?')}</span>
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={state.painDetect.radiates}
                      onChange={(e) =>
                        setState((st) => ({ ...st, painDetect: { ...st.painDetect, enabled: true, radiates: e.target.checked } }))
                      }
                    />
                  </label>
                </div>
              )}

              {patientModeTab === 'eq5d' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-200 bg-[#F8FBFE] p-4">
                    <div className="mb-2 font-bold text-[#003B5C]">
                      {tr('Estat de salut avui (0 = pitjor, 100 = millor):', 'Estado de salud hoy (0 = peor, 100 = mejor):')} {state.eq5dVas}/100
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={state.eq5dVas}
                      onChange={(e) => setState((st) => ({ ...st, eq5dVas: Number(e.target.value) }))}
                      className="clinical-slider w-full"
                    />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-[#F8FBFE] p-4">
                    <div className="mb-2 font-bold text-[#003B5C]">
                      {tr('Dificultat general EQ-5D (1 = cap, 5 = extrema)', 'Dificultad general EQ-5D (1 = ninguna, 5 = extrema)')}
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {([1, 2, 3, 4, 5] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setState((st) => ({ ...st, eq5dMaxLevel: lvl }))}
                          className={`min-h-[48px] rounded-xl border text-lg font-extrabold ${
                            state.eq5dMaxLevel === lvl
                              ? 'border-[#0F766E] bg-[#0F766E] text-white'
                              : 'border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-[#F8FBFE] px-4 py-3">
              <div className="text-xs font-extrabold text-[#003B5C]">
                {patientModeTab === 'womac'
                  ? `WOMAC: ${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%)`
                  : patientModeTab === 'paindetect'
                    ? `painDETECT: ${ev.painDetect.total}/38`
                    : `EQ-VAS: ${state.eq5dVas}/100`}
              </div>
              <button
                type="button"
                onClick={() => setPatientModeOpen(false)}
                className="min-h-[44px] rounded-xl bg-[#0066A1] px-5 text-xs font-extrabold text-white hover:bg-[#003B5C]"
              >
                {tr('Fet / Tornar', 'Listo / Volver')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Hoja imprimible A4 para el paciente (sin frases RGPD) */}
    {patientPrintJob && (
      <div className="print-only bg-white p-6 text-slate-900">
        <div className="flex items-center justify-between border-b-2 border-[#0066A1] pb-3">
          <IcsLogo />
          <div className="text-right text-xs">
            <div className="font-bold text-[#003B5C]">
              {tr('Extremitat Inferior (EEII) — Qüestionari del Pacient', 'Extremidad Inferior (EEII) — Cuestionario del Paciente')}
            </div>
            <div>{tr('Data:', 'Fecha:')} {new Date().toLocaleDateString(isCa ? 'ca-ES' : 'es-ES')}</div>
            <div>{patientPrintJob.filled ? tr('Còpia amb respostes', 'Copia con respuestas') : tr('Imprès en blanc', 'Impreso en blanco')}</div>
          </div>
        </div>
        <div className="mt-4 space-y-2.5 text-xs">
          <h2 className="text-sm font-extrabold text-[#003B5C]">
            {patientPrintJob.scale === 'womac'
              ? 'WOMAC (0–96)'
              : patientPrintJob.scale === 'paindetect'
                ? 'painDETECT (Freynhagen 2006)'
                : 'EQ-5D-5L / EQ-VAS'}
          </h2>
          {patientPrintJob.scale === 'womac' && (
            <div className="space-y-1.5">
              {sharedSchema.womac_questionnaire.items.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between border-b border-slate-200 pb-1">
                  <span>{tr(item.ca, item.es)}</span>
                  <span className="font-mono font-bold">
                    {patientPrintJob.filled ? `[ ${state.womacItems[idx] ?? ' '} ]` : '[ 0 ] [ 1 ] [ 2 ] [ 3 ] [ 4 ]'}
                  </span>
                </div>
              ))}
              {patientPrintJob.filled && (
                <div className="pt-2 font-extrabold text-[#003B5C]">
                  WOMAC Total: {ev.womac.rawScore}/96 ({ev.womac.percent ?? '—'}%)
                </div>
              )}
            </div>
          )}
          {patientPrintJob.scale === 'paindetect' && (
            <div className="space-y-2">
              {painDetectData.sensory_items.map((it, idx) => (
                <div key={it.id} className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span>{tr(it.text_ca, it.text_es)}</span>
                  <span className="font-mono font-bold">
                    {patientPrintJob.filled ? `[ ${state.painDetect.sensoryItems7[idx]} ]` : '[ 0 ] [ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]'}
                  </span>
                </div>
              ))}
              {patientPrintJob.filled && (
                <div className="pt-2 font-extrabold text-[#003B5C]">painDETECT: {ev.painDetect.total}/38</div>
              )}
            </div>
          )}
          {patientPrintJob.scale === 'eq5d' && (
            <div className="space-y-2">
              <div>{tr('Dificultat general (1–5):', 'Dificultad general (1–5):')} {patientPrintJob.filled ? state.eq5dMaxLevel : '____'}</div>
              <div>{tr('Estat de salut avui EQ-VAS (0–100):', 'Estado de salud hoy EQ-VAS (0–100):')} {patientPrintJob.filled ? state.eq5dVas : '____'}</div>
            </div>
          )}
        </div>
      </div>
    )}
    </>
  );
};

export default EeiiModule;
