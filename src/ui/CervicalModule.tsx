/* Módulo clínico Columna Cervical v1.0.0 (ICS · APiC / CatSalut) — Molde maestro 4 Niveles (1A–4B),
 * LiveSummarySidebar en vivo, Vista 2 Informe Completo eCAP, Body Chart cervical/EESS, 12 esquemas SVG,
 * modales compartidos (Metàfores, Derivació AP-AE, Biblio), Prescriptor PDF Canal Salut S02–S07 y guarda F5.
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
import cervicalSchema from '../data/cervical.schema.json';
import painDetectData from '../data/shared/paindetect.json';
import cie11Data from '../data/shared/cie11_calcp.json';
import { CERVICAL_HELP_CA, CERVICAL_HELP_ES, type CervicalHelpKey } from '../data/cervical/cervicalHelp.ts';
import { CERVICAL_GUIDES } from '../data/cervical/cervicalGuides.ts';
import {
  cervicalBibliography,
  cervicalEducation,
  cervicalReferralTable,
} from '../data/cervical/cervicalEducationAndRefs.ts';
import {
  CERVICAL_DEMO_CASES,
  buildDemoCervicalState,
} from '../data/cervical/cervicalDemoCases.ts';
import {
  CANAL_SALUT_CERVICAL_CATALOG,
  CERVICAL_OFFICIAL_PORTAL_URL,
} from '../exercises/canalSalutCatalog.ts';
import {
  buildCervicalEcapText,
  createInitialCervicalState,
  evaluateCervical,
  type CervicalCim10,
  type CervicalDestination,
  type CervicalEvaluation,
  type CervicalLang,
  type CervicalSessionId,
  type CervicalState,
  type Taula3Input,
} from '../engine/cervicalEngine.ts';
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

export interface CervicalModuleProps {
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

function useLangTyped(): { lang: CervicalLang; tr: (ca: string, es: string) => string } {
  return (useLangRaw as unknown as () => { lang: CervicalLang; tr: (ca: string, es: string) => string })();
}

const CERVICAL_DRAFT_KEY = 'ics_msk_draft_cervical_v1';

interface CervicalCifDomains {
  bPain: 0 | 1 | 2 | 3 | 4;
  bMobility: 0 | 1 | 2 | 3 | 4;
  bSleep: 0 | 1 | 2 | 3 | 4;
  sCervical: 0 | 1 | 2 | 3 | 4;
  dWorkAvd: 0 | 1 | 2 | 3 | 4;
  dCarryLift: 0 | 1 | 2 | 3 | 4;
  dDrivingRead: 0 | 1 | 2 | 3 | 4;
  eEnvironment: -4 | -3 | -2 | -1 | 0 | 1 | 2 | 3 | 4;
}

interface CervicalDraftPayload {
  state: CervicalState;
  bodyChartStrokes: BodyChartStroke[];
  sdmGoal: string;
  workStatus: string;
  filter0ReviewedNormal: boolean;
  cifDomains: CervicalCifDomains;
  activeDemoId: string;
}

const INITIAL_CIF_DOMAINS: CervicalCifDomains = {
  bPain: 1,
  bMobility: 1,
  bSleep: 0,
  sCervical: 1,
  dWorkAvd: 1,
  dCarryLift: 0,
  dDrivingRead: 0,
  eEnvironment: 0,
};

function createEmptyDraftSignature(): string {
  return JSON.stringify({
    state: createInitialCervicalState(),
    bodyChartStrokes: [],
    sdmGoal: '',
    workStatus: 'active_no_it',
    filter0ReviewedNormal: false,
    cifDomains: INITIAL_CIF_DOMAINS,
  });
}

const EMPTY_DRAFT_SIGNATURE = createEmptyDraftSignature();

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
  page.drawText(toPdfAscii(isCa ? session.title_ca : session.title_es), {
    x: 48,
    y: y - 16,
    size: 11,
    font: fontBold,
    color: navy,
  });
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

function getDestinationVisuals(dest: CervicalDestination): { color: string; badge: string } {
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

function buildCompactEcap(state: CervicalState, ev: CervicalEvaluation, lang: CervicalLang, sdmGoal: string): string {
  const isCa = lang === 'ca';
  const lines = [
    `[CERVICAL v1.0.0 · ${isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente')}] ${isCa ? ev.titleCa : ev.titleEs}`,
    `CIM-10: ${state.cim10} | NPTF ${ev.nptfGrade} | ${isCa ? 'Quadre' : 'Cuadro'} ${ev.apPattern} | ${state.durationWeeks} ${isCa ? 'setm.' : 'sem'} | EVA ${state.eva}/10`,
    `NPQ: ${ev.npq.percent !== null ? `${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore})` : 'NR'} | Wainner: ${ev.wainner.positiveCount}/4 | painDETECT: ${ev.painDetect.total} | ${isCa ? 'Taula 3' : 'Tabla 3'}: ${ev.taula3.total}/19`,
    `${isCa ? 'Seguretat' : 'Seguridad'}: 5D-3N=${ev.manipulationContraindicated ? 'ALERTA' : '-'}, S13.4=${state.traumaS134 ? 'Sí' : 'No'}, ${isCa ? 'Imatge' : 'Imagen'}: ${isCa ? ev.imagingAdvice.labelCa : ev.imagingAdvice.labelEs}.`,
  ];
  if (sdmGoal.trim()) lines.push(`SDM: ${sdmGoal.trim()}`);
  return lines.join('\n');
}

function buildVolant7(state: CervicalState, ev: CervicalEvaluation, lang: CervicalLang, sdmGoal: string): string {
  const isCa = lang === 'ca';
  const session =
    CANAL_SALUT_CERVICAL_CATALOG.sessions.find(
      (s) => s.level_id === (state.selectedSessionId ?? ev.recommendedSessionId)
    ) ?? CANAL_SALUT_CERVICAL_CATALOG.sessions[0];
  return [
    isCa ? 'VOLANT 7 DADES — COLUMNA CERVICAL (ICS)' : 'VOLANTE 7 DATOS — COLUMNA CERVICAL (ICS)',
    `1. ${isCa ? 'Destí' : 'Destino'}: ${isCa ? ev.titleCa : ev.titleEs} [${isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente')}]`,
    `2. CIM-10: ${state.cim10} (NPTF ${ev.nptfGrade}, ${isCa ? 'Quadre' : 'Cuadro'} ${ev.apPattern})`,
    `3. ${isCa ? 'Cronologia / EVA' : 'Cronología / EVA'}: ${state.durationWeeks} ${isCa ? 'setm.' : 'sem'} · EVA ${state.eva}/10`,
    `4. ${isCa ? 'Seguretat' : 'Seguridad'}: Red Flags=${ev.filterReached === 0 ? 'Sí' : 'No'} · 5D-3N/Mielop.=${ev.manipulationContraindicated ? 'Sí' : 'No'} · S13.4=${state.traumaS134 ? 'Sí' : 'No'}`,
    `5. ${isCa ? 'Escales' : 'Escalas'}: NPQ ${ev.npq.percent ?? '—'}% (${ev.npq.rawScore}/${ev.npq.maxScore}) · EQ-VAS ${state.eq5dVas}/100 · Barthel ${state.barthel} · ${isCa ? 'Sòl' : 'Suelo'} ${state.floorTestAutonomous ? 'Sí' : 'No'}`,
    `6. ${isCa ? 'Exploració' : 'Exploración'}: Wainner ${ev.wainner.positiveCount}/4 · Rot. ${state.aromRotationIpsiDeg ?? 'NR'}° · MRC mín. ${state.mrcMin}/5 · ASAS ${ev.asasCount}/7`,
    `7. ${isCa ? 'Pla' : 'Plan'}: ${isCa ? ev.imagingAdvice.labelCa : ev.imagingAdvice.labelEs} · Canal Salut ${session.session_code}${sdmGoal.trim() ? ` · SDM: ${sdmGoal.trim()}` : ''}`,
  ].join('\n');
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

export const CervicalModule: React.FC<CervicalModuleProps> = ({ onGoHome }) => {
  const { lang, tr } = useLangTyped();
  const isCa = lang === 'ca';

  const initialDraft = React.useMemo(() => loadSessionDraft<CervicalDraftPayload>(CERVICAL_DRAFT_KEY), []);

  const [state, setState] = React.useState<CervicalState>(() =>
    initialDraft?.state ? initialDraft.state : createInitialCervicalState()
  );
  const [bodyChartStrokes, setBodyChartStrokes] = React.useState<BodyChartStroke[]>(
    () => initialDraft?.bodyChartStrokes ?? []
  );
  const [sdmGoal, setSdmGoal] = React.useState<string>(() => initialDraft?.sdmGoal ?? '');
  const [workStatus, setWorkStatus] = React.useState<string>(() => initialDraft?.workStatus ?? 'active_no_it');
  const [filter0ReviewedNormal, setFilter0ReviewedNormal] = React.useState<boolean>(
    () => initialDraft?.filter0ReviewedNormal ?? false
  );
  const [cifDomains, setCifDomains] = React.useState<CervicalCifDomains>(
    () => initialDraft?.cifDomains ?? INITIAL_CIF_DOMAINS
  );
  const [activeDemoId, setActiveDemoId] = React.useState<string>(() => initialDraft?.activeDemoId ?? '');

  // Navegación estratificada: siempre arranca colapsado en Vista 1, Nivel 1
  const [viewMode, setViewMode] = React.useState<'sheet' | 'report'>('sheet');
  const [activeTier, setActiveTier] = React.useState<number>(1);
  const [openSection, setOpenSection] = React.useState<string | null>(null);
  const [openSub, setOpenSub] = React.useState<string | null>(null);
  const [openRfGroup, setOpenRfGroup] = React.useState<string | null>(null);
  const [cerv1cOk, setCerv1cOk] = React.useState<boolean>(false);
  const [cerv2bOk, setCerv2bOk] = React.useState<boolean>(false);
  const [cerv2cOk, setCerv2cOk] = React.useState<boolean>(false);
  const [cerv2dOk, setCerv2dOk] = React.useState<boolean>(false);

  // Modales y cajón de esquemas SVG
  const [guidesOpen, setGuidesOpen] = React.useState<boolean>(false);
  const [initialGuideId, setInitialGuideId] = React.useState<string | null>(null);
  const [eduOpen, setEduOpen] = React.useState<boolean>(false);
  const [refOpen, setRefOpen] = React.useState<boolean>(false);
  const [bibOpen, setBibOpen] = React.useState<boolean>(false);

  // eCAP en vivo
  const [meapFormat, setMeapFormat] = React.useState<'minims' | 'full' | 'volant'>('full');
  const [meapOutputLang, setMeapOutputLang] = React.useState<CervicalLang>(lang);
  const [reportCopied, setReportCopied] = React.useState<boolean>(false);
  const [demoNotice, setDemoNotice] = React.useState<string | null>(null);

  // Estado del prescriptor PDF
  const [pdfBusy, setPdfBusy] = React.useState<boolean>(false);
  const [pdfNotice, setPdfNotice] = React.useState<string | null>(null);
  const [patientModeOpen, setPatientModeOpen] = React.useState<boolean>(false);
  const [patientModeTab, setPatientModeTab] = React.useState<'npq' | 'paindetect' | 'eq5d'>('npq');
  const [patientPrintJob, setPatientPrintJob] = React.useState<{
    scale: 'npq' | 'paindetect' | 'eq5d';
    filled: boolean;
  } | null>(null);
  const [promsTab, setPromsTab] = React.useState<'npq' | 'paindetect' | 'eq5d'>('npq');

  React.useEffect(() => {
    setMeapOutputLang(lang);
    if (activeDemoId) {
      const demo = CERVICAL_DEMO_CASES.find((d) => d.id === activeDemoId);
      if (demo?.clinicianNoteBi) {
        const otherLang: CervicalLang = lang === 'ca' ? 'es' : 'ca';
        setState((prev) =>
          prev.clinicianNote === demo.clinicianNoteBi?.[otherLang]
            ? { ...prev, clinicianNote: demo.clinicianNoteBi[lang] }
            : prev
        );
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

  const triggerPatientPrint = (scale: 'npq' | 'paindetect' | 'eq5d', filled: boolean): void => {
    setPatientPrintJob({ scale, filled });
    window.setTimeout(() => {
      window.print();
    }, 90);
  };

  // Persistencia de borrador en sessionStorage + aviso beforeunload (F5)
  const currentSignature = React.useMemo(
    () =>
      JSON.stringify({
        state,
        bodyChartStrokes,
        sdmGoal,
        workStatus,
        filter0ReviewedNormal,
        cifDomains,
      }),
    [state, bodyChartStrokes, sdmGoal, workStatus, filter0ReviewedNormal, cifDomains]
  );

  const isDirty = currentSignature !== EMPTY_DRAFT_SIGNATURE;
  useUnsavedSessionGuard(isDirty);

  React.useEffect(() => {
    if (!isDirty) {
      clearSessionDraft(CERVICAL_DRAFT_KEY);
      return;
    }
    saveSessionDraft<CervicalDraftPayload>(CERVICAL_DRAFT_KEY, {
      state,
      bodyChartStrokes,
      sdmGoal,
      workStatus,
      filter0ReviewedNormal,
      cifDomains,
      activeDemoId,
    });
  }, [isDirty, state, bodyChartStrokes, sdmGoal, workStatus, filter0ReviewedNormal, cifDomains, activeDemoId]);

  const ev = React.useMemo(() => evaluateCervical(state), [state]);
  const visuals = getDestinationVisuals(ev.destination);

  const hasAnyFilter0Flag =
    ev.filterReached === 0 ||
    state.myelopathy.subacuteSymptomsOrSigns ||
    state.myelopathy.hoffman ||
    state.myelopathy.babinski ||
    state.myelopathy.ankleClonus ||
    state.myelopathy.lhermitte ||
    state.upperInstability.sharpPurserPositive ||
    state.upperInstability.transverseLigamentPositive;

  const activeSessionId: CervicalSessionId = state.selectedSessionId ?? ev.recommendedSessionId;
  const activeSession =
    CANAL_SALUT_CERVICAL_CATALOG.sessions.find((s) => s.level_id === activeSessionId) ??
    CANAL_SALUT_CERVICAL_CATALOG.sessions[0];
  const recommendedSession =
    CANAL_SALUT_CERVICAL_CATALOG.sessions.find((s) => s.level_id === ev.recommendedSessionId) ??
    CANAL_SALUT_CERVICAL_CATALOG.sessions[0];
  const sessionDiffersFromRecommended =
    state.selectedSessionId !== null && state.selectedSessionId !== ev.recommendedSessionId;

  const helpDict = isCa ? CERVICAL_HELP_CA : CERVICAL_HELP_ES;
  const help = (key: CervicalHelpKey): React.ReactNode => (
    <HelpPopover entry={helpDict[key]} />
  );

  const openGuide = (guideId: string): void => {
    setInitialGuideId(guideId);
    setGuidesOpen(true);
  };

  const openMappedGuide = (guideId: string): void => {
    const map: Record<string, string> = {
      peg3_guide: 'cerv_npq_calcp',
      choosing_wisely: 'cerv_red_flags',
      trajectories_ad: 'cerv_three_pillars',
    };
    openGuide(map[guideId] ?? guideId);
  };

  const toggleSection = (id: string): void => {
    setOpenSection((prev) => (prev === id ? null : id));
    setOpenSub(null);
  };

  const toggleSub = (id: string): void => {
    setOpenSub((prev) => (prev === id ? null : id));
  };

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
    const found = CERVICAL_DEMO_CASES.find((d) => d.id === id);
    if (!found) return;
    const nextState = buildDemoCervicalState(found, lang);
    setState(nextState);
    setBodyChartStrokes([]);
    setWorkStatus(nextState.activeIt ? 'active_it' : 'active_no_it');
    setFilter0ReviewedNormal(
      !(
        nextState.systemicRedFlags.highEnergyTrauma ||
        nextState.systemicRedFlags.infectionSigns ||
        nextState.systemicRedFlags.oncologySigns ||
        Object.values(nextState.vbi5d3n).some(Boolean) ||
        Object.values(nextState.myelopathy).some(Boolean) ||
        nextState.upperInstability.acuteSevere
      )
    );
    setCerv1cOk(false);
    setCerv2bOk(false);
    setCerv2cOk(false);
    setCerv2dOk(false);
    setOpenRfGroup(null);
    setOpenSub(null);
    setSdmGoal(
      isCa
        ? 'Recuperar mobilitat confortable per a pantalla/conducció sense irradiació.'
        : 'Recuperar movilidad confortable para pantalla/conducción sin irradiación.'
    );
    setCifDomains({
      ...INITIAL_CIF_DOMAINS,
      dWorkAvd: nextState.cifActivitiesMax,
    });
    setActiveDemoId(id);
    setViewMode('sheet');
    setActiveTier(1);
    setOpenSection(null);
    setDemoNotice(tr(found.summary.ca, found.summary.es));
    window.setTimeout(() => setDemoNotice(null), 6500);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewPatient = (): void => {
    clearSessionDraft(CERVICAL_DRAFT_KEY);
    setState(createInitialCervicalState());
    setBodyChartStrokes([]);
    setSdmGoal('');
    setWorkStatus('active_no_it');
    setFilter0ReviewedNormal(false);
    setCerv1cOk(false);
    setCerv2bOk(false);
    setCerv2cOk(false);
    setCerv2dOk(false);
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
        systemicRedFlags: { highEnergyTrauma: false, infectionSigns: false, oncologySigns: false },
        vbi5d3n: {
          dizziness: false,
          diplopia: false,
          dysarthria: false,
          dysphagia: false,
          dropAttacks: false,
          nausea: false,
          nystagmus: false,
          numbness: false,
          extRotTestPositive: false,
        },
        myelopathy: {
          acuteOnsetOrSphincter: false,
          subacuteSymptomsOrSigns: false,
          hoffman: false,
          babinski: false,
          ankleClonus: false,
          lhermitte: false,
        },
        upperInstability: {
          riskFactorPresent: false,
          transverseLigamentPositive: false,
          sharpPurserPositive: false,
          acuteSevere: false,
        },
      }));
    }
  };

  const handleAutoFillCif = (): void => {
    const painD: 0 | 1 | 2 | 3 | 4 = state.eva >= 8 ? 3 : state.eva >= 5 ? 2 : state.eva >= 2 ? 1 : 0;
    const mobD: 0 | 1 | 2 | 3 | 4 =
      state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 45
        ? 3
        : state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60
          ? 2
          : 1;
    const actD: 0 | 1 | 2 | 3 | 4 =
      ev.npq.percent !== null && ev.npq.percent >= 50
        ? 3
        : ev.npq.percent !== null && ev.npq.percent >= 25
          ? 2
          : 1;
    setCifDomains({
      bPain: painD,
      bMobility: mobD,
      bSleep: state.npqItems[1] !== null && (state.npqItems[1] ?? 0) >= 3 ? 2 : 1,
      sCervical: state.hasSpondylosis || ev.activeRadiculopathy ? 2 : 1,
      dWorkAvd: actD,
      dCarryLift: state.npqItems[4] !== null && (state.npqItems[4] ?? 0) >= 3 ? 3 : state.npqItems[4] !== null && (state.npqItems[4] ?? 0) >= 2 ? 2 : 1,
      dDrivingRead: state.npqDrives && (state.npqItems[8] ?? 0) >= 3 ? 2 : 1,
      eEnvironment: state.activeIt ? -2 : 0,
    });
    setState((prev) => ({
      ...prev,
      cifActivitiesMax: Math.max(actD, prev.cifActivitiesMax) as 0 | 1 | 2 | 3 | 4,
    }));
  };

  const updateCifDomain = <K extends keyof CervicalCifDomains>(key: K, value: CervicalCifDomains[K]): void => {
    setCifDomains((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'dWorkAvd' || key === 'dCarryLift' || key === 'dDrivingRead') {
        const maxD = Math.max(next.dWorkAvd, next.dCarryLift, next.dDrivingRead) as 0 | 1 | 2 | 3 | 4;
        setState((s) => ({ ...s, cifActivitiesMax: maxD }));
      }
      return next;
    });
  };

  const handleGeneratePdf = async (): Promise<void> => {
    setPdfBusy(true);
    setPdfNotice(null);
    try {
      const result = await generateCervicalPdfPack(state, ev, lang);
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
    const base = buildCervicalEcapText(state, ev, meapOutputLang);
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

  // Auditoría de 8 baremos para LiveSummarySidebar y Vista 2
  const cutoffAudit: CutoffAuditItem[] = [
    {
      id: 'filter0',
      dimension: tr('Filtre 0 / 5D-3N / Mielop.', 'Filtro 0 / 5D-3N / Mielop.'),
      patientValue: hasAnyFilter0Flag ? tr('ALERTA ACTIVA', 'ALERTA ACTIVA') : filter0ReviewedNormal ? tr('Revisat normal', 'Revisado normal') : tr('Sense marcar', 'Sin marcar'),
      verdictState: hasAnyFilter0Flag ? 'FAIL_LOW' : filter0ReviewedNormal ? 'PASS_LOW' : 'PENDING',
      jumpTier: 1,
      jumpCard: 'cerv_1b',
    },
    {
      id: 'chrono_trauma',
      dimension: tr('Cronologia / Trauma S13.4', 'Cronología / Trauma S13.4'),
      patientValue: `${state.durationWeeks} ${tr('setm.', 'sem')} · S13.4=${state.traumaS134 ? 'Sí' : 'No'}`,
      verdictState: state.traumaS134 || state.cim10 === 'S13.4' ? 'FAIL_LOW' : state.durationWeeks >= 6 ? 'PASS_LOW' : 'PENDING',
      jumpTier: 1,
      jumpCard: 'cerv_1a',
    },
    {
      id: 'eva',
      dimension: tr('EVA (llindar ≤ 6)', 'EVA (umbral ≤ 6)'),
      patientValue: `${state.eva}/10`,
      verdictState: state.eva > 6 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'cerv_1a',
    },
    {
      id: 'npq',
      dimension: `NPQ (${state.npqDrives ? '/36' : '/32'})`,
      patientValue: ev.npq.percent !== null ? `${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore})` : tr('Incomplet', 'Incompleto'),
      verdictState: ev.npq.percent === null ? 'PENDING' : ev.npq.directSr || ev.npq.breaksLowComplexity ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 3,
      jumpCard: 'cerv_3a',
    },
    {
      id: 'eq5d',
      dimension: 'EQ-5D-5L / EQ-VAS',
      patientValue: `${tr('Màx.', 'Máx.')} ${state.eq5dMaxLevel} · VAS ${state.eq5dVas}`,
      verdictState: state.eq5dMaxLevel >= 3 || state.eq5dVas < 60 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 3,
      jumpCard: 'cerv_3a',
    },
    {
      id: 'floor_barthel',
      dimension: tr('Sòl / Barthel (≥ 80)', 'Suelo / Barthel (≥ 80)'),
      patientValue: `${state.floorTestAutonomous ? tr('Autònom', 'Autónomo') : tr('No autònom', 'No autónomo')} · B=${state.barthel}`,
      verdictState: !state.floorTestAutonomous || state.barthel < 80 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'cerv_1d',
    },
    {
      id: 'wainner',
      dimension: tr('Wainner / Radiculopatia', 'Wainner / Radiculopatía'),
      patientValue: `${ev.wainner.positiveCount}/4${ev.wainner.lrPlus ? ` (LR+ ${ev.wainner.lrPlus})` : ''}`,
      verdictState: ev.activeRadiculopathy ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 2,
      jumpCard: 'cerv_2b',
    },
    {
      id: 'taula3',
      dimension: tr('Taula 3 CatSalut (6–19)', 'Tabla 3 CatSalut (6–19)'),
      patientValue: `${ev.taula3.total}/19 (${ev.taula3.band === 'LOW' ? tr('Baixa', 'Baja') : tr('Mitj.-Alta', 'Med.-Alta')})`,
      verdictState: ev.taula3.total >= 11 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 4,
      jumpCard: 'cerv_4a',
    },
  ];

  const pendingReminders: PendingReminderItem[] = [];
  if (!hasAnyFilter0Flag && !filter0ReviewedNormal) {
    pendingReminders.push({ id: 'rem_f0', text: tr('Revisar Filtre 0', 'Revisar Filtro 0'), jumpTier: 1, jumpCard: 'cerv_1b' });
  }
  if (ev.npq.percent === null) {
    pendingReminders.push({ id: 'rem_npq', text: tr('Completar NPQ', 'Completar NPQ'), jumpTier: 3, jumpCard: 'cerv_3a' });
  }
  if (!sdmGoal.trim()) {
    pendingReminders.push({ id: 'rem_sdm', text: tr('Objectiu SDM', 'Objetivo SDM'), jumpTier: 3, jumpCard: 'cerv_3b' });
  }
  if (ev.calCpActive && ev.cie11Suggestions.length === 0) {
    pendingReminders.push({ id: 'rem_calcp', text: 'CAL-CP (>3 m)', jumpTier: 3, jumpCard: 'cerv_3b' });
  }

  const passCount = cutoffAudit.filter((c) => c.verdictState === 'PASS_LOW').length;

  // Estados visuales de las secciones 1A–4B
  const s1bStatus: AccordionStatus = hasAnyFilter0Flag ? 'critical' : filter0ReviewedNormal ? 'ok' : 'empty';
  const s1cStatus: AccordionStatus =
    state.myelopathy.hoffman || state.myelopathy.babinski || state.myelopathy.ankleClonus || state.myelopathy.lhermitte || state.mrcMin < 4
      ? 'critical'
      : state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60
        ? 'warn'
        : 'ok';
  const s1dStatus: AccordionStatus =
    !state.floorTestAutonomous || state.barthel < 80 || state.priorGroupLast12m || state.failedFisioApicGroup || state.relapsePostSr3m || !state.groupCommitment
      ? 'warn'
      : 'ok';
  const s2bStatus: AccordionStatus = ev.wainner.likelyRadiculopathy ? 'warn' : 'info';
  const s2cStatus: AccordionStatus = ev.asasCount >= 3 ? 'warn' : 'empty';
  const s3aStatus: AccordionStatus = ev.npq.directSr || ev.npq.breaksLowComplexity || ev.painDetect.category === 'likely' ? 'warn' : ev.npq.percent !== null ? 'ok' : 'empty';
  const s3bStatus: AccordionStatus = state.cim10 !== 'M54.2' ? 'warn' : 'ok';
  const s3cStatus: AccordionStatus = state.cifActivitiesMax >= 3 ? 'warn' : 'info';

  const tiers: TierDefinition[] = [
    {
      tier: 1,
      title: tr('Cribratge', 'Cribado'),
      subtitle: tr('1A–1D · F0, 5D-3N i CIF exprés', '1A–1D · F0, 5D-3N y CIF exprés'),
      badgeText: hasAnyFilter0Flag ? '!' : 'OK',
      suggestedDot: hasAnyFilter0Flag,
    },
    {
      tier: 2,
      title: tr('Clústers', 'Clústeres'),
      subtitle: tr('2A–2D · Wainner, ASAS i DDx', '2A–2D · Wainner, ASAS y DDx'),
      badgeText: `${ev.wainner.positiveCount}/4`,
      suggestedDot: ev.wainner.likelyRadiculopathy || ev.asasCount >= 3,
    },
    {
      tier: 3,
      title: tr('PROMs/CIF', 'PROMs/CIF'),
      subtitle: tr('3A–3C · NPQ, CIM i CAL-CP', '3A–3C · NPQ, CIM y CAL-CP'),
      badgeText: ev.npq.percent !== null ? `${ev.npq.percent}%` : '—',
      suggestedDot: ev.npq.directSr || ev.npq.breaksLowComplexity,
    },
    {
      tier: 4,
      title: tr('Pla i PDF', 'Plan y PDF'),
      subtitle: tr('4A–4B · S02–S07 i seguretat', '4A–4B · S02–S07 y seguridad'),
      badgeText: activeSession.session_code,
    },
  ];

  const headerDemoCases = React.useMemo(
    () => CERVICAL_DEMO_CASES.map((d) => ({ id: d.id, label: tr(d.label.ca, d.label.es) })),
    [tr]
  );

  const npqScaleLabels = cervicalSchema.npq_questionnaire.scale_labels;
  const maxD = Math.max(cifDomains.dWorkAvd, cifDomains.dCarryLift, cifDomains.dDrivingRead);

  return (
    <>
    <div className={`min-h-screen bg-[#F4F8FB] text-slate-900 ${patientPrintJob ? 'no-print' : ''}`}>
      <AppHeader
        title="Columna Cervical"
        versionBadge="v1.0.0 · Canal Salut S02–S07"
        referralButtonLabel={tr('Derivació AP-AE', 'Derivación AP-AE')}
        demoCases={headerDemoCases}
        activeDemoId={activeDemoId}
        onSelectDemoCase={handleSelectDemo}
        onOpenGuides={() => {
          setInitialGuideId(CERVICAL_GUIDES[0]?.id ?? null);
          setGuidesOpen(true);
        }}
        guidesCount={CERVICAL_GUIDES.length}
        onOpenEducation={() => setEduOpen(true)}
        onOpenBibliography={() => setBibOpen(true)}
        onOpenReferralTable={() => setRefOpen(true)}
        onNewPatient={handleNewPatient}
        onGoHome={onGoHome}
      />

      {/* Aviso breve al cargar caso demo */}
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
              resolvedDestination={tr(ev.imagingAdvice.labelCa, ev.imagingAdvice.labelEs)}
              scoreBand={`T3: ${ev.taula3.total}/19`}
              cimLabel={`${state.cim10} · NPTF ${ev.nptfGrade}`}
              onJumpToCim={() => jumpTo(3, 'cerv_3b')}
              trajectory={{
                code: ev.apPattern,
                badge: `${tr('Quadre', 'Cuadro')} ${ev.apPattern}`,
                label: tr(ev.painMechanism, ev.painMechanism),
                tone: ev.blockedImmediately ? 'red' : ev.destination === 'FISIOAPIC' ? 'green' : 'amber',
              }}
              extraBadge={
                ev.manipulationContraindicated
                  ? { label: tr('NO HVLA', 'NO HVLA'), color: '#DC2626' }
                  : ev.activeRadiculopathy
                    ? { label: 'Thoomes', color: '#0D9488' }
                    : state.cervicogenicDizzinessActive
                      ? { label: 'VOR x1/x2', color: '#2563EB' }
                      : null
              }
              groupInclusionSummary={{
                compatibleCount: passCount,
                totalCount: cutoffAudit.length,
                onJumpToGroup: () => jumpTo(1, 'cerv_1d'),
              }}
              cutoffAudit={cutoffAudit}
              pendingReminders={pendingReminders}
              onJumpTo={jumpTo}
              meapFormat={meapFormat}
              onChangeMeapFormat={(f) => setMeapFormat(f as 'minims' | 'full' | 'volant')}
              meapText={liveMeapText}
              meapOutputLang={meapOutputLang}
              onChangeMeapOutputLang={(l) => setMeapOutputLang(l as CervicalLang)}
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
          <TierBarHeader
            labelCa="Columna Cervical v1.0.0"
            labelEs="Columna Cervical v1.0.0"
          />

          {/* Alerta crítica superior si Filtre 0 activo */}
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
                  <p className="mt-1 text-red-50">
                    {(isCa ? ev.reasonsCa : ev.reasonsEs).join(' · ')}
                  </p>
                  {ev.manipulationContraindicated && (
                    <p className="mt-1 font-extrabold text-white">
                      {tr(
                        '⚠ CONTRAINDICACIÓ ABSOLUTA DE MANIPULACIÓ CERVICAL.',
                        '⚠ CONTRAINDICACIÓN ABSOLUTA DE MANIPULACIÓN CERVICAL.'
                      )}
                    </p>
                  )}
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

          <TierFlowBar tiers={tiers} activeTier={activeTier} onSelectTier={setActiveTier}>
            {/* ================= NIVEL 1 ================= */}
            {activeTier === 1 && (
              <>
                <SectionAccordion
                  id="cerv_1a"
                  code="1A"
                  title={tr(
                    'Perfil, situació laboral / IT, evolució, trauma S13.4 i EVA',
                    'Perfil, situación laboral / IT, evolución, trauma S13.4 y EVA'
                  )}
                  subtitle={tr(
                    'Edat, sexe, costat, IT, inici/mecanisme, comportament nocturn, EVA i irritabilitat.',
                    'Edad, sexo, lado, IT, inicio/mecanismo, comportamiento nocturno, EVA e irritabilidad.'
                  )}
                  isOpen={openSection === 'cerv_1a'}
                  onToggle={() => toggleSection('cerv_1a')}
                  status={state.traumaS134 || state.eva > 6 ? 'warn' : 'ok'}
                  badges={[
                    ...(state.age ? [`${state.age} ${tr('anys', 'años')}`] : []),
                    `${state.durationWeeks} ${tr('setm.', 'sem')}`,
                    `EVA ${state.eva}/10`,
                    ...(state.traumaS134 ? ['S13.4'] : []),
                  ]}
                  helpTip={help('section_1a')}
                >
                  <div className="space-y-3 text-xs">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="text-xs font-semibold text-slate-700">
                        <label className="block">
                          {tr('Edat (anys)', 'Edad (años)')}
                          <input
                            type="number"
                            min={14}
                            max={105}
                            value={state.age ?? ''}
                            placeholder="—"
                            onChange={(e) => {
                              const raw = e.target.value;
                              const nextAge = raw === '' ? null : Math.max(0, Math.min(120, Number(raw)));
                              setState((st) => ({ ...st, age: nextAge }));
                            }}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                          />
                        </label>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {[35, 48, 60, 72].map((preset) => (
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
                              {preset === 35 ? '<45' : preset === 48 ? '45–54' : preset === 60 ? '55–64' : '≥65'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Sexe', 'Sexo')}
                        <select
                          value={state.sex ?? ''}
                          onChange={(e) =>
                            setState((st) => ({ ...st, sex: e.target.value as CervicalState['sex'] }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                          <option value="female">{tr('Dona', 'Mujer')}</option>
                          <option value="male">{tr('Home', 'Hombre')}</option>
                          <option value="other">{tr('Altre / No especificat', 'Otro / No especificado')}</option>
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Costat afectat', 'Lado afectado')}
                        <select
                          value={state.affectedSide ?? ''}
                          onChange={(e) =>
                            setState((st) => ({ ...st, affectedSide: e.target.value as CervicalState['affectedSide'] }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                          <option value="central">{tr('Axial / Central', 'Axial / Central')}</option>
                          <option value="right">{tr('Dret', 'Derecho')}</option>
                          <option value="left">{tr('Esquerre', 'Izquierdo')}</option>
                          <option value="bilateral">{tr('Bilateral', 'Bilateral')}</option>
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Situació laboral / IT', 'Situación laboral / IT')}
                        <select
                          value={workStatus}
                          onChange={(e) => {
                            const val = e.target.value;
                            setWorkStatus(val);
                            setState((st) => ({ ...st, activeIt: val === 'active_it' }));
                          }}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="active_no_it">{tr('Actiu sense IT', 'Activo sin IT')}</option>
                          <option value="active_it">{tr('En IT per dolor cervical', 'En IT por dolor cervical')}</option>
                          <option value="retired_other">{tr('Jubilat / altres', 'Jubilado / otros')}</option>
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="text-xs font-semibold text-slate-700">
                        <label className="block">
                          {tr('Evolució (setmanes)', 'Evolución (semanas)')}
                          <input
                            type="number"
                            min={0}
                            max={260}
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
                      <label className="text-xs font-semibold text-slate-700">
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
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Inici i mecanisme', 'Inicio y mecanismo')}
                        <select
                          value={state.onsetMechanism ?? (state.traumaS134 ? 'trauma' : '')}
                          onChange={(e) => {
                            const val = e.target.value as NonNullable<CervicalState['onsetMechanism']>;
                            setState((st) => ({
                              ...st,
                              onsetMechanism: val,
                              ...(val === 'trauma'
                                ? { traumaS134: true, cim10: 'S13.4' }
                                : val !== '' && st.traumaS134
                                  ? { traumaS134: false, cim10: st.cim10 === 'S13.4' ? 'M54.2' : st.cim10 }
                                  : {}),
                            }));
                          }}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                          <option value="insidious">{tr('Insidiós / sense causa clara', 'Insidioso / sin causa clara')}</option>
                          <option value="overload">{tr('Sobrecàrrega / postural', 'Sobrecarga / postural')}</option>
                          <option value="sudden">{tr('Moviment brusc / gir', 'Movimiento brusco / giro')}</option>
                          <option value="trauma">{tr('Traumatisme / fuetada (S13.4)', 'Traumatismo / latigazo (S13.4)')}</option>
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Comportament nocturn', 'Comportamiento nocturno')}
                        <select
                          value={state.nightBehavior ?? ''}
                          onChange={(e) =>
                            setState((st) => ({ ...st, nightBehavior: e.target.value as CervicalState['nightBehavior'] }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                          <option value="no_night">{tr('No molesta a la nit', 'No molesta por la noche')}</option>
                          <option value="positional">{tr('Dolor en girar-se / postural', 'Dolor al girarse / postural')}</option>
                          <option value="second_half">{tr('Desperta 2a meitat de nit (inflam.)', 'Despierta 2.ª mitad de noche (inflam.)')}</option>
                          <option value="constant">{tr('Dolor nocturn constant / no calma', 'Dolor nocturno constante / no calma')}</option>
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-2">
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Localització predominant', 'Localización predominante')}
                        <select
                          value={state.painLocation}
                          onChange={(e) =>
                            setState((st) => ({
                              ...st,
                              painLocation: e.target.value as CervicalState['painLocation'],
                              radiatingPain: e.target.value === 'radicular_arm' || st.radiatingPain,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="axial">{tr('Axial cervical', 'Axial cervical')}</option>
                          <option value="scapular">{tr('Escapular / dorsal alta', 'Escapular / dorsal alta')}</option>
                          <option value="radicular_arm">{tr('Irradiat a braç / EESS', 'Irradiado a brazo / EESS')}</option>
                          <option value="cervicogenic_headache">{tr('Cefalea cervicogènica (C2–C3)', 'Cefalea cervicogénica (C2–C3)')}</option>
                        </select>
                      </label>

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
                    </div>

                    {/* Banner de irritabilidad */}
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
                        <span>
                          {tr(
                            'Irritabilitat alta (dolor fàcil de provocar, greu o persisteix > 24 h)',
                            'Irritabilidad alta (dolor fácil de provocar, grave o persiste > 24 h)'
                          )}
                        </span>
                      </label>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                        {state.highIrritability || state.eva >= 7
                          ? tr('Irritabilitat ALTA', 'Irritabilidad ALTA')
                          : tr('Irritabilitat MODERADA–BAIXA', 'Irritabilidad MODERADA–BAJA')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                      <label className="flex flex-1 items-start gap-2">
                        <input
                          type="checkbox"
                          checked={state.traumaS134}
                          onChange={(e) =>
                            setState((st) => ({
                              ...st,
                              traumaS134: e.target.checked,
                              onsetMechanism: e.target.checked ? 'trauma' : st.onsetMechanism === 'trauma' ? '' : st.onsetMechanism,
                              cim10: e.target.checked ? 'S13.4' : st.cim10 === 'S13.4' ? 'M54.2' : st.cim10,
                            }))
                          }
                          className="mt-0.5"
                        />
                        <span>{tr(cervicalSchema.filter_0.trauma_exclusion.label_ca, cervicalSchema.filter_0.trauma_exclusion.label_es)}</span>
                      </label>
                      {help('trauma_s134')}
                    </div>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_1b"
                  code="1B"
                  title={tr(
                    'Seguretat Filtre 0 — Red Flags, 5D-3N (VBI), mielopatia i C0–C2',
                    'Seguridad Filtro 0 — Red Flags, 5D-3N (VBI), mielopatía y C0–C2'
                  )}
                  subtitle={tr(
                    'Bloqueig immediat abans de puntuar o mobilitzar. Manipulació contraindicada si positiu.',
                    'Bloqueo inmediato antes de puntuar o movilizar. Manipulación contraindicada si positivo.'
                  )}
                  isOpen={openSection === 'cerv_1b'}
                  onToggle={() => toggleSection('cerv_1b')}
                  status={s1bStatus}
                  badges={[
                    hasAnyFilter0Flag ? tr('ALERTA', 'ALERTA') : filter0ReviewedNormal ? tr('Normal', 'Normal') : tr('Pendent', 'Pendiente'),
                  ]}
                  helpTip={help('section_1b')}
                  guideIds={[
                    { id: 'cerv_red_flags', label: '5D-3N' },
                    { id: 'cerv_myelopathy', label: tr('Mielopatia', 'Mielopatía') },
                    { id: 'cerv_upper_instab', label: 'C0–C2' },
                  ]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-cerv_1b',
                    isNormal: filter0ReviewedNormal && !hasAnyFilter0Flag,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: handleMarkFilter0Normal,
                  }}
                >
                  {(() => {
                    const sysCount = (['highEnergyTrauma', 'infectionSigns', 'oncologySigns'] as const).filter(
                      (k) => state.systemicRedFlags[k]
                    ).length;
                    const vbiCount = Object.values(state.vbi5d3n).filter(Boolean).length;
                    const myeloCount = (['acuteOnsetOrSphincter', 'subacuteSymptomsOrSigns'] as const).filter(
                      (k) => state.myelopathy[k]
                    ).length;
                    const c0c2Count = Object.values(state.upperInstability).filter(Boolean).length;
                    const sysOpen = sysCount > 0 || openRfGroup === 'sys';
                    const vbiOpen = vbiCount > 0 || openRfGroup === 'vbi';
                    const myeloOpen = myeloCount > 0 || openRfGroup === 'myelo';
                    const c0c2Open = c0c2Count > 0 || openRfGroup === 'c0c2';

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
                                  {ev.manipulationContraindicated
                                    ? tr(
                                        'CONTRAINDICACIÓ ABSOLUTA DE MANIPULACIÓ CERVICAL. FisioAPiC CONTRAINDICAT.',
                                        'CONTRAINDICACIÓN ABSOLUTA DE MANIPULACIÓN CERVICAL. FisioAPiC CONTRAINDICADO.'
                                      )
                                    : tr('FisioAPiC CONTRAINDICAT.', 'FisioAPiC CONTRAINDICADO.')}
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
                          {/* Bloque 1: Sistémicas / traumáticas */}
                          <div
                            data-rf-group="cerv_sys"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              sysCount > 0 ? 'border-red-300 shadow-2xs' : 'border-red-200/80'
                            }`}
                          >
                            <div
                              onClick={(e) => {
                                if ((e.target as HTMLElement).closest('button, [role="tooltip"]')) return;
                                setOpenRfGroup((g) => (g === 'sys' ? null : 'sys'));
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAFC]"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-expanded={sysOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRfGroup((g) => (g === 'sys' ? null : 'sys'));
                                  }}
                                  className="cursor-pointer rounded text-left text-xs font-extrabold text-[#DC2626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                                >
                                  {tr('Banderes vermelles sistèmiques / traumàtiques', 'Banderas rojas sistémicas / traumáticas')}
                                </button>
                                {sysCount > 0 ? (
                                  <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {sysCount} {tr('marcada(es)', 'marcada(s)')}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                    3 ítems
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${sysOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {sysOpen && (
                              <div className="space-y-2 border-t border-slate-100 bg-[#F8FAFC]/60 p-3">
                                {(['highEnergyTrauma', 'infectionSigns', 'oncologySigns'] as const).map((k, idx) => (
                                  <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.systemicRedFlags[k]}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({
                                          ...s,
                                          systemicRedFlags: { ...s.systemicRedFlags, [k]: e.target.checked },
                                        }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                    />
                                    <span>
                                      {tr(
                                        cervicalSchema.filter_0.systemic_traumatic_red_flags[idx].label_ca,
                                        cervicalSchema.filter_0.systemic_traumatic_red_flags[idx].label_es
                                      )}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Bloque 2: 5D-3N VBI */}
                          <div
                            data-rf-group="cerv_vbi"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              vbiCount > 0 ? 'border-red-300 shadow-2xs' : 'border-red-200/80'
                            }`}
                          >
                            <div
                              onClick={(e) => {
                                if ((e.target as HTMLElement).closest('button, [role="tooltip"]')) return;
                                setOpenRfGroup((g) => (g === 'vbi' ? null : 'vbi'));
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAFC]"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-expanded={vbiOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRfGroup((g) => (g === 'vbi' ? null : 'vbi'));
                                  }}
                                  className="cursor-pointer rounded text-left text-xs font-extrabold text-[#DC2626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                                >
                                  {tr('Regla 5D-3N · Insuficiència Vertebrobasilar (VBI)', 'Regla 5D-3N · Insuficiencia Vertebrobasilar (VBI)')}
                                </button>
                                {help('vbi_5d3n')}
                                {vbiCount > 0 ? (
                                  <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {vbiCount} {tr('marcada(es)', 'marcada(s)')}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                    9 ítems
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${vbiOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {vbiOpen && (
                              <div className="space-y-2 border-t border-slate-100 bg-[#F8FAFC]/60 p-3">
                                <div className="grid gap-1.5 sm:grid-cols-2">
                                  {(
                                    [
                                      'dizziness',
                                      'diplopia',
                                      'dysarthria',
                                      'dysphagia',
                                      'dropAttacks',
                                      'nausea',
                                      'nystagmus',
                                      'numbness',
                                    ] as const
                                  ).map((k, idx) => (
                                    <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                                      <input
                                        type="checkbox"
                                        checked={state.vbi5d3n[k]}
                                        onChange={(e) => {
                                          setFilter0ReviewedNormal(false);
                                          setState((s) => ({ ...s, vbi5d3n: { ...s.vbi5d3n, [k]: e.target.checked } }));
                                        }}
                                        className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                      />
                                      <span>
                                        <strong>{cervicalSchema.filter_0.vbi_5d_3n.items[idx].code}:</strong>{' '}
                                        {tr(
                                          cervicalSchema.filter_0.vbi_5d_3n.items[idx].label_ca,
                                          cervicalSchema.filter_0.vbi_5d_3n.items[idx].label_es
                                        )}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                                <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 font-semibold text-rose-900">
                                  <input
                                    type="checkbox"
                                    checked={state.vbi5d3n.extRotTestPositive}
                                    onChange={(e) => {
                                      setFilter0ReviewedNormal(false);
                                      setState((s) => ({
                                        ...s,
                                        vbi5d3n: { ...s.vbi5d3n, extRotTestPositive: e.target.checked },
                                      }));
                                    }}
                                    className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                  />
                                  <span>
                                    {tr(
                                      cervicalSchema.filter_0.vbi_5d_3n.extension_rotation_test.label_ca,
                                      cervicalSchema.filter_0.vbi_5d_3n.extension_rotation_test.label_es
                                    )}
                                  </span>
                                </label>
                              </div>
                            )}
                          </div>

                          {/* Bloque 3: Mielopatía */}
                          <div
                            data-rf-group="cerv_myelo"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              myeloCount > 0 ? 'border-red-300 shadow-2xs' : 'border-amber-200'
                            }`}
                          >
                            <div
                              onClick={(e) => {
                                if ((e.target as HTMLElement).closest('button, [role="tooltip"]')) return;
                                setOpenRfGroup((g) => (g === 'myelo' ? null : 'myelo'));
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAFC]"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-expanded={myeloOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRfGroup((g) => (g === 'myelo' ? null : 'myelo'));
                                  }}
                                  className="cursor-pointer rounded text-left text-xs font-extrabold text-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                                >
                                  {tr('Mielopatia cervical (via llarga)', 'Mielopatía cervical (vía larga)')}
                                </button>
                                {help('myelopathy')}
                                {myeloCount > 0 ? (
                                  <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {myeloCount} {tr('marcada(es)', 'marcada(s)')}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                    2 ítems
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${myeloOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {myeloOpen && (
                              <div className="space-y-2 border-t border-slate-100 bg-[#F8FAFC]/60 p-3">
                                <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 font-semibold text-rose-800">
                                  <input
                                    type="checkbox"
                                    checked={state.myelopathy.acuteOnsetOrSphincter}
                                    onChange={(e) => {
                                      setFilter0ReviewedNormal(false);
                                      setState((s) => ({
                                        ...s,
                                        myelopathy: { ...s.myelopathy, acuteOnsetOrSphincter: e.target.checked },
                                      }));
                                    }}
                                    className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                  />
                                  <span>{tr('Aparició aguda / esfínters (Urgències)', 'Aparición aguda / esfínteres (Urgencias)')}</span>
                                </label>
                                <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                                  <input
                                    type="checkbox"
                                    checked={state.myelopathy.subacuteSymptomsOrSigns}
                                    onChange={(e) => {
                                      setFilter0ReviewedNormal(false);
                                      setState((s) => ({
                                        ...s,
                                        myelopathy: { ...s.myelopathy, subacuteSymptomsOrSigns: e.target.checked },
                                      }));
                                    }}
                                    className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                  />
                                  <span>{tr('Subaguda / torpesa fina / cotó (COT Pref.)', 'Subaguda / torpeza fina / algodón (COT Pref.)')}</span>
                                </label>
                              </div>
                            )}
                          </div>

                          {/* Bloque 4: Inestabilidad cervical alta C0–C2 */}
                          <div
                            data-rf-group="cerv_c0c2"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              c0c2Count > 0 ? 'border-red-300 shadow-2xs' : 'border-slate-200'
                            }`}
                          >
                            <div
                              onClick={(e) => {
                                if ((e.target as HTMLElement).closest('button, [role="tooltip"]')) return;
                                setOpenRfGroup((g) => (g === 'c0c2' ? null : 'c0c2'));
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAFC]"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-expanded={c0c2Open}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRfGroup((g) => (g === 'c0c2' ? null : 'c0c2'));
                                  }}
                                  className="cursor-pointer rounded text-left text-xs font-extrabold text-[#003B5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                                >
                                  {tr('Inestabilitat cervical alta C0–C2', 'Inestabilidad cervical alta C0–C2')}
                                </button>
                                {help('upper_instability')}
                                {c0c2Count > 0 ? (
                                  <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {c0c2Count} {tr('marcada(es)', 'marcada(s)')}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                    4 ítems
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${c0c2Open ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {c0c2Open && (
                              <div className="grid gap-1.5 border-t border-slate-100 bg-[#F8FAFC]/60 p-3 sm:grid-cols-2">
                                {(
                                  [
                                    ['riskFactorPresent', tr('Risc: AR, EA, Down, Marfan o trauma', 'Riesgo: AR, EA, Down, Marfan o trauma')],
                                    ['transverseLigamentPositive', tr('Anterior Shear / Transvers (+)', 'Anterior Shear / Transverso (+)')],
                                    ['sharpPurserPositive', tr('Sharp-Purser / Lateral Shear (+)', 'Sharp-Purser / Lateral Shear (+)')],
                                    ['acuteSevere', tr('Gravetat aguda (Urgències)', 'Gravedad aguda (Urgencias)')],
                                  ] as const
                                ).map(([k, lbl]) => (
                                  <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.upperInstability[k]}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({
                                          ...s,
                                          upperInstability: { ...s.upperInstability, [k]: e.target.checked },
                                        }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                    />
                                    <span>{lbl}</span>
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
                  id="cerv_1c"
                  code="1C"
                  title={tr(
                    'AROM cervical (< 60°) i cribratge ràpid neurològic / via llarga',
                    'AROM cervical (< 60°) y cribado rápido neurológico / vía larga'
                  )}
                  subtitle={tr(
                    'Rotació ipsilateral activa, MRC mínim C5–T1 i signes de 1a motoneurona.',
                    'Rotación ipsilateral activa, MRC mínimo C5–T1 y signos de 1.ª motoneurona.'
                  )}
                  isOpen={openSection === 'cerv_1c'}
                  onToggle={() => toggleSection('cerv_1c')}
                  status={s1cStatus}
                  badges={[
                    `Rot. ${state.aromRotationIpsiDeg ?? 'NR'}°`,
                    `MRC ${state.mrcMin}/5`,
                  ]}
                  helpTip={help('section_1c')}
                  guideIds={[{ id: 'cerv_c5_t1', label: 'C5–T1' }]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-cerv_1c',
                    isNormal:
                      cerv1cOk &&
                      (state.aromRotationIpsiDeg === null || state.aromRotationIpsiDeg >= 60) &&
                      state.mrcMin === 5 &&
                      !(
                        state.myelopathy.hoffman ||
                        state.myelopathy.babinski ||
                        state.myelopathy.ankleClonus ||
                        state.myelopathy.lhermitte
                      ),
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        aromRotationIpsiDeg: 75,
                        wainner: { ...s.wainner, rotIpsiLt60: false },
                        mrcMin: 5,
                        myelopathy: {
                          ...s.myelopathy,
                          hoffman: false,
                          babinski: false,
                          ankleClonus: false,
                          lhermitte: false,
                        },
                      }));
                      setCerv1cOk(true);
                    },
                  }}
                >
                  {(() => {
                    const longTractCount = (['hoffman', 'babinski', 'ankleClonus', 'lhermitte'] as const).filter(
                      (k) => state.myelopathy[k]
                    ).length;
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          id="sub_cerv_1c_arom"
                          dataTestId="sub-cerv-1c-arom"
                          title={tr('AROM cervical (< 60°) i força MRC mínima C5–T1', 'AROM cervical (< 60°) y fuerza MRC mínima C5–T1')}
                          subtitle={tr('Rotació ipsilateral activa i força clau', 'Rotación ipsilateral activa y fuerza clave')}
                          pill={`${state.aromRotationIpsiDeg ?? 'NR'}° · ${state.mrcMin}/5`}
                          isOpen={openSub === '1c_arom'}
                          onToggle={() => toggleSub('1c_arom')}
                          tone={
                            state.mrcMin < 4
                              ? 'critical'
                              : state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60
                                ? 'warning'
                                : 'info'
                          }
                        >
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="text-xs font-semibold text-slate-700">
                              {tr('Rotació cervical ipsilateral activa (°)', 'Rotación cervical ipsilateral activa (°)')}
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={state.aromRotationIpsiDeg ?? ''}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const deg = raw === '' ? null : Number(raw);
                                  setCerv1cOk(false);
                                  setState((s) => ({
                                    ...s,
                                    aromRotationIpsiDeg: deg,
                                    wainner: { ...s.wainner, rotIpsiLt60: deg !== null && deg < 60 },
                                  }));
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                              />
                              {state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60 && (
                                <span className="mt-1 block text-[11px] font-bold text-amber-700">
                                  {tr('⚠ < 60°: punt positiu automàtic a Wainner.', '⚠ < 60°: punto positivo automático en Wainner.')}
                                </span>
                              )}
                            </label>
                            <label className="text-xs font-semibold text-slate-700">
                              {tr('Força MRC mínima C5–T1 (0–5)', 'Fuerza MRC mínima C5–T1 (0–5)')}
                              <select
                                value={state.mrcMin}
                                onChange={(e) => {
                                  setCerv1cOk(false);
                                  setState((s) => ({ ...s, mrcMin: Number(e.target.value) as 0 | 1 | 2 | 3 | 4 | 5 }));
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                              >
                                {[5, 4, 3, 2, 1, 0].map((v) => (
                                  <option key={v} value={v}>
                                    MRC {v}/5 {v < 4 ? tr('(→ COT Pref.)', '(→ COT Pref.)') : ''}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_cerv_1c_longtract"
                          dataTestId="sub-cerv-1c-longtract"
                          title={tr('Signes ràpids de via llarga (1a motoneurona)', 'Signos rápidos de vía larga (1.ª motoneurona)')}
                          subtitle={tr('Hoffman, Babinski, clonus aquíl·lic i Lhermitte', 'Hoffman, Babinski, clonus aquíleo y Lhermitte')}
                          pill={`${longTractCount}/4`}
                          isOpen={openSub === '1c_longtract'}
                          onToggle={() => toggleSub('1c_longtract')}
                          tone={longTractCount > 0 ? 'critical' : 'default'}
                        >
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            {(
                              [
                                ['hoffman', 'Hoffman (+)'],
                                ['babinski', 'Babinski (+)'],
                                ['ankleClonus', tr('Clonus aquíl·lic (+)', 'Clonus aquíleo (+)')],
                                ['lhermitte', 'Lhermitte (+)'],
                              ] as const
                            ).map(([k, lbl]) => (
                              <label key={k} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 font-semibold text-slate-800">
                                <input
                                  type="checkbox"
                                  checked={state.myelopathy[k]}
                                  onChange={(e) => {
                                    setFilter0ReviewedNormal(false);
                                    setCerv1cOk(false);
                                    setState((s) => ({ ...s, myelopathy: { ...s.myelopathy, [k]: e.target.checked } }));
                                  }}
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
                  id="cerv_1d"
                  code="1D"
                  title={tr(
                    'Filtre CIF exprés (< 30 s) — Idoneïtat APiC vs. SR',
                    'Filtro CIF exprés (< 30 s) — Idoneidad APiC vs. SR'
                  )}
                  subtitle={tr(
                    'Gest-clau CIF, PEG-3, compromís actiu, tractaments previs, proves i trajectòria A–D.',
                    'Gesto-clave CIF, PEG-3, compromiso activo, tratamientos previos, pruebas y trayectoria A–D.'
                  )}
                  isOpen={openSection === 'cerv_1d'}
                  onToggle={() => toggleSection('cerv_1d')}
                  status={s1dStatus}
                  badges={[
                    state.floorTestAutonomous ? tr('Sòl OK', 'Suelo OK') : tr('No sòl', 'No suelo'),
                    `B=${state.barthel}`,
                    ev.npq.percent !== null ? `NPQ ${ev.npq.percent}%` : 'NPQ —',
                  ]}
                  helpTip={help('section_1d')}
                >
                  <div className="space-y-3">
                    <ExpressCifFilter1D
                      pathology="cervical"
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
                      autoTrajectoryLabel={`${tr('Quadre', 'Cuadro')} ${ev.apPattern}`}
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
                      <label className="rounded-lg border border-slate-200 bg-white p-2 font-semibold text-slate-700">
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
                      <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5">
                        <input
                          type="checkbox"
                          checked={state.activeIt}
                          onChange={(e) => {
                            setWorkStatus(e.target.checked ? 'active_it' : 'active_no_it');
                            setState((s) => ({ ...s, activeIt: e.target.checked }));
                          }}
                        />
                        <span>{tr('IT activa', 'IT activa')}</span>
                      </label>
                      <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5">
                        <input
                          type="checkbox"
                          checked={state.moodDecompensated}
                          onChange={(e) => setState((s) => ({ ...s, moodDecompensated: e.target.checked }))}
                        />
                        <span>{tr('Ànim descompensat', 'Ánimo descompensado')}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => jumpTo(3, 'cerv_3a')}
                        className="flex items-center justify-between rounded-lg border border-[#0066A1]/30 bg-[#E6F2FA] px-3 py-2 text-left font-bold text-[#003B5C] hover:bg-[#d7eaf7]"
                      >
                        <span>
                          NPQ: {ev.npq.percent !== null ? `${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore})` : tr('Incomplet', 'Incompleto')}
                        </span>
                        <span className="text-[#0066A1]">3A →</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                      {help('taula3_golden_rule')}
                      <span>
                        {tr(
                          `Taula 3 actual: ${ev.taula3.total}/19 pts (${ev.taula3.band === 'LOW' ? 'Baixa complexitat' : 'Mitjana-Alta'}).`,
                          `Tabla 3 actual: ${ev.taula3.total}/19 pts (${ev.taula3.band === 'LOW' ? 'Baja complejidad' : 'Media-Alta'}).`
                        )}
                      </span>
                    </div>
                  </div>
                </SectionAccordion>
              </>
            )}

            {/* ================= NIVEL 2 ================= */}
            {activeTier === 2 && (
              <>
                <SectionAccordion
                  id="cerv_2a"
                  code="2A"
                  title={tr(
                    'Patró 24 h, Body Chart cervical/EESS, NPTF / Quadres i factors',
                    'Patrón 24 h, Body Chart cervical/EESS, NPTF / Cuadros y factores'
                  )}
                  subtitle={tr(
                    'Irritabilitat, mapa corporal interactiu imprimible i factors modificables.',
                    'Irritabilidad, mapa corporal interactivo imprimible y factores modificables.'
                  )}
                  isOpen={openSection === 'cerv_2a'}
                  onToggle={() => toggleSection('cerv_2a')}
                  status="info"
                  badges={[`NPTF ${ev.nptfGrade}`, `${tr('Quadre', 'Cuadro')} ${ev.apPattern}`]}
                  helpTip={help('section_2a')}
                >
                  {(() => {
                    const patCount = (state.highIrritability ? 1 : 0) + (state.cervicogenicDizzinessActive ? 1 : 0);
                    const facCount = (state.hasSpondylosis ? 1 : 0) + (state.headacheOrOrofacialPrimary ? 1 : 0);
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          id="sub_cerv_2a_pattern"
                          dataTestId="sub-cerv-2a-pattern"
                          title={tr('ALÍCIA / Localització, patró 24 h i NPTF / Quadres', 'ALÍCIA / Localización, patrón 24 h y NPTF / Cuadros')}
                          subtitle={tr('Irritabilitat tissular, mareig cervicogènic i classificació integrada', 'Irritabilidad tisular, mareo cervicogénico y clasificación integrada')}
                          pill={`${patCount}/2 · NPTF ${ev.nptfGrade}`}
                          isOpen={openSub === '2a_pattern'}
                          onToggle={() => toggleSub('2a_pattern')}
                          tone="info"
                        >
                          <div className="space-y-3">
                            <div className="grid gap-2 sm:grid-cols-2">
                              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 font-semibold">
                                <input
                                  type="checkbox"
                                  checked={state.highIrritability}
                                  onChange={(e) => setState((s) => ({ ...s, highIrritability: e.target.checked }))}
                                />
                                <span>{tr('Alta irritabilitat tissular / nocturn constant', 'Alta irritabilidad tisular / nocturno constante')}</span>
                              </label>
                              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 font-semibold">
                                <input
                                  type="checkbox"
                                  checked={state.cervicogenicDizzinessActive}
                                  onChange={(e) => setState((s) => ({ ...s, cervicogenicDizzinessActive: e.target.checked }))}
                                />
                                <span>{tr('Mareig cervicogènic (activa submòdul VOR)', 'Mareo cervicogénico (activa submódulo VOR)')}</span>
                              </label>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#CBDCEB] bg-white p-3">
                              {help('nptf_ap_patterns')}
                              <span className="font-bold text-[#003B5C]">
                                NPTF {tr('Grau', 'Grado')} {ev.nptfGrade} · {tr('Quadre AP', 'Cuadro AP')} {ev.apPattern}
                              </span>
                              <span className="text-slate-600">
                                {tr(
                                  cervicalSchema.classifications.nptf_grades.find((g) => g.grade === ev.nptfGrade)?.label_ca ?? '',
                                  cervicalSchema.classifications.nptf_grades.find((g) => g.grade === ev.nptfGrade)?.label_es ?? ''
                                )}
                              </span>
                            </div>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_bodychart_cerv"
                          dataTestId="sub-bodychart-cerv"
                          title={tr('Mapa Corporal Cervical i EESS (Body Chart interactiu)', 'Mapa Corporal Cervical y EESS (Body Chart interactivo)')}
                          subtitle={tr('Dibuixar dolor sord, descàrrega, parestèsies o adormiment (anterior/posterior).', 'Dibujar dolor sordo, descarga, parestesias o adormecimiento (anterior/posterior).')}
                          pill={`${bodyChartStrokes.length} ${tr('traços', 'trazos')}`}
                          isOpen={openSub === 'bodychart'}
                          onToggle={() => toggleSub('bodychart')}
                          tone="info"
                        >
                          <ClinicalBodyChart
                            variant="cervical"
                            strokes={bodyChartStrokes}
                            onChangeStrokes={setBodyChartStrokes}
                          />
                        </SubAccordion>

                        <SubAccordion
                          id="sub_cerv_2a_factors"
                          dataTestId="sub-cerv-2a-factors"
                          title={tr('Factors modificables / comorbilitats contextuals', 'Factores modificables / comorbilidades contextuales')}
                          subtitle={tr('Espondilosi, cefalea/orofacial primària i enllaç a banderes biopsicosocials', 'Espondilosis, cefalea/orofacial primaria y enlace a banderas biopsicosociales')}
                          pill={`${facCount}/2`}
                          isOpen={openSub === '2a_factors'}
                          onToggle={() => toggleSub('2a_factors')}
                          tone={facCount > 0 ? 'warning' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <div className="grid gap-2 sm:grid-cols-2">
                              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                                <input
                                  type="checkbox"
                                  checked={state.hasSpondylosis}
                                  onChange={(e) => setState((s) => ({ ...s, hasSpondylosis: e.target.checked }))}
                                />
                                <span>{tr('Espondilosi / canvis degeneratius rellevants', 'Espondilosis / cambios degenerativos relevantes')}</span>
                              </label>
                              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                                <input
                                  type="checkbox"
                                  checked={state.headacheOrOrofacialPrimary}
                                  onChange={(e) => setState((s) => ({ ...s, headacheOrOrofacialPrimary: e.target.checked }))}
                                />
                                <span>{tr('Cefalea / dolor orofacial primari (exclou CAL-CP)', 'Cefalea / dolor orofacial primario (excluye CAL-CP)')}</span>
                              </label>
                            </div>
                            <button
                              type="button"
                              onClick={() => jumpTo(3, 'cerv_3a')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBDCEB] bg-[#F8FBFE] px-3 py-1.5 text-[11px] font-bold text-[#003B5C] hover:bg-[#E6F2FA]"
                            >
                              <span>
                                {tr(
                                  `Banderes grogues/blaves/negres a 3A (${state.yellowFlagsCount + state.blueFlagsCount + state.blackFlagsCount} marcades)`,
                                  `Banderas amarillas/azules/negras en 3A (${state.yellowFlagsCount + state.blueFlagsCount + state.blackFlagsCount} marcadas)`
                                )}
                              </span>
                              <span className="text-[#0066A1]">→</span>
                            </button>
                          </div>
                        </SubAccordion>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_2b"
                  code="2B"
                  title={tr(
                    'Clúster de Wainner, Arm Squeeze, Davidson i Valsalva',
                    'Clúster de Wainner, Arm Squeeze, Davidson y Valsalva'
                  )}
                  subtitle={tr(
                    'Bateria diagnòstica de síndrome radicular cervical (3/4 LR+ 6.1 · 4/4 LR+ 30.3).',
                    'Batería diagnóstica de síndrome radicular cervical (3/4 LR+ 6.1 · 4/4 LR+ 30.3).'
                  )}
                  isOpen={openSection === 'cerv_2b'}
                  onToggle={() => toggleSection('cerv_2b')}
                  status={s2bStatus}
                  badges={[
                    `Wainner ${ev.wainner.positiveCount}/4`,
                    ...(ev.wainner.lrPlus ? [`LR+ ${ev.wainner.lrPlus}`] : []),
                  ]}
                  helpTip={help('section_2b')}
                  guideIds={[
                    { id: 'cerv_wainner', label: 'Wainner' },
                    { id: 'cerv_spurling', label: 'Spurling' },
                    { id: 'cerv_ultt1', label: 'ULTT1' },
                    { id: 'cerv_arm_squeeze_davidson', label: 'Arm Sq.' },
                  ]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-cerv_2b',
                    isNormal:
                      cerv2bOk &&
                      ev.wainner.positiveCount === 0 &&
                      !state.armSqueezePositive &&
                      !state.shoulderAbductionRelief &&
                      !state.valsalvaPositive,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        wainner: { ultt1: false, rotIpsiLt60: false, distraction: false, spurlingStepped: false },
                        armSqueezePositive: false,
                        shoulderAbductionRelief: false,
                        valsalvaPositive: false,
                      }));
                      setCerv2bOk(true);
                    },
                  }}
                >
                  {(() => {
                    const compCount =
                      (state.armSqueezePositive ? 1 : 0) +
                      (state.shoulderAbductionRelief ? 1 : 0) +
                      (state.valsalvaPositive ? 1 : 0);
                    return (
                      <div className="space-y-2.5 text-xs">
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
                          <div className="flex items-center gap-1.5 font-extrabold">
                            <AlertTriangle className="h-4 w-4 text-amber-600" />
                            <span>{isCa ? ev.wainner.labelCa : ev.wainner.labelEs}</span>
                            {help('wainner_cluster')}
                          </div>
                          <p className="mt-1 text-[11px]">{isCa ? ev.wainner.warningCa : ev.wainner.warningEs}</p>
                        </div>

                        <SubAccordion
                          id="sub_cerv_2b_wainner"
                          dataTestId="sub-cerv-2b-wainner"
                          title={tr('Clúster de Wainner (4 tests)', 'Clúster de Wainner (4 tests)')}
                          subtitle={tr('ULTT1, rotació ipsilateral < 60°, distracció i Spurling escalonat', 'ULTT1, rotación ipsilateral < 60°, distracción y Spurling escalonado')}
                          pill={`${ev.wainner.positiveCount}/4`}
                          isOpen={openSub === '2b_wainner'}
                          onToggle={() => toggleSub('2b_wainner')}
                          tone={ev.wainner.likelyRadiculopathy ? 'warning' : 'default'}
                        >
                          <div className="grid gap-2 sm:grid-cols-2">
                            {(
                              [
                                ['ultt1', cervicalSchema.clinical_tests.wainner_cluster.items[0]],
                                ['rotIpsiLt60', cervicalSchema.clinical_tests.wainner_cluster.items[1]],
                                ['distraction', cervicalSchema.clinical_tests.wainner_cluster.items[2]],
                                ['spurlingStepped', cervicalSchema.clinical_tests.wainner_cluster.items[3]],
                              ] as const
                            ).map(([k, item]) => (
                              <label key={k} className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 bg-white p-2.5">
                                <input
                                  type="checkbox"
                                  checked={state.wainner[k]}
                                  onChange={(e) => {
                                    setCerv2bOk(false);
                                    setState((s) => ({ ...s, wainner: { ...s.wainner, [k]: e.target.checked } }));
                                  }}
                                  className="mt-0.5"
                                />
                                <span>
                                  <span className="font-bold text-[#003B5C]">{tr(item.label_ca, item.label_es)}</span>
                                  <span className="block text-[10.5px] text-slate-500">{item.metrics}</span>
                                </span>
                              </label>
                            ))}
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_cerv_2b_extra"
                          dataTestId="sub-cerv-2b-extra"
                          title={tr('Proves complementàries (Arm Squeeze, Davidson, Valsalva)', 'Pruebas complementarias (Arm Squeeze, Davidson, Valsalva)')}
                          subtitle={tr('Diferenciació radicular vs. espatlla i provocació intratecal', 'Diferenciación radicular vs. hombro y provocación intratecal')}
                          pill={`${compCount}/3`}
                          helpTip={help('arm_squeeze_davidson')}
                          isOpen={openSub === '2b_extra'}
                          onToggle={() => toggleSub('2b_extra')}
                          tone={compCount > 0 ? 'warning' : 'default'}
                        >
                          <div className="grid gap-2 sm:grid-cols-3">
                            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                              <input
                                type="checkbox"
                                checked={state.armSqueezePositive}
                                onChange={(e) => {
                                  setCerv2bOk(false);
                                  setState((s) => ({ ...s, armSqueezePositive: e.target.checked }));
                                }}
                                className="mt-0.5"
                              />
                              <span><strong>Arm Squeeze</strong> (Sn 96% · Sp 91–100%)</span>
                            </label>
                            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                              <input
                                type="checkbox"
                                checked={state.shoulderAbductionRelief}
                                onChange={(e) => {
                                  setCerv2bOk(false);
                                  setState((s) => ({ ...s, shoulderAbductionRelief: e.target.checked }));
                                }}
                                className="mt-0.5"
                              />
                              <span><strong>Davidson</strong> (Sp 75–92%)</span>
                            </label>
                            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                              <input
                                type="checkbox"
                                checked={state.valsalvaPositive}
                                onChange={(e) => {
                                  setCerv2bOk(false);
                                  setState((s) => ({ ...s, valsalvaPositive: e.target.checked }));
                                }}
                                className="mt-0.5"
                              />
                              <span><strong>Valsalva</strong> (Sn 22% · alta Sp)</span>
                            </label>
                          </div>
                        </SubAccordion>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_2c"
                  code="2C"
                  title={tr('Cribratge inflamatori axial ASAS / Braun', 'Cribado inflamatorio axial ASAS / Braun')}
                  subtitle={tr(
                    '≥ 3–4/7 criteris (o ≥ 2 amb VSG/PCR o HLA-B27+) → Reumatologia (OC AD00001).',
                    '≥ 3–4/7 criterios (o ≥ 2 con VSG/PCR o HLA-B27+) → Reumatología (OC AD00001).'
                  )}
                  isOpen={openSection === 'cerv_2c'}
                  onToggle={() => toggleSection('cerv_2c')}
                  status={s2cStatus}
                  badges={[`ASAS ${ev.asasCount}/7`]}
                  helpTip={help('section_2c')}
                  normalAction={{
                    testId: 'normal-btn-cerv_2c',
                    isNormal:
                      cerv2cOk &&
                      ev.asasCount === 0 &&
                      !state.vsgPcrElevated &&
                      !state.hlaB27Positive,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        asasCriteria: {
                          ageLt45: false,
                          insidiousOnset: false,
                          morningStiffnessGt30: false,
                          secondHalfNightPain: false,
                          improvesExerciseNotRest: false,
                          nsaidResponse48h: false,
                          extraarticularOrHla: false,
                        },
                        vsgPcrElevated: false,
                        hlaB27Positive: false,
                      }));
                      setCerv2cOk(true);
                    },
                  }}
                >
                  {(() => {
                    const labCount = (state.vsgPcrElevated ? 1 : 0) + (state.hlaB27Positive ? 1 : 0);
                    return (
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                          {help('asas_braun')}
                          <span>{tr(cervicalSchema.asas_braun_criteria.threshold_note_ca, cervicalSchema.asas_braun_criteria.threshold_note_es)}</span>
                        </div>

                        <SubAccordion
                          id="sub_cerv_2c_asas"
                          dataTestId="sub-cerv-2c-asas"
                          title={tr('Criteris ASAS / Braun (7 ítems)', 'Criterios ASAS / Braun (7 ítems)')}
                          subtitle={tr('Patró axial inflamatori en < 45 anys', 'Patrón axial inflamatorio en < 45 años')}
                          pill={`${ev.asasCount}/7`}
                          isOpen={openSub === '2c_asas'}
                          onToggle={() => toggleSub('2c_asas')}
                          tone={ev.asasCount >= 3 ? 'warning' : 'default'}
                        >
                          <div className="grid gap-1.5 sm:grid-cols-2">
                            {(
                              [
                                'ageLt45',
                                'insidiousOnset',
                                'morningStiffnessGt30',
                                'secondHalfNightPain',
                                'improvesExerciseNotRest',
                                'nsaidResponse48h',
                                'extraarticularOrHla',
                              ] as const
                            ).map((k, idx) => (
                              <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white p-2">
                                <input
                                  type="checkbox"
                                  checked={state.asasCriteria[k]}
                                  onChange={(e) => {
                                    setCerv2cOk(false);
                                    setState((s) => ({ ...s, asasCriteria: { ...s.asasCriteria, [k]: e.target.checked } }));
                                  }}
                                  className="mt-0.5"
                                />
                                <span>
                                  {tr(
                                    cervicalSchema.asas_braun_criteria.items[idx].label_ca,
                                    cervicalSchema.asas_braun_criteria.items[idx].label_es
                                  )}
                                </span>
                              </label>
                            ))}
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_cerv_2c_labs"
                          dataTestId="sub-cerv-2c-labs"
                          title={tr('Biomarcadors inflamatoris (VSG/PCR, HLA-B27)', 'Biomarcadores inflamatorios (VSG/PCR, HLA-B27)')}
                          subtitle={tr('Reforcen sospita si ≥ 2 criteris ASAS/Braun', 'Refuerzan sospecha si ≥ 2 criterios ASAS/Braun')}
                          pill={`${labCount}/2`}
                          isOpen={openSub === '2c_labs'}
                          onToggle={() => toggleSub('2c_labs')}
                          tone={labCount > 0 ? 'warning' : 'default'}
                        >
                          <div className="flex flex-wrap gap-3">
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.vsgPcrElevated}
                                onChange={(e) => {
                                  setCerv2cOk(false);
                                  setState((s) => ({ ...s, vsgPcrElevated: e.target.checked }));
                                }}
                              />
                              <span>{tr('VSG / PCR elevats', 'VSG / PCR elevados')}</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.hlaB27Positive}
                                onChange={(e) => {
                                  setCerv2cOk(false);
                                  setState((s) => ({ ...s, hlaB27Positive: e.target.checked }));
                                }}
                              />
                              <span>HLA-B27 (+)</span>
                            </label>
                          </div>
                        </SubAccordion>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_2d"
                  code="2D"
                  title={tr(
                    'Mapa neurològic C5–T1, via llarga i matriu DDx braquial',
                    'Mapa neurológico C5–T1, vía larga y matriz DDx braquial'
                  )}
                  subtitle={tr(
                    'Miotomes, ROT, avís de variabilitat dermatomètrica i diagnòstics diferencials perifèrics.',
                    'Miotomas, ROT, aviso de variabilidad dermatomérica y diagnósticos diferenciales periféricos.'
                  )}
                  isOpen={openSection === 'cerv_2d'}
                  onToggle={() => toggleSection('cerv_2d')}
                  status={state.neuroDeficitC5T1 || state.progressiveMotorDeficit ? 'warn' : 'info'}
                  badges={[ev.activeRadiculopathy ? tr('Radic. activa', 'Radic. activa') : 'C5–T1']}
                  helpTip={help('section_2d')}
                  guideIds={[{ id: 'cerv_ddx_peripheral', label: 'DDx' }]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-cerv_2d',
                    isNormal:
                      cerv2dOk &&
                      !state.radiatingPain &&
                      !state.neuroDeficitC5T1 &&
                      !state.progressiveMotorDeficit &&
                      !state.refractoryCervicobrachialgiaMri &&
                      !state.surgicalLesion &&
                      !(
                        state.myelopathy.hoffman ||
                        state.myelopathy.babinski ||
                        state.myelopathy.ankleClonus ||
                        state.myelopathy.lhermitte
                      ),
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        radiatingPain: false,
                        neuroDeficitC5T1: false,
                        progressiveMotorDeficit: false,
                        refractoryCervicobrachialgiaMri: false,
                        surgicalLesion: false,
                        myelopathy: {
                          ...s.myelopathy,
                          hoffman: false,
                          babinski: false,
                          ankleClonus: false,
                          lhermitte: false,
                        },
                      }));
                      setCerv2dOk(true);
                    },
                  }}
                >
                  {(() => {
                    const c5t1FlagsCount =
                      (state.radiatingPain ? 1 : 0) +
                      (state.neuroDeficitC5T1 ? 1 : 0) +
                      (state.progressiveMotorDeficit ? 1 : 0) +
                      (state.refractoryCervicobrachialgiaMri ? 1 : 0) +
                      (state.surgicalLesion ? 1 : 0);
                    const ltCount = (['hoffman', 'babinski', 'ankleClonus', 'lhermitte'] as const).filter(
                      (k) => state.myelopathy[k]
                    ).length;
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          title={tr('Mapa C5–T1 (Miotomes, ROT i criteris quirúrgics)', 'Mapa C5–T1 (Miotomas, ROT y criterios quirúrgicos)')}
                          pill={`${c5t1FlagsCount}/5`}
                          helpTip={help('c5_t1_dermatomes')}
                          isOpen={openSub === 'c5t1'}
                          onToggle={() => toggleSub('c5t1')}
                          tone={c5t1FlagsCount > 0 ? 'warning' : 'info'}
                        >
                          <div className="mb-2.5 rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-950">
                            {tr(
                              cervicalSchema.clinical_tests.neuro_c5_t1.dermatome_warning_ca,
                              cervicalSchema.clinical_tests.neuro_c5_t1.dermatome_warning_es
                            )}
                          </div>
                          <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full text-left text-[11px]">
                              <thead className="bg-[#003B5C] text-white">
                                <tr>
                                  <th className="px-2 py-1.5">{tr('Arrel', 'Raíz')}</th>
                                  <th className="px-2 py-1.5">{tr('Miotoma (MRC 0–5)', 'Miotoma (MRC 0–5)')}</th>
                                  <th className="px-2 py-1.5">ROT</th>
                                  <th className="px-2 py-1.5">{tr('Escàpula', 'Escápula')}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 bg-white">
                                {cervicalSchema.clinical_tests.neuro_c5_t1.roots.map((r) => (
                                  <tr key={r.root}>
                                    <td className="px-2 py-1.5 font-extrabold text-[#0066A1]">{r.root}</td>
                                    <td className="px-2 py-1.5">{tr(r.myotome_ca, r.myotome_es)}</td>
                                    <td className="px-2 py-1.5">{r.reflex}</td>
                                    <td className="px-2 py-1.5 text-slate-600">{r.scapular_ref}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                            {(
                              [
                                ['radiatingPain', tr('Dolor irradiat distal', 'Dolor irradiado distal')],
                                ['neuroDeficitC5T1', tr('Dèficit neurològic C5–T1 coherent', 'Déficit neurológico C5–T1 coherente')],
                                ['progressiveMotorDeficit', tr('Dèficit motor progressiu (COT Pref.)', 'Déficit motor progresivo (COT Pref.)')],
                                ['refractoryCervicobrachialgiaMri', tr('Cervicobraquiàlgia > 6 setm. + RM concordant', 'Cervicobraquialgia > 6 sem + RM concordante')],
                                ['surgicalLesion', tr('Lesió estructural quirúrgica', 'Lesión estructural quirúrgica')],
                              ] as const
                            ).map(([k, lbl]) => (
                              <label key={k} className="flex cursor-pointer items-start gap-2 rounded border border-slate-200 bg-slate-50 p-2">
                                <input
                                  type="checkbox"
                                  checked={state[k]}
                                  onChange={(e) => {
                                    setCerv2dOk(false);
                                    setState((s) => ({ ...s, [k]: e.target.checked }));
                                  }}
                                  className="mt-0.5"
                                />
                                <span>{lbl}</span>
                              </label>
                            ))}
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          title={tr('Signes de via llarga (1a motoneurona)', 'Signos de vía larga (1.ª motoneurona)')}
                          pill={`${ltCount}/4`}
                          isOpen={openSub === 'longtract'}
                          onToggle={() => toggleSub('longtract')}
                          tone={ltCount > 0 ? 'critical' : 'default'}
                        >
                          <div className="grid gap-2 sm:grid-cols-2">
                            {(
                              [
                                ['hoffman', 'Hoffman (+)'],
                                ['babinski', 'Babinski (+)'],
                                ['ankleClonus', tr('Clonus aquíl·lic (+)', 'Clonus aquíleo (+)')],
                                ['lhermitte', 'Lhermitte (+)'],
                              ] as const
                            ).map(([k, lbl]) => (
                              <label key={k} className="flex cursor-pointer items-center gap-2 rounded border border-slate-200 bg-slate-50 p-2 font-semibold">
                                <input
                                  type="checkbox"
                                  checked={state.myelopathy[k]}
                                  onChange={(e) => {
                                    setCerv2dOk(false);
                                    setFilter0ReviewedNormal(false);
                                    setState((s) => ({ ...s, myelopathy: { ...s.myelopathy, [k]: e.target.checked } }));
                                  }}
                                />
                                <span>{lbl}</span>
                              </label>
                            ))}
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          title={tr('Matriu de Diagnòstic Diferencial Braquial (9 entitats)', 'Matriz de Diagnóstico Diferencial Braquial (9 entidades)')}
                          pill={`${cervicalSchema.differential_diagnosis.length} DDx`}
                          isOpen={openSub === 'ddx'}
                          onToggle={() => toggleSub('ddx')}
                          tone="default"
                        >
                          <div className="grid gap-2 sm:grid-cols-2">
                            {cervicalSchema.differential_diagnosis.map((row) => (
                              <div key={row.id} className="rounded-lg border border-slate-200 bg-[#F8FBFE] p-2.5">
                                <div className="font-extrabold text-[#003B5C]">{tr(row.entity_ca, row.entity_es)}</div>
                                <p className="mt-0.5 text-[11px] text-slate-600">{tr(row.key_clue_ca, row.key_clue_es)}</p>
                              </div>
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
                  id="cerv_3a"
                  code="3A"
                  title={tr(
                    'Banderes, painDETECT (-1..38), Mode Pacient NPQ (/36 vs /32) i EQ-5D',
                    'Banderas, painDETECT (-1..38), Modo Paciente NPQ (/36 vs /32) y EQ-5D'
                  )}
                  subtitle={tr(
                    'Cribatge biopsicosocial, neuropàtic (Freynhagen 2006) i discapacitat funcional oficial.',
                    'Cribado biopsicosocial, neuropático (Freynhagen 2006) y discapacidad funcional oficial.'
                  )}
                  isOpen={openSection === 'cerv_3a'}
                  onToggle={() => toggleSection('cerv_3a')}
                  status={s3aStatus}
                  badges={[
                    `NPQ ${ev.npq.percent ?? '—'}%`,
                    `PD ${ev.painDetect.total}`,
                    `VAS ${state.eq5dVas}`,
                  ]}
                  helpTip={help('section_3a')}
                  guideIds={[{ id: 'cerv_npq_calcp', label: 'NPQ / PD' }]}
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
                              'Respostes tàctils grans (NPQ · painDETECT · EQ-5D) sincronitzades amb el full clínic.',
                              'Respuestas táctiles grandes (NPQ · painDETECT · EQ-5D) sincronizadas con la hoja clínica.'
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="cervical-patient-mode-btn"
                          onClick={() => {
                            setPatientModeTab('npq');
                            setPatientModeOpen(true);
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0D9488] px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-[#0F766E]"
                        >
                          <Smartphone className="h-3.5 w-3.5" />
                          <span>{tr('Obrir Mode Pacient', 'Abrir Modo Paciente')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerPatientPrint('npq', false)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0D9488]/35 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>{tr('A4 en blanc', 'A4 en blanco')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerPatientPrint('npq', true)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0D9488]/35 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>{tr('A4 emplenat', 'A4 rellenado')}</span>
                        </button>
                      </div>
                    </div>

                    {/* SubAccordion 1: Banderes biopsicosocials */}
                    <SubAccordion
                      id="sub_cerv_3a_flags"
                      dataTestId="cervical-3a-flags"
                      title={tr('Banderes biopsicosocials (grogues, blaves i negres)', 'Banderas biopsicosociales (amarillas, azules y negras)')}
                      subtitle={tr('Kinesiofòbia, estrès laboral, conflicte o barreres contextuals', 'Kinesiofobia, estrés laboral, conflicto o barreras contextuales')}
                      pill={`${state.yellowFlagsCount + state.blueFlagsCount + state.blackFlagsCount}/10`}
                      tone={state.yellowFlagsCount + state.blueFlagsCount + state.blackFlagsCount > 0 ? 'warning' : 'default'}
                      isOpen={openSub === '3a_flags'}
                      onToggle={() => toggleSub('3a_flags')}
                    >
                      <div className="grid gap-2 sm:grid-cols-3">
                        <label className="rounded-lg border border-amber-200 bg-amber-50/70 p-2 font-semibold text-amber-900">
                          {tr('Banderes grogues (0–4)', 'Banderas amarillas (0–4)')}
                          <input
                            type="number"
                            min={0}
                            max={4}
                            value={state.yellowFlagsCount}
                            onChange={(e) => setState((st) => ({ ...st, yellowFlagsCount: Math.max(0, Math.min(4, Number(e.target.value) || 0)) }))}
                            className="mt-1 w-full rounded border border-amber-300 bg-white px-2 py-1 text-xs"
                          />
                        </label>
                        <label className="rounded-lg border border-sky-200 bg-sky-50/70 p-2 font-semibold text-[#003B5C]">
                          {tr('Banderes blaves / feina (0–3)', 'Banderas azules / trabajo (0–3)')}
                          <input
                            type="number"
                            min={0}
                            max={3}
                            value={state.blueFlagsCount}
                            onChange={(e) => setState((st) => ({ ...st, blueFlagsCount: Math.max(0, Math.min(3, Number(e.target.value) || 0)) }))}
                            className="mt-1 w-full rounded border border-sky-300 bg-white px-2 py-1 text-xs"
                          />
                        </label>
                        <label className="rounded-lg border border-slate-300 bg-slate-100 p-2 font-semibold text-slate-800">
                          {tr('Banderes negres / context (0–3)', 'Banderas negras / contexto (0–3)')}
                          <input
                            type="number"
                            min={0}
                            max={3}
                            value={state.blackFlagsCount}
                            onChange={(e) => setState((st) => ({ ...st, blackFlagsCount: Math.max(0, Math.min(3, Number(e.target.value) || 0)) }))}
                            className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                          />
                        </label>
                      </div>
                    </SubAccordion>

                    {/* SubAccordion 2: Escales Clíniques i PROMs */}
                    <SubAccordion
                      id="sub_cerv_3a_proms"
                      dataTestId="cervical-3a-proms"
                      title={tr('Escales Clíniques i PROMs (NPQ · painDETECT · EQ-5D · Barthel)', 'Escalas Clínicas y PROMs (NPQ · painDETECT · EQ-5D · Barthel)')}
                      subtitle={tr('Tall oficial NPQ (/36 o /32), Freynhagen 2006 (-1..38) i escalons previs', 'Corte oficial NPQ (/36 o /32), Freynhagen 2006 (-1..38) y escalones previos')}
                      pill={`${state.npqItems.slice(0, state.npqDrives ? 9 : 8).filter((v) => v !== null).length}/${state.npqDrives ? 9 : 8} NPQ`}
                      tone={ev.npq.directSr || ev.npq.breaksLowComplexity || ev.painDetect.category === 'likely' ? 'warning' : 'default'}
                      isOpen={openSub === '3a_proms'}
                      onToggle={() => toggleSub('3a_proms')}
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2">
                          {([
                            ['npq', `NPQ (${ev.npq.percent ?? '—'}%)`],
                            ['paindetect', `painDETECT (${ev.painDetect.total}/38)`],
                            ['eq5d', `EQ-5D / Barthel (${state.eq5dVas})`],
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

                        {promsTab === 'npq' && (
                          <div className="rounded-xl border border-[#CBDCEB] bg-white p-3">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                                <span>{tr('Qüestionari NPQ (9 ítems)', 'Cuestionario NPQ (9 ítems)')}</span>
                                {help('npq_driving_toggle')}
                              </div>
                              <label className="inline-flex items-center gap-2 rounded-full border border-[#0066A1]/30 bg-[#E6F2FA] px-3 py-1 font-bold text-[#003B5C]">
                                <input
                                  type="checkbox"
                                  data-testid="npq-drives-toggle"
                                  checked={state.npqDrives}
                                  onChange={(e) => setState((st) => ({ ...st, npqDrives: e.target.checked }))}
                                />
                                <span>{tr(`Condueix? (${state.npqDrives ? '/36' : '/32'})`, `¿Conduce? (${state.npqDrives ? '/36' : '/32'})`)}</span>
                              </label>
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {cervicalSchema.npq_questionnaire.items.map((item, idx) => {
                                const disabled = Boolean(item.optional_driving) && !state.npqDrives;
                                return (
                                  <label
                                    key={item.id}
                                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                                      disabled ? 'border-slate-200 bg-slate-100 text-slate-400' : 'border-slate-200 bg-[#F8FBFE]'
                                    }`}
                                  >
                                    <span className="min-w-0 leading-snug">{tr(item.ca, item.es)}</span>
                                    <select
                                      disabled={disabled}
                                      value={state.npqItems[idx] ?? 0}
                                      onChange={(e) => {
                                        const next = [...state.npqItems];
                                        next[idx] = Number(e.target.value);
                                        setState((st) => ({ ...st, npqItems: next }));
                                      }}
                                      className="shrink-0 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px]"
                                    >
                                      {npqScaleLabels.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                          {opt.value}
                                        </option>
                                      ))}
                                    </select>
                                  </label>
                                );
                              })}
                            </div>
                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#E6F2FA] px-3 py-2 font-bold text-[#003B5C]">
                              <span>
                                NPQ: {ev.npq.rawScore}/{ev.npq.maxScore} = {ev.npq.percent ?? '—'}% · CIF {ev.npq.cifQualifier}
                              </span>
                              <span className={ev.npq.directSr || ev.npq.breaksLowComplexity ? 'text-amber-800' : 'text-emerald-800'}>
                                {ev.npq.directSr
                                  ? tr('SR directe (≥ 50%)', 'SR directo (≥ 50%)')
                                  : ev.npq.breaksLowComplexity
                                    ? tr('Frontera 40–49% (trenca baixa compl.)', 'Frontera 40–49% (rompe baja compl.)')
                                    : tr('Compatible amb FisioAPiC (< 40%)', 'Compatible con FisioAPiC (< 40%)')}
                              </span>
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
                                      setState((st) => ({
                                        ...st,
                                        painDetect: { ...st.painDetect, enabled: true, sensoryItems7: next },
                                      }));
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
                                  onChange={(e) =>
                                    setState((st) => ({
                                      ...st,
                                      painDetect: {
                                        ...st.painDetect,
                                        enabled: true,
                                        courseScore: Number(e.target.value) as -1 | 0 | 1,
                                      },
                                    }))
                                  }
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
                                  onChange={(e) =>
                                    setState((st) => ({
                                      ...st,
                                      painDetect: { ...st.painDetect, enabled: true, radiates: e.target.checked },
                                    }))
                                  }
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
                          <div className="space-y-2.5">
                            <div className="grid gap-2.5 sm:grid-cols-3">
                              <label className="rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                                EQ-5D-5L {tr('màx. (1–5)', 'máx. (1–5)')}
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
                            <div className="grid gap-1.5 sm:grid-cols-2">
                              {(
                                [
                                  ['failedWhoStep3', tr('Refractari 3r escaló OMS (UD)', 'Refractario 3.er escalón OMS (UD)')],
                                  ['priorRhbDone', tr('RHB prèvia realitzada', 'RHB previa realizada')],
                                  ['oralIntoleranceOrInterventional', tr('Intolerància oral / intervencionisme (UD)', 'Intolerancia oral / intervencionismo (UD)')],
                                  ['priorSrAndUdFailed', tr('SR + UD previs fallits', 'SR + UD previos fallidos')],
                                  ['acceptsSurgeryEvaluation', tr('Accepta valorar cirurgia COT', 'Acepta valorar cirugía COT')],
                                ] as const
                              ).map(([k, lbl]) => (
                                <label key={k} className="flex items-center gap-2 rounded border border-slate-200 bg-white p-2">
                                  <input
                                    type="checkbox"
                                    checked={state[k]}
                                    onChange={(e) => setState((st) => ({ ...st, [k]: e.target.checked }))}
                                  />
                                  <span>{lbl}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </SubAccordion>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_3b"
                  code="3B"
                  title={tr(
                    'CIM-10, CIE-11 CAL-CP (> 3 mesos) i Objectiu Pactat (SDM)',
                    'CIM-10, CIE-11 CAL-CP (> 3 meses) y Objetivo Pactado (SDM)'
                  )}
                  subtitle={tr(
                    'Codificació diagnòstica precisa per a eCAP i presa de decisions compartida.',
                    'Codificación diagnóstica precisa para eCAP y toma de decisiones compartida.'
                  )}
                  isOpen={openSection === 'cerv_3b'}
                  onToggle={() => toggleSection('cerv_3b')}
                  status={s3bStatus}
                  badges={[state.cim10, ...(ev.calCpActive ? ['CAL-CP'] : [])]}
                  helpTip={help('section_3b')}
                >
                  <div className="space-y-3 text-xs">
                    <label className="block font-semibold text-slate-700">
                      {tr('Codi CIM-10 principal', 'Código CIM-10 principal')}
                      <select
                        value={state.cim10}
                        onChange={(e) => {
                          const code = e.target.value as CervicalCim10;
                          setState((s) => ({ ...s, cim10: code, traumaS134: code === 'S13.4' ? true : s.traumaS134 }));
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                      >
                        {cervicalSchema.cim10_options.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {tr(opt.label_ca, opt.label_es)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="rounded-xl border border-[#CBDCEB] bg-white p-3">
                      <div className="mb-1.5 flex items-center gap-1.5 font-extrabold text-[#003B5C]">
                        <span>CIE-11 · CAL-CP ({cie11Data.source})</span>
                        {help('cal_cp_cie11')}
                      </div>
                      {ev.calCpExcludedHeadache ? (
                        <p className="text-amber-800">
                          {tr(
                            'Exclòs per cefalea/dolor orofacial primari → remetre a ICHD-3 / ICOP.',
                            'Excluido por cefalea/dolor orofacial primario → remitir a ICHD-3 / ICOP.'
                          )}
                        </p>
                      ) : !ev.calCpActive ? (
                        <p className="text-slate-600">
                          {tr(
                            `No actiu: evolució de ${state.durationWeeks} setm. (cal > 12 setm. / 3 mesos).`,
                            `No activo: evolución de ${state.durationWeeks} sem (requiere > 12 sem / 3 meses).`
                          )}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="font-semibold">
                              Distress (NRS 0–10): {state.calCpDistress}
                              <input
                                type="range"
                                min={0}
                                max={10}
                                value={state.calCpDistress}
                                onChange={(e) => setState((s) => ({ ...s, calCpDistress: Number(e.target.value) }))}
                                className="clinical-slider mt-1.5 w-full"
                              />
                            </label>
                            <label className="font-semibold">
                              {tr('Interferència (NRS 0–10)', 'Interferencia (NRS 0–10)')}: {state.calCpInterference}
                              <input
                                type="range"
                                min={0}
                                max={10}
                                value={state.calCpInterference}
                                onChange={(e) => setState((s) => ({ ...s, calCpInterference: Number(e.target.value) }))}
                                className="clinical-slider mt-1.5 w-full"
                              />
                            </label>
                          </div>
                          <div className="space-y-1.5">
                            {ev.cie11Suggestions.map((sugg) => (
                              <div key={sugg.code} className="rounded-lg border border-sky-200 bg-[#E6F2FA]/70 px-3 py-2">
                                <div className="font-extrabold text-[#003B5C]">
                                  {sugg.code} {sugg.foundationId ? `(ID ${sugg.foundationId})` : ''} — {tr(sugg.labelCa, sugg.labelEs)}
                                </div>
                                {(sugg.underlyingNoteCa || sugg.underlyingNoteEs) && (
                                  <p className="mt-0.5 text-[11px] text-slate-700">
                                    {tr(sugg.underlyingNoteCa ?? '', sugg.underlyingNoteEs ?? '')}
                                  </p>
                                )}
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
                        placeholder={tr(
                          'Ex.: treballar 4 h davant pantalla o conduir 45 min sense dolor limitant.',
                          'Ej.: trabajar 4 h frente a pantalla o conducir 45 min sin dolor limitante.'
                        )}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                      />
                    </label>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_3c"
                  code="3C"
                  title={tr(
                    'Matriu Funcional CIF Explicada (b · s · d · e)',
                    'Matriz Funcional CIF Explicada (b · s · d · e)'
                  )}
                  subtitle={tr(
                    'Cada domini desplegat per separat. Qualsevol Activitat d ≥ .3 trenca baixa complexitat.',
                    'Cada dominio desplegado por separado. Cualquier Actividad d ≥ .3 rompe baja complejidad.'
                  )}
                  isOpen={openSection === 'cerv_3c'}
                  onToggle={() => toggleSection('cerv_3c')}
                  status={s3cStatus}
                  badges={[`d máx. .${maxD}`]}
                  helpTip={help('section_3c')}
                >
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleAutoFillCif}
                        className="rounded-lg border border-[#0066A1]/30 bg-[#E6F2FA] px-3 py-1.5 text-[11px] font-bold text-[#003B5C] hover:bg-[#d5e9f7]"
                      >
                        {tr('Autosuggerir CIF des d’anamnesi / NPQ', 'Autosugerir CIF desde anamnesis / NPQ')}
                      </button>
                    </div>

                    <SubAccordion
                      title={tr('Funcions Corporals (b280, b710, b134)', 'Funciones Corporales (b280, b710, b134)')}
                      pill={`b.${Math.max(cifDomains.bPain, cifDomains.bMobility, cifDomains.bSleep)}`}
                      isOpen={openSub === 'cif_b'}
                      onToggle={() => toggleSub('cif_b')}
                    >
                      <div className="grid gap-2 sm:grid-cols-3">
                        {(
                          [
                            ['bPain', tr('b280 · Dolor cervical', 'b280 · Dolor cervical')],
                            ['bMobility', tr('b710 · Mobilitat', 'b710 · Movilidad')],
                            ['bSleep', tr('b134 · Son', 'b134 · Sueño')],
                          ] as const
                        ).map(([k, lbl]) => (
                          <label key={k} className="font-semibold">
                            {lbl}
                            <select
                              value={cifDomains[k]}
                              onChange={(e) => updateCifDomain(k, Number(e.target.value) as 0 | 1 | 2 | 3 | 4)}
                              className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]"
                            >
                              {[0, 1, 2, 3, 4].map((v) => (
                                <option key={v} value={v}>
                                  {getCifLabel(v, isCa)}
                                </option>
                              ))}
                            </select>
                          </label>
                        ))}
                      </div>
                    </SubAccordion>

                    <SubAccordion
                      title={tr('Estructures Corporals (s710 / s7600)', 'Estructuras Corporales (s710 / s7600)')}
                      pill={`s.${cifDomains.sCervical}`}
                      isOpen={openSub === 'cif_s'}
                      onToggle={() => toggleSub('cif_s')}
                    >
                      <label className="block font-semibold">
                        {tr('s7600 · Columna cervical i teixits tous', 's7600 · Columna cervical y tejidos blandos')}
                        <select
                          value={cifDomains.sCervical}
                          onChange={(e) => updateCifDomain('sCervical', Number(e.target.value) as 0 | 1 | 2 | 3 | 4)}
                          className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]"
                        >
                          {[0, 1, 2, 3, 4].map((v) => (
                            <option key={v} value={v}>
                              {getCifLabel(v, isCa)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </SubAccordion>

                    <SubAccordion
                      title={tr('Activitats i Participació (d — Tall CatSalut ≥ .3)', 'Actividades y Participación (d — Corte CatSalut ≥ .3)')}
                      pill={`d.${maxD}`}
                      tone={maxD >= 3 ? 'warning' : 'default'}
                      isOpen={openSub === 'cif_d'}
                      onToggle={() => toggleSub('cif_d')}
                    >
                      <div className="grid gap-2 sm:grid-cols-3">
                        {(
                          [
                            ['dWorkAvd', tr('d850/d540 · Feina / AVD', 'd850/d540 · Trabajo / AVD')],
                            ['dCarryLift', tr('d430 · Carregar pes', 'd430 · Cargar peso')],
                            ['dDrivingRead', tr('d475/d166 · Conduir / llegir', 'd475/d166 · Conducir / leer')],
                          ] as const
                        ).map(([k, lbl]) => (
                          <label key={k} className="font-semibold">
                            {lbl}
                            <select
                              value={cifDomains[k]}
                              onChange={(e) => updateCifDomain(k, Number(e.target.value) as 0 | 1 | 2 | 3 | 4)}
                              className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]"
                            >
                              {[0, 1, 2, 3, 4].map((v) => (
                                <option key={v} value={v}>
                                  {getCifLabel(v, isCa)}
                                </option>
                              ))}
                            </select>
                          </label>
                        ))}
                      </div>
                    </SubAccordion>

                    <SubAccordion
                      title={tr('Factors Ambientals (e · -4 barrera a +4 facilitador)', 'Factores Ambientales (e · -4 barrera a +4 facilitador)')}
                      pill={`e.${cifDomains.eEnvironment}`}
                      isOpen={openSub === 'cif_e'}
                      onToggle={() => toggleSub('cif_e')}
                    >
                      <label className="block font-semibold">
                        {tr('Entorn laboral / ergonòmic / suport familiar', 'Entorno laboral / ergonómico / apoyo familiar')}: {cifDomains.eEnvironment}
                        <input
                          type="range"
                          min={-4}
                          max={4}
                          value={cifDomains.eEnvironment}
                          onChange={(e) =>
                            updateCifDomain('eEnvironment', Number(e.target.value) as -4 | -3 | -2 | -1 | 0 | 1 | 2 | 3 | 4)
                          }
                          className="clinical-slider mt-1.5 w-full"
                        />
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
                  id="cerv_4a"
                  code="4A"
                  title={tr(
                    'Taula 3 (6–19), Prescriptor PDF S02–S07 i Submòduls',
                    'Tabla 3 (6–19), Prescriptor PDF S02–S07 y Submódulos'
                  )}
                  subtitle={tr(
                    'Portada ICS + pdf-lib + QR oficial, 3 pilars, Radiculopatia (Thoomes) i Mareig (VOR).',
                    'Portada ICS + pdf-lib + QR oficial, 3 pilares, Radiculopatía (Thoomes) y Mareo (VOR).'
                  )}
                  isOpen={openSection === 'cerv_4a'}
                  onToggle={() => toggleSection('cerv_4a')}
                  status="info"
                  badges={[activeSession.session_code, `T3 ${ev.taula3.total}/19`]}
                  helpTip={help('section_4a')}
                  guideIds={[
                    { id: 'cerv_three_pillars', label: '3 Pilars' },
                    { id: 'cerv_vor_dizziness', label: 'VOR x1/x2' },
                  ]}
                  onOpenGuide={openGuide}
                >
                  <div className="space-y-3 text-xs">
                    {/* Selector Taula 3 */}
                    <div className="rounded-xl border border-[#CBDCEB] bg-white p-3">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-extrabold text-[#003B5C]">
                          {tr('Taula 3 CatSalut (6–19 pts)', 'Tabla 3 CatSalut (6–19 pts)')}: {ev.taula3.total}/19
                        </span>
                        <span className="rounded-full bg-[#E6F2FA] px-2.5 py-0.5 text-[10.5px] font-bold text-[#003B5C]">
                          {ev.taula3.band === 'LOW' ? tr('7–10 Baixa', '7–10 Baja') : tr('11–19 Mitjana-Alta', '11–19 Media-Alta')}
                        </span>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {cervicalSchema.taula_3_catsalut.dimensions.map((dim) => {
                          const key = dim.key as keyof Taula3Input;
                          return (
                            <label key={dim.key} className="text-[11px] font-semibold text-slate-700">
                              {tr(dim.label_ca, dim.label_es)}
                              <select
                                value={state.taula3[key]}
                                onChange={(e) =>
                                  setState((s) => ({
                                    ...s,
                                    taula3: { ...s.taula3, [key]: Number(e.target.value) as 1 | 2 | 3 | 4 },
                                  }))
                                }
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
                          href={CERVICAL_OFFICIAL_PORTAL_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0066A1] hover:underline"
                        >
                          <span>{tr('Portal oficial', 'Portal oficial')}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                        {CANAL_SALUT_CERVICAL_CATALOG.sessions.map((sess) => {
                          const selected = activeSessionId === sess.level_id;
                          return (
                            <button
                              key={sess.level_id}
                              type="button"
                              onClick={() => setState((s) => ({ ...s, selectedSessionId: sess.level_id as CervicalSessionId }))}
                              className={`rounded-xl border p-2.5 text-left transition ${
                                selected
                                  ? 'border-[#0066A1] bg-[#E6F2FA] text-[#003B5C] ring-1 ring-[#0066A1]/40'
                                  : 'border-slate-200 bg-[#F8FBFE] hover:border-[#0066A1]/50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 font-extrabold">
                                <span>{sess.session_code}</span>
                                <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-[#0066A1]">RPE {sess.rpe_target}</span>
                              </div>
                              <div className="mt-0.5 line-clamp-2 text-[10.5px] text-slate-600">
                                {tr(sess.focus_ca, sess.focus_es)}
                              </div>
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
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066A1] px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-[#003B5C] disabled:opacity-60"
                        >
                          {pdfBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                          <span>
                            {tr(
                              `Generar PDF (Portada ICS + ${activeSession.session_code})`,
                              `Generar PDF (Portada ICS + ${activeSession.session_code})`
                            )}
                          </span>
                        </button>
                        {pdfNotice && <span className="text-[11px] text-slate-700">{pdfNotice}</span>}
                      </div>
                    </div>

                    {/* Modelo 3 pilares + crisis */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                      <div className="mb-1.5 font-extrabold text-emerald-900">
                        {tr('Model Híbrid 3 Pilars + Pauta de crisi («botó de volum»)', 'Modelo Híbrido 3 Pilares + Pauta de crisis («botón de volumen»)')}
                      </div>
                      <ul className="space-y-1 text-[11px] text-emerald-950">
                        {cervicalSchema.hybrid_model_3_pillars.pillars.map((p) => (
                          <li key={p.id}>
                            <strong>{tr(p.title_ca, p.title_es)}:</strong> {tr(p.detail_ca, p.detail_es)}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2 rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#003B5C]">
                        {tr(
                          cervicalSchema.hybrid_model_3_pillars.crisis_protocol_ca,
                          cervicalSchema.hybrid_model_3_pillars.crisis_protocol_es
                        )}
                      </div>
                    </div>

                    {/* Submódulo Radiculopatía Thoomes */}
                    <SubAccordion
                      title={tr(
                        cervicalSchema.submodules.radiculopathy_thoomes.title_ca,
                        cervicalSchema.submodules.radiculopathy_thoomes.title_es
                      )}
                      pill={ev.activeRadiculopathy ? tr('Actiu', 'Activo') : tr('Opcional', 'Opcional')}
                      helpTip={help('thoomes_do_not_do')}
                      isOpen={openSub === 'thoomes'}
                      onToggle={() => toggleSub('thoomes')}
                      tone={ev.activeRadiculopathy ? 'warning' : 'default'}
                    >
                      <p className="text-[11px] text-slate-700">
                        {tr(
                          cervicalSchema.submodules.radiculopathy_thoomes.acute_ca,
                          cervicalSchema.submodules.radiculopathy_thoomes.acute_es
                        )}
                      </p>
                      <p className="mt-1.5 text-[11px] text-slate-700">
                        {tr(
                          cervicalSchema.submodules.radiculopathy_thoomes.subacute_chronic_ca,
                          cervicalSchema.submodules.radiculopathy_thoomes.subacute_chronic_es
                        )}
                      </p>
                      <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-2 text-[11px] text-rose-900">
                        <div className="font-extrabold">{tr('Bloqueig «No Fer»:', 'Bloqueo «No Hacer»:')}</div>
                        <ul className="mt-0.5 list-disc pl-4">
                          {(isCa
                            ? cervicalSchema.submodules.radiculopathy_thoomes.do_not_do_ca
                            : cervicalSchema.submodules.radiculopathy_thoomes.do_not_do_es
                          ).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </SubAccordion>

                    {/* Submódulo Mareo Cervicogénico VOR */}
                    <SubAccordion
                      title={tr(
                        cervicalSchema.submodules.cervicogenic_dizziness.title_ca,
                        cervicalSchema.submodules.cervicogenic_dizziness.title_es
                      )}
                      pill={state.cervicogenicDizzinessActive ? 'VOR x1/x2' : tr('Opcional', 'Opcional')}
                      helpTip={help('vor_stop_alert')}
                      isOpen={openSub === 'vor'}
                      onToggle={() => toggleSub('vor')}
                      tone={state.cervicogenicDizzinessActive ? 'info' : 'default'}
                    >
                      <ul className="space-y-1 text-[11px] text-slate-700">
                        {cervicalSchema.submodules.cervicogenic_dizziness.phases.map((ph) => (
                          <li key={ph.phase}>{tr(ph.ca, ph.es)}</li>
                        ))}
                      </ul>
                      <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-2 text-[11px] font-bold text-rose-900">
                        {tr(
                          cervicalSchema.submodules.cervicogenic_dizziness.stop_alert_ca,
                          cervicalSchema.submodules.cervicogenic_dizziness.stop_alert_es
                        )}
                      </div>
                    </SubAccordion>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_4b"
                  code="4B"
                  title={tr(
                    'Factors Modificables, Choosing Wisely, Història Natural i Xarxa de Seguretat',
                    'Factores Modificables, Choosing Wisely, Historia Natural y Red de Seguridad'
                  )}
                  subtitle={tr(
                    'Consells actius, gestió de càrregues 24–48 h, alta SEFID i senyals d’alarma.',
                    'Consejos activos, gestión de cargas 24–48 h, alta SEFID y señales de alarma.'
                  )}
                  isOpen={openSection === 'cerv_4b'}
                  onToggle={() => toggleSection('cerv_4b')}
                  status="ok"
                  badges={[ev.trafficLight.color]}
                  helpTip={help('section_4b')}
                >
                  <div className="space-y-3 text-xs">
                    {/* 1. Factores modificables / consejos activos */}
                    <div className="space-y-2 rounded-2xl border border-[#CBDCEB] bg-[#F4F8FB]/70 p-3.5">
                      <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#003B5C]">
                        <Sparkles className="h-4 w-4 text-[#0066A1]" />
                        <span>{tr('1. Factors Modificables i Consells Actius', '1. Factores Modificables y Consejos Activos')}</span>
                      </h4>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {cervicalEducation.actionableRecommendations.filter((item) => item.id !== 'safety_net').map((item) => (
                          <div key={item.id} className="rounded-xl border border-teal-200 bg-white p-2.5 shadow-2xs">
                            <div className="flex items-center gap-1.5 font-extrabold text-[#0F766E]">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                              <span>{tr(item.factor.ca, item.factor.es)}</span>
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                              {tr(item.recommendation.ca, item.recommendation.es)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 2. Choosing Wisely */}
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-amber-950">
                      <div className="mb-1 flex items-center gap-1.5 font-extrabold text-amber-900">
                        <span>{tr('2. Choosing Wisely — ', '2. Choosing Wisely — ')}{isCa ? ev.imagingAdvice.labelCa : ev.imagingAdvice.labelEs}</span>
                        {help('choosing_wisely')}
                      </div>
                      <p className="text-[11px] leading-relaxed">{isCa ? ev.imagingAdvice.detailCa : ev.imagingAdvice.detailEs}</p>
                    </div>

                    {/* 3. Historia natural / SEFID + Semáforo 24–48 h */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-emerald-950">
                      <div className="font-extrabold text-[#15803D]">
                        {tr('3. ', '3. ')}{tr(cervicalEducation.naturalHistory.title.ca, cervicalEducation.naturalHistory.title.es)}
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px]">
                        {cervicalEducation.naturalHistory.points.map((pt, i) => (
                          <li key={i}>{tr(pt.ca, pt.es)}</li>
                        ))}
                      </ul>
                      <p className="mt-2 border-t border-emerald-200 pt-1.5 text-[11px] font-semibold">
                        {tr(cervicalSchema.discharge_criteria_sefid.ca, cervicalSchema.discharge_criteria_sefid.es)}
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
                          <input
                            type="range"
                            min={0}
                            max={10}
                            value={state.trafficLightInput.evaDuring}
                            onChange={(e) =>
                              setState((st) => ({
                                ...st,
                                trafficLightInput: { ...st.trafficLightInput, evaDuring: Number(e.target.value) },
                              }))
                            }
                            className="clinical-slider mt-1 w-full"
                          />
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={state.trafficLightInput.returnedToBaselineWithin24h}
                            onChange={(e) =>
                              setState((st) => ({
                                ...st,
                                trafficLightInput: {
                                  ...st.trafficLightInput,
                                  returnedToBaselineWithin24h: e.target.checked,
                                },
                              }))
                            }
                          />
                          <span>{tr('Torna al basal ≤ 24 h', 'Vuelve al basal ≤ 24 h')}</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={state.trafficLightInput.extraMorningStiffnessOrSwelling}
                            onChange={(e) =>
                              setState((st) => ({
                                ...st,
                                trafficLightInput: {
                                  ...st.trafficLightInput,
                                  extraMorningStiffnessOrSwelling: e.target.checked,
                                },
                              }))
                            }
                          />
                          <span>{tr('Rigidesa extra l’endemà', 'Rigidez extra al día siguiente')}</span>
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
                            'Reconsultar urgentment si apareixen mareig amb visió doble, dificultat per parlar o empassar, caigudes sobtades (5D-3N), torpesa fina a les mans, inestabilitat en caminar, alteració d’esfínters, febre o pèrdua de força progressiva.',
                            'Reconsultar urgentemente si aparecen mareo con visión doble, dificultad para hablar o tragar, caídas súbitas (5D-3N), torpeza fina en las manos, inestabilidad al caminar, alteración de esfínteres, fiebre o pérdida de fuerza progresiva.'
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
        /* ================= VISTA 2 — INFORME COMPLETO eCAP (5 SECCIONES ESTÁNDAR) ================= */
        <ReportViewShell
          title={tr('Informe Clínic eCAP — Columna Cervical v1.0.0', 'Informe Clínico eCAP — Columna Cervical v1.0.0')}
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
            {/* 1. Dictamen de complejidad y auditoría */}
            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                    {tr('1. Dictamen de complexitat (Taula 3 + Regla d’Or)', '1. Dictamen de complejidad (Tabla 3 + Regla de Oro)')}
                  </div>
                  <h3 className="mt-0.5 text-base font-extrabold text-[#003B5C]">
                    {tr(ev.titleCa, ev.titleEs)}
                  </h3>
                </div>
                <span className="rounded-xl px-3 py-1.5 text-xs font-extrabold text-white" style={{ backgroundColor: visuals.color }}>
                  {ev.ecapCode} · T3 {ev.taula3.total}/19
                </span>
              </div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {(isCa ? ev.reasonsCa : ev.reasonsEs).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
              {ev.manipulationContraindicated && (
                <div className="mt-3 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-800">
                  {tr(
                    '⚠ Contraindicació absoluta de manipulació cervical (5D-3N / mielopatia / inestabilitat C0–C2).',
                    '⚠ Contraindicación absoluta de manipulación cervical (5D-3N / mielopatía / inestabilidad C0–C2).'
                  )}
                </div>
              )}
              <details className="mt-3 rounded-xl border border-slate-200 bg-[#F8FBFE] p-3 text-xs">
                <summary className="cursor-pointer font-bold text-[#003B5C]">
                  {tr(`Auditoria de barems (${passCount}/${cutoffAudit.length} compleixen baixa complexitat)`, `Auditoría de baremos (${passCount}/${cutoffAudit.length} cumplen baja complejidad)`)}
                </summary>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {cutoffAudit.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 rounded bg-white px-2.5 py-1.5 border border-slate-100">
                      <span className="font-semibold text-slate-700">{item.dimension}</span>
                      <span className={item.verdictState === 'FAIL_LOW' ? 'font-bold text-rose-700' : item.verdictState === 'PASS_LOW' ? 'font-bold text-emerald-700' : 'text-slate-500'}>
                        {item.patientValue}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            </section>

            {/* 2. Resumen de datos, CIF y CAL-CP */}
            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 shadow-2xs text-xs">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                {tr('2. Resum de dades registrades, perfil CIF i CIE-11 CAL-CP', '2. Resumen de datos registrados, perfil CIF y CIE-11 CAL-CP')}
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>CIM-10:</strong> {state.cim10}</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>NPTF / {tr('Quadre', 'Cuadro')}:</strong> {ev.nptfGrade} / {ev.apPattern}</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>EVA / {tr('Evolució', 'Evolución')}:</strong> {state.eva}/10 · {state.durationWeeks} {tr('setm.', 'sem')}</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>NPQ ({state.npqDrives ? '/36' : '/32'}):</strong> {ev.npq.percent ?? '—'}% ({ev.npq.rawScore}/{ev.npq.maxScore})</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>Wainner / MRC:</strong> {ev.wainner.positiveCount}/4 · MRC {state.mrcMin}/5</div>
                <div className="rounded-lg bg-[#F4F8FB] p-2.5"><strong>painDETECT:</strong> {ev.painDetect.total}/38 ({ev.painDetect.category})</div>
              </div>
              <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
                <strong>{tr('Perfil CIF decodificat:', 'Perfil CIF decodificado:')}</strong>{' '}
                b280.{cifDomains.bPain} · b710.{cifDomains.bMobility} · b134.{cifDomains.bSleep} · s7600.{cifDomains.sCervical} · d850.{cifDomains.dWorkAvd} · d430.{cifDomains.dCarryLift} · d475.{cifDomains.dDrivingRead} · e.{cifDomains.eEnvironment}
              </div>
              {ev.calCpActive && ev.cie11Suggestions.length > 0 && (
                <div className="mt-2 rounded-xl border border-sky-200 bg-[#E6F2FA] p-3">
                  <strong>CIE-11 CAL-CP (&gt; 3 mesos):</strong>{' '}
                  {ev.cie11Suggestions.map((s) => `${s.code}${s.foundationId ? ` (ID ${s.foundationId})` : ''}`).join(' · ')}
                </div>
              )}
              {sdmGoal.trim() && (
                <div className="mt-2 text-slate-700">
                  <strong>{tr('Objectiu SDM pactat:', 'Objetivo SDM pactado:')}</strong> {sdmGoal}
                </div>
              )}
            </section>

            {/* 3. Requisitos y pruebas obligatorias */}
            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 shadow-2xs text-xs">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                {tr('3. Requisits i proves obligatòries (Choosing Wisely / eCAP)', '3. Requisitos y pruebas obligatorias (Choosing Wisely / eCAP)')}
              </div>
              <p className="mt-2 font-bold text-[#003B5C]">
                {isCa ? ev.imagingAdvice.labelCa : ev.imagingAdvice.labelEs}
              </p>
              <p className="mt-0.5 text-slate-700">{isCa ? ev.imagingAdvice.detailCa : ev.imagingAdvice.detailEs}</p>
              <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FBFE] p-3 text-slate-700">
                {ev.destination === 'FISIOAPIC'
                  ? tr(
                      'Checklist 9E CONS / FIS01: CIM-10 (M54.2), EVA ≤ 6, EQ-5D, NPQ < 40%, prova de sòl autònoma, Barthel ≥ 80, grup MEA[P], sense imatge prèvia.',
                      'Checklist 9E CONS / FIS01: CIM-10 (M54.2), EVA ≤ 6, EQ-5D, NPQ < 40%, prueba de suelo autónoma, Barthel ≥ 80, grupo MEA[P], sin imagen previa.'
                    )
                  : tr(
                      'Checklist OC AD00001 / Destí AE: CIM-10, exclusió de red flags, cronologia + EVA, exploració neuro C5–T1 / via llarga, sòl/Barthel, desglossament CIF + NPQ + EQ-5D.',
                      'Checklist OC AD00001 / Destino AE: CIM-10, exclusión de red flags, cronología + EVA, exploración neuro C5–T1 / vía larga, suelo/Barthel, desglose CIF + NPQ + EQ-5D.'
                    )}
              </div>
            </section>

            {/* 4. Plan de acción */}
            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 shadow-2xs text-xs space-y-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                {tr('4. Pla d’acció, prescripció Canal Salut i xarxa de seguretat', '4. Plan de acción, prescripción Canal Salut y red de seguridad')}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3">
                <div>
                  <div className="font-extrabold text-[#003B5C]">
                    {activeSession.session_code} — {tr(activeSession.title_ca, activeSession.title_es)} (RPE {activeSession.rpe_target})
                  </div>
                  <div className="text-[11px] text-slate-600">{tr(activeSession.focus_ca, activeSession.focus_es)}</div>
                </div>
                <button
                  type="button"
                  disabled={pdfBusy}
                  onClick={() => void handleGeneratePdf()}
                  className="no-print inline-flex items-center gap-1.5 rounded-xl bg-[#0066A1] px-3 py-2 text-[11px] font-extrabold text-white hover:bg-[#003B5C]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>PDF {activeSession.session_code}</span>
                </button>
              </div>
              {ev.activeRadiculopathy && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
                  <strong>{tr('Submòdul Radiculopatia (Thoomes):', 'Submódulo Radiculopatía (Thoomes):')}</strong>{' '}
                  {tr(
                    'Sliders suaus, descàrrega i analogia de les brases. Bloqueig: NO HVLA cervical, NO tracció axial mecànica, NO basar maneig en kinesiotape/punció seca.',
                    'Sliders suaves, descarga y analogía de las brasas. Bloqueo: NO HVLA cervical, NO tracción axial mecánica, NO basar manejo en kinesiotape/punción seca.'
                  )}
                </div>
              )}
              {state.cervicogenicDizzinessActive && (
                <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-[#003B5C]">
                  <strong>{tr('Submòdul Mareig Cervicogènic (VOR):', 'Submódulo Mareo Cervicogénico (VOR):')}</strong>{' '}
                  {tr(
                    cervicalSchema.submodules.cervicogenic_dizziness.stop_alert_ca,
                    cervicalSchema.submodules.cervicogenic_dizziness.stop_alert_es
                  )}
                </div>
              )}
              <div className="text-[11px] text-slate-700">
                <strong>{tr('Pauta de crisi:', 'Pauta de crisis:')}</strong>{' '}
                {tr(cervicalSchema.hybrid_model_3_pillars.crisis_protocol_ca, cervicalSchema.hybrid_model_3_pillars.crisis_protocol_es)}
              </div>
            </section>

            {/* 5. Texto eCAP / SOAP */}
            <section className="print-card rounded-2xl border border-[#CBDCEB] bg-white p-5 shadow-2xs">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#0066A1]">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{tr('5. Text estructurat eCAP / SOAP', '5. Texto estructurado eCAP / SOAP')}</span>
                </div>
                <div className="no-print flex items-center gap-2">
                  <div className="inline-flex rounded-lg border border-[#CBDCEB] bg-[#F4F8FB] p-0.5 text-[10px] font-bold">
                    {(['ca', 'es'] as const).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setMeapOutputLang(l)}
                        className={`rounded px-2 py-0.5 ${meapOutputLang === l ? 'bg-[#0066A1] text-white' : 'text-[#003B5C]'}`}
                      >
                        {l.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyFullReport()}
                    className="rounded-lg bg-[#0066A1] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#003B5C]"
                  >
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
        guides={CERVICAL_GUIDES}
        initialGuideId={initialGuideId}
        regionLabel={tr(
          `Columna Cervical v1.0.0 · ${CERVICAL_GUIDES.length} guies i esquemes animats`,
          `Columna Cervical v1.0.0 · ${CERVICAL_GUIDES.length} guías y esquemas animados`
        )}
      />

      {/* Modal: Metàfores */}
      <ClinicalModal
        isOpen={eduOpen}
        onClose={() => setEduOpen(false)}
        title={tr('Educació i Metàfores — Columna Cervical', 'Educación y Metáforas — Columna Cervical')}
        subtitle={tr('Comunicació nocebo-free i eines d’autogestió (Dr. Erik Thoomes / Scott Dye)', 'Comunicación nocebo-free y herramientas de autogestión (Dr. Erik Thoomes / Scott Dye)')}
        icon={<GlassWater className="h-5 w-5 text-white" />}
        testId="cervical-modal-education"
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-emerald-950">
            <h3 className="font-extrabold text-[#15803D]">
              {tr(cervicalEducation.naturalHistory.title.ca, cervicalEducation.naturalHistory.title.es)}
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              {cervicalEducation.naturalHistory.points.map((pt, idx) => (
                <li key={idx}>{tr(pt.ca, pt.es)}</li>
              ))}
            </ul>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {cervicalEducation.metaphors.map((m) => (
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
                <p className="mt-2 text-[11px] font-semibold text-[#0F766E]">
                  {tr(m.microAction.ca, m.microAction.es)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </ClinicalModal>

      {/* Modal: Derivació AP-AE */}
      <ClinicalModal
        isOpen={refOpen}
        onClose={() => setRefOpen(false)}
        title={tr(cervicalReferralTable.title.ca, cervicalReferralTable.title.es)}
        subtitle={tr(cervicalReferralTable.subtitle.ca, cervicalReferralTable.subtitle.es)}
        icon={<Route className="h-5 w-5 text-white" />}
        testId="cervical-modal-referral"
      >
        <div className="space-y-2.5 text-xs">
          {cervicalReferralTable.rows.map((row) => {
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
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#0066A1] border border-slate-200">
                      {tr(row.priorityBadge.ca, row.priorityBadge.es)}
                    </span>
                    <span className="rounded bg-[#003B5C] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      {row.ecapCode}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-slate-800">{tr(row.criteria.ca, row.criteria.es)}</p>
                <p className="mt-1 text-[11px] font-semibold text-slate-600">
                  {tr(row.imagingAndEcap.ca, row.imagingAndEcap.es)}
                </p>
              </div>
            );
          })}
        </div>
      </ClinicalModal>

      {/* Modal: Biblio */}
      <ClinicalModal
        isOpen={bibOpen}
        onClose={() => setBibOpen(false)}
        title={tr('Guies Clíniques i Bibliografia — Cervical', 'Guías Clínicas y Bibliografía — Cervical')}
        subtitle={tr('Ordenades per any descendent · Sense DOIs/URLs no verificades', 'Ordenadas por año descendente · Sin DOIs/URLs no verificadas')}
        icon={<BookOpen className="h-5 w-5 text-white" />}
        testId="cervical-modal-biblio"
      >
        <div className="space-y-2.5 text-xs">
          {cervicalBibliography.map((ref) => (
            <div key={ref.id} className="rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-[#003B5C] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  {ref.year}
                </span>
                <span className="text-[10.5px] font-semibold text-slate-500">{ref.source}</span>
              </div>
              <div className="mt-1 font-extrabold text-[#003B5C]">{ref.title}</div>
              <div className="text-[11px] text-slate-600">{ref.authors}</div>
              <p className="mt-1 text-[11px] text-slate-700">{tr(ref.summary.ca, ref.summary.es)}</p>
              {ref.url && (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#0066A1] hover:underline"
                >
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
          aria-label={tr('Mode Pacient — Columna Cervical', 'Modo Paciente — Columna Cervical')}
          data-testid="cervical-patient-mode-modal"
          onClick={() => setPatientModeOpen(false)}
        >
          <div
            className="flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[92vh] sm:max-w-3xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F766E] px-4 py-3 text-white">
              <div>
                <h2 className="text-base font-extrabold">{tr('Mode Pacient — Columna Cervical', 'Modo Paciente — Columna Cervical')}</h2>
                <p className="text-[11px] text-teal-100">
                  {tr('Respongui amb tranquil·litat tocant la seva opció.', 'Responda con tranquilidad tocando su opción.')}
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
                ['npq', `NPQ (${ev.npq.percent ?? '—'}%)`],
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
              {patientModeTab === 'npq' && (
                <>
                  <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#0066A1]/30 bg-[#E6F2FA] px-4 py-2.5 font-bold text-[#003B5C]">
                    <span>{tr('Condueix habitualment? (Inclou pregunta 9)', '¿Conduce habitualmente? (Incluye pregunta 9)')}</span>
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={state.npqDrives}
                      onChange={(e) => setState((st) => ({ ...st, npqDrives: e.target.checked }))}
                    />
                  </label>
                  {cervicalSchema.npq_questionnaire.items.map((item, idx) => {
                    if (item.optional_driving && !state.npqDrives) return null;
                    const val = state.npqItems[idx];
                    return (
                      <div key={item.id} className="rounded-xl border border-slate-200 bg-[#F8FBFE] p-3">
                        <div className="mb-2 font-bold text-[#003B5C]">{tr(item.ca, item.es)}</div>
                        <div className="grid grid-cols-5 gap-1.5">
                          {[0, 1, 2, 3, 4].map((score) => (
                            <button
                              key={score}
                              type="button"
                              onClick={() => {
                                const next = [...state.npqItems];
                                next[idx] = score;
                                setState((st) => ({ ...st, npqItems: next }));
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
                    <span>{tr('El dolor s’irradia cap al braç?', '¿El dolor se irradia hacia el brazo?')}</span>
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
                {patientModeTab === 'npq'
                  ? `NPQ: ${ev.npq.rawScore}/${ev.npq.maxScore} (${ev.npq.percent ?? '—'}%)`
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
              {tr('Columna Cervical — Qüestionari del Pacient', 'Columna Cervical — Cuestionario del Paciente')}
            </div>
            <div>{tr('Data:', 'Fecha:')} {new Date().toLocaleDateString(isCa ? 'ca-ES' : 'es-ES')}</div>
            <div>{patientPrintJob.filled ? tr('Còpia amb respostes', 'Copia con respuestas') : tr('Imprès en blanc', 'Impreso en blanco')}</div>
          </div>
        </div>
        <div className="mt-4 space-y-3 text-xs">
          <h2 className="text-sm font-extrabold text-[#003B5C]">
            {patientPrintJob.scale === 'npq'
              ? tr('Northwick Park Neck Pain Questionnaire (NPQ)', 'Northwick Park Neck Pain Questionnaire (NPQ)')
              : patientPrintJob.scale === 'paindetect'
                ? 'painDETECT (Freynhagen 2006)'
                : 'EQ-5D-5L / EQ-VAS'}
          </h2>
          {patientPrintJob.scale === 'npq' && (
            <div className="space-y-2">
              {cervicalSchema.npq_questionnaire.items.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span>{tr(item.ca, item.es)}</span>
                  <span className="font-mono font-bold">
                    {patientPrintJob.filled ? `[ ${state.npqItems[idx] ?? ' '} ]` : '[ 0 ] [ 1 ] [ 2 ] [ 3 ] [ 4 ]'}
                  </span>
                </div>
              ))}
              {patientPrintJob.filled && (
                <div className="pt-2 font-extrabold text-[#003B5C]">
                  NPQ Total: {ev.npq.rawScore}/{ev.npq.maxScore} ({ev.npq.percent ?? '—'}%)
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

export default CervicalModule;
