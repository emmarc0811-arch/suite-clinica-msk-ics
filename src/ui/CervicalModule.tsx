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
  type CervicalRomInput,
  type CervicalSessionId,
  type CervicalState,
  type RomQuality,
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
  EMPTY_PAINDETECT_FORM,
  EQ5D_DIMENSIONS,
  EvaSliderCard,
  ExpressCifFilter1D,
  GuideDrawer,
  HelpPopover,
  LiveSummarySidebar,
  NeuroRootsTable,
  type NeuroRootRowDef,
  type NeuroRootValue,
  OptionalScalesPanel,
  type OptionalScaleDef,
  PainDetectCard,
  PatientModeShell,
  ReportBaremsAudit,
  ReportChecklistCard,
  ReportCifBlock,
  ReportEcapPreview,
  ReportKeyValueGrid,
  ReportPlanSafetyCard,
  ReportPrintBanner,
  ReportSectionCard,
  ReportVerdictBanner,
  ReportViewShell,
  SectionAccordion,
  SharedEq5dCard,
  type ReportAuditRow,
  type ReportCifItem,
  type ReportSummaryCard,
  type ReportThresholdRow,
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

const CERVICAL_SPECIFIC_FLAGS: ReadonlyArray<{
  id: string;
  badgeCa: string;
  badgeEs: string;
  badgeCls: string;
  ca: string;
  es: string;
}> = [
  { id: 'fear_cord_nerve', badgeCa: 'GROGA', badgeEs: 'AMARILLA', badgeCls: 'bg-amber-100 text-amber-900', ca: 'Por a «pinçar/danyar la medul·la o un nervi» per troballes degeneratives', es: 'Miedo a «pinzar/dañar la médula o un nervio» por hallazgos degenerativos' },
  { id: 'hypervig_dizziness', badgeCa: 'GROGA', badgeEs: 'AMARILLA', badgeCls: 'bg-amber-100 text-amber-900', ca: 'Hipervigilància davant mareig o sorolls cervicals (crepitacions)', es: 'Hipervigilancia ante mareo o ruidos cervicales (crepitaciones)' },
  { id: 'mood_distress', badgeCa: 'TARONJA', badgeEs: 'NARANJA', badgeCls: 'bg-orange-100 text-orange-900', ca: 'Ànim baix / ansietat / trastorn del son persistent', es: 'Ánimo bajo / ansiedad / alteración del sueño persistente' },
  { id: 'screen_driving', badgeCa: 'BLAVA', badgeEs: 'AZUL', badgeCls: 'bg-sky-100 text-[#003B5C]', ca: 'Sobrecàrrega de pantalles, postures mantingudes o conducció', es: 'Sobrecarga de pantallas, posturas mantenidas o conducción' },
  { id: 'whiplash_litigation', badgeCa: 'NEGRA', badgeEs: 'NEGRA', badgeCls: 'bg-slate-900 text-white', ca: 'Litigi / mútua / IT prolongada post-fuetada (S13.4)', es: 'Litigio / mutua / IT prolongada post-latigazo (S13.4)' },
  { id: 'contextual_barriers', badgeCa: 'NEGRA', badgeEs: 'NEGRA', badgeCls: 'bg-slate-900 text-white', ca: 'Barreres socials o laborals que impedeixen programa actiu', es: 'Barreras sociales o laborales que impiden programa activo' },
];

const CERVICAL_OPTIONAL_SCALES: ReadonlyArray<OptionalScaleDef> = [
  {
    id: 'ndi',
    label: 'NDI (Neck Disability Index, 0–50)',
    min: 0,
    max: 50,
    cutoffCa: '0–4 cap · 5–14 lleu · 15–24 mod. · 25–34 greu · ≥35 compl.',
    cutoffEs: '0–4 ninguna · 5–14 leve · 15–24 mod. · 25–34 grave · ≥35 compl.',
    mcidCa: 'MCID: 5–7 pts',
    mcidEs: 'MCID: 5–7 pts',
    interpret: (v, isCa) =>
      v >= 25
        ? { text: `${v}/50 · ${isCa ? 'Greu' : 'Grave'}`, cls: 'bg-amber-100 text-amber-950' }
        : v >= 15
          ? { text: `${v}/50 · ${isCa ? 'Moderada' : 'Moderada'}`, cls: 'bg-[#E6F2FA] text-[#003B5C]' }
          : { text: `${v}/50 · ${isCa ? 'Lleu' : 'Leve'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'dhi',
    label: 'DHI (Dizziness Handicap Inventory, 0–100)',
    min: 0,
    max: 100,
    cutoffCa: '0–30 lleu · 31–60 mod. · 61–100 greu (mareig cervicogènic)',
    cutoffEs: '0–30 leve · 31–60 mod. · 61–100 grave (mareo cervicogénico)',
    mcidCa: 'MCID: 18 pts',
    mcidEs: 'MCID: 18 pts',
    interpret: (v, isCa) =>
      v > 60
        ? { text: `${v}/100 · ${isCa ? 'Greu' : 'Grave'}`, cls: 'bg-amber-100 text-amber-950' }
        : v > 30
          ? { text: `${v}/100 · ${isCa ? 'Moderat' : 'Moderado'}`, cls: 'bg-[#E6F2FA] text-[#003B5C]' }
          : { text: `${v}/100 · ${isCa ? 'Lleu' : 'Leve'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'tsk11',
    label: 'TSK-11 (Kinesiofòbia, 11–44)',
    min: 11,
    max: 44,
    cutoffCa: '≥27 indica kinesiofòbia elevada',
    cutoffEs: '≥27 indica kinesiofobia elevada',
    mcidCa: 'MCID: 4 pts',
    mcidEs: 'MCID: 4 pts',
    interpret: (v, isCa) =>
      v >= 27
        ? { text: `${v}/44 · ${isCa ? 'Elevada' : 'Elevada'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/44 · ${isCa ? 'Baixa' : 'Baja'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'pseq',
    label: 'PSEQ (Autoeficàcia, 0–60)',
    min: 0,
    max: 60,
    cutoffCa: '<30 indica baixa autoeficàcia',
    cutoffEs: '<30 indica baja autoeficacia',
    mcidCa: 'MCID: 5.5–8.5 pts',
    mcidEs: 'MCID: 5.5–8.5 pts',
    interpret: (v, isCa) =>
      v < 30
        ? { text: `${v}/60 · ${isCa ? 'Baixa' : 'Baja'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/60 · ${isCa ? 'Conservada' : 'Conservada'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'pcs',
    label: 'PCS (Catastrofisme, 0–52)',
    min: 0,
    max: 52,
    cutoffCa: '≥30 catastrofisme clínicament rellevant',
    cutoffEs: '≥30 catastrofismo clínicamente relevante',
    mcidCa: 'MCID: 6–10 pts',
    mcidEs: 'MCID: 6–10 pts',
    interpret: (v, isCa) =>
      v >= 30
        ? { text: `${v}/52 · ${isCa ? 'Rellevant' : 'Relevante'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/52 · ${isCa ? 'No elevat' : 'No elevado'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'psfs',
    label: 'PSFS (Funció específica pacient, 0–10)',
    min: 0,
    max: 10,
    cutoffCa: 'Major puntuació = millor funció en tasques pactades',
    cutoffEs: 'Mayor puntuación = mejor función en tareas pactadas',
    mcidCa: 'MCID: 2 pts',
    mcidEs: 'MCID: 2 pts',
    interpret: (v, isCa) =>
      v <= 4
        ? { text: `${v}/10 · ${isCa ? 'Limitada' : 'Limitada'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/10 · ${isCa ? 'Millor' : 'Mejor'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
  {
    id: 'hads',
    label: 'HADS (Ansietat / Depressió, 0–42)',
    min: 0,
    max: 42,
    cutoffCa: 'Subescales 0–21: ≥8 cas possible · ≥11 probable (alerta ànim)',
    cutoffEs: 'Subescalas 0–21: ≥8 caso posible · ≥11 probable (alerta ánimo)',
    mcidCa: 'MCID: ~1.5–2 pts / sub.',
    mcidEs: 'MCID: ~1.5–2 pts / sub.',
    interpret: (v, isCa) =>
      v >= 16
        ? { text: `${v}/42 · ${isCa ? 'Valorar ànim' : 'Valorar ánimo'}`, cls: 'bg-amber-100 text-amber-950' }
        : { text: `${v}/42 · ${isCa ? 'Baix' : 'Bajo'}`, cls: 'bg-emerald-100 text-[#15803D]' },
  },
];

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
  bPain: 0,
  bMobility: 0,
  bSleep: 0,
  sCervical: 0,
  dWorkAvd: 0,
  dCarryLift: 0,
  dDrivingRead: 0,
  eEnvironment: 0,
};

function createEmptyDraftSignature(): string {
  return JSON.stringify({
    state: createInitialCervicalState(),
    bodyChartStrokes: [],
    sdmGoal: '',
    workStatus: '',
    filter0ReviewedNormal: false,
    cifDomains: INITIAL_CIF_DOMAINS,
  });
}

const EMPTY_DRAFT_SIGNATURE = createEmptyDraftSignature();

const DEFAULT_DEMO_SDM_CA = 'Recuperar mobilitat confortable per a pantalla/conducció sense irradiació.';
const DEFAULT_DEMO_SDM_ES = 'Recuperar movilidad confortable para pantalla/conducción sin irradiación.';

type CervicalRootKey = 'C5' | 'C6' | 'C7' | 'C8' | 'T1';
const CERVICAL_ROOT_KEYS: CervicalRootKey[] = ['C5', 'C6', 'C7', 'C8', 'T1'];

function createEmptyCervicalRoots(): Record<CervicalRootKey, NeuroRootValue> {
  return {
    C5: { mrc: '', sensory: '', reflex: '' },
    C6: { mrc: '', sensory: '', reflex: '' },
    C7: { mrc: '', sensory: '', reflex: '' },
    C8: { mrc: '', sensory: '', reflex: '' },
    T1: { mrc: '', sensory: '', reflex: '' },
  };
}

type CervicalDdxCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
const CERVICAL_DDX_ITEMS: Array<{
  code: CervicalDdxCode;
  titleCa: string;
  titleEs: string;
  clueCa: string;
  clueEs: string;
  guideId?: string;
}> = [
  {
    code: 'A',
    titleCa: 'A. Maneguet dels rotadors vs. C5',
    titleEs: 'A. Manguito rotador vs. C5',
    clueCa: 'Mobilitat passiva GH indolora i tests subacromials (−) orienten a C5; Arm Squeeze (+) i alleujament en abducció (Davidson) reforcen radiculopatia.',
    clueEs: 'Movilidad pasiva GH indolora y tests subacromiales (−) orientan a C5; Arm Squeeze (+) y alivio en abducción (Davidson) refuerzan radiculopatía.',
    guideId: 'cerv_ddx_peripheral',
  },
  {
    code: 'B',
    titleCa: "B. Síndrome de l'Opèrcul Toràcic (SDT)",
    titleEs: 'B. Síndrome del Opérculo Torácico (SOT)',
    clueCa: 'Fatiga, pesantor o parestèsies en elevar el braç; valorar maniobres de Roos, Wright i Eden (origen neurovascular).',
    clueEs: 'Fatiga, pesadez o parestesias al elevar el brazo; valorar maniobras de Roos, Wright y Eden (origen neurovascular).',
    guideId: 'cerv_ddx_peripheral',
  },
  {
    code: 'C',
    titleCa: 'C. Túnel carpià vs. C6 / Double Crush',
    titleEs: 'C. Túnel carpiano vs. C6 / Double Crush',
    clueCa: 'Afectació del 3r dit radial, atròfia tenar i Tinel/Phalen/Durkan (+) orienten a nervi medià; extensors del canell i ROT braquiorradial alterats orienten a C6.',
    clueEs: 'Afectación del 3.er dedo radial, atrofia tenar y Tinel/Phalen/Durkan (+) orientan a nervio mediano; extensores de muñeca y ROT braquiorradial alterados orientan a C6.',
    guideId: 'cerv_ddx_peripheral',
  },
  {
    code: 'D',
    titleCa: 'D. Nervi Interossi Posterior (NIP) vs. C7',
    titleEs: 'D. Nervio Interóseo Posterior (NIP) vs. C7',
    clueCa: 'Dèficit motor pur (extensió dits/polze) sense dèficit sensitiu i amb tríceps/ROT tricipital intactes.',
    clueEs: 'Déficit motor puro (extensión dedos/pulgar) sin déficit sensitivo y con tríceps/ROT tricipital intactos.',
    guideId: 'cerv_ddx_peripheral',
  },
  {
    code: 'E',
    titleCa: 'E. Neuropatia cubital vs. C8–T1',
    titleEs: 'E. Neuropatía cubital vs. C8–T1',
    clueCa: 'Adductor del polze i territori cubital pur (5è dit) afectats en neuropatia cubital; preservats o amb extensió proximal en C8.',
    clueEs: 'Aductor del pulgar y territorio cubital puro (5.º dedo) afectados en neuropatía cubital; preservados o con extensión proximal en C8.',
    guideId: 'cerv_ddx_peripheral',
  },
  {
    code: 'F',
    titleCa: 'F. Síndrome de Parsonage-Turner',
    titleEs: 'F. Síndrome de Parsonage-Turner',
    clueCa: 'Dolor agut sever inicial seguit de debilitat i atròfia desproporcionada de cintura escapular (neuritis braquial).',
    clueEs: 'Dolor agudo severo inicial seguido de debilidad y atrofia desproporcionada de cintura escapular (neuritis braquial).',
    guideId: 'cerv_ddx_peripheral',
  },
  {
    code: 'G',
    titleCa: 'G. Cefalea cervicogènica (C2–C3) vs. Migranya',
    titleEs: 'G. Cefalea cervicogénica (C2–C3) vs. Migraña',
    clueCa: 'Unilateral occipital-temporal desencadenada per postura/moviment cervical, sense aura ni fotofòbia dominant.',
    clueEs: 'Unilateral occipital-temporal desencadenada por postura/movimiento cervical, sin aura ni fotofobia dominante.',
  },
  {
    code: 'H',
    titleCa: 'H. Origen visceral referit',
    titleEs: 'H. Origen visceral referido',
    clueCa: 'Clínica cardiopulmonar, diafragmàtica o vascular atípica (sense reproducció mecànica cervical) → derivació mèdica.',
    clueEs: 'Clínica cardiopulmonar, diafragmática o vascular atípica (sin reproducción mecánica cervical) → derivación médica.',
  },
];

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
  const sessionId = state.selectedSessionId ?? ev.recommendedSessionId ?? 'CERV_S02';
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
      text: `${isCa ? ev.titleCa : ev.titleEs} | CIM-10: ${state.cim10 || '—'} | NPTF ${ev.nptfGrade ?? '—'} | NPQ: ${
        ev.npq.percent !== null ? `${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore})` : 'NR'
      } | Wainner: ${ev.wainner.positiveCount}/4`,
    },
    {
      title: isCa ? 'SEMAFOR 24-48 H I DOSIFICACIO' : 'SEMAFORO 24-48 H Y DOSIFICACION',
      text: ev.trafficLight ? (isCa ? ev.trafficLight.actionCa : ev.trafficLight.actionEs) : (isCa ? 'Pendent de valorar' : 'Pendiente de valorar'),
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
    case 'INSUFFICIENT_DATA':
      return { color: '#E6F2FA', badge: 'PEND' };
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
  if (ev.destination === 'INSUFFICIENT_DATA') {
    return [
      `[CERVICAL v1.0.0]`,
      isCa ? 'Pendent de valorar — introduïu evolució, banderes vermelles i EVA.' : 'Pendiente de valorar — introduzca evolución, banderas rojas y EVA.',
    ].join('\n');
  }
  const parts2 = [
    ...(state.cim10 ? [`CIM-10: ${state.cim10}`] : []),
    ...(ev.nptfGrade ? [`NPTF ${ev.nptfGrade}`] : []),
    ...(ev.apPattern ? [`${isCa ? 'Quadre' : 'Cuadro'} ${ev.apPattern}`] : []),
    ...(state.durationWeeks !== null ? [`${state.durationWeeks} ${isCa ? 'setm.' : 'sem'}`] : []),
    ...(state.eva !== null ? [`EVA ${state.eva}/10`] : []),
  ];
  const parts3 = [
    ...(ev.npq.percent !== null ? [`NPQ: ${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore})`] : []),
    `Wainner: ${ev.wainner.positiveCount}/4`,
    ...(ev.painDetect ? [`painDETECT: ${ev.painDetect.total}`] : []),
    ...(ev.taula3.total !== null ? [`${isCa ? 'Taula 3' : 'Tabla 3'}: ${ev.taula3.total}/19`] : []),
  ];
  const lines = [
    `[CERVICAL v1.0.0 · ${isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente')}] ${isCa ? ev.titleCa : ev.titleEs}`,
    ...(parts2.length ? [parts2.join(' | ')] : []),
    ...(parts3.length ? [parts3.join(' | ')] : []),
    `${isCa ? 'Seguretat' : 'Seguridad'}: 5D-3N=${ev.manipulationContraindicated ? 'ALERTA' : '-'}, Cook=${ev.cookMyelopathy.count}/5, S13.4=${state.traumaS134 ? 'Sí' : 'No'}, ${isCa ? 'Imatge' : 'Imagen'}: ${isCa ? ev.imagingAdvice.labelCa : ev.imagingAdvice.labelEs}.`,
  ];
  if (sdmGoal.trim()) lines.push(`SDM: ${sdmGoal.trim()}`);
  return lines.join('\n');
}

function buildVolant7(state: CervicalState, ev: CervicalEvaluation, lang: CervicalLang, sdmGoal: string): string {
  const isCa = lang === 'ca';
  if (ev.destination === 'INSUFFICIENT_DATA') {
    return [
      isCa ? 'VOLANT 7 DADES — COLUMNA CERVICAL (ICS)' : 'VOLANTE 7 DATOS — COLUMNA CERVICAL (ICS)',
      isCa ? 'Pendent de valorar' : 'Pendiente de valorar',
    ].join('\n');
  }
  const recId = state.selectedSessionId ?? ev.recommendedSessionId;
  const session = recId ? CANAL_SALUT_CERVICAL_CATALOG.sessions.find((s) => s.level_id === recId) : undefined;
  return [
    isCa ? 'VOLANT 7 DADES — COLUMNA CERVICAL (ICS)' : 'VOLANTE 7 DATOS — COLUMNA CERVICAL (ICS)',
    `1. ${isCa ? 'Destí' : 'Destino'}: ${isCa ? ev.titleCa : ev.titleEs} [${isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente')}]`,
    `2. CIM-10: ${state.cim10 || '—'} (NPTF ${ev.nptfGrade ?? '—'}, ${isCa ? 'Quadre' : 'Cuadro'} ${ev.apPattern ?? '—'})`,
    `3. ${isCa ? 'Cronologia / EVA' : 'Cronología / EVA'}: ${state.durationWeeks ?? '—'} ${isCa ? 'setm.' : 'sem'} · EVA ${state.eva ?? '—'}/10`,
    `4. ${isCa ? 'Seguretat' : 'Seguridad'}: Red Flags=${ev.filterReached === 0 ? 'Sí' : 'No'} · 5D-3N/Mielop.=${ev.manipulationContraindicated ? 'Sí' : 'No'} · Cook=${ev.cookMyelopathy.count}/5 · S13.4=${state.traumaS134 ? 'Sí' : 'No'}`,
    `5. ${isCa ? 'Escales' : 'Escalas'}: NPQ ${ev.npq.percent ?? '—'}%${ev.npq.rawScore !== null ? ` (${ev.npq.rawScore}/${ev.npq.maxScore})` : ''} · EQ-VAS ${state.eq5dVas ?? '—'}/100 · Barthel ${state.barthel ?? '—'} · ${isCa ? 'Sòl' : 'Suelo'} ${state.floorTestAutonomous === null ? '—' : state.floorTestAutonomous ? 'Sí' : 'No'}`,
    `6. ${isCa ? 'Exploració' : 'Exploración'}: Wainner ${ev.wainner.positiveCount}/4 · Rot. ${state.aromRotationIpsiDeg ?? 'NR'}° · MRC mín. ${state.mrcMin ?? '—'}/5 · ASAS ${ev.asasCount}/7`,
    `7. ${isCa ? 'Pla' : 'Plan'}: ${isCa ? ev.imagingAdvice.labelCa : ev.imagingAdvice.labelEs}${session ? ` · Canal Salut ${session.session_code}` : ''}${sdmGoal.trim() ? ` · SDM: ${sdmGoal.trim()}` : ''}`,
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
  const [workStatus, setWorkStatus] = React.useState<string>(() => initialDraft?.workStatus ?? '');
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
  const [reportChecklist, setReportChecklist] = React.useState<Record<number, boolean>>({});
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

  React.useEffect(() => {
    setMeapOutputLang(lang);
    if (activeDemoId) {
      const otherLang: CervicalLang = lang === 'ca' ? 'es' : 'ca';
      const otherDefaultSdm = otherLang === 'ca' ? DEFAULT_DEMO_SDM_CA : DEFAULT_DEMO_SDM_ES;
      const nextDefaultSdm = lang === 'ca' ? DEFAULT_DEMO_SDM_CA : DEFAULT_DEMO_SDM_ES;
      setSdmGoal((prev) => (prev === otherDefaultSdm ? nextDefaultSdm : prev));
      const demo = CERVICAL_DEMO_CASES.find((d) => d.id === activeDemoId);
      if (demo?.clinicianNoteBi) {
        setState((prev) =>
          prev.clinicianNote === demo.clinicianNoteBi?.[otherLang]
            ? { ...prev, clinicianNote: demo.clinicianNoteBi[lang] }
            : prev
        );
      }
    }
  }, [lang, activeDemoId]);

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
    ev.blockedImmediately ||
    state.myelopathy.subacuteSymptomsOrSigns ||
    state.myelopathy.fineMotorClumsiness === true ||
    state.myelopathy.gaitDeviation === true ||
    state.myelopathy.hoffman ||
    state.myelopathy.invertedSupinatorSign === true ||
    state.myelopathy.babinski ||
    state.myelopathy.ankleClonus ||
    state.myelopathy.lhermitte ||
    ev.cookMyelopathy.highSuspicion ||
    state.upperInstability.sharpPurserPositive ||
    state.upperInstability.transverseLigamentPositive;

  const activeSessionId: CervicalSessionId = state.selectedSessionId ?? ev.recommendedSessionId ?? 'CERV_S02';
  const activeSession =
    CANAL_SALUT_CERVICAL_CATALOG.sessions.find((s) => s.level_id === activeSessionId) ??
    CANAL_SALUT_CERVICAL_CATALOG.sessions[0];
  const recommendedSession =
    (ev.recommendedSessionId
      ? CANAL_SALUT_CERVICAL_CATALOG.sessions.find((s) => s.level_id === ev.recommendedSessionId)
      : undefined) ?? CANAL_SALUT_CERVICAL_CATALOG.sessions[0];
  const sessionDiffersFromRecommended =
    state.selectedSessionId !== null &&
    ev.recommendedSessionId !== null &&
    state.selectedSessionId !== ev.recommendedSessionId;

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
    setWorkStatus(nextState.workStatus ?? (nextState.activeIt ? 'active_it' : 'active_no_it'));
    setFilter0ReviewedNormal(
      !(
        nextState.systemicRedFlags.highEnergyTrauma ||
        nextState.systemicRedFlags.infectionSigns ||
        nextState.systemicRedFlags.oncologySigns ||
        Object.values(nextState.vbi5d3n).some(Boolean) ||
        (nextState.myelopathy.acuteOnsetOrSphincter || nextState.myelopathy.subacuteSymptomsOrSigns || nextState.myelopathy.fineMotorClumsiness || nextState.myelopathy.gaitDeviation || nextState.myelopathy.hoffman || nextState.myelopathy.invertedSupinatorSign || nextState.myelopathy.babinski || nextState.myelopathy.ankleClonus || nextState.myelopathy.lhermitte) ||
        nextState.upperInstability.acuteSevere
      )
    );
    setCerv1cOk(false);
    setCerv2bOk(false);
    setCerv2cOk(false);
    setCerv2dOk(false);
    setOpenRfGroup(null);
    setOpenSub(null);
    setSdmGoal(isCa ? DEFAULT_DEMO_SDM_CA : DEFAULT_DEMO_SDM_ES);
    setCifDomains({
      ...INITIAL_CIF_DOMAINS,
      dWorkAvd: nextState.cifActivitiesMax ?? 0,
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
    setReportChecklist({});
    setWorkStatus('');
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
          fineMotorClumsiness: false,
          gaitDeviation: false,
          hoffman: false,
          invertedSupinatorSign: false,
          babinski: false,
          ageGt45: prev.myelopathy.ageGt45 ?? null,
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
    const painD: 0 | 1 | 2 | 3 | 4 = state.eva === null ? 0 : state.eva >= 8 ? 3 : state.eva >= 5 ? 2 : state.eva >= 2 ? 1 : 0;
    const mobD: 0 | 1 | 2 | 3 | 4 =
      state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 45
        ? 3
        : state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60
          ? 2
          : state.aromRotationIpsiDeg !== null ? 1 : 0;
    const actD: 0 | 1 | 2 | 3 | 4 =
      ev.npq.percent !== null && ev.npq.percent >= 50
        ? 3
        : ev.npq.percent !== null && ev.npq.percent >= 25
          ? 2
          : ev.npq.percent !== null ? 1 : 0;
    setCifDomains({
      bPain: painD,
      bMobility: mobD,
      bSleep: state.npqItems[1] !== null && (state.npqItems[1] ?? 0) >= 3 ? 2 : state.npqItems[1] !== null ? 1 : 0,
      sCervical: state.hasSpondylosis || ev.activeRadiculopathy ? 2 : 0,
      dWorkAvd: actD,
      dCarryLift: state.npqItems[4] !== null && (state.npqItems[4] ?? 0) >= 3 ? 3 : state.npqItems[4] !== null && (state.npqItems[4] ?? 0) >= 2 ? 2 : state.npqItems[4] !== null ? 1 : 0,
      dDrivingRead: state.npqDrives && state.npqItems[8] !== null && (state.npqItems[8] ?? 0) >= 3 ? 2 : 0,
      eEnvironment: state.activeIt ? -2 : 0,
    });
    setState((prev) => ({
      ...prev,
      cifActivitiesMax: Math.max(actD, prev.cifActivitiesMax ?? 0) as 0 | 1 | 2 | 3 | 4,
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
    let base = buildCervicalEcapText(state, ev, meapOutputLang);
    const filledOpts = Object.entries(state.optionalProms ?? {})
      .filter(([, v]) => v !== '' && v != null)
      .map(([k, v]) => `${k.toUpperCase()} ${v}`);
    if (filledOpts.length > 0 && state.durationWeeks !== null) {
      base += `\n${meapOutputLang === 'ca' ? 'Escales opcionals' : 'Escalas opcionales'}: ${filledOpts.join(' · ')}`;
    }
    if (!sdmGoal.trim()) return base;
    return `${base}\n${meapOutputLang === 'ca' ? 'Objectiu SDM' : 'Objetivo SDM'}: ${sdmGoal.trim()}`;
  }, [state, ev, meapOutputLang, sdmGoal]);

  const liveMeapText = React.useMemo(() => {
    if (meapFormat === 'minims') return buildCompactEcap(state, ev, meapOutputLang, sdmGoal);
    if (meapFormat === 'volant') return buildVolant7(state, ev, meapOutputLang, sdmGoal);
    return fullEcapText;
  }, [meapFormat, state, ev, meapOutputLang, sdmGoal, fullEcapText]);

  const romObj: CervicalRomInput = state.rom ?? {
    flexionDeg: null, extensionDeg: null, sideBendRightDeg: null, sideBendLeftDeg: null,
    rotRightDeg: null, rotLeftDeg: null, flexionStatus: '', extensionStatus: '',
    sideBendRightStatus: '', sideBendLeftStatus: '', rotRightStatus: '', rotLeftStatus: '',
    chinTuckDirectional: '', ultt1Right: null, ultt1Left: null,
  };
  const hasAnyRom = [
    romObj.flexionDeg, romObj.extensionDeg, romObj.sideBendRightDeg, romObj.sideBendLeftDeg,
    romObj.rotRightDeg, romObj.rotLeftDeg, state.aromRotationIpsiDeg,
  ].some((v) => v !== null);
  const updateRom = (patch: Partial<CervicalRomInput>): void => {
    setCerv1cOk(false);
    setState((st) => {
      const nextRom: CervicalRomInput = { ...(st.rom ?? romObj), ...patch };
      const rots = [nextRom.rotRightDeg, nextRom.rotLeftDeg].filter((v): v is number => v !== null);
      const minRot = rots.length > 0 ? Math.min(...rots) : st.aromRotationIpsiDeg;
      const ultt1Pos = nextRom.ultt1Right === true || nextRom.ultt1Left === true ? true : nextRom.ultt1Right === false && nextRom.ultt1Left === false ? false : st.wainner.ultt1;
      return {
        ...st,
        rom: nextRom,
        aromRotationIpsiDeg: minRot,
        wainner: {
          ...st.wainner,
          rotIpsiLt60: minRot !== null ? minRot < 60 : false,
          ultt1: ultt1Pos,
        },
      };
    });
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
      patientValue: state.durationWeeks !== null ? `${state.durationWeeks} ${tr('setm.', 'sem')} · S13.4=${state.traumaS134 ? 'Sí' : 'No'}` : tr('Pendent', 'Pendiente'),
      verdictState: state.traumaS134 || state.cim10 === 'S13.4' ? 'FAIL_LOW' : state.durationWeeks === null ? 'PENDING' : state.durationWeeks >= 6 ? 'PASS_LOW' : 'PENDING',
      jumpTier: 1,
      jumpCard: 'cerv_1a',
    },
    {
      id: 'eva',
      dimension: tr('EVA (llindar ≤ 6)', 'EVA (umbral ≤ 6)'),
      patientValue: state.eva !== null ? `${state.eva}/10` : tr('No valorat', 'No valorado'),
      verdictState: state.eva === null ? 'PENDING' : state.eva > 6 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'cerv_1a',
    },
    {
      id: 'npq',
      dimension: `NPQ (${state.npqDrives ? '/36' : '/32'})`,
      patientValue: ev.npq.percent !== null ? `${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore})` : tr('Pendent', 'Pendiente'),
      verdictState: ev.npq.percent === null ? 'PENDING' : ev.npq.directSr || ev.npq.breaksLowComplexity ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 3,
      jumpCard: 'cerv_3a',
    },
    {
      id: 'eq5d',
      dimension: 'EQ-5D-5L / EQ-VAS',
      patientValue: state.eq5dMaxLevel !== null || state.eq5dVas !== null ? `${tr('Màx.', 'Máx.')} ${state.eq5dMaxLevel ?? '—'} · VAS ${state.eq5dVas ?? '—'}` : tr('Pendent', 'Pendiente'),
      verdictState: state.eq5dMaxLevel === null && state.eq5dVas === null ? 'PENDING' : (state.eq5dMaxLevel !== null && state.eq5dMaxLevel >= 3) || (state.eq5dVas !== null && state.eq5dVas < 60) ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 3,
      jumpCard: 'cerv_3a',
    },
    {
      id: 'floor_barthel',
      dimension: tr('Sòl / Barthel (≥ 80)', 'Suelo / Barthel (≥ 80)'),
      patientValue: state.floorTestAutonomous !== null || state.barthel !== null ? `${state.floorTestAutonomous === null ? '—' : state.floorTestAutonomous ? tr('Autònom', 'Autónomo') : tr('No autònom', 'No autónomo')} · B=${state.barthel ?? '—'}` : tr('Pendent', 'Pendiente'),
      verdictState: state.floorTestAutonomous === null && state.barthel === null ? 'PENDING' : state.floorTestAutonomous === false || (state.barthel !== null && state.barthel < 80) ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'cerv_1d',
    },
    {
      id: 'wainner',
      dimension: tr('Wainner / Radiculopatia', 'Wainner / Radiculopatía'),
      patientValue: `${ev.wainner.positiveCount}/4${ev.wainner.lrPlus ? ` (LR+ ${ev.wainner.lrPlus})` : ''}`,
      verdictState: ev.activeRadiculopathy ? 'FAIL_LOW' : cerv2bOk ? 'PASS_LOW' : 'PENDING',
      jumpTier: 2,
      jumpCard: 'cerv_2b',
    },
    {
      id: 'taula3',
      dimension: tr('Taula 3 CatSalut (6–19)', 'Tabla 3 CatSalut (6–19)'),
      patientValue: ev.taula3.total !== null ? `${ev.taula3.total}/19 (${ev.taula3.band === 'LOW' ? tr('Baixa', 'Baja') : tr('Mitj.-Alta', 'Med.-Alta')})` : tr('Pendent', 'Pendiente'),
      verdictState: ev.taula3.total === null ? 'PENDING' : ev.taula3.total >= 11 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 4,
      jumpCard: 'cerv_4a',
    },
  ];

  const pendingReminders: PendingReminderItem[] = [];
  if (state.durationWeeks === null || state.eva === null) {
    pendingReminders.push({ id: 'rem_1a', text: tr('Evolució i EVA', 'Evolución y EVA'), jumpTier: 1, jumpCard: 'cerv_1a' });
  }
  if (!hasAnyFilter0Flag && !filter0ReviewedNormal) {
    pendingReminders.push({ id: 'rem_f0', text: tr('Revisar Filtre 0', 'Revisar Filtro 0'), jumpTier: 1, jumpCard: 'cerv_1b' });
  }
  if (ev.npq.percent === null) {
    pendingReminders.push({ id: 'rem_npq', text: tr('Completar NPQ', 'Completar NPQ'), jumpTier: 3, jumpCard: 'cerv_3a' });
  }
  if (!sdmGoal.trim()) {
    pendingReminders.push({ id: 'rem_sdm', text: tr('Objectiu SDM', 'Objetivo SDM'), jumpTier: 3, jumpCard: 'cerv_3b' });
  }

  const passCount = cutoffAudit.filter((c) => c.verdictState === 'PASS_LOW').length;

  // Estados visuales de las secciones 1A–4B (siempre 'empty' en carga en blanco)
  const s1aStatus: AccordionStatus =
    state.traumaS134 || (state.eva !== null && state.eva > 6)
      ? 'warn'
      : state.durationWeeks !== null && state.eva !== null
        ? 'ok'
        : 'empty';
  const s1bStatus: AccordionStatus = hasAnyFilter0Flag ? 'critical' : filter0ReviewedNormal ? 'ok' : 'empty';
  const s1cStatus: AccordionStatus =
    ev.cookMyelopathy.highSuspicion ||
    state.myelopathy.hoffman ||
    state.myelopathy.babinski ||
    state.myelopathy.ankleClonus ||
    state.myelopathy.lhermitte ||
    (state.mrcMin !== null && state.mrcMin < 4)
      ? 'critical'
      : state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60
        ? 'warn'
        : cerv1cOk || (hasAnyRom && state.mrcMin !== null)
          ? 'ok'
          : 'empty';
  const has1dData =
    state.floorTestAutonomous !== null ||
    state.barthel !== null ||
    state.groupCommitment !== null ||
    state.priorGroupLast12m ||
    state.failedFisioApicGroup ||
    state.relapsePostSr3m;
  const s1dStatus: AccordionStatus =
    state.floorTestAutonomous === false ||
    (state.barthel !== null && state.barthel < 80) ||
    state.priorGroupLast12m ||
    state.failedFisioApicGroup ||
    state.relapsePostSr3m ||
    state.groupCommitment === false
      ? 'warn'
      : has1dData
        ? 'ok'
        : 'empty';
  const s2aStatus: AccordionStatus =
    state.highIrritability !== null || state.cervicogenicDizzinessActive || bodyChartStrokes.length > 0 || state.hasSpondylosis
      ? 'info'
      : 'empty';
  const rootsValuesNow = state.neuroRootsC5T1 ?? createEmptyCervicalRoots();
  const hasRootAssessment = CERVICAL_ROOT_KEYS.some((rk) => Boolean(rootsValuesNow[rk].mrc || rootsValuesNow[rk].sensory || rootsValuesNow[rk].reflex));
  const ddxSuspectCount = Object.values(state.ddxStatus ?? {}).filter((v) => v === 'suspect').length;
  const ddxDiscardedCount = Object.values(state.ddxStatus ?? {}).filter((v) => v === 'discarded').length;
  const s2bStatus: AccordionStatus =
    ev.wainner.likelyRadiculopathy || state.neuroDeficitC5T1 || state.progressiveMotorDeficit
      ? 'warn'
      : cerv2bOk || ev.wainner.positiveCount > 0 || hasRootAssessment
        ? 'info'
        : 'empty';
  const s2cStatus: AccordionStatus = ev.asasCount >= 3 ? 'warn' : cerv2cOk ? 'ok' : 'empty';
  const s2dStatus: AccordionStatus = ddxSuspectCount > 0 ? 'warn' : cerv2dOk || ddxDiscardedCount > 0 ? 'ok' : 'empty';
  const specificFlagsActiveCount = Object.values(state.specificFlags ?? {}).filter(Boolean).length;
  const optionalPromsFilledCount = Object.values(state.optionalProms ?? {}).filter((v) => v !== '' && v != null).length;
  const s3aStatus: AccordionStatus =
    ev.npq.directSr || ev.npq.breaksLowComplexity || ev.painDetect?.category === 'likely'
      ? 'warn'
      : ev.npq.percent !== null ||
          ev.painDetect !== null ||
          state.eq5dVas !== null ||
          state.eq5dMaxLevel !== null ||
          Object.keys(state.eq5dDimensions ?? {}).length > 0 ||
          state.yellowFlagsCount + state.blueFlagsCount + state.blackFlagsCount + specificFlagsActiveCount > 0 ||
          optionalPromsFilledCount > 0
        ? 'ok'
        : 'empty';
  const s3bStatus: AccordionStatus = state.cim10 === '' ? 'empty' : state.cim10 !== 'M54.2' ? 'warn' : 'ok';
  const s3cStatus: AccordionStatus =
    state.cifActivitiesMax !== null && state.cifActivitiesMax >= 3
      ? 'warn'
      : state.cifActivitiesMax !== null || Object.values(cifDomains).some((v) => v !== 0)
        ? 'info'
        : 'empty';
  const s4aStatus: AccordionStatus = ev.taula3.total !== null || state.selectedSessionId !== null || ev.recommendedSessionId !== null ? 'info' : 'empty';
  const s4bStatus: AccordionStatus = ev.trafficLight !== null ? 'ok' : 'empty';

  const tiers: TierDefinition[] = [
    {
      tier: 1,
      title: tr('Cribratge', 'Cribado'),
      subtitle: tr('1A–1D · Seguretat i BA', '1A–1D · Seguridad y BA'),
      badgeText: hasAnyFilter0Flag ? '!' : filter0ReviewedNormal ? 'OK' : undefined,
      suggestedDot: hasAnyFilter0Flag,
    },
    {
      tier: 2,
      title: tr('Exploració', 'Exploración'),
      subtitle: tr('2A–2D · Clústers i DDx', '2A–2D · Clústeres y DDx'),
      badgeText: ev.wainner.positiveCount > 0 ? `${ev.wainner.positiveCount}/4` : undefined,
      suggestedDot: ev.wainner.likelyRadiculopathy || ev.asasCount >= 3,
    },
    {
      tier: 3,
      title: 'PROMs / CIF',
      subtitle: tr('3A–3C · Escales i CIF', '3A–3C · Escalas y CIF'),
      badgeText: ev.npq.percent !== null ? `${ev.npq.percent}%` : undefined,
      suggestedDot: ev.npq.directSr || ev.npq.breaksLowComplexity,
    },
    {
      tier: 4,
      title: tr('Pla / PDF', 'Plan / PDF'),
      subtitle: tr('4A–4B · Exercicis i seguretat', '4A–4B · Ejercicios y seguridad'),
      badgeText: state.selectedSessionId || ev.recommendedSessionId ? activeSession.session_code : undefined,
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
              scoreBand={ev.taula3.total !== null ? `T3: ${ev.taula3.total}/19` : tr('Sense estratificar', 'Sin estratificar')}
              cimLabel={state.cim10 ? `${state.cim10}${ev.nptfGrade ? ` · NPTF ${ev.nptfGrade}` : ''}` : tr('CIM-10 pendent', 'CIM-10 pendiente')}
              onJumpToCim={() => jumpTo(3, 'cerv_3b')}
              trajectory={
                ev.apPattern
                  ? {
                      code: ev.apPattern,
                      badge: `${tr('Quadre', 'Cuadro')} ${ev.apPattern}`,
                      label: ev.painMechanism ?? '',
                      tone: ev.blockedImmediately ? 'red' : ev.destination === 'FISIOAPIC' ? 'green' : 'amber',
                    }
                  : null
              }
              extraBadge={
                ev.cookMyelopathy.highSuspicion
                  ? { label: `Cook ${ev.cookMyelopathy.count}/5`, color: '#DC2626' }
                  : ev.manipulationContraindicated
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
                  title={tr('Perfil, evolució i EVA', 'Perfil, evolución y EVA')}
                  subtitle={tr('Evolució, perfil, mecanisme i EVA 0–10.', 'Evolución, perfil, mecanismo y EVA 0–10.')}
                  isOpen={openSection === 'cerv_1a'}
                  onToggle={() => toggleSection('cerv_1a')}
                  status={s1aStatus}
                  badges={[
                    ...(state.age !== null ? [`${state.age} ${tr('anys', 'años')}`] : []),
                    ...(state.durationWeeks !== null ? [`${state.durationWeeks} ${tr('setm.', 'sem')}`] : []),
                    ...(state.eva !== null ? [`EVA ${state.eva}/10`] : []),
                    ...(state.traumaS134 ? ['S13.4'] : []),
                  ]}
                  helpTip={help('section_1a')}
                >
                  <div className="space-y-3.5 text-xs">
                    {/* Fila 1: A - Temps d'evolució | A - Inici i mecanisme */}
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="text-xs font-semibold text-slate-700">
                        <label className="block">
                          {tr("A - Temps d'evolució", 'A - Tiempo de evolución')}
                          <div className="mt-1 flex items-center gap-2">
                            <select
                              value={
                                state.durationWeeks === null
                                  ? ''
                                  : state.durationWeeks < 6
                                    ? 'acute'
                                    : state.durationWeeks <= 12
                                      ? 'subacute'
                                      : 'chronic'
                              }
                              onChange={(e) => {
                                const v = e.target.value;
                                setState((st) => ({
                                  ...st,
                                  durationWeeks: v === '' ? null : v === 'acute' ? 3 : v === 'subacute' ? 8 : 16,
                                }));
                              }}
                              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold focus:border-[#0066A1] focus:outline-none"
                            >
                              <option value="">{tr('No especificat', 'No especificado')}</option>
                              <option value="acute">{tr('Agut (< 6 setmanes)', 'Agudo (< 6 semanas)')}</option>
                              <option value="subacute">{tr('Subagut (6–12 setmanes)', 'Subagudo (6–12 semanas)')}</option>
                              <option value="chronic">{tr('Crònic (> 12 setmanes)', 'Crónico (> 12 semanas)')}</option>
                            </select>
                            <input
                              type="number"
                              min={0}
                              max={260}
                              value={state.durationWeeks ?? ''}
                              placeholder={tr('setm.', 'sem')}
                              aria-label={tr('Setmanes exactes', 'Semanas exactas')}
                              onChange={(e) =>
                                setState((st) => ({
                                  ...st,
                                  durationWeeks: e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0),
                                }))
                              }
                              className="w-20 shrink-0 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                            />
                          </div>
                        </label>
                      </div>
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('A - Inici i mecanisme', 'A - Inicio y mecanismo')}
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
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No especificat', 'No especificado')}</option>
                          <option value="insidious">{tr('Insidiós / sense causa clara', 'Insidioso / sin causa clara')}</option>
                          <option value="overload">{tr('Sobrecàrrega / postural', 'Sobrecarga / postural')}</option>
                          <option value="sudden">{tr('Moviment brusc / gir', 'Movimiento brusco / giro')}</option>
                          <option value="trauma">{tr('Traumatisme / fuetada (S13.4)', 'Traumatismo / latigazo (S13.4)')}</option>
                        </select>
                      </label>
                    </div>

                    {/* Fila 2: Edat | Sexe | Situació laboral / IT | Recurrència (12m) */}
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
                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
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
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No especificat', 'No especificado')}</option>
                          <option value="female">{tr('Dona', 'Mujer')}</option>
                          <option value="male">{tr('Home', 'Hombre')}</option>
                          <option value="other">{tr('Altre / No especificat', 'Otro / No especificado')}</option>
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Situació laboral / IT', 'Situación laboral / IT')}
                        <select
                          value={workStatus}
                          onChange={(e) => {
                            const val = e.target.value as CervicalState['workStatus'];
                            setWorkStatus(val ?? '');
                            setState((st) => ({ ...st, workStatus: val, activeIt: val === 'active_it' }));
                          }}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No valorada', 'No valorada')}</option>
                          <option value="active_no_it">{tr('Actiu sense IT', 'Activo sin IT')}</option>
                          <option value="active_it">{tr('En IT per dolor cervical', 'En IT por dolor cervical')}</option>
                          <option value="retired_other">{tr('Jubilat / altres', 'Jubilado / otros')}</option>
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Recurrència (12m)', 'Recurrencia (12m)')}
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={state.episodesPerYear ?? ''}
                          placeholder="—"
                          onChange={(e) =>
                            setState((st) => ({
                              ...st,
                              episodesPerYear: e.target.value === '' ? null : Math.max(1, Number(e.target.value) || 1),
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        />
                      </label>
                    </div>

                    {state.age != null && state.age > 45 && (
                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3 py-1.5 text-[11px] font-semibold text-[#003B5C]">
                        <span>
                          {tr(
                            'Edat > 45 anys (ít. informatiu Cook mielopatia: 1/5 — no genera alerta aïllada).',
                            'Edad > 45 años (ítem informativo Cook mielopatía: 1/5 — no genera alerta aislada).'
                          )}
                        </span>
                      </div>
                    )}

                    {/* Fila 3: Extras regionales */}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Costat afectat', 'Lado afectado')}
                        <select
                          value={state.affectedSide ?? ''}
                          onChange={(e) =>
                            setState((st) => ({ ...st, affectedSide: e.target.value as CervicalState['affectedSide'] }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No especificat', 'No especificado')}</option>
                          <option value="central">{tr('Axial / Central', 'Axial / Central')}</option>
                          <option value="right">{tr('Dret', 'Derecho')}</option>
                          <option value="left">{tr('Esquerre', 'Izquierdo')}</option>
                          <option value="bilateral">{tr('Bilateral', 'Bilateral')}</option>
                        </select>
                      </label>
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
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No especificada', 'No especificada')}</option>
                          <option value="axial">{tr('Axial cervical', 'Axial cervical')}</option>
                          <option value="scapular">{tr('Escapular / dorsal alta', 'Escapular / dorsal alta')}</option>
                          <option value="radicular_arm">{tr('Irradiat a braç / EESS', 'Irradiado a brazo / EESS')}</option>
                          <option value="cervicogenic_headache">{tr('Cefalea cervicogènica (C2–C3)', 'Cefalea cervicogénica (C2–C3)')}</option>
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-slate-700">
                        {tr('Comportament nocturn', 'Comportamiento nocturno')}
                        <select
                          value={state.nightBehavior ?? ''}
                          onChange={(e) =>
                            setState((st) => ({ ...st, nightBehavior: e.target.value as CervicalState['nightBehavior'] }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No valorat', 'No valorado')}</option>
                          <option value="no_night">{tr('No molesta a la nit', 'No molesta por la noche')}</option>
                          <option value="positional">{tr('Dolor en girar-se / postural', 'Dolor al girarse / postural')}</option>
                          <option value="second_half">{tr('Desperta 2a meitat de nit (inflam.)', 'Despierta 2.ª mitad de noche (inflam.)')}</option>
                          <option value="constant">{tr('Dolor nocturn constant / no calma', 'Dolor nocturno constante / no calma')}</option>
                        </select>
                      </label>
                      <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] text-amber-950">
                        <label className="flex flex-1 cursor-pointer items-start gap-2">
                          <input
                            type="checkbox"
                            checked={state.traumaS134}
                            onChange={(e) =>
                              setState((st) => ({
                                ...st,
                                traumaS134: e.target.checked,
                                onsetMechanism: e.target.checked ? 'trauma' : st.onsetMechanism === 'trauma' ? '' : st.onsetMechanism,
                                cim10: e.target.checked ? 'S13.4' : st.cim10 === 'S13.4' ? '' : st.cim10,
                              }))
                            }
                            className="mt-0.5"
                          />
                          <span className="font-semibold">{tr('Trauma / fuetada (S13.4)', 'Trauma / latigazo (S13.4)')}</span>
                        </label>
                        {help('trauma_s134')}
                      </div>
                    </div>

                    <EvaSliderCard
                      value={state.eva}
                      onChange={(val) => setState((st) => ({ ...st, eva: val, evaAssessed: val !== null }))}
                      testId="cerv-eva-slider"
                    />

                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                        state.highIrritability || (state.eva !== null && state.eva >= 7)
                          ? 'border-amber-300 bg-amber-50 text-amber-950'
                          : state.eva === null && state.highIrritability === null
                            ? 'border-[#CBDCEB] bg-[#F8FBFE] text-[#003B5C]'
                            : 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      }`}
                    >
                      <label className="flex cursor-pointer items-center gap-2 font-bold">
                        <input
                          type="checkbox"
                          checked={state.highIrritability === true}
                          onChange={(e) => setState((st) => ({ ...st, highIrritability: e.target.checked }))}
                        />
                        <span>
                          {tr(
                            'Irritabilitat alta (dolor fàcil de provocar, greu o persisteix > 24 h)',
                            'Irritabilidad alta (dolor fácil de provocar, grave o persiste > 24 h)'
                          )}
                        </span>
                      </label>
                      <span className="rounded-full border border-current/20 bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                        {state.highIrritability || (state.eva !== null && state.eva >= 7)
                          ? tr('Irritabilitat ALTA', 'Irritabilidad ALTA')
                          : state.eva === null && state.highIrritability === null
                            ? tr('Pendent de valorar', 'Pendiente de valorar')
                            : tr('Irritabilitat MODERADA–BAIXA', 'Irritabilidad MODERADA–BAJA')}
                      </span>
                    </div>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_1b"
                  code="1B"
                  title={tr('Banderes vermelles', 'Banderas rojas')}
                  subtitle={tr('Descartar senyals d’alarma abans de continuar.', 'Descartar señales de alarma antes de continuar.')}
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
                    const cookRes = ev.cookMyelopathy;
                    const myeloClinicalCount =
                      (state.myelopathy.acuteOnsetOrSphincter ? 1 : 0) +
                      (state.myelopathy.subacuteSymptomsOrSigns ? 1 : 0) +
                      (state.myelopathy.fineMotorClumsiness ? 1 : 0) +
                      (state.myelopathy.gaitDeviation ? 1 : 0) +
                      (state.myelopathy.hoffman ? 1 : 0) +
                      (state.myelopathy.invertedSupinatorSign ? 1 : 0) +
                      (state.myelopathy.babinski ? 1 : 0) +
                      (state.myelopathy.ankleClonus ? 1 : 0) +
                      (state.myelopathy.lhermitte ? 1 : 0);
                    const c0c2Count = Object.values(state.upperInstability).filter(Boolean).length;
                    const sysOpen = sysCount > 0 || openRfGroup === 'sys';
                    const vbiOpen = vbiCount > 0 || openRfGroup === 'vbi';
                    const myeloOpen = myeloClinicalCount > 0 || openRfGroup === 'myelo';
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

                          {/* Bloque 3: Mielopatía + Clúster de Cook (5 ítems, Cook et al. 2010) */}
                          <div
                            data-rf-group="cerv_myelo"
                            className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                              cookRes.highSuspicion || state.myelopathy.acuteOnsetOrSphincter
                                ? 'border-red-400 shadow-2xs'
                                : myeloClinicalCount > 0
                                  ? 'border-amber-400 shadow-2xs'
                                  : 'border-amber-200'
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
                                  {tr('Mielopatia cervical (Clúster de Cook 5 ítems + signes)', 'Mielopatía cervical (Clúster de Cook 5 ítems + signos)')}
                                </button>
                                {help('myelopathy')}
                                <span
                                  data-testid="cook-myelopathy-badge"
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                    cookRes.highSuspicion || state.myelopathy.acuteOnsetOrSphincter
                                      ? 'bg-[#DC2626] text-white'
                                      : cookRes.count === 2
                                        ? 'bg-amber-500 text-white'
                                        : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  Cook mielopatia: {cookRes.count}/5
                                </span>
                                {myeloClinicalCount > 0 && (
                                  <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    {myeloClinicalCount} {tr('signe(s)', 'signo(s)')}
                                  </span>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${myeloOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </div>
                            {myeloOpen && (
                              <div className="space-y-2.5 border-t border-slate-100 bg-[#F8FAFC]/60 p-3">
                                <div className="rounded-xl border border-[#CBDCEB] bg-white p-2.5">
                                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-extrabold text-[#003B5C]">
                                      {tr('Clúster de Cook (2010) — 5 ítems', 'Clúster de Cook (2010) — 5 ítems')}
                                    </span>
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                        cookRes.highSuspicion
                                          ? 'bg-rose-100 text-rose-800'
                                          : cookRes.count === 2
                                            ? 'bg-amber-100 text-amber-900'
                                            : 'bg-emerald-50 text-emerald-800'
                                      }`}
                                    >
                                      {cookRes.highSuspicion
                                        ? tr('Alta sospita (≥3/5 → COT Pref. / Urg.)', 'Alta sospecha (≥3/5 → COT Pref. / Urg.)')
                                        : cookRes.count === 2
                                          ? tr('Sospita intermèdia (2/5 · valorar RM)', 'Sospecha intermedia (2/5 · valorar RM)')
                                          : tr('Baixa probabilitat (≤1/5 · no alerta sol)', 'Baja probabilidad (≤1/5 · no alerta solo)')}
                                    </span>
                                  </div>
                                  <div className="grid gap-1.5 sm:grid-cols-2">
                                    <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-[#F8FBFE] px-2.5 py-2">
                                      <input
                                        type="checkbox"
                                        checked={state.myelopathy.gaitDeviation === true}
                                        onChange={(e) => {
                                          setFilter0ReviewedNormal(false);
                                          setState((s) => ({ ...s, myelopathy: { ...s.myelopathy, gaitDeviation: e.target.checked } }));
                                        }}
                                        className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                      />
                                      <span>{tr('1. Alteració de la marxa (atàxia / inestabilitat)', '1. Alteración de la marcha (ataxia / inestabilidad)')}</span>
                                    </label>
                                    <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-[#F8FBFE] px-2.5 py-2">
                                      <input
                                        type="checkbox"
                                        checked={state.myelopathy.hoffman}
                                        onChange={(e) => {
                                          setFilter0ReviewedNormal(false);
                                          setState((s) => ({ ...s, myelopathy: { ...s.myelopathy, hoffman: e.target.checked } }));
                                        }}
                                        className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                      />
                                      <span>2. Hoffman (+)</span>
                                    </label>
                                    <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-[#F8FBFE] px-2.5 py-2">
                                      <input
                                        type="checkbox"
                                        checked={state.myelopathy.invertedSupinatorSign === true}
                                        onChange={(e) => {
                                          setFilter0ReviewedNormal(false);
                                          setState((s) => ({ ...s, myelopathy: { ...s.myelopathy, invertedSupinatorSign: e.target.checked } }));
                                        }}
                                        className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                      />
                                      <span>{tr('3. Reflex supinador invertit (+)', '3. Reflejo supinador invertido (+)')}</span>
                                    </label>
                                    <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-[#F8FBFE] px-2.5 py-2">
                                      <input
                                        type="checkbox"
                                        checked={state.myelopathy.babinski}
                                        onChange={(e) => {
                                          setFilter0ReviewedNormal(false);
                                          setState((s) => ({ ...s, myelopathy: { ...s.myelopathy, babinski: e.target.checked } }));
                                        }}
                                        className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                      />
                                      <span>4. Babinski (+)</span>
                                    </label>
                                    <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#CBDCEB] bg-[#E6F2FA]/60 px-2.5 py-2 sm:col-span-2">
                                      <input
                                        type="checkbox"
                                        checked={cookRes.ageGt45Effective}
                                        onChange={(e) =>
                                          setState((s) => ({ ...s, myelopathy: { ...s.myelopathy, ageGt45: e.target.checked } }))
                                        }
                                        className="mt-0.5 h-4 w-4 accent-[#0066A1]"
                                      />
                                      <span>
                                        {tr(
                                          '5. Edat > 45 anys (auto-marcat informatiu si edat > 45 · MAI alerta aïllat 1/5)',
                                          '5. Edad > 45 años (auto-marcado informativo si edad > 45 · NUNCA alerta aislado 1/5)'
                                        )}
                                      </span>
                                    </label>
                                  </div>
                                </div>

                                <div className="grid gap-1.5 sm:grid-cols-2">
                                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 font-semibold text-rose-800 sm:col-span-2">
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
                                    <span>{tr('Aparició aguda / alteració esfínters (Urgències)', 'Aparición aguda / alteración esfínteres (Urgencias)')}</span>
                                  </label>
                                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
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
                                    <span>{tr('Subaguda / sensació cotó (COT Pref.)', 'Subaguda / sensación algodón (COT Pref.)')}</span>
                                  </label>
                                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.myelopathy.fineMotorClumsiness === true}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({
                                          ...s,
                                          myelopathy: { ...s.myelopathy, fineMotorClumsiness: e.target.checked },
                                        }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                    />
                                    <span>{tr('Torpesa manual fina (botons / escriptura)', 'Torpeza manual fina (botones / escritura)')}</span>
                                  </label>
                                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.myelopathy.ankleClonus}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({
                                          ...s,
                                          myelopathy: { ...s.myelopathy, ankleClonus: e.target.checked },
                                        }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                    />
                                    <span>{tr('Clonus aquíl·lic (+)', 'Clonus aquíleo (+)')}</span>
                                  </label>
                                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                                    <input
                                      type="checkbox"
                                      checked={state.myelopathy.lhermitte}
                                      onChange={(e) => {
                                        setFilter0ReviewedNormal(false);
                                        setState((s) => ({
                                          ...s,
                                          myelopathy: { ...s.myelopathy, lhermitte: e.target.checked },
                                        }));
                                      }}
                                      className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                                    />
                                    <span>Lhermitte (+)</span>
                                  </label>
                                </div>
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
                  title={tr('Balanç Articular (BA / ROM) i Neurodinàmica', 'Balance Articular (BA / ROM) y Neurodinamia')}
                  subtitle={tr('6 moviments actius, preferència direccional, ULTT1 i MRC.', '6 movimientos activos, preferencia direccional, ULTT1 y MRC.')}
                  isOpen={openSection === 'cerv_1c'}
                  onToggle={() => toggleSection('cerv_1c')}
                  status={s1cStatus}
                  badges={[
                    ...(state.aromRotationIpsiDeg !== null ? [`Rot. ${state.aromRotationIpsiDeg}°`] : []),
                    ...(state.mrcMin !== null ? [`MRC ${state.mrcMin}/5`] : []),
                  ]}
                  helpTip={help('section_1c')}
                  guideIds={[{ id: 'cerv_c5_t1', label: 'C5–T1' }, { id: 'cerv_ultt1', label: 'ULTT1' }]}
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
                        rom: {
                          flexionDeg: 50,
                          extensionDeg: 60,
                          sideBendRightDeg: 40,
                          sideBendLeftDeg: 40,
                          rotRightDeg: 75,
                          rotLeftDeg: 75,
                          flexionStatus: 'Normal',
                          extensionStatus: 'Normal',
                          sideBendRightStatus: 'Normal',
                          sideBendLeftStatus: 'Normal',
                          rotRightStatus: 'Normal',
                          rotLeftStatus: 'Normal',
                          chinTuckDirectional: 'no_effect',
                          ultt1Right: false,
                          ultt1Left: false,
                        },
                        wainner: { ...s.wainner, rotIpsiLt60: false, ultt1: false },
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
                    const filledRoms = [
                      romObj.flexionDeg,
                      romObj.extensionDeg,
                      romObj.sideBendRightDeg,
                      romObj.sideBendLeftDeg,
                      romObj.rotRightDeg,
                      romObj.rotLeftDeg,
                    ].filter((v) => v !== null).length;
                    const longTractCount = (['hoffman', 'babinski', 'ankleClonus', 'lhermitte'] as const).filter(
                      (k) => state.myelopathy[k]
                    ).length;
                    const romRows: Array<{
                      degKey: 'flexionDeg' | 'extensionDeg' | 'sideBendRightDeg' | 'sideBendLeftDeg' | 'rotRightDeg' | 'rotLeftDeg';
                      stKey: 'flexionStatus' | 'extensionStatus' | 'sideBendRightStatus' | 'sideBendLeftStatus' | 'rotRightStatus' | 'rotLeftStatus';
                      label: string;
                      norm: string;
                    }> = [
                      { degKey: 'flexionDeg', stKey: 'flexionStatus', label: tr('Flexió', 'Flexión'), norm: '45–50°' },
                      { degKey: 'extensionDeg', stKey: 'extensionStatus', label: tr('Extensió', 'Extensión'), norm: '50–60°' },
                      { degKey: 'sideBendRightDeg', stKey: 'sideBendRightStatus', label: tr('Inclinació dreta', 'Inclinación derecha'), norm: '40–45°' },
                      { degKey: 'sideBendLeftDeg', stKey: 'sideBendLeftStatus', label: tr('Inclinació esquerra', 'Inclinación izquierda'), norm: '40–45°' },
                      { degKey: 'rotRightDeg', stKey: 'rotRightStatus', label: tr('Rotació dreta (<60° Wainner)', 'Rotación derecha (<60° Wainner)'), norm: '70–80°' },
                      { degKey: 'rotLeftDeg', stKey: 'rotLeftStatus', label: tr('Rotació esquerra (<60° Wainner)', 'Rotación izquierda (<60° Wainner)'), norm: '70–80°' },
                    ];
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          id="sub_cerv_1c_arom"
                          dataTestId="sub-cerv-1c-arom"
                          title={tr('Balanç Articular cervical complet (6 moviments)', 'Balance Articular cervical completo (6 movimientos)')}
                          subtitle={tr('Graus (°) i qualitat del moviment. Auto-sincronitza Wainner (<60°).', 'Grados (°) y calidad del movimiento. Auto-sincroniza Wainner (<60°).')}
                          pill={`${filledRoms}/6`}
                          isOpen={openSub === '1c_arom'}
                          onToggle={() => toggleSub('1c_arom')}
                          tone={
                            state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60
                              ? 'warning'
                              : filledRoms > 0
                                ? 'info'
                                : 'default'
                          }
                        >
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {romRows.map((row) => (
                              <div key={row.degKey} className="rounded-xl border border-slate-200 bg-[#F8FBFE] p-2.5">
                                <div className="mb-1 flex items-center justify-between gap-1 font-bold text-[#003B5C]">
                                  <span>{row.label}</span>
                                  <span className="text-[10px] font-normal text-slate-500">{row.norm}</span>
                                </div>
                                <div className="flex gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    max={120}
                                    placeholder="—"
                                    value={romObj[row.degKey] ?? ''}
                                    onChange={(e) => {
                                      const v = e.target.value === '' ? null : Math.max(0, Math.min(120, Number(e.target.value)));
                                      updateRom({ [row.degKey]: v });
                                    }}
                                    className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                                  />
                                  <select
                                    value={romObj[row.stKey] ?? ''}
                                    onChange={(e) => updateRom({ [row.stKey]: e.target.value as RomQuality })}
                                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px]"
                                  >
                                    <option value="">{tr('No valorat', 'No valorado')}</option>
                                    <option value="Normal">Normal</option>
                                    <option value="Limitado">{tr('Limitat', 'Limitado')}</option>
                                    <option value="Doloroso">{tr('Dolorós', 'Doloroso')}</option>
                                  </select>
                                </div>
                              </div>
                            ))}
                          </div>
                          {state.aromRotationIpsiDeg !== null && state.aromRotationIpsiDeg < 60 && (
                            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800">
                              {tr('⚠ Rotació < 60°: punt positiu automàtic a Wainner.', '⚠ Rotación < 60°: punto positivo automático en Wainner.')}
                            </div>
                          )}
                          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                            <label className="font-semibold text-slate-700">
                              {tr('Chin tuck / retracció repetida (preferència direccional)', 'Chin tuck / retracción repetida (preferencia direccional)')}
                              <select
                                value={romObj.chinTuckDirectional ?? ''}
                                onChange={(e) => updateRom({ chinTuckDirectional: e.target.value as CervicalRomInput['chinTuckDirectional'] })}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              >
                                <option value="">{tr('No valorat', 'No valorado')}</option>
                                <option value="centralization">{tr('Centralitza / alleuja', 'Centraliza / alivia')}</option>
                                <option value="peripheralization">{tr('Periferalitza / empitjora', 'Periferaliza / empeora')}</option>
                                <option value="no_effect">{tr('Sense efecte', 'Sin efecto')}</option>
                                <option value="not_tested">{tr('No realitzat', 'No realizado')}</option>
                              </select>
                            </label>
                            <label className="font-semibold text-slate-700">
                              {tr('Força MRC mínima C5–T1 (0–5)', 'Fuerza MRC mínima C5–T1 (0–5)')}
                              <select
                                value={state.mrcMin ?? ''}
                                onChange={(e) => {
                                  setCerv1cOk(false);
                                  setState((s) => ({
                                    ...s,
                                    mrcMin: e.target.value === '' ? null : (Number(e.target.value) as 0 | 1 | 2 | 3 | 4 | 5),
                                  }));
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              >
                                <option value="">{tr('No valorat', 'No valorado')}</option>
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
                          id="sub_cerv_1c_ultt1"
                          dataTestId="sub-cerv-1c-ultt1"
                          title={tr('Neurodinàmia ULTT1 (nervi medià bilateral)', 'Neurodinamia ULTT1 (nervio mediano bilateral)')}
                          subtitle={tr('Auto-sincronitza ítem ULTT1 del Clúster de Wainner', 'Auto-sincroniza ítem ULTT1 del Clúster de Wainner')}
                          pill={`${(romObj.ultt1Right === true ? 1 : 0) + (romObj.ultt1Left === true ? 1 : 0)}/2`}
                          isOpen={openSub === '1c_ultt1'}
                          onToggle={() => toggleSub('1c_ultt1')}
                          tone={romObj.ultt1Right === true || romObj.ultt1Left === true ? 'warning' : 'default'}
                        >
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {([
                              ['ultt1Right', tr('ULTT1 Dret', 'ULTT1 Derecho')],
                              ['ultt1Left', tr('ULTT1 Esquerre', 'ULTT1 Izquierdo')],
                            ] as const).map(([key, label]) => (
                              <label key={key} className="font-semibold text-slate-700">
                                {label}
                                <select
                                  value={romObj[key] === null || romObj[key] === undefined ? '' : romObj[key] ? 'pos' : 'neg'}
                                  onChange={(e) => {
                                    const val = e.target.value === '' ? null : e.target.value === 'pos';
                                    updateRom({ [key]: val });
                                  }}
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                >
                                  <option value="">{tr('No valorat', 'No valorado')}</option>
                                  <option value="neg">{tr('Negatiu / simètric', 'Negativo / simétrico')}</option>
                                  <option value="pos">{tr('Positiu (reprodueix símptomes)', 'Positivo (reproduce síntomas)')}</option>
                                </select>
                              </label>
                            ))}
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
                  title={tr('Filtre CIF exprés', 'Filtro CIF exprés')}
                  subtitle={tr('6 passos ràpids (< 30 s).', '6 pasos rápidos (< 30 s).')}
                  isOpen={openSection === 'cerv_1d'}
                  onToggle={() => toggleSection('cerv_1d')}
                  status={s1dStatus}
                  badges={[
                    ...(state.floorTestAutonomous !== null ? [state.floorTestAutonomous ? tr('Sòl OK', 'Suelo OK') : tr('No sòl', 'No suelo')] : []),
                    ...(state.barthel !== null ? [`B=${state.barthel}`] : []),
                    ev.npq.percent !== null ? `NPQ ${ev.npq.percent}%` : 'NPQ —',
                  ]}
                  helpTip={help('section_1d')}
                >
                  <div className="space-y-3">
                    <ExpressCifFilter1D
                      pathology="cervical"
                      gestureValue={state.floorTestAutonomous}
                      onGestureChange={(val) => setState((s) => ({ ...s, floorTestAutonomous: val }))}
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
                      onCommitmentChange={(val) => setState((s) => ({ ...s, groupCommitment: val }))}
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
                      autoTrajectoryLabel={ev.apPattern ? `${tr('Quadre', 'Cuadro')} ${ev.apPattern}` : tr('Pendent', 'Pendiente')}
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
                          value={state.barthel ?? ''}
                          placeholder="—"
                          onChange={(e) => setState((s) => ({ ...s, barthel: e.target.value === '' ? null : Number(e.target.value) || 0 }))}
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
                          ev.taula3.total !== null ? `Taula 3 actual: ${ev.taula3.total}/19 pts (${ev.taula3.band === 'LOW' ? 'Baixa complexitat' : 'Mitjana-Alta'}).` : 'Taula 3: pendent de completar els 6 ítems.',
                          ev.taula3.total !== null ? `Tabla 3 actual: ${ev.taula3.total}/19 pts (${ev.taula3.band === 'LOW' ? 'Baja complejidad' : 'Media-Alta'}).` : 'Tabla 3: pendiente de completar los 6 ítems.'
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
                  title={tr('Anamnesi completa', 'Anamnesis completa')}
                  subtitle={tr('ALÍCIA, mapa corporal i factors modificables.', 'ALÍCIA, mapa corporal y factores modificables.')}
                  isOpen={openSection === 'cerv_2a'}
                  onToggle={() => toggleSection('cerv_2a')}
                  status={s2aStatus}
                  badges={ev.nptfGrade ? [`NPTF ${ev.nptfGrade}`, `${tr('Quadre', 'Cuadro')} ${ev.apPattern}`] : []}
                  helpTip={help('section_2a')}
                >
                  {(() => {
                    const aliciaCount =
                      (state.painLocation ? 1 : 0) +
                      (state.radiatingPain ? 1 : 0) +
                      (state.cervicogenicDizzinessActive ? 1 : 0);
                    const mechCount =
                      (state.highIrritability ? 1 : 0) +
                      (state.nightBehavior ? 1 : 0) +
                      (state.onsetMechanism ? 1 : 0);
                    const facCount = (state.hasSpondylosis ? 1 : 0) + (state.headacheOrOrofacialPrimary ? 1 : 0);
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          id="sub_cerv_2a_alicia"
                          dataTestId="sub-cerv-2a-alicia"
                          title={tr('Anamnesi ALÍCIA (Localització, Irradiació i Característiques)', 'Anamnesis ALÍCIA (Localización, Irradiación y Características)')}
                          subtitle={tr('Distribució axial/escapular/radicular, mareig cervicogènic i NPTF', 'Distribución axial/escapular/radicular, mareo cervicogénico y NPTF')}
                          pill={`${aliciaCount}/3 · NPTF ${ev.nptfGrade ?? '—'}`}
                          isOpen={openSub === '2a_alicia'}
                          onToggle={() => toggleSub('2a_alicia')}
                          tone={aliciaCount > 0 ? 'info' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <div className="grid gap-2 sm:grid-cols-2">
                              <label className="block font-semibold text-slate-800">
                                {tr('Localització dominant', 'Localización dominante')}
                                <select
                                  value={state.painLocation}
                                  onChange={(e) => setState((s) => ({ ...s, painLocation: e.target.value as CervicalState['painLocation'] }))}
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                >
                                  <option value="">{tr('Sense especificar', 'Sin especificar')}</option>
                                  <option value="axial">{tr('Axial / cervicalgia', 'Axial / cervicalgia')}</option>
                                  <option value="scapular">{tr('Escapular / dorsal alta', 'Escapular / dorsal alta')}</option>
                                  <option value="radicular_arm">{tr('Irradiat a braç / EESS', 'Irradiado a brazo / EESS')}</option>
                                  <option value="cervicogenic_headache">{tr('Cefalea cervicogènica (C2–C3)', 'Cefalea cervicogénica (C2–C3)')}</option>
                                </select>
                              </label>
                              <div className="flex flex-col justify-end gap-1.5">
                                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                                  <input
                                    type="checkbox"
                                    checked={state.radiatingPain}
                                    onChange={(e) => setState((s) => ({ ...s, radiatingPain: e.target.checked }))}
                                  />
                                  <span>{tr('Irradiació distal a extremitat superior', 'Irradiación distal a extremidad superior')}</span>
                                </label>
                                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                                  <input
                                    type="checkbox"
                                    checked={state.cervicogenicDizzinessActive}
                                    onChange={(e) => setState((s) => ({ ...s, cervicogenicDizzinessActive: e.target.checked }))}
                                  />
                                  <span>{tr('Mareig cervicogènic (activa submòdul VOR)', 'Mareo cervicogénico (activa submódulo VOR)')}</span>
                                </label>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] p-2.5 text-[11px]">
                              {help('nptf_ap_patterns')}
                              <span className="font-bold text-[#003B5C]">
                                NPTF {tr('Grau', 'Grado')} {ev.nptfGrade ?? '—'} · {tr('Quadre AP', 'Cuadro AP')} {ev.apPattern ?? '—'}
                              </span>
                            </div>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_bodychart_cerv"
                          dataTestId="sub-bodychart-cerv"
                          title={tr('Mapa Corporal de Símptomes (Body Chart en 1 clic)', 'Mapa Corporal de Síntomas (Body Chart en 1 clic)')}
                          subtitle={tr('Cervical i EESS: dolor sord, descàrrega, parestèsies o adormiment.', 'Cervical y EESS: dolor sordo, descarga, parestesias o adormecimiento.')}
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
                          id="sub_cerv_2a_pattern"
                          dataTestId="sub-cerv-2a-pattern"
                          title={tr('Comportament Mecànic (Agreujants / Alleujants i patró 24 h)', 'Comportamiento Mecánico (Agravantes / Aliviantes y patrón 24 h)')}
                          subtitle={tr('Irritabilitat tissular, mecanisme d’inici i comportament nocturn', 'Irritabilidad tisular, mecanismo de inicio y comportamiento nocturno')}
                          pill={`${mechCount}/3`}
                          isOpen={openSub === '2a_pattern'}
                          onToggle={() => toggleSub('2a_pattern')}
                          tone={state.highIrritability ? 'warning' : 'default'}
                        >
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.highIrritability === true}
                                onChange={(e) => setState((s) => ({ ...s, highIrritability: e.target.checked }))}
                              />
                              <span>{tr('Alta irritabilitat tissular / brot > 24 h', 'Alta irritabilidad tisular / brote > 24 h')}</span>
                            </label>
                            <label className="block font-semibold text-slate-800">
                              {tr('Comportament nocturn', 'Comportamiento nocturno')}
                              <select
                                value={state.nightBehavior ?? ''}
                                onChange={(e) => setState((s) => ({ ...s, nightBehavior: e.target.value as CervicalState['nightBehavior'] }))}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              >
                                <option value="">{tr('No valorat', 'No valorado')}</option>
                                <option value="no_night">{tr('Sense dolor nocturn', 'Sin dolor nocturno')}</option>
                                <option value="positional">{tr('Posicional / en girar el coll', 'Posicional / al girar el cuello')}</option>
                                <option value="second_half">{tr('2a meitat de la nit (vigilar ASAS)', '2.ª mitad de la noche (vigilar ASAS)')}</option>
                                <option value="constant">{tr('Constant / no millora en repòs', 'Constante / no mejora en reposo')}</option>
                              </select>
                            </label>
                            <label className="block font-semibold text-slate-800 sm:col-span-2">
                              {tr('Inici i mecanisme', 'Inicio y mecanismo')}
                              <select
                                value={state.onsetMechanism ?? ''}
                                onChange={(e) => setState((s) => ({ ...s, onsetMechanism: e.target.value as CervicalState['onsetMechanism'] }))}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              >
                                <option value="">{tr('No valorat', 'No valorado')}</option>
                                <option value="insidious">{tr('Insidiós / progressiu (pantalles, postura)', 'Insidioso / progresivo (pantallas, postura)')}</option>
                                <option value="overload">{tr('Sobrecàrrega postural o laboral', 'Sobrecarga postural o laboral')}</option>
                                <option value="sudden">{tr('Sobtat sense traumatisme', 'Súbito sin traumatismo')}</option>
                                <option value="trauma">{tr('Traumàtic / fuetada cervical (S13.4)', 'Traumático / latigazo cervical (S13.4)')}</option>
                              </select>
                            </label>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_cerv_2a_factors"
                          dataTestId="sub-cerv-2a-factors"
                          title={tr('Factors de Risc Modificables', 'Factores de Riesgo Modificables')}
                          subtitle={tr('Espondilosi, cefalea/orofacial primària i factors contextuals (enllaç 4B)', 'Espondilosis, cefalea/orofacial primaria y factores contextuales (enlace 4B)')}
                          pill={`${facCount}/2`}
                          isOpen={openSub === '2a_factors'}
                          onToggle={() => toggleSub('2a_factors')}
                          tone={facCount > 0 ? 'warning' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <div className="grid gap-2 sm:grid-cols-2">
                              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                                <input
                                  type="checkbox"
                                  checked={state.hasSpondylosis}
                                  onChange={(e) => setState((s) => ({ ...s, hasSpondylosis: e.target.checked }))}
                                />
                                <span>{tr('Espondilosi / canvis degeneratius rellevants', 'Espondilosis / cambios degenerativos relevantes')}</span>
                              </label>
                              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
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
                  title={tr('Mapa neurològic, neurodinàmia i clústers', 'Mapa neurológico, neurodinamia y clústeres')}
                  subtitle={tr('Taula C5–T1, Wainner, Arm Squeeze i via llarga.', 'Tabla C5–T1, Wainner, Arm Squeeze y vía larga.')}
                  isOpen={openSection === 'cerv_2b'}
                  onToggle={() => toggleSection('cerv_2b')}
                  status={s2bStatus}
                  badges={[
                    ...(hasRootAssessment || state.neuroDeficitC5T1 ? ['C5–T1'] : []),
                    `Wainner ${ev.wainner.positiveCount}/4`,
                    ...(ev.wainner.lrPlus ? [`LR+ ${ev.wainner.lrPlus}`] : []),
                  ]}
                  helpTip={help('section_2b')}
                  guideIds={[
                    { id: 'cerv_c5_t1', label: 'C5–T1' },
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
                      !state.valsalvaPositive &&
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
                        neuroRootsC5T1: createEmptyCervicalRoots(),
                        wainner: { ultt1: false, rotIpsiLt60: false, distraction: false, spurlingStepped: false },
                        armSqueezePositive: false,
                        shoulderAbductionRelief: false,
                        valsalvaPositive: false,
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
                      setCerv2bOk(true);
                    },
                  }}
                >
                  {(() => {
                    const compCount =
                      (state.armSqueezePositive ? 1 : 0) +
                      (state.shoulderAbductionRelief ? 1 : 0) +
                      (state.valsalvaPositive ? 1 : 0);
                    const c5t1FlagsCount =
                      (state.radiatingPain ? 1 : 0) +
                      (state.neuroDeficitC5T1 ? 1 : 0) +
                      (state.progressiveMotorDeficit ? 1 : 0) +
                      (state.refractoryCervicobrachialgiaMri ? 1 : 0) +
                      (state.surgicalLesion ? 1 : 0);
                    const ltCount = (['hoffman', 'babinski', 'ankleClonus', 'lhermitte'] as const).filter(
                      (k) => state.myelopathy[k]
                    ).length;
                    const alteredRootsCount = CERVICAL_ROOT_KEYS.filter((rk) => {
                      const rv = rootsValuesNow[rk];
                      return rv.mrc === '≤3/5' || rv.mrc === '4/5' || rv.sensory === 'Hipo' || rv.sensory === 'Hiper' || rv.reflex === 'Alt';
                    }).length;
                    const allTestedNormal =
                      CERVICAL_ROOT_KEYS.some((rk) => rootsValuesNow[rk].mrc === '5/5') && alteredRootsCount === 0;
                    const cervicalRootRows: NeuroRootRowDef[] = cervicalSchema.clinical_tests.neuro_c5_t1.roots.map((r) => ({
                      root: r.root,
                      myotome: tr(r.myotome_ca, r.myotome_es),
                      dermatome: tr(
                        r.root === 'C5' ? 'Lateral espatlla/braç (orientatiu)'
                          : r.root === 'C6' ? 'Avantbraç radial / 1r–2n dit'
                            : r.root === 'C7' ? '3r dit (orientatiu)'
                              : r.root === 'C8' ? 'Avantbraç cubital / 4t–5è dit'
                                : 'Medial braç / axil·lar',
                        r.root === 'C5' ? 'Lateral hombro/brazo (orientativo)'
                          : r.root === 'C6' ? 'Antebrazo radial / 1.er–2.º dedo'
                            : r.root === 'C7' ? '3.er dedo (orientativo)'
                              : r.root === 'C8' ? 'Antebrazo cubital / 4.º–5.º dedo'
                                : 'Medial brazo / axilar'
                      ),
                      reflex: r.reflex,
                      reflexNotApplicable: r.reflex === '—',
                      extraNote: r.scapular_ref,
                      guideId: 'cerv_c5_t1',
                    }));
                    const handleRootChange = (root: string, patch: Partial<NeuroRootValue>): void => {
                      const rk = root as CervicalRootKey;
                      setCerv2bOk(false);
                      setState((prev) => {
                        const baseRoots = { ...(prev.neuroRootsC5T1 ?? createEmptyCervicalRoots()) };
                        baseRoots[rk] = { ...baseRoots[rk], ...patch };
                        const mrcValues = CERVICAL_ROOT_KEYS.map((k) => baseRoots[k].mrc).filter(Boolean);
                        const nextMrcMin: CervicalState['mrcMin'] = mrcValues.includes('≤3/5')
                          ? 3
                          : mrcValues.includes('4/5')
                            ? 4
                            : mrcValues.includes('5/5')
                              ? 5
                              : null;
                        const anyDeficit = CERVICAL_ROOT_KEYS.some((k) => {
                          const rv = baseRoots[k];
                          return rv.mrc === '≤3/5' || rv.mrc === '4/5' || rv.sensory === 'Hipo' || rv.sensory === 'Hiper' || rv.reflex === 'Alt';
                        });
                        return {
                          ...prev,
                          neuroRootsC5T1: baseRoots,
                          mrcMin: mrcValues.length > 0 ? nextMrcMin : prev.mrcMin,
                          neuroDeficitC5T1: anyDeficit ? true : prev.neuroDeficitC5T1,
                        };
                      });
                    };
                    return (
                      <div className="space-y-2.5 text-xs">
                        <SubAccordion
                          id="sub_cerv_2b_roots"
                          dataTestId="cervical-2b-roots"
                          title={tr('B. Cribratge Neurològic per Arrels (C5–T1): Força MRC, Sensibilitat i ROT', 'B. Cribado Neurológico por Raíces (C5–T1): Fuerza MRC, Sensibilidad y ROT')}
                          subtitle={tr('Mateix format taula L2–S1 · avís de variabilitat dermatomètrica', 'Mismo formato tabla L2–S1 · aviso de variabilidad dermatomérica')}
                          pill={alteredRootsCount > 0 ? `${alteredRootsCount} alt.` : allTestedNormal ? 'MRC 5/5' : `${c5t1FlagsCount}/5`}
                          helpTip={help('c5_t1_dermatomes')}
                          guideIds={[{ id: 'cerv_c5_t1', label: 'C5–T1' }]}
                          onOpenGuide={openGuide}
                          isOpen={openSub === '2b_roots'}
                          onToggle={() => toggleSub('2b_roots')}
                          tone={alteredRootsCount > 0 || state.neuroDeficitC5T1 || state.progressiveMotorDeficit ? 'warning' : allTestedNormal ? 'normal' : 'default'}
                        >
                          <NeuroRootsTable
                            dataTestId="cervical-neuro-roots-table"
                            roots={cervicalRootRows}
                            values={rootsValuesNow}
                            onChangeRoot={handleRootChange}
                            onClearAll={() => {
                              setCerv2bOk(false);
                              setState((prev) => ({ ...prev, neuroRootsC5T1: createEmptyCervicalRoots() }));
                            }}
                            onOpenGuide={openGuide}
                            dermatomeWarning={tr(
                              cervicalSchema.clinical_tests.neuro_c5_t1.dermatome_warning_ca,
                              cervicalSchema.clinical_tests.neuro_c5_t1.dermatome_warning_es
                            )}
                            extraControls={
                              <div className="grid gap-2 border-t border-slate-100 pt-2.5 sm:grid-cols-2">
                                {(
                                  [
                                    ['radiatingPain', tr('Dolor irradiat distal', 'Dolor irradiado distal')],
                                    ['neuroDeficitC5T1', tr('Dèficit neurològic C5–T1 coherent', 'Déficit neurológico C5–T1 coherente')],
                                    ['progressiveMotorDeficit', tr('Dèficit motor progressiu (COT Pref.)', 'Déficit motor progresivo (COT Pref.)')],
                                    ['refractoryCervicobrachialgiaMri', tr('Cervicobraquiàlgia > 6 setm. + RM concordant', 'Cervicobraquialgia > 6 sem + RM concordante')],
                                    ['surgicalLesion', tr('Lesió estructural quirúrgica', 'Lesión estructural quirúrgica')],
                                  ] as const
                                ).map(([k, lbl]) => (
                                  <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                                    <input
                                      type="checkbox"
                                      checked={state[k]}
                                      onChange={(e) => {
                                        setCerv2bOk(false);
                                        setState((s) => ({ ...s, [k]: e.target.checked }));
                                      }}
                                      className="mt-0.5"
                                    />
                                    <span>{lbl}</span>
                                  </label>
                                ))}
                              </div>
                            }
                          />
                        </SubAccordion>

                        <SubAccordion
                          id="sub_cerv_2b_wainner"
                          dataTestId="sub-cerv-2b-wainner"
                          title={tr('Clúster de Wainner (4 tests)', 'Clúster de Wainner (4 tests)')}
                          subtitle={tr('ULTT1, rotació ipsilateral < 60°, distracció i Spurling escalonat', 'ULTT1, rotación ipsilateral < 60°, distracción y Spurling escalonado')}
                          pill={`${ev.wainner.positiveCount}/4`}
                          helpTip={help('wainner_cluster')}
                          isOpen={openSub === '2b_wainner'}
                          onToggle={() => toggleSub('2b_wainner')}
                          tone={ev.wainner.likelyRadiculopathy ? 'warning' : 'default'}
                        >
                          <div className="mb-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
                            <div className="flex items-center gap-1.5 font-extrabold">
                              <AlertTriangle className="h-4 w-4 text-amber-600" />
                              <span>{isCa ? ev.wainner.labelCa : ev.wainner.labelEs}</span>
                            </div>
                            <p className="mt-1 text-[11px]">{isCa ? ev.wainner.warningCa : ev.wainner.warningEs}</p>
                          </div>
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

                        <SubAccordion
                          id="sub_cerv_2b_longtract"
                          dataTestId="sub-cerv-2b-longtract"
                          title={tr('Signes de via llarga (1a motoneurona)', 'Signos de vía larga (1.ª motoneurona)')}
                          subtitle={tr('Hoffman, Babinski, clonus i Lhermitte', 'Hoffman, Babinski, clonus y Lhermitte')}
                          pill={`${ltCount}/4`}
                          isOpen={openSub === '2b_longtract'}
                          onToggle={() => toggleSub('2b_longtract')}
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
                                    setCerv2bOk(false);
                                    setFilter0ReviewedNormal(false);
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
                  id="cerv_2c"
                  code="2C"
                  title={tr('Cribratge inflamatori axial ASAS / Braun', 'Cribado inflamatorio axial ASAS / Braun')}
                  subtitle={tr('7 criteris i biomarcadors VSG/PCR.', '7 criterios y biomarcadores VSG/PCR.')}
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
                          title={tr('Criteris principals: ASAS / Braun (0–7)', 'Criterios principales: ASAS / Braun (0–7)')}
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
                          title={tr('Marcadors de suport (VSG/PCR, HLA-B27, psoriasi/EII/entesitis)', 'Marcadores de soporte (VSG/PCR, HLA-B27, psoriasis/EII/entesitis)')}
                          subtitle={tr('Reforcen sospita i activen Reumatologia (OC AD00001)', 'Refuerzan sospecha y activan Reumatología (OC AD00001)')}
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
                          <p className="mt-2 text-[11px] text-slate-500">
                            {tr(
                              'Registreu també psoriasi, EII, entesitis o artritis perifèrica a l’ítem 7 d’ASAS/Braun si són presents.',
                              'Registre también psoriasis, EII, entesitis o artritis periférica en el ítem 7 de ASAS/Braun si están presentes.'
                            )}
                          </p>
                        </SubAccordion>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_2d"
                  code="2D"
                  title={tr('Diagnòstic diferencial i fenotip', 'Diagnóstico diferencial y fenotipo')}
                  subtitle={tr('Desplegables A.–H. i fenotip NPTF / JOSPT / AP.', 'Desplegables A.–H. y fenotipo NPTF / JOSPT / AP.')}
                  isOpen={openSection === 'cerv_2d'}
                  onToggle={() => toggleSection('cerv_2d')}
                  status={s2dStatus}
                  badges={[
                    ...(ddxSuspectCount > 0 ? [`${ddxSuspectCount} sosp.`] : []),
                    ...(ev.nptfGrade ? [`NPTF ${ev.nptfGrade}`] : []),
                  ]}
                  helpTip={help('section_2d')}
                  guideIds={[{ id: 'cerv_ddx_peripheral', label: 'DDx' }]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-cerv_2d',
                    isNormal: cerv2dOk && ddxSuspectCount === 0,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({ ...s, ddxStatus: {} }));
                      setCerv2dOk(true);
                    },
                  }}
                >
                  <div className="space-y-2.5 text-xs">
                    <div className="rounded-xl border border-[#CBDCEB] bg-white px-3.5 py-2.5 text-slate-600">
                      {tr(
                        '8 blocs diferencials (A.–H.) i fenotip NPTF / JOSPT / Quadres AP (obriu únicament el bloc necessari).',
                        '8 bloques diferenciales (A.–H.) y fenotipo NPTF / JOSPT / Cuadros AP (abra únicamente el bloque necesario).'
                      )}
                    </div>

                    {CERVICAL_DDX_ITEMS.map((item) => {
                      const st = state.ddxStatus?.[item.code] ?? '';
                      const statusLabel =
                        st === 'suspect'
                          ? tr('Sospita', 'Sospecha')
                          : st === 'discarded'
                            ? tr('Descartat', 'Descartado')
                            : tr('No valorat', 'No valorado');
                      return (
                        <SubAccordion
                          key={item.code}
                          id={`sub_cerv_2d_${item.code}`}
                          dataTestId={`cervical-2d-${item.code}`}
                          title={tr(item.titleCa, item.titleEs)}
                          pill={statusLabel}
                          guideIds={item.guideId ? [{ id: item.guideId, label: 'DDx' }] : undefined}
                          onOpenGuide={openGuide}
                          isOpen={openSub === `2d_${item.code}`}
                          onToggle={() => toggleSub(`2d_${item.code}`)}
                          tone={st === 'suspect' ? 'warning' : st === 'discarded' ? 'normal' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <p className="text-[11px] leading-relaxed text-slate-700">
                              {tr(item.clueCa, item.clueEs)}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {(
                                [
                                  ['', tr('No valorat', 'No valorado')],
                                  ['discarded', tr('Descartat', 'Descartado')],
                                  ['suspect', tr('Sospita', 'Sospecha')],
                                ] as const
                              ).map(([val, lbl]) => {
                                const active = st === val;
                                const cls = active
                                  ? val === 'suspect'
                                    ? 'border-amber-600 bg-amber-500 text-white'
                                    : val === 'discarded'
                                      ? 'border-[#0D9488] bg-[#0D9488] text-white'
                                      : 'border-slate-500 bg-slate-600 text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066A1]';
                                return (
                                  <button
                                    key={lbl}
                                    type="button"
                                    onClick={() => {
                                      setCerv2dOk(false);
                                      setState((prev) => ({
                                        ...prev,
                                        ddxStatus: { ...(prev.ddxStatus ?? {}), [item.code]: val },
                                      }));
                                    }}
                                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${cls}`}
                                  >
                                    {lbl}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </SubAccordion>
                      );
                    })}

                    <SubAccordion
                      id="sub_cerv_2d_phenotype"
                      dataTestId="cervical-2d-phenotype"
                      title={tr('Fenotip clínic: NPTF (I–IV), JOSPT i Quadres AP (A–D)', 'Fenotipo clínico: NPTF (I–IV), JOSPT y Cuadros AP (A–D)')}
                      pill={ev.nptfGrade ? `NPTF ${ev.nptfGrade} · ${ev.apPattern}` : tr('Pendent', 'Pendiente')}
                      helpTip={help('nptf_ap_patterns')}
                      isOpen={openSub === '2d_phenotype'}
                      onToggle={() => toggleSub('2d_phenotype')}
                      tone={ev.nptfGrade === 'IV' ? 'critical' : ev.nptfGrade === 'III' ? 'warning' : ev.nptfGrade ? 'info' : 'default'}
                    >
                      <div className="space-y-3">
                        <div>
                          <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#003B5C]">
                            Neck Pain Task Force (NPTF I–IV)
                          </div>
                          <div className="grid gap-1.5 sm:grid-cols-2">
                            {cervicalSchema.classifications.nptf_grades.map((g) => (
                              <div
                                key={g.grade}
                                className={`rounded-lg border p-2 text-[11px] ${
                                  ev.nptfGrade === g.grade
                                    ? 'border-[#0066A1] bg-[#E6F2FA] font-bold text-[#003B5C]'
                                    : 'border-slate-200 bg-white text-slate-600'
                                }`}
                              >
                                {tr(g.label_ca, g.label_es)}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#003B5C]">
                            {tr('Subgrups JOSPT (4)', 'Subgrupos JOSPT (4)')}
                          </div>
                          <div className="grid gap-1.5 sm:grid-cols-2">
                            {cervicalSchema.classifications.jospt_subgroups.map((sg) => (
                              <div key={sg.id} className="rounded-lg border border-slate-200 bg-white p-2 text-[11px] text-slate-700">
                                {tr(sg.label_ca, sg.label_es)}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#003B5C]">
                            {tr('Quadres Clínics AP (A–D)', 'Cuadros Clínicos AP (A–D)')}
                          </div>
                          <div className="grid gap-1.5 sm:grid-cols-2">
                            {cervicalSchema.classifications.ap_clinical_patterns.map((pat) => (
                              <div
                                key={pat.pattern}
                                className={`rounded-lg border p-2 text-[11px] ${
                                  ev.nptfGrade && ev.apPattern === pat.pattern
                                    ? 'border-[#0D9488] bg-teal-50 font-bold text-[#0F766E]'
                                    : 'border-slate-200 bg-white text-slate-600'
                                }`}
                              >
                                {tr(pat.label_ca, pat.label_es)}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </SubAccordion>
                  </div>
                </SectionAccordion>
              </>
            )}

            {/* ================= NIVEL 3 ================= */}
            {activeTier === 3 && (
              <>
                <SectionAccordion
                  id="cerv_3a"
                  code="3A"
                  title={tr('Filtre biopsicosocial i escales', 'Filtro biopsicosocial y escalas')}
                  subtitle={tr('Banderes, PROMs i Mode Pacient.', 'Banderas, PROMs y Modo Paciente.')}
                  isOpen={openSection === 'cerv_3a'}
                  onToggle={() => toggleSection('cerv_3a')}
                  status={s3aStatus}
                  badges={[
                    ...(ev.npq.percent !== null ? [`NPQ ${ev.npq.percent}%`] : []),
                    ...(ev.painDetect ? [`PD ${ev.painDetect.total}`] : []),
                    ...(state.eq5dVas !== null ? [`VAS ${state.eq5dVas}`] : []),
                  ]}
                  helpTip={help('section_3a')}
                  guideIds={[{ id: 'cerv_npq_calcp', label: 'NPQ / PD' }]}
                  onOpenGuide={openGuide}
                >
                  <div className="space-y-3 text-xs">
                    {/* Cabecera verde-teal Mode Pacient */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#0D9488]/35 bg-[#F0FDFA] p-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D9488] text-white">
                          <Smartphone className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-[#0F766E]">
                            {tr('Mode Pacient · Escales Interactives (NPQ · painDETECT · EQ-5D)', 'Modo Paciente · Escalas Interactivas (NPQ · painDETECT · EQ-5D)')}
                          </div>
                          <p className="text-[11px] text-[#115E59]">
                            {tr(
                              'Vista còmoda per al pacient amb sincronització en directe i impressió individual en A4.',
                              'Vista cómoda para el paciente con sincronización en directo e impresión individual en A4.'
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

                    {/* SubAccordion 1: Cribratge Ràpid de Banderes Biopsicosocials i Laborals */}
                    <SubAccordion
                      id="sub_cerv_3a_flags"
                      dataTestId="cervical-3a-flags"
                      title={tr('Cribratge Ràpid de Banderes Biopsicosocials i Laborals', 'Cribado Rápido de Banderas Biopsicosociales y Laborales')}
                      subtitle={tr('Por medul·lar/nervi, mareig, pantalles/conducció i litigi S13.4', 'Miedo medular/nervio, mareo, pantallas/conducción y litigio S13.4')}
                      pill={
                        state.yellowFlagsCount + state.blueFlagsCount + state.blackFlagsCount + specificFlagsActiveCount > 0
                          ? `${state.yellowFlagsCount + state.blueFlagsCount + state.blackFlagsCount + specificFlagsActiveCount} ${tr('act.', 'act.')}`
                          : undefined
                      }
                      tone={state.yellowFlagsCount + state.blueFlagsCount + state.blackFlagsCount + specificFlagsActiveCount > 0 ? 'warning' : 'default'}
                      isOpen={openSub === '3a_flags'}
                      onToggle={() => toggleSub('3a_flags')}
                    >
                      <div className="space-y-2.5">
                        <div className="space-y-1.5">
                          {CERVICAL_SPECIFIC_FLAGS.map((fl) => {
                            const checked = Boolean(state.specificFlags?.[fl.id]);
                            return (
                              <label
                                key={fl.id}
                                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                                  checked
                                    ? 'border-amber-300 bg-amber-50 font-semibold text-amber-950'
                                    : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-white'
                                }`}
                              >
                                <span className="flex items-start gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) =>
                                      setState((st) => ({
                                        ...st,
                                        specificFlags: { ...(st.specificFlags ?? {}), [fl.id]: e.target.checked },
                                      }))
                                    }
                                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#0066A1]"
                                  />
                                  <span>{tr(fl.ca, fl.es)}</span>
                                </span>
                                <span className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${fl.badgeCls}`}>
                                  {tr(fl.badgeCa, fl.badgeEs)}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                        <div className="grid gap-2 border-t border-slate-200 pt-2.5 sm:grid-cols-3">
                          <label className="rounded-lg border border-amber-200 bg-amber-50/70 p-2 font-semibold text-amber-900">
                            {tr('Recompte grogues (0–4)', 'Recuento amarillas (0–4)')}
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
                            {tr('Recompte blaves / feina (0–3)', 'Recuento azules / trabajo (0–3)')}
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
                            {tr('Recompte negres / context (0–3)', 'Recuento negras / contexto (0–3)')}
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
                      </div>
                    </SubAccordion>

                    {/* SubAccordion 2: Escales Clíniques Essencials (Barem FisioAPiC) */}
                    <SubAccordion
                      id="sub_cerv_3a_essential"
                      dataTestId="cervical-3a-essential"
                      title={tr('Escales Clíniques Essencials (Barem FisioAPiC)', 'Escalas Clínicas Esenciales (Baremo FisioAPiC)')}
                      subtitle={tr('NPQ (0–100% · /36 o /32) i EuroQoL-5D-5L + EQ-VAS', 'NPQ (0–100% · /36 o /32) y EuroQoL-5D-5L + EQ-VAS')}
                      pill={`${state.npqItems.slice(0, state.npqDrives ? 9 : 8).filter((v) => v !== null).length}/${state.npqDrives ? 9 : 8} NPQ`}
                      tone={ev.npq.directSr || ev.npq.breaksLowComplexity ? 'warning' : ev.npq.percent !== null || state.eq5dVas !== null ? 'info' : 'default'}
                      isOpen={openSub === '3a_essential'}
                      onToggle={() => toggleSub('3a_essential')}
                    >
                      <div className="space-y-3.5">
                        {/* Tarjeta esencial NPQ estilo Espatlla */}
                        <div className="rounded-xl border border-[#CBDCEB] bg-[#F8FAFC] p-3.5">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#003B5C]">
                              <span>{tr('NPQ · Northwick Park (0–100%)', 'NPQ · Northwick Park (0–100%)')}</span>
                              {help('npq_driving_toggle')}
                              <span
                                className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                                  ev.npq.percent === null
                                    ? 'bg-slate-100 text-slate-600'
                                    : ev.npq.directSr
                                      ? 'bg-rose-100 text-rose-800'
                                      : ev.npq.breaksLowComplexity
                                        ? 'bg-amber-100 text-amber-950'
                                        : 'bg-emerald-100 text-[#15803D]'
                                }`}
                              >
                                {ev.npq.percent === null
                                  ? tr('No valorat', 'No valorado')
                                  : ev.npq.directSr
                                    ? `${ev.npq.percent}% · ${tr('SR directe (≥50%)', 'SR directo (≥50%)')}`
                                    : ev.npq.breaksLowComplexity
                                      ? `${ev.npq.percent}% · ${tr('Frontera 40–49%', 'Frontera 40–49%')}`
                                      : `${ev.npq.percent}% · ${tr('Compatible APiC', 'Compatible APiC')}`}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0066A1]/30 bg-[#E6F2FA] px-2.5 py-1 text-[11px] font-bold text-[#003B5C]">
                                <input
                                  type="checkbox"
                                  data-testid="npq-drives-toggle"
                                  checked={state.npqDrives}
                                  onChange={(e) => setState((st) => ({ ...st, npqDrives: e.target.checked }))}
                                />
                                <span>{tr(`Condueix? (${state.npqDrives ? '/36' : '/32'})`, `¿Conduce? (${state.npqDrives ? '/36' : '/32'})`)}</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setPatientModeTab('npq');
                                  setPatientModeOpen(true);
                                }}
                                className="rounded-md border border-[#CBDCEB] bg-white px-2 py-0.5 text-[10px] font-bold text-[#0066A1] hover:bg-[#E6F2FA]"
                              >
                                {tr('Mode Pacient', 'Modo Paciente')}
                              </button>
                              <button
                                type="button"
                                onClick={() => triggerPatientPrint('npq', ev.npq.percent !== null)}
                                className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                              >
                                <Printer className="h-3 w-3 text-[#0066A1]" />
                                <span>A4</span>
                              </button>
                              {state.npqItems.some((v) => v !== null) && (
                                <button
                                  type="button"
                                  onClick={() => setState((st) => ({ ...st, npqItems: [null, null, null, null, null, null, null, null, null] }))}
                                  className="text-[10.5px] font-semibold text-slate-500 underline hover:text-slate-800"
                                >
                                  {tr('Netejar', 'Limpiar')}
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="grid gap-1.5 sm:grid-cols-2">
                            {cervicalSchema.npq_questionnaire.items.map((item, idx) => {
                              const disabled = Boolean(item.optional_driving) && !state.npqDrives;
                              return (
                                <label
                                  key={item.id}
                                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                                    disabled ? 'border-slate-200 bg-slate-100 text-slate-400' : 'border-slate-200 bg-white'
                                  }`}
                                >
                                  <span className="min-w-0 text-[11px] leading-snug">{tr(item.ca, item.es)}</span>
                                  <select
                                    disabled={disabled}
                                    value={state.npqItems[idx] ?? ''}
                                    onChange={(e) => {
                                      const next = [...state.npqItems];
                                      next[idx] = e.target.value === '' ? null : Number(e.target.value);
                                      setState((st) => ({ ...st, npqItems: next }));
                                    }}
                                    className="shrink-0 rounded border border-slate-300 bg-[#F8FAFC] px-1.5 py-0.5 text-[11px]"
                                  >
                                    <option value="">—</option>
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
                          <p className="mt-2 text-[10.5px] text-slate-500">
                            {tr(
                              `Brut: ${ev.npq.rawScore ?? '—'}/${ev.npq.maxScore} · Talls: 0–24% (.1) · 25–39% (.2 baix) · 40–49% (.2 alt, trenca APiC) · ≥50% (.3, SR directe).`,
                              `Bruto: ${ev.npq.rawScore ?? '—'}/${ev.npq.maxScore} · Cortes: 0–24% (.1) · 25–39% (.2 bajo) · 40–49% (.2 alto, rompe APiC) · ≥50% (.3, SR directo).`
                            )}
                          </p>
                        </div>

                        {/* Shared EQ-5D-5L + EQ-VAS */}
                        <SharedEq5dCard
                          testIdPrefix="cervical-eq5d"
                          dimensions={state.eq5dDimensions ?? {}}
                          vas={state.eq5dVas}
                          fallbackMaxLevel={state.eq5dMaxLevel}
                          onChangeDimensions={(next) => {
                            const vals = Object.values(next).filter((v): v is number => typeof v === 'number' && v >= 1 && v <= 5);
                            setState((st) => ({
                              ...st,
                              eq5dDimensions: next,
                              eq5dMaxLevel: vals.length > 0 ? (Math.max(...vals) as 1 | 2 | 3 | 4 | 5) : null,
                            }));
                          }}
                          onChangeVas={(vas) => setState((st) => ({ ...st, eq5dVas: vas }))}
                          onClear={() => setState((st) => ({ ...st, eq5dDimensions: {}, eq5dMaxLevel: null, eq5dVas: null }))}
                          onOpenPatientMode={() => {
                            setPatientModeTab('eq5d');
                            setPatientModeOpen(true);
                          }}
                          onPrintBlank={() => triggerPatientPrint('eq5d', false)}
                          onPrintFilled={() => triggerPatientPrint('eq5d', true)}
                        />

                        {/* Barthel + escalones previos */}
                        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                          <label className="block max-w-[200px] font-semibold text-slate-700">
                            Barthel (0–100 · {tr('Tall ≥80', 'Corte ≥80')})
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={state.barthel ?? ''}
                              placeholder="NR"
                              onChange={(e) => setState((st) => ({ ...st, barthel: e.target.value === '' ? null : Number(e.target.value) || 0 }))}
                              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                          </label>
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
                              <label key={k} className="flex items-center gap-2 rounded border border-slate-200 bg-[#F8FAFC] p-2">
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
                      </div>
                    </SubAccordion>

                    {/* SubAccordion 3: Escales Opcionals / Evolutives */}
                    <SubAccordion
                      id="sub_cerv_3a_optional"
                      dataTestId="cervical-3a-optional"
                      title={tr('Escales Opcionals / Evolutives (informatives · no alteren el triatge)', 'Escalas Opcionales / Evolutivas (informativas · no alteran el triaje)')}
                      subtitle="painDETECT (-1..38) · NDI · DHI · TSK-11 · PSEQ · PCS · PSFS · HADS"
                      pill={
                        (ev.painDetect ? 1 : 0) + optionalPromsFilledCount > 0
                          ? `${(ev.painDetect ? 1 : 0) + optionalPromsFilledCount}/8`
                          : undefined
                      }
                      tone={ev.painDetect?.category === 'likely' ? 'warning' : optionalPromsFilledCount > 0 ? 'info' : 'default'}
                      isOpen={openSub === '3a_optional'}
                      onToggle={() => toggleSub('3a_optional')}
                    >
                      <div className="space-y-3">
                        <PainDetectCard
                          testIdPrefix="cervical-paindetect"
                          value={state.painDetect}
                          helpEntry={CERVICAL_HELP_CA && (isCa ? CERVICAL_HELP_CA.paindetect : CERVICAL_HELP_ES.paindetect)}
                          noteCa="Cribatge neuropàtic orientatiu (no altera el destí automàtic)."
                          noteEs="Cribado neuropático orientativo (no altera el destino automático)."
                          onChange={(next) => setState((st) => ({ ...st, painDetect: next }))}
                          onClear={() => setState((st) => ({ ...st, painDetect: EMPTY_PAINDETECT_FORM }))}
                          onOpenItems={() => {
                            setPatientModeTab('paindetect');
                            setPatientModeOpen(true);
                          }}
                          onPrintBlank={() => triggerPatientPrint('paindetect', false)}
                          onPrintFilled={() => triggerPatientPrint('paindetect', true)}
                        />
                        <OptionalScalesPanel
                          testIdPrefix="cervical-opt-scales"
                          scales={CERVICAL_OPTIONAL_SCALES}
                          values={Object.fromEntries(
                            Object.entries(state.optionalProms ?? {}).map(([k, v]) => [k, v === '' ? null : Number(v)])
                          )}
                          onChangeValue={(id, val) =>
                            setState((st) => ({
                              ...st,
                              optionalProms: {
                                ...(st.optionalProms ?? {}),
                                [id]: val === null || val === '' ? '' : String(val),
                              },
                            }))
                          }
                        />
                      </div>
                    </SubAccordion>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_3b"
                  code="3B"
                  title={tr('Codificació CIM i objectius pactats', 'Codificación CIM y objetivos pactados')}
                  subtitle={tr('Diagnòstic CIM-10 i objectiu compartit (SDM).', 'Diagnóstico CIM-10 y objetivo compartido (SDM).')}
                  isOpen={openSection === 'cerv_3b'}
                  onToggle={() => toggleSection('cerv_3b')}
                  status={s3bStatus}
                  badges={state.cim10 ? [state.cim10] : []}
                  helpTip={help('section_3b')}
                >
                  <div className="space-y-3 text-xs">
                    {(() => {
                      const selOpt = cervicalSchema.cim10_options.find((o) => o.code === state.cim10);
                      return (
                        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold text-[#003B5C]">
                              {tr('Codi CIM-10 principal', 'Código CIM-10 principal')}
                            </span>
                            {selOpt && (
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                                  selOpt.fisioapic_basic
                                    ? 'bg-emerald-100 text-[#15803D]'
                                    : 'bg-amber-100 text-amber-950'
                                }`}
                              >
                                {selOpt.fisioapic_basic
                                  ? tr('Cartera FisioAPiC', 'Cartera FisioAPiC')
                                  : tr('Fora de cartera bàsica', 'Fuera de cartera básica')}
                              </span>
                            )}
                          </div>
                          <select
                            value={state.cim10}
                            onChange={(e) => {
                              const code = e.target.value as '' | CervicalCim10;
                              setState((s) => ({ ...s, cim10: code, traumaS134: code === 'S13.4' ? true : s.traumaS134 }));
                            }}
                            className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#0066A1] focus:bg-white focus:outline-none"
                          >
                            <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                            {cervicalSchema.cim10_options.map((opt) => (
                              <option key={opt.code} value={opt.code}>
                                {tr(opt.label_ca, opt.label_es)}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })()}

                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <label className="block font-extrabold text-[#003B5C]">
                        {tr('Objectiu funcional pactat amb el pacient (SDM)', 'Objetivo funcional pactado con el paciente (SDM)')}
                        <input
                          type="text"
                          value={sdmGoal}
                          onChange={(e) => setSdmGoal(e.target.value)}
                          placeholder={tr(
                            'Ex.: treballar 4 h davant pantalla o conduir 45 min sense dolor limitant.',
                            'Ej.: trabajar 4 h frente a pantalla o conducir 45 min sin dolor limitante.'
                          )}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs font-normal text-slate-800 focus:border-[#0066A1] focus:bg-white focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="cerv_3c"
                  code="3C"
                  title={tr('Matriu CIF', 'Matriz CIF')}
                  subtitle={tr('Dominis b · s · d · e (tall ≥ .3).', 'Dominios b · s · d · e (corte ≥ .3).')}
                  isOpen={openSection === 'cerv_3c'}
                  onToggle={() => toggleSection('cerv_3c')}
                  status={s3cStatus}
                  badges={Object.values(cifDomains).some((v) => v !== 0) ? [tr(`d màx. .${maxD}`, `d máx. .${maxD}`)] : []}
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
                  title={tr('Prescriptor i PDF', 'Prescriptor y PDF')}
                  subtitle={tr('Taula 3, S02–S07 i submòduls.', 'Tabla 3, S02–S07 y submódulos.')}
                  isOpen={openSection === 'cerv_4a'}
                  onToggle={() => toggleSection('cerv_4a')}
                  status={s4aStatus}
                  badges={[...(state.selectedSessionId || ev.recommendedSessionId ? [activeSession.session_code] : []), ...(ev.taula3.total !== null ? [`T3 ${ev.taula3.total}/19`] : [])]}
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
                          {tr('Taula 3 CatSalut (6–19 pts)', 'Tabla 3 CatSalut (6–19 pts)')}: {ev.taula3.total ?? '—'}/19
                        </span>
                        <span className="rounded-full bg-[#E6F2FA] px-2.5 py-0.5 text-[10.5px] font-bold text-[#003B5C]">
                          {ev.taula3.band === null ? tr('Pendent (6 ítems)', 'Pendiente (6 ítems)') : ev.taula3.band === 'LOW' ? tr('7–10 Baixa', '7–10 Baja') : tr('11–19 Mitjana-Alta', '11–19 Media-Alta')}
                        </span>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {cervicalSchema.taula_3_catsalut.dimensions.map((dim) => {
                          const key = dim.key as keyof Taula3Input;
                          return (
                            <label key={dim.key} className="text-[11px] font-semibold text-slate-700">
                              {tr(dim.label_ca, dim.label_es)}
                              <select
                                value={state.taula3[key] ?? ''}
                                onChange={(e) =>
                                  setState((s) => ({
                                    ...s,
                                    taula3: { ...s.taula3, [key]: e.target.value === '' ? null : (Number(e.target.value) as 1 | 2 | 3 | 4) },
                                  }))
                                }
                                className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]"
                              >
                                <option value="">{tr('No valorat', 'No valorado')}</option>{dim.options.map((opt) => (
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
                  title={tr('Factors modificables i xarxa de seguretat', 'Factores modificables y red de seguridad')}
                  subtitle={tr('Consells actius i senyals d’alarma.', 'Consejos activos y señales de alarma.')}
                  isOpen={openSection === 'cerv_4b'}
                  onToggle={() => toggleSection('cerv_4b')}
                  status={s4bStatus}
                  badges={ev.trafficLight ? [ev.trafficLight.color] : []}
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
                        <span>{tr('Semàfor de càrrega 24–48 h', 'Semáforo de carga 24–48 h')}: {ev.trafficLight?.color ?? tr('Pendent', 'Pendiente')}</span>
                        {help('traffic_light_24h')}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <label className="font-semibold">
                          EVA {tr('durant exercici', 'durante ejercicio')}: {state.trafficLightInput.evaDuring ?? '—'}/10
                          <input
                            type="range"
                            min={0}
                            max={10}
                            value={state.trafficLightInput.evaDuring ?? 0}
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
                            checked={state.trafficLightInput.returnedToBaselineWithin24h === true}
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
                            checked={state.trafficLightInput.extraMorningStiffnessOrSwelling === true}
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
                        {ev.trafficLight ? (isCa ? ev.trafficLight.actionCa : ev.trafficLight.actionEs) : tr('Introduïu la resposta a l’exercici per calcular el semàfor.', 'Introduzca la respuesta al ejercicio para calcular el semáforo.')}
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
        /* ================= VISTA 2 — INFORME COMPLETO eCAP (MOLDE MAESTRO LUMBAR) ================= */
        (() => {
          const isInsufficient = ev.destination === 'INSUFFICIENT_DATA';
          const isUrgent = ev.destination === 'URGENCIES';
          const dateStr = new Date().toLocaleDateString(isCa ? 'ca-ES' : 'es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
          const profileStr = `${state.age !== null ? `${state.age}a` : tr('Edat N/V', 'Edad N/V')} · ${state.sex ? tr(state.sex === 'female' ? 'Dona' : state.sex === 'male' ? 'Home' : 'Altre', state.sex === 'female' ? 'Mujer' : state.sex === 'male' ? 'Hombre' : 'Otro') : tr('Sexe N/V', 'Sexo N/V')}`;
          const ecapCodeDisplay = isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente');

          const auditRows: ReportAuditRow[] = cutoffAudit.map((row) => ({
            id: row.id,
            dimension: row.dimension,
            patientValue: row.patientValue,
            verdictState: row.verdictState === 'PENDING' ? 'INSUFFICIENT_DATA' : (row.verdictState as ReportAuditRow['verdictState']),
            verdictLabel:
              row.verdictState === 'PASS_LOW'
                ? tr('Compleix baixa complexitat', 'Cumple baja complejidad')
                : row.verdictState === 'FAIL_LOW'
                  ? isUrgent && row.id === 'filter0'
                    ? tr('Alerta crítica / Urgent', 'Alerta crítica / Urgente')
                    : tr('No compleix baixa complexitat', 'No cumple baja complejidad')
                  : tr('Dades insuficients per valorar', 'Datos insuficientes para valorar'),
            isUrgent: isUrgent && row.id === 'filter0',
            onJump: () => jumpTo(row.jumpTier ?? 1, row.jumpCard),
          }));

          const thresholdRows: ReportThresholdRow[] = [
            { id: 't_f0', dimension: tr('Seguretat Filtre 0 (5D-3N / Mielop. Cook)', 'Seguridad Filtro 0 (5D-3N / Mielop. Cook)'), lowCutoff: tr('0 alertes · Cook ≤ 1/5', '0 alertas · Cook ≤ 1/5'), highCutoff: tr('≥ 1 bandera, 5D-3N o Cook ≥ 3/5 (Urgències / COT Pref.)', '≥ 1 bandera, 5D-3N o Cook ≥ 3/5 (Urgencias / COT Pref.)') },
            { id: 't_chr', dimension: tr('Cronologia i trauma S13.4', 'Cronología y trauma S13.4'), lowCutoff: tr('≥ 6 setm. · sense S13.4', '≥ 6 sem · sin S13.4'), highCutoff: tr('< 6 setm. (EAP) o fuetada S13.4 (fora FisioAPiC)', '< 6 sem (EAP) o latigazo S13.4 (fuera FisioAPiC)') },
            { id: 't_eva', dimension: 'EVA (0–10)', lowCutoff: 'EVA ≤ 6/10', highCutoff: 'EVA > 6/10 (SR)' },
            { id: 't_npq', dimension: 'NPQ (/36 o /32)', lowCutoff: tr('0–24% (.1) · 25–39% (.2 baixa)', '0–24% (.1) · 25–39% (.2 baja)'), highCutoff: tr('40–49% (frontera) · ≥ 50% (SR directe)', '40–49% (frontera) · ≥ 50% (SR directo)') },
            { id: 't_eq', dimension: 'EQ-5D-5L / EQ-VAS', lowCutoff: tr('Màx. 1–2 · VAS ≥ 60', 'Máx. 1–2 · VAS ≥ 60'), highCutoff: tr('Màx. ≥ 3 · VAS < 60', 'Máx. ≥ 3 · VAS < 60') },
            { id: 't_flr', dimension: tr('Prova del sòl i Barthel', 'Prueba de suelo y Barthel'), lowCutoff: tr('Autònom · Barthel ≥ 80', 'Autónomo · Barthel ≥ 80'), highCutoff: tr('No autònom o Barthel < 80', 'No autónomo o Barthel < 80') },
            { id: 't_wai', dimension: tr('Wainner / Radiculopatia / ASAS', 'Wainner / Radiculopatía / ASAS'), lowCutoff: tr('Wainner 0–2/4 · MRC 5/5 · ASAS < 3', 'Wainner 0–2/4 · MRC 5/5 · ASAS < 3'), highCutoff: tr('Wainner ≥ 3/4 · dèficit C5–T1 o ASAS ≥ 3–4 (Reuma)', 'Wainner ≥ 3/4 · déficit C5–T1 o ASAS ≥ 3–4 (Reuma)') },
            { id: 't_t3', dimension: tr('Taula 3 CatSalut (6–19 pts)', 'Tabla 3 CatSalut (6–19 pts)'), lowCutoff: tr('7–10 pts (Baixa complexitat)', '7–10 pts (Baja complejidad)'), highCutoff: tr('11–19 pts (Mitjana–Alta / SR)', '11–19 pts (Media–Alta / SR)') },
          ];

          const summaryCards: ReportSummaryCard[] = [];
          const p1Items: string[] = [];
          if (state.age !== null) p1Items.push(`${tr('Edat:', 'Edad:')} ${state.age} ${tr('anys', 'años')}`);
          if (state.durationWeeks !== null) p1Items.push(`${tr('Evolució:', 'Evolución:')} ${state.durationWeeks} ${tr('setm.', 'sem')}`);
          if (state.eva !== null) p1Items.push(`EVA: ${state.eva}/10`);
          if (state.traumaS134) p1Items.push('Trauma / fuetada S13.4');
          if (state.painLocation) {
            const locMap: Record<typeof state.painLocation, string> = {
              axial: tr('Axial / cervicalgia', 'Axial / cervicalgia'),
              scapular: tr('Escapular / dorsal alta', 'Escapular / dorsal alta'),
              radicular_arm: tr('Irradiat a braç / EESS', 'Irradiado a brazo / EESS'),
              cervicogenic_headache: tr('Cefalea cervicogènica (C2–C3)', 'Cefalea cervicogénica (C2–C3)'),
            };
            p1Items.push(`${tr('Localització:', 'Localización:')} ${locMap[state.painLocation] || state.painLocation}`);
          }
          if (p1Items.length) summaryCards.push({ id: '1a', title: tr('1A · Perfil, evolució i EVA', '1A · Perfil, evolución y EVA'), items: p1Items, onEdit: () => jumpTo(1, 'cerv_1a') });

          const p1bItems: string[] = [];
          if (filter0ReviewedNormal && !hasAnyFilter0Flag) p1bItems.push(tr('Filtre 0 revisat negatiu (5D-3N, mielopatia, C0–C2)', 'Filtro 0 revisado negativo (5D-3N, mielopatía, C0–C2)'));
          if (hasAnyFilter0Flag) p1bItems.push(tr('Alertes actives al Filtre 0', 'Alertas activas en Filtro 0'));
          if (ev.cookMyelopathy.count > 0) p1bItems.push(`Cook mielopatia: ${ev.cookMyelopathy.count}/5`);
          if (p1bItems.length) summaryCards.push({ id: '1b', title: tr('1B · Banderes vermelles', '1B · Banderas rojas'), items: p1bItems, onEdit: () => jumpTo(1, 'cerv_1b') });

          const p1cItems: string[] = [];
          if (state.aromRotationIpsiDeg !== null) p1cItems.push(`${tr('Rotació ipsi.:', 'Rotación ipsi.:')} ${state.aromRotationIpsiDeg}°`);
          if (state.mrcMin !== null) p1cItems.push(`MRC mín.: ${state.mrcMin}/5`);
          if (ev.wainner.positiveCount > 0 || cerv2bOk) p1cItems.push(`Wainner: ${ev.wainner.positiveCount}/4`);
          if (ev.asasCount > 0 || cerv2cOk) p1cItems.push(`ASAS/Braun: ${ev.asasCount}/7`);
          if (p1cItems.length) summaryCards.push({ id: '1c', title: tr('1C/2B · Exploració i Clústers', '1C/2B · Exploración y Clústeres'), items: p1cItems, onEdit: () => jumpTo(1, 'cerv_1c') });

          const p3Items: string[] = [];
          if (ev.npq.percent !== null) p3Items.push(`NPQ (${state.npqDrives ? '/36' : '/32'}): ${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore})`);
          if (ev.painDetect) p3Items.push(`painDETECT: ${ev.painDetect.total}/38 (${ev.painDetect.category})`);
          if (state.eq5dMaxLevel !== null || state.eq5dVas !== null) p3Items.push(`EQ-5D ${tr('màx.', 'máx.')} ${state.eq5dMaxLevel ?? '—'} · VAS ${state.eq5dVas ?? '—'}/100`);
          if (state.barthel !== null) p3Items.push(`Barthel: ${state.barthel}/100`);
          if (sdmGoal.trim()) p3Items.push(`SDM: ${sdmGoal.trim()}`);
          if (p3Items.length) summaryCards.push({ id: '3a', title: tr('3A/3B · PROMs i objectius', '3A/3B · PROMs y objetivos'), items: p3Items, onEdit: () => jumpTo(3, 'cerv_3a') });

          const cifItems: ReportCifItem[] = [
            { code: 'b280', value: cifDomains.bPain, name: tr('Dolor cervical', 'Dolor cervical'), affects: tr('Tolerància postural i descans', 'Tolerancia postural y descanso') },
            { code: 'b710', value: cifDomains.bMobility, name: tr('Mobilitat cervical', 'Movilidad cervical'), affects: tr('Gir cervical i conducció', 'Giro cervical y conducción') },
            { code: 'b134', value: cifDomains.bSleep, name: tr('Son', 'Sueño'), affects: tr('Descans nocturn reparador', 'Descanso nocturno reparador') },
            { code: 's7600', value: cifDomains.sCervical, name: tr('Columna cervical', 'Columna cervical'), affects: tr('Estructura axial / radicular', 'Estructura axial / radicular') },
            { code: 'd850', value: cifDomains.dWorkAvd, name: tr('Feina i AVD', 'Trabajo y AVD'), affects: tr('Jornada laboral i autocura', 'Jornada laboral y autocuidado'), isAct: true },
            { code: 'd430', value: cifDomains.dCarryLift, name: tr('Aixecar / carregar pes', 'Levantar / cargar peso'), affects: tr('Manipulació de càrregues', 'Manipulación de cargas'), isAct: true },
            { code: 'd475', value: cifDomains.dDrivingRead, name: tr('Conduir / llegir', 'Conducir / leer'), affects: tr('Pantalla, lectura i retrovisors', 'Pantalla, lectura y retrovisores'), isAct: true },
          ]
            .filter((x) => x.value > 0)
            .map((x) => ({
              code: x.code,
              formattedCodeValue: `${x.code}.${x.value}`,
              name: x.name,
              qualifierLabel: getCifLabel(x.value, isCa),
              affects: x.affects,
              severityTone: x.value >= 3 ? 'severe' : x.value === 2 ? 'moderate' : 'mild',
              breaksLowComplexity: !!x.isAct && x.value >= 3,
            }));

          const serviceLabel = isInsufficient ? tr('Pendent', 'Pendiente') : ecapCodeDisplay;
          const reqSummary = isInsufficient
            ? tr('Completeu evolució, banderes vermelles (1B) i EVA per obtenir els requisits del destí.', 'Complete evolución, banderas rojas (1B) y EVA para obtener los requisitos del destino.')
            : ev.destination === 'FISIOAPIC'
              ? tr('Checklist 9E CONS / FIS01 sense imatge prèvia (Choosing Wisely).', 'Checklist 9E CONS / FIS01 sin imagen previa (Choosing Wisely).')
              : tr('Checklist OC AD00001 / Destí AE amb justificació clínica completa.', 'Checklist OC AD00001 / Destino AE con justificación clínica completa.');
          const reqItems = isInsufficient
            ? []
            : ev.destination === 'FISIOAPIC'
              ? [
                  tr('CIM-10 M54.2 registrat sense traumatisme responsable (S13.4)', 'CIM-10 M54.2 registrado sin traumatismo responsable (S13.4)'),
                  tr('EVA ≤ 6/10 i NPQ < 40% registrats', 'EVA ≤ 6/10 y NPQ < 40% registrados'),
                  tr('EQ-5D-5L, prova de sòl autònoma i Barthel ≥ 80', 'EQ-5D-5L, prueba de suelo autónoma y Barthel ≥ 80'),
                  tr('Grup MEA[P] assignat sense prova d’imatge prèvia', 'Grupo MEA[P] asignado sin prueba de imagen previa'),
                ]
              : [
                  tr('CIM-10 i exclusió explícita de banderes vermelles / 5D-3N / mielopatia', 'CIM-10 y exclusión explícita de banderas rojas / 5D-3N / mielopatía'),
                  tr('Cronologia + EVA + exploració neurològica C5–T1 / via llarga', 'Cronología + EVA + exploración neurológica C5–T1 / vía larga'),
                  tr('Desglossament CIF, NPQ, EQ-5D-5L, prova de sòl i Barthel', 'Desglose CIF, NPQ, EQ-5D-5L, prueba de suelo y Barthel'),
                  isCa ? ev.imagingAdvice.labelCa : ev.imagingAdvice.labelEs,
                ];

          const planRecs = isInsufficient
            ? []
            : [
                ...(ev.activeRadiculopathy
                  ? [{
                      id: 'thoomes',
                      title: tr('Submòdul Radiculopatia (Thoomes)', 'Submódulo Radiculopatía (Thoomes)'),
                      body: tr('Sliders suaus, descàrrega i analogia de les brases. Bloqueig: NO HVLA cervical, NO tracció axial mecànica, NO basar maneig en kinesiotape/punció seca.', 'Sliders suaves, descarga y analogía de las brasas. Bloqueo: NO HVLA cervical, NO tracción axial mecánica, NO basar manejo en kinesiotape/punción seca.'),
                    }]
                  : []),
                ...(state.cervicogenicDizzinessActive
                  ? [{
                      id: 'vor',
                      title: tr('Submòdul Mareig Cervicogènic (VOR)', 'Submódulo Mareo Cervicogénico (VOR)'),
                      body: tr(cervicalSchema.submodules.cervicogenic_dizziness.stop_alert_ca, cervicalSchema.submodules.cervicogenic_dizziness.stop_alert_es),
                    }]
                  : []),
                {
                  id: 'crisis',
                  title: tr('Pauta de crisi («botó de volum»)', 'Pauta de crisis («botón de volumen»)'),
                  body: tr(cervicalSchema.hybrid_model_3_pillars.crisis_protocol_ca, cervicalSchema.hybrid_model_3_pillars.crisis_protocol_es),
                },
              ];

          return (
            <ReportViewShell
              title={tr('Informe Clínic eCAP — Columna Cervical v1.0.0', 'Informe Clínico eCAP — Columna Cervical v1.0.0')}
              subtitle={isInsufficient ? tr('Pendent de valorar', 'Pendiente de valorar') : `${tr(ev.titleCa, ev.titleEs)} · ${ecapCodeDisplay}`}
              onBackToSheet={() => {
                setViewMode('sheet');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              ecapText={fullEcapText}
              onPrintClinicalReport={() => window.print()}
              onPrintPatientSheet={() => void handleGeneratePdf()}
              patientSheetLabel={tr('Imprimir Full / PDF Pacient', 'Imprimir Hoja / PDF Paciente')}
              printBanner={
                <ReportPrintBanner
                  title={tr('Informe Clínic de Cribratge — Columna Cervical', 'Informe Clínico de Cribado — Columna Cervical')}
                  version="1.0.0"
                  dateText={dateStr}
                  profileText={profileStr}
                />
              }
            >
              {pdfNotice && (
                <div className="no-print rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3.5 py-2 text-xs text-[#003B5C]">
                  {pdfNotice}
                </div>
              )}

              <ReportVerdictBanner
                verdictLabel={isInsufficient ? tr('Dades insuficients — introduïu evolució, banderes vermelles i EVA', 'Datos insuficientes — introduzca evolución, banderas rojas y EVA') : tr(ev.titleCa, ev.titleEs)}
                verdictColor={visuals.color}
                isInsufficientData={isInsufficient}
                isUrgent={isUrgent}
                trajectoryBadge={ev.apPattern ? `${tr('Quadre', 'Cuadro')} ${ev.apPattern}` : null}
                extraBadges={[
                  ...(ev.nptfGrade ? [`NPTF ${ev.nptfGrade}`] : []),
                  ...(ev.cookMyelopathy.highSuspicion ? [`Cook ${ev.cookMyelopathy.count}/5`] : []),
                  ...(ev.manipulationContraindicated ? ['NO HVLA'] : []),
                ]}
                ecapCode={isInsufficient ? null : ecapCodeDisplay}
                scoreBand={ev.taula3.total !== null ? `T3: ${ev.taula3.total}/19` : tr('Sense estratificar', 'Sin estratificar')}
                destinationText={isInsufficient ? tr('Completar mòduls clínics per calcular complexitat i circuit', 'Completar módulos clínicos para calcular complejidad y circuito') : tr(ev.imagingAdvice.labelCa, ev.imagingAdvice.labelEs)}
                rationaleItems={isInsufficient ? [] : (isCa ? ev.reasonsCa : ev.reasonsEs)}
                principleNote={tr(
                  'Algoritme estratificat ICS · APiC / CatSalut amb Filtre 0 (5D-3N, mielopatia Cook, C0–C2), Wainner, NPQ (/36 o /32) i Taula 3 (6–19 pts).',
                  'Algoritmo estratificado ICS · APiC / CatSalut con Filtro 0 (5D-3N, mielopatía Cook, C0–C2), Wainner, NPQ (/36 o /32) y Tabla 3 (6–19 pts).'
                )}
                topAlerts={
                  ev.manipulationContraindicated ? (
                    <div className="flex items-start gap-2.5 rounded-xl border-2 border-red-300 bg-red-50 p-3.5 text-xs font-extrabold text-red-900">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                      <span>
                        {tr(
                          'CONTRAINDICACIÓ ABSOLUTA DE MANIPULACIÓ CERVICAL (5D-3N / mielopatia / inestabilitat C0–C2).',
                          'CONTRAINDICACIÓN ABSOLUTA DE MANIPULACIÓN CERVICAL (5D-3N / mielopatía / inestabilidad C0–C2).'
                        )}
                      </span>
                    </div>
                  ) : null
                }
              >
                <ReportBaremsAudit rows={auditRows} thresholds={thresholdRows} />
              </ReportVerdictBanner>

              <ReportSectionCard
                title={tr('2. Resum de Dades Registrades i Perfil Funcional CIF Decodificat', '2. Resumen de Datos Registrados y Perfil Funcional CIF Decodificado')}
                icon="summary"
                rightSlot={
                  <span className="rounded-lg bg-[#E6F2FA] px-2.5 py-1 font-mono text-xs font-bold text-[#0066A1]">
                    CIM-10: {state.cim10 || '—'}
                  </span>
                }
              >
                <ReportKeyValueGrid cards={summaryCards} />
                <ReportCifBlock
                  items={cifItems}
                  onAutoFill={handleAutoFillCif}
                  onAdjust={() => jumpTo(3, 'cerv_3c')}
                />
              </ReportSectionCard>

              <ReportChecklistCard
                serviceLabel={serviceLabel}
                summaryText={reqSummary}
                items={reqItems}
                checkedMap={reportChecklist}
                onToggleItem={(idx) => setReportChecklist((prev) => ({ ...prev, [idx]: !prev[idx] }))}
              >
                {!isInsufficient && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
                    <strong>Choosing Wisely:</strong> {isCa ? ev.imagingAdvice.detailCa : ev.imagingAdvice.detailEs}
                  </div>
                )}
              </ReportChecklistCard>

              <ReportPlanSafetyCard
                recommendations={planRecs}
                naturalHistoryTitle={tr(cervicalEducation.naturalHistory.title.ca, cervicalEducation.naturalHistory.title.es)}
                naturalHistoryBody={
                  <ul className="list-disc space-y-1 pl-4">
                    {cervicalEducation.naturalHistory.points.map((pt, i) => (
                      <li key={i}>{tr(pt.ca, pt.es)}</li>
                    ))}
                  </ul>
                }
                safetyNetText={
                  tr(
                    'Reconsultar urgentment si apareixen mareig amb visió doble, dificultat per parlar o empassar, caigudes sobtades (5D-3N), torpesa fina a les mans, inestabilitat en caminar, alteració d’esfínters, febre o pèrdua de força progressiva.',
                    'Reconsultar urgentemente si aparecen mareo con visión doble, dificultad para hablar o tragar, caídas súbitas (5D-3N), torpeza fina en las manos, inestabilidad al caminar, alteración de esfínteres, fiebre o pérdida de fuerza progresiva.'
                  )
                }
              >
                {!isInsufficient && !ev.blockedImmediately && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3.5 text-xs">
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
                      className="no-print inline-flex items-center gap-1.5 rounded-xl bg-[#0066A1] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#003B5C] disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF {activeSession.session_code}</span>
                    </button>
                  </div>
                )}
                {ev.blockedImmediately && (
                  <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-900">
                    {tr('Derivació urgent/preferent activa: no lliurar pauta d’exercicis fins a la valoració especialitzada.', 'Derivación urgente/preferente activa: no entregar pauta de ejercicios hasta la valoración especializada.')}
                  </div>
                )}
              </ReportPlanSafetyCard>

              <ReportEcapPreview
                preTestId="cervical-report-ecap-pre"
                ecapText={liveMeapText}
                formats={[
                  { id: 'minims', label: tr('Resum Ràpid', 'Resumen Rápido') },
                  { id: 'full', label: tr('Informe Complet', 'Informe Completo') },
                  { id: 'volant', label: tr('Volant 7 Dades', 'Volante 7 Datos') },
                ]}
                activeFormat={meapFormat}
                onChangeFormat={(f) => setMeapFormat(f as 'minims' | 'full' | 'volant')}
                outputLang={meapOutputLang}
                onChangeOutputLang={(l) => setMeapOutputLang(l)}
                onPrintClinicalReport={() => window.print()}
              />
            </ReportViewShell>
          );
        })()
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

      {/* Modal Mode Pacient unificado (touch ≥ 44 px, Escape, sincronizado, sin RGPD) */}
      <PatientModeShell
        open={patientModeOpen}
        testId="cervical-patient-mode-modal"
        title={tr('Mode Pacient · Qüestionaris de Columna Cervical', 'Modo Paciente · Cuestionarios de Columna Cervical')}
        subtitle={tr('Lectura còmoda per a pacient · Càlcul automàtic i impressió individual en A4', 'Lectura cómoda para paciente · Cálculo automático e impresión individual en A4')}
        tabs={[
          { id: 'npq', label: 'NPQ', scoreBadge: ev.npq.percent !== null ? `${ev.npq.percent}%` : `${state.npqItems.slice(0, state.npqDrives ? 9 : 8).filter((v) => v !== null).length}/${state.npqDrives ? 9 : 8}` },
          { id: 'paindetect', label: 'painDETECT', scoreBadge: ev.painDetect ? `${ev.painDetect.total}/38` : 'NR' },
          { id: 'eq5d', label: 'EuroQoL-5D', scoreBadge: state.eq5dVas !== null ? `VAS ${state.eq5dVas}` : `${Object.keys(state.eq5dDimensions ?? {}).length}/5` },
        ]}
        activeTab={patientModeTab}
        onSelectTab={(id) => setPatientModeTab(id as 'npq' | 'paindetect' | 'eq5d')}
        onClose={() => setPatientModeOpen(false)}
        onPrintBlank={() => triggerPatientPrint(patientModeTab, false)}
        onPrintFilled={() => triggerPatientPrint(patientModeTab, true)}
        footerText={
          patientModeTab === 'npq'
            ? `NPQ: ${ev.npq.rawScore ?? '—'}/${ev.npq.maxScore} (${ev.npq.percent ?? '—'}%)`
            : patientModeTab === 'paindetect'
              ? `painDETECT: ${ev.painDetect?.total ?? '—'}/38`
              : `EQ-VAS: ${state.eq5dVas ?? '—'}/100`
        }
      >
        <div className="space-y-4 text-sm">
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
                  <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-3.5">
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
                              ? 'border-[#0D9488] bg-[#0D9488] text-white'
                              : 'border-slate-300 bg-[#F8FAFC] text-slate-700'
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
                  <div key={it.id} className="rounded-xl border border-slate-200 bg-white p-3.5">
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
                              : 'border-slate-300 bg-[#F8FAFC] text-slate-700'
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
            <SharedEq5dCard
              touchMode
              testIdPrefix="cervical-modal-eq5d"
              dimensions={state.eq5dDimensions ?? {}}
              vas={state.eq5dVas}
              fallbackMaxLevel={state.eq5dMaxLevel}
              onChangeDimensions={(next) => {
                const vals = Object.values(next).filter((v): v is number => typeof v === 'number' && v >= 1 && v <= 5);
                setState((st) => ({
                  ...st,
                  eq5dDimensions: next,
                  eq5dMaxLevel: vals.length > 0 ? (Math.max(...vals) as 1 | 2 | 3 | 4 | 5) : null,
                }));
              }}
              onChangeVas={(vas) => setState((st) => ({ ...st, eq5dVas: vas }))}
              onClear={() => setState((st) => ({ ...st, eq5dDimensions: {}, eq5dMaxLevel: null, eq5dVas: null }))}
            />
          )}
        </div>
      </PatientModeShell>
    </div>

    {/* Hoja imprimible A4 para el paciente */}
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
                  NPQ Total: {ev.npq.rawScore ?? '—'}/{ev.npq.maxScore} ({ev.npq.percent ?? '—'}%)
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
                <div className="pt-2 font-extrabold text-[#003B5C]">painDETECT: {ev.painDetect?.total ?? '—'}/38</div>
              )}
            </div>
          )}
          {patientPrintJob.scale === 'eq5d' && (
            <div className="space-y-2">
              {EQ5D_DIMENSIONS.map((d) => {
                const v = state.eq5dDimensions?.[d.canonicalKey];
                return (
                  <div key={d.canonicalKey} className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <span>{tr(d.labelCa, d.labelEs)}</span>
                    <span className="font-mono font-bold">
                      {patientPrintJob.filled ? `[ ${v ?? ' '} ]` : '[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]'}
                    </span>
                  </div>
                );
              })}
              <div className="pt-1 font-extrabold text-[#003B5C]">
                {tr('Estat de salut avui EQ-VAS (0–100):', 'Estado de salud hoy EQ-VAS (0–100):')} {patientPrintJob.filled ? (state.eq5dVas ?? '____') : '____'}
              </div>
            </div>
          )}
        </div>
      </div>
    )}
    </>
  );
};

export default CervicalModule;
