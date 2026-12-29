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
  EMPTY_PAINDETECT_FORM,
  EQ5D_DIMENSIONS,
  EvaSliderCard,
  ExpressCifFilter1D,
  GuideDrawer,
  HelpPopover,
  LiveSummarySidebar,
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

const EEII_SPECIFIC_FLAGS: ReadonlyArray<{
  id: string;
  badgeCa: string;
  badgeEs: string;
  badgeCls: string;
  ca: string;
  es: string;
}> = [
  { id: 'bone_on_bone', badgeCa: 'GROGA', badgeEs: 'AMARILLA', badgeCls: 'bg-amber-100 text-amber-900', ca: 'Creença «os amb os / desgast irreversible per caminar o exercitar»', es: 'Creencia «hueso con hueso / desgaste irreversible por caminar o ejercitar»' },
  { id: 'crepitus_anxiety', badgeCa: 'GROGA', badgeEs: 'AMARILLA', badgeCls: 'bg-amber-100 text-amber-900', ca: 'Ansietat / catastrofisme davant crepitació o espetecs articulars', es: 'Ansiedad / catastrofismo ante crepitación o chasquidos articulares' },
  { id: 'fear_flex_stairs', badgeCa: 'GROGA', badgeEs: 'AMARILLA', badgeCls: 'bg-amber-100 text-amber-900', ca: 'Por a flexionar el genoll, ajupir-se o baixar escales', es: 'Miedo a flexionar la rodilla, agacharse o bajar escaleras' },
  { id: 'brace_rest_dep', badgeCa: 'TARONJA', badgeEs: 'NARANJA', badgeCls: 'bg-orange-100 text-orange-900', ca: 'Dependència de genolleres, bastó preventiu o repòs absolut', es: 'Dependencia de rodilleras, bastón preventivo o reposo absoluto' },
  { id: 'identity_loss', badgeCa: 'BLAVA', badgeEs: 'AZUL', badgeCls: 'bg-sky-100 text-[#003B5C]', ca: 'Pèrdua d’identitat esportiva / social o barreres laborals en bipedestació', es: 'Pérdida de identidad deportiva / social o barreras laborales en bipedestación' },
  { id: 'pink_active_hope', badgeCa: 'ROSA', badgeEs: 'ROSA', badgeCls: 'bg-pink-100 text-pink-900', ca: 'Capacitat conservada, motivació i expectatives positives d’exercici', es: 'Capacidad conservada, motivación y expectativas positivas de ejercicio' },
  { id: 'pink_support', badgeCa: 'ROSA', badgeEs: 'ROSA', badgeCls: 'bg-pink-100 text-pink-900', ca: 'Bon suport familiar / comunitari i disposició a caminar o pedalar', es: 'Buen apoyo familiar / comunitario y disposición a caminar o pedalear' },
];

const EEII_OPTIONAL_SCALES: ReadonlyArray<OptionalScaleDef> = [
  // Rodilla
  { id: 'koos', label: 'KOOS-12 (0–100)', group: 'knee', isText: true, placeholderCa: 'Ex.: 62/100 (millor = 100)', placeholderEs: 'Ej.: 62/100 (mejor = 100)', cutoffCa: '0 pitjor · 100 millor funció de genoll', cutoffEs: '0 peor · 100 mejor función de rodilla', mcidCa: 'MCID: ~11 pts', mcidEs: 'MCID: ~11 pts' },
  { id: 'akpsKujala', label: 'AKPS / Kujala (0–100)', group: 'knee', isText: true, placeholderCa: 'Ex.: 74/100 (DFP)', placeholderEs: 'Ej.: 74/100 (DFP)', cutoffCa: 'Major = millor funció femoropatel·lar', cutoffEs: 'Mayor = mejor función femoropatelar', mcidCa: 'MCID: 8–10 pts', mcidEs: 'MCID: 8–10 pts' },
  { id: 'visaP', label: 'VISA-P (0–100)', group: 'knee', isText: true, placeholderCa: 'Ex.: 68/100 (tendó rotulià)', placeholderEs: 'Ej.: 68/100 (tendón rotuliano)', cutoffCa: '<80 compatible amb tendinopatia rotuliana activa', cutoffEs: '<80 compatible con tendinopatía rotuliana activa', mcidCa: 'MCID: ~13 pts', mcidEs: 'MCID: ~13 pts' },
  { id: 'ikdcLysholm', label: 'IKDC / Lysholm (0–100)', group: 'knee', isText: true, placeholderCa: 'Ex.: IKDC 70/100', placeholderEs: 'Ej.: IKDC 70/100', cutoffCa: 'Major = millor estabilitat / funció lligamentosa', cutoffEs: 'Mayor = mejor estabilidad / función ligamentosa', mcidCa: 'MCID: ~11.5 pts', mcidEs: 'MCID: ~11.5 pts' },
  { id: 'oarsiCoreSet', label: 'Core Set OARSI (30s-CST, 40m-FPWT, SCT)', group: 'knee', isText: true, placeholderCa: 'Ex.: 30s-CST 12 rep · 40m 28 s · SCT 14 s', placeholderEs: 'Ej.: 30s-CST 12 rep · 40m 28 s · SCT 14 s', cutoffCa: 'Bateria funcional objectiva d’artrosi', cutoffEs: 'Batería funcional objetiva de artrosis', mcidCa: 'MCID CST: +2–3 rep', mcidEs: 'MCID CST: +2–3 rep' },
  // Cadera
  { id: 'hoos', label: 'HOOS-12 (0–100)', group: 'hip', isText: true, placeholderCa: 'Ex.: 64/100 (millor = 100)', placeholderEs: 'Ej.: 64/100 (mejor = 100)', cutoffCa: '0 pitjor · 100 millor funció de maluc', cutoffEs: '0 peor · 100 mejor función de cadera', mcidCa: 'MCID: ~11 pts', mcidEs: 'MCID: ~11 pts' },
  { id: 'ihot12', label: 'iHOT-12 (0–100)', group: 'hip', isText: true, placeholderCa: 'Ex.: 58/100 (FAI / jove actiu)', placeholderEs: 'Ej.: 58/100 (FAI / joven activo)', cutoffCa: 'Major = millor qualitat de vida maluc', cutoffEs: 'Mayor = mejor calidad de vida cadera', mcidCa: 'MCID: ~13 pts', mcidEs: 'MCID: ~13 pts' },
  { id: 'visaG', label: 'VISA-G (0–100)', group: 'hip', isText: true, placeholderCa: 'Ex.: 65/100 (GTPS)', placeholderEs: 'Ej.: 65/100 (GTPS)', cutoffCa: 'Severitat tendinopatia glútia (GTPS)', cutoffEs: 'Severidad tendinopatía glútea (GTPS)', mcidCa: 'MCID: ~10–15 pts', mcidEs: 'MCID: ~10–15 pts' },
  { id: 'copenhagen', label: 'Copenhagen (HAGOS / Squeeze 0–10)', group: 'hip', isText: true, placeholderCa: 'Ex.: Squeeze 2/10 (verd)', placeholderEs: 'Ej.: Squeeze 2/10 (verde)', cutoffCa: '0–2 verd · 3–5 ambre · >6 vermell', cutoffEs: '0–2 verde · 3–5 ámbar · >6 rojo' },
  // Comunes
  { id: 'tsk11', label: 'TSK-11 (Kinesiofòbia, 11–44)', group: 'common', isText: true, placeholderCa: 'Ex.: 22/44', placeholderEs: 'Ej.: 22/44', cutoffCa: '≥27 kinesiofòbia elevada', cutoffEs: '≥27 kinesiofobia elevada', mcidCa: 'MCID: 4 pts', mcidEs: 'MCID: 4 pts' },
  { id: 'pseq', label: 'PSEQ (Autoeficàcia, 0–60)', group: 'common', isText: true, placeholderCa: 'Ex.: 46/60', placeholderEs: 'Ej.: 46/60', cutoffCa: '<30 baixa autoeficàcia', cutoffEs: '<30 baja autoeficacia', mcidCa: 'MCID: 5.5–8.5 pts', mcidEs: 'MCID: 5.5–8.5 pts' },
  { id: 'pcs', label: 'PCS (Catastrofisme, 0–52)', group: 'common', isText: true, placeholderCa: 'Ex.: 18/52', placeholderEs: 'Ej.: 18/52', cutoffCa: '≥30 catastrofisme rellevant', cutoffEs: '≥30 catastrofismo relevante', mcidCa: 'MCID: 6–10 pts', mcidEs: 'MCID: 6–10 pts' },
  { id: 'psfs', label: 'PSFS (Funció específica, 0–10)', group: 'common', isText: true, placeholderCa: 'Ex.: 5.5/10', placeholderEs: 'Ej.: 5.5/10', cutoffCa: 'Major = millor funció en tasques pactades', cutoffEs: 'Mayor = mejor función en tareas pactadas', mcidCa: 'MCID: 2 pts', mcidEs: 'MCID: 2 pts' },
  { id: 'hads', label: 'HADS (Ansietat / Depressió, 0–42)', group: 'common', isText: true, placeholderCa: 'Ex.: A 6 / D 4', placeholderEs: 'Ej.: A 6 / D 4', cutoffCa: '≥8 cas possible / subescala · ≥11 probable', cutoffEs: '≥8 caso posible / subescala · ≥11 probable' },
];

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
  bPain: 0,
  bMobility: 0,
  bStrength: 0,
  sJoint: 0,
  dWalking: 0,
  dStairs: 0,
  dAvdWork: 0,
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

const DEFAULT_DEMO_SDM_CA = 'Caminar 30–40 min i pujar escales sense brot posterior > 24 h.';
const DEFAULT_DEMO_SDM_ES = 'Caminar 30–40 min y subir escaleras sin brote posterior > 24 h.';

type EeiiDdxCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
interface EeiiDdxDef { code: EeiiDdxCode; titleCa: string; titleEs: string; clueCa: string; clueEs: string; guideId?: string; }

const EEII_KNEE_DDX_ITEMS: EeiiDdxDef[] = [
  { code: 'A', titleCa: 'A. Cara anterior (extra-DFP)', titleEs: 'A. Cara anterior (extra-DFP)', clueCa: 'Tendinopatia rotuliana (Royal London, SLDS 25°), coixinet de Hoffa (Hoefus), bursitis prerrotuliana, Osgood-Schlatter / Sinding-Larsen-Johansson i inestabilitat rotuliana (Moving Patellar Apprehension).', clueEs: 'Tendinopatía rotuliana (Royal London, SLDS 25°), almohadilla de Hoffa (Hoefus), bursitis prerrotuliana, Osgood-Schlatter / Sinding-Larsen-Johansson e inestabilidad rotuliana (Moving Patellar Apprehension).', guideId: 'eeii_tr_meniscus' },
  { code: 'B', titleCa: 'B. Cara medial', titleEs: 'B. Cara medial', clueCa: "Menisc intern (interlínia, Thessaly limitat aïllat, Clúster Lowery), esquinç LCM (Kastelein: dolor LR+ 4.8 / laxitud LR+ 6.4) i bursitis anserina (pota d'ànec).", clueEs: 'Menisco interno (interlínea, Thessaly limitado aislado, Clúster Lowery), esguince LCM (Kastelein: dolor LR+ 4.8 / laxitud LR+ 6.4) y bursitis anserina (pata de ganso).', guideId: 'eeii_tr_meniscus' },
  { code: 'C', titleCa: 'C. Cara lateral', titleEs: 'C. Cara lateral', clueCa: 'Síndrome cintilla iliotibial / SBIT (compressió de Noble), menisc extern i esquinç LCL (estrès en var, Sn baixa 25%).', clueEs: 'Síndrome cintilla iliotibial / SBIT (compresión de Noble), menisco externo y esguince LCL (estrés en varo, Sn baja 25%).', guideId: 'eeii_knee_ligaments' },
  { code: 'D', titleCa: 'D. Cara posterior / buit popliti', titleEs: 'D. Cara posterior / hueco poplíteo', clueCa: 'Quist de Baker i tendinopatia isquiosural distal / popliti. Recordeu descartar TVP (Wells) al Filtre 1B si hi ha inflamació/edema de panxell.', clueEs: 'Quiste de Baker y tendinopatía isquiosural distal / poplíteo. Recuerde descartar TVP (Wells) en el Filtro 1B si hay inflamación/edema de pantorrilla.' },
  { code: 'E', titleCa: 'E. Mecanisme traumàtic / lligaments', titleEs: 'E. Mecanismo traumático / ligamentos', clueCa: 'LCA (pop + hemartros 2–4 h, Lachman, Pivot-Shift, avís biaix Lever Sign), menisc agut (vessament 12–24 h + bloqueig), LCP (Quad Active) i luxació ròtula. Recordeu Ottawa / fractura a 1B.', clueEs: 'LCA (pop + hemartros 2–4 h, Lachman, Pivot-Shift, aviso sesgo Lever Sign), menisco agudo (derrame 12–24 h + bloqueo), LCP (Quad Active) y luxación rótula. Recuerde Ottawa / fractura en 1B.', guideId: 'eeii_knee_ligaments' },
  { code: 'F', titleCa: 'F. Dolor referit (fora del genoll)', titleEs: 'F. Dolor referido (fuera de la rodilla)', clueCa: 'Patologia de maluc (OA / NAV amb genoll normal) i radiculopatia lumbar L3–L4 (formigueig cuixa anterior, força quàdriceps i ROT rotulià).', clueEs: 'Patología de cadera (OA / NAV con rodilla normal) y radiculopatía lumbar L3–L4 (hormigueo muslo anterior, fuerza cuádriceps y ROT rotuliano).', guideId: 'eeii_layering_concept' },
];

const EEII_HIP_DDX_ITEMS: EeiiDdxDef[] = [
  { code: 'A', titleCa: 'A. Pinçament Femoroacetabular / FAI (Warwick)', titleEs: 'A. Pinzamiento Femoroacetabular / FAI (Warwick)', clueCa: 'Tríada Warwick (símptomes/signe en C + signes + imatge). FADDIR (Sn 99%, Sp 5%: només descarta); FPAW (FAI/inestabilitat).', clueEs: 'Tríada Warwick (síntomas/signo en C + signos + imagen). FADDIR (Sn 99%, Sp 5%: solo descarta); FPAW (FAI/inestabilidad).', guideId: 'eeii_hip_fai_warwick' },
  { code: 'B', titleCa: 'B. Displàsia / Microinestabilitat', titleEs: 'B. Displasia / Microinestabilidad', clueCa: 'Cribatge Beighton + maniobres HEER (Sn 71%, Sp 85.1%) i AB-HEER (Sn 80.6%, Sp 89.4%; estudis únics, evidència moderada).', clueEs: 'Cribado Beighton + maniobras HEER (Sn 71%, Sp 85.1%) y AB-HEER (Sn 80.6%, Sp 89.4%; estudios únicos, evidencia moderada).', guideId: 'eeii_hip_fai_warwick' },
  { code: 'C', titleCa: 'C. Engonal / Aductors (Doha)', titleEs: 'C. Ingle / Aductores (Doha)', clueCa: 'Classificació de Doha (aductors, iliopsoes, inguinal, púbic). Utilitzeu el semàfor Copenhagen Squeeze (0–2 / 3–5 / >6).', clueEs: 'Clasificación de Doha (aductores, iliopsoas, inguinal, púbico). Utilice el semáforo Copenhagen Squeeze (0–2 / 3–5 / >6).', guideId: 'eeii_groin_copenhagen' },
  { code: 'D', titleCa: 'D. Tendinopatia proximal isquiosural / avulsió / pinçament isquiofemoral', titleEs: 'D. Tendinopatía proximal isquiosural / avulsión / pinzamiento isquiofemoral', clueCa: 'Progressió pont → RDL; descartar avulsió aguda, fractura d’estrès de branca isquiàtica, apofisitis i pinçament isquiofemoral.', clueEs: 'Progresión puente → RDL; descartar avulsión aguda, fractura de estrés de rama isquiática, apofisitis y pinzamiento isquiofemoral.', guideId: 'eeii_hamstring_dgp_fulcrum' },
  { code: 'E', titleCa: "E. Síndrome gluti profund (HCLK) i fractura d'estrès (Fulcrum)", titleEs: 'E. Síndrome glúteo profundo (HCLK) y fractura de estrés (Fulcrum)', clueCa: 'HCLK (Sn 100%, Sp 60%; evidència qüestionable) i Fulcrum Test (fractura d’estrès fèmur: Sn 88–93%, Sp 13–75%).', clueEs: 'HCLK (Sn 100%, Sp 60%; evidencia cuestionable) y Fulcrum Test (fractura de estrés fémur: Sn 88–93%, Sp 13–75%).', guideId: 'eeii_hamstring_dgp_fulcrum' },
  { code: 'F', titleCa: 'F. Dolor referit lumbar L4–S1 / sacroilíaca (Laslett)', titleEs: 'F. Dolor referido lumbar L4–S1 / sacroilíaca (Laslett)', clueCa: 'Dolor gluti o posterior de maluc: aplicar cribratge lumbar ràpid i clúster de Laslett (≥3/5).', clueEs: 'Dolor glúteo o posterior de cadera: aplicar cribado lumbar rápido y clúster de Laslett (≥3/5).', guideId: 'eeii_layering_concept' },
];

const EEII_RISK_FACTOR_BLOCKS: ReadonlyArray<{
  key: string;
  titleCa: string;
  titleEs: string;
  descCa: string;
  descEs: string;
}> = [
  { key: 'overweight', titleCa: '1. Sobrepès i obesitat', titleEs: '1. Sobrepeso y obesidad', descCa: 'Impacte mecànic (3–4× càrrega al genoll en caminar / més en escales) + impacte metabòlic (adipocitoquines). Molt influent a genoll, moderat a maluc.', descEs: 'Impacto mecánico (3–4× carga en rodilla al caminar / más en escaleras) + impacto metabólico (adipocitoquinas). Muy influyente en rodilla, moderado en cadera.' },
  { key: 'weakness', titleCa: '2. Debilitat muscular i estabilitat', titleEs: '2. Debilidad muscular y estabilidad', descCa: 'Genoll: quàdriceps i isquiosurals com a amortidors. Maluc: gluti mitjà, control pelvià i valg dinàmic.', descEs: 'Rodilla: cuádriceps e isquiosurales como amortiguadores. Cadera: glúteo medio, control pélvico y valgo dinámico.' },
  { key: 'load_balance', titleCa: '3. Sedentarisme vs. Sobrecàrrega / pics de càrrega', titleEs: '3. Sedentarismo vs. Sobrecarga / picos de carga', descCa: 'Inactivitat sense nutrició cíclica del cartílag vs. agenollar-se/ajupir-se/càrregues pesades o augments bruscos d’intensitat.', descEs: 'Inactividad sin nutrición cíclica del cartílago vs. arrodillarse/cuclillas/cargas pesadas o aumentos bruscos de intensidad.' },
  { key: 'biomechanics', titleCa: '4. Biomecànica, calçat i lesions prèvies', titleEs: '4. Biomecánica, calzado y lesiones previas', descCa: 'Taló alt / calçat gastat (DFP); rehabilitació incompleta d’esquinç/menisc/LCA; a maluc: compressió/adducció prolongada (GTPS).', descEs: 'Tacón alto / calzado desgastado (DFP); rehabilitación incompleta de esguince/menisco/LCA; en cadera: compresión/aducción prolongada (GTPS).' },
  { key: 'metabolic_lifestyle', titleCa: '5. Factors metabòlics i estil de vida', titleEs: '5. Factores metabólicos y estilo de vida', descCa: 'DM2 / síndrome metabòlica (inflamació de baix grau), tabaquisme (microcirculació), mal descans i estrès crònic.', descEs: 'DM2 / síndrome metabólico (inflamación de bajo grado), tabaquismo (microcirculación), mal descanso y estrés crónico.' },
];

const EEII_PHENOTYPE_OPTIONS: Array<{
  value: NonNullable<EeiiState['dominantPhenotype']>;
  ca: string;
  es: string;
}> = [
  { value: '', ca: 'No assignat', es: 'No asignado' },
  { value: 'OA', ca: 'OA — Artrosi (GLA:D / OARSI / PEAK)', es: 'OA — Artrosis (GLA:D / OARSI / PEAK)' },
  { value: 'DFP', ca: 'DFP — Dolor femoropatel·lar (JOSPT)', es: 'DFP — Dolor femoropatelar (JOSPT)' },
  { value: 'TR', ca: 'TR — Tendinopatia rotuliana (PTLE)', es: 'TR — Tendinopatía rotuliana (PTLE)' },
  { value: 'LMD', ca: 'LMD — Lesió meniscal degenerativa (ESSKA)', es: 'LMD — Lesión meniscal degenerativa (ESSKA)' },
  { value: 'GTPS', ca: 'GTPS — Síndrome dolor gran trocànter', es: 'GTPS — Síndrome dolor gran trocánter' },
  { value: 'FAI', ca: 'FAI — Pinçament femoroacetabular (EPIC)', es: 'FAI — Pinzamiento femoroacetabular (EPIC)' },
  { value: 'DOHA', ca: 'Doha — Engonal / aductors', es: 'Doha — Ingle / aductores' },
  { value: 'HAMSTRING', ca: 'Isquiosural — Tendinopatia proximal', es: 'Isquiosural — Tendinopatía proximal' },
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
  const sessionId = state.selectedSessionId ?? ev.recommendedSessionId ?? 'EEII_S02';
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
      text: `${isCa ? ev.titleCa : ev.titleEs} | CIM-10: ${state.cim10 || '—'} | WOMAC: ${ev.womac.answeredItems > 0 ? ev.womac.rawScore : '—'}/96 (${
        ev.womac.percent ?? 'NR'
      }%) | EVA: ${state.eva ?? '—'}/10`,
    },
    {
      title: isCa ? 'SEMAFOR 24-48 H' : 'SEMAFORO 24-48 H',
      text: ev.trafficLight ? (isCa ? ev.trafficLight.actionCa : ev.trafficLight.actionEs) : (isCa ? 'Pendent de valorar' : 'Pendiente de valorar'),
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
  if (ev.destination === 'INSUFFICIENT_DATA') {
    return [
      `[EEII v1.0.0 · ${formatJointMode(state.jointMode, isCa)}]`,
      isCa ? 'Pendent de valorar — introduïu evolució, banderes vermelles i EVA.' : 'Pendiente de valorar — introduzca evolución, banderas rojas y EVA.',
    ].join('\n');
  }
  const p2 = [
    ...(state.cim10 ? [`CIM-10: ${state.cim10}`] : []),
    formatJointMode(state.jointMode, isCa),
    ...(state.durationWeeks !== null ? [`${state.durationWeeks} ${isCa ? 'setm.' : 'sem'}`] : []),
    ...(state.eva !== null ? [`EVA ${state.eva}/10`] : []),
  ];
  const p3 = [
    ...(ev.womac.answeredItems > 0 ? [`WOMAC: ${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%)`] : []),
    `NICE: ${ev.niceNg226Met ? '+' : '-'}`,
    `Ottawa: ${ev.ottawaPositive ? '+' : '-'}`,
    ...(ev.taula3.total !== null ? [`T3: ${ev.taula3.total}/19`] : []),
  ];
  const lines = [
    `[EEII v1.0.0 · ${isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente')}] ${isCa ? ev.titleCa : ev.titleEs}`,
    p2.join(' | '),
    p3.join(' | '),
    `${isCa ? 'Imatge' : 'Imagen'}: ${ev.imagingBlockedRoutine ? (isCa ? 'No rutinària (CW)' : 'No rutinaria (CW)') : isCa ? 'Dirigida' : 'Dirigida'}${ev.bsa2026Status.required ? ` | BSA 2026: ${ev.bsa2026Status.complete ? 'OK' : 'PEND'}` : ''}.`,
  ];
  if (sdmGoal.trim()) lines.push(`SDM: ${sdmGoal.trim()}`);
  return lines.join('\n');
}

function buildVolant7(state: EeiiState, ev: EeiiEvaluation, lang: EeiiLang, sdmGoal: string): string {
  const isCa = lang === 'ca';
  if (ev.destination === 'INSUFFICIENT_DATA') {
    return [
      isCa ? 'VOLANT 7 DADES — EXTREM. INFERIOR (EEII · ICS)' : 'VOLANTE 7 DATOS — EXTREM. INFERIOR (EEII · ICS)',
      isCa ? 'Pendent de valorar' : 'Pendiente de valorar',
    ].join('\n');
  }
  const recId = state.selectedSessionId ?? ev.recommendedSessionId;
  const session = recId ? CANAL_SALUT_EEII_CATALOG.sessions.find((s) => s.level_id === recId) : undefined;
  return [
    isCa ? 'VOLANT 7 DADES — EXTREM. INFERIOR (EEII · ICS)' : 'VOLANTE 7 DATOS — EXTREM. INFERIOR (EEII · ICS)',
    `1. ${isCa ? 'Destí' : 'Destino'}: ${isCa ? ev.titleCa : ev.titleEs} [${isCa ? ev.ecapCode : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente')}]`,
    `2. CIM-10: ${state.cim10 || '—'} (${formatJointMode(state.jointMode, isCa)})`,
    `3. ${isCa ? 'Cronologia / EVA' : 'Cronología / EVA'}: ${state.durationWeeks ?? '—'} ${isCa ? 'setm.' : 'sem'} · EVA ${state.eva ?? '—'}/10`,
    `4. ${isCa ? 'Seguretat' : 'Seguridad'}: Red Flags=${ev.blockedImmediately ? 'Sí' : 'No'} · Ottawa=${ev.ottawaPositive ? '+' : '-'} · Wells=${ev.wellsPositive ? '+' : '-'}`,
    `5. ${isCa ? 'Escales' : 'Escalas'}: WOMAC ${ev.womac.rawScore ?? '—'}/96 (${ev.womac.percent ?? '—'}%) · EQ-VAS ${state.eq5dVas ?? '—'}/100 · Barthel ${state.barthel ?? '—'} · ${isCa ? 'Sòl' : 'Suelo'} ${state.floorTestAutonomous === null ? '—' : state.floorTestAutonomous ? 'Sí' : 'No'}`,
    `6. ${isCa ? 'Exploració' : 'Exploración'}: MRC ${state.mrcMin ?? '—'}/5 · ${isCa ? 'Genoll' : 'Rodilla'} ${state.kneeFlexionDeg ?? '—'}° · ${isCa ? 'Maluc' : 'Cadera'} ${state.hipFlexionDeg ?? '—'}° · ASAS ${state.asasCount}/5`,
    `7. ${isCa ? 'Pla' : 'Plan'}:${session ? ` Canal Salut ${session.session_code} (${session.file})` : ' Pendent'}${ev.bsa2026Status.required ? ` · BSA 2026: ${ev.bsa2026Status.complete ? 'OK' : 'PEND'}` : ''}${sdmGoal.trim() ? ` · SDM: ${sdmGoal.trim()}` : ''}`,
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
  const [reportChecklist, setReportChecklist] = React.useState<Record<number, boolean>>({});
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

  React.useEffect(() => {
    setMeapOutputLang(lang);
    if (activeDemoId) {
      const otherLang: EeiiLang = lang === 'ca' ? 'es' : 'ca';
      const otherDefaultSdm = otherLang === 'ca' ? DEFAULT_DEMO_SDM_CA : DEFAULT_DEMO_SDM_ES;
      const nextDefaultSdm = lang === 'ca' ? DEFAULT_DEMO_SDM_CA : DEFAULT_DEMO_SDM_ES;
      setSdmGoal((prev) => (prev === otherDefaultSdm ? nextDefaultSdm : prev));
      const demo = EEII_DEMO_CASES.find((d) => d.id === activeDemoId);
      if (demo) {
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

  const activeSessionId: EeiiSessionId = state.selectedSessionId ?? ev.recommendedSessionId ?? 'EEII_S02';
  const activeSession =
    CANAL_SALUT_EEII_CATALOG.sessions.find((s) => s.level_id === activeSessionId) ??
    CANAL_SALUT_EEII_CATALOG.sessions[0];
  const recommendedSession =
    (ev.recommendedSessionId
      ? CANAL_SALUT_EEII_CATALOG.sessions.find((s) => s.level_id === ev.recommendedSessionId)
      : undefined) ?? CANAL_SALUT_EEII_CATALOG.sessions[0];
  const sessionDiffersFromRecommended =
    state.selectedSessionId !== null &&
    ev.recommendedSessionId !== null &&
    state.selectedSessionId !== ev.recommendedSessionId;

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
    setSdmGoal(isCa ? DEFAULT_DEMO_SDM_CA : DEFAULT_DEMO_SDM_ES);
    setCifDomains({ ...INITIAL_CIF_DOMAINS, dWalking: nextState.cifActivitiesMax ?? 0 });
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
    setReportChecklist({});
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
    const painD: 0 | 1 | 2 | 3 | 4 = state.eva === null ? 0 : state.eva >= 8 ? 3 : state.eva >= 5 ? 2 : state.eva >= 2 ? 1 : 0;
    const actD: 0 | 1 | 2 | 3 | 4 = !ev.womac.isComplete ? 0 : ev.womac.rawScore >= 48 ? 3 : ev.womac.rawScore >= 24 ? 2 : 1;
    const mobD: 0 | 1 | 2 | 3 | 4 =
      (state.kneeFlexionDeg !== null && state.kneeFlexionDeg < 90) || (state.hipFlexionDeg !== null && state.hipFlexionDeg < 95)
        ? 3
        : state.kneeFlexionDeg !== null || state.hipFlexionDeg !== null
          ? 1
          : 0;
    setCifDomains({
      bPain: painD,
      bMobility: mobD,
      bStrength: state.mrcMin === null ? 0 : state.mrcMin <= 3 ? 3 : state.mrcMin === 4 ? 2 : 0,
      sJoint: state.hasOsteoarthritis ? 2 : 0,
      dWalking: actD,
      dStairs: actD,
      dAvdWork: actD,
      eEnvironment: yellowMythsCount >= 2 ? -2 : pinkFlagsCount >= 1 ? 2 : 0,
    });
    setState((prev) => ({
      ...prev,
      cifActivitiesMax: Math.max(actD, prev.cifActivitiesMax ?? 0) as 0 | 1 | 2 | 3 | 4,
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
    let base = buildEeiiEcapText(state, ev, meapOutputLang);
    const filledOpts = Object.entries(state.optionalProms ?? {})
      .filter(([, v]) => typeof v === 'string' && v.trim().length > 0)
      .map(([k, v]) => `${k} ${v}`);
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

  // Auditoría de 8 baremos (siempre PENDING en blanco)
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
      patientValue: state.durationWeeks !== null ? `${state.durationWeeks} ${tr('setm.', 'sem')} · T=${state.traumaMechanism ? 'Sí' : 'No'}` : tr('Pendent', 'Pendiente'),
      verdictState: state.exclusions.traumaAcuteOrSequelae ? 'FAIL_LOW' : state.durationWeeks === null ? 'PENDING' : state.durationWeeks >= 6 ? 'PASS_LOW' : 'PENDING',
      jumpTier: 1,
      jumpCard: 'eeii_1a',
    },
    {
      id: 'eva',
      dimension: tr('EVA (llindar ≤ 6)', 'EVA (umbral ≤ 6)'),
      patientValue: state.eva !== null ? `${state.eva}/10` : tr('No valorat', 'No valorado'),
      verdictState: state.eva === null ? 'PENDING' : state.eva > 6 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'eeii_1a',
    },
    {
      id: 'womac',
      dimension: 'WOMAC (0–96)',
      patientValue: ev.womac.answeredItems > 0 ? `${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%)` : tr('Pendent', 'Pendiente'),
      verdictState: !ev.womac.isComplete ? 'PENDING' : ev.womac.rawScore >= 36 ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 3,
      jumpCard: 'eeii_3a',
    },
    {
      id: 'eq5d',
      dimension: 'EQ-5D-5L / EQ-VAS',
      patientValue: state.eq5dMaxLevel !== null || state.eq5dVas !== null ? `${tr('Màx.', 'Máx.')} ${state.eq5dMaxLevel ?? '—'} · VAS ${state.eq5dVas ?? '—'}` : tr('Pendent', 'Pendiente'),
      verdictState: state.eq5dMaxLevel === null && state.eq5dVas === null ? 'PENDING' : (state.eq5dMaxLevel !== null && state.eq5dMaxLevel >= 3) || (state.eq5dVas !== null && state.eq5dVas < 60) ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 3,
      jumpCard: 'eeii_3a',
    },
    {
      id: 'floor_barthel',
      dimension: tr('Sòl / Barthel (≥ 80)', 'Suelo / Barthel (≥ 80)'),
      patientValue: state.floorTestAutonomous !== null || state.barthel !== null ? `${state.floorTestAutonomous === null ? '—' : state.floorTestAutonomous ? tr('Autònom', 'Autónomo') : tr('No autònom', 'No autónomo')} · B=${state.barthel ?? '—'}` : tr('Pendent', 'Pendiente'),
      verdictState: state.floorTestAutonomous === null && state.barthel === null ? 'PENDING' : state.floorTestAutonomous === false || (state.barthel !== null && state.barthel < 80) ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'eeii_1d',
    },
    {
      id: 'rom_mrc',
      dimension: tr('Flexió / MRC (5/5)', 'Flexión / MRC (5/5)'),
      patientValue: state.kneeFlexionDeg !== null || state.hipFlexionDeg !== null || state.mrcMin !== null ? `G=${state.kneeFlexionDeg ?? '—'}° · M=${state.hipFlexionDeg ?? '—'}° · MRC ${state.mrcMin ?? '—'}` : tr('Pendent', 'Pendiente'),
      verdictState:
        state.kneeFlexionDeg === null && state.hipFlexionDeg === null && state.mrcMin === null && !state.frankTrendelenburg
          ? 'PENDING'
          : (state.mrcMin !== null && state.mrcMin <= 4) ||
            (showKnee && state.kneeFlexionDeg !== null && state.kneeFlexionDeg < 90) ||
            (showHip && state.hipFlexionDeg !== null && state.hipFlexionDeg < 95) ||
            state.frankTrendelenburg
            ? 'FAIL_LOW'
            : 'PASS_LOW',
      jumpTier: 1,
      jumpCard: 'eeii_1c',
    },
    {
      id: 'taula3_bsa',
      dimension: ev.bsa2026Status.required ? tr('Taula 3 / BSA 2026', 'Tabla 3 / BSA 2026') : tr('Taula 3 CatSalut (6–19)', 'Tabla 3 CatSalut (6–19)'),
      patientValue: ev.taula3.total !== null
        ? ev.bsa2026Status.required
          ? `T3=${ev.taula3.total} · BSA ${ev.bsa2026Status.complete ? 'OK' : 'PEND'}`
          : `${ev.taula3.total}/19`
        : ev.bsa2026Status.required
          ? `BSA ${ev.bsa2026Status.complete ? 'OK' : 'PEND'}`
          : tr('Pendent', 'Pendiente'),
      verdictState: ev.taula3.total === null && !ev.bsa2026Status.required ? 'PENDING' : (ev.taula3.total !== null && ev.taula3.total >= 11) || (ev.bsa2026Status.required && !ev.bsa2026Status.complete) ? 'FAIL_LOW' : 'PASS_LOW',
      jumpTier: 4,
      jumpCard: ev.bsa2026Status.required ? 'eeii_4b' : 'eeii_4a',
    },
  ];

  const pendingReminders: PendingReminderItem[] = [];
  if (state.durationWeeks === null || state.eva === null) {
    pendingReminders.push({ id: 'rem_1a', text: tr('Evolució i EVA', 'Evolución y EVA'), jumpTier: 1, jumpCard: 'eeii_1a' });
  }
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

  const hasAnyRom = [
    state.kneeFlexionDeg,
    state.kneeExtensionDeficitDeg,
    state.hipFlexionDeg,
    state.hipExtensionDeg ?? null,
    state.hipInternalRotDeg ?? null,
    state.hipExternalRotDeg ?? null,
    state.hipAbductionDeg ?? null,
  ].some((v) => v !== null) || Boolean(state.kneeWblt) || Boolean(state.kneeEffusionSweep);

  const s1aStatus: AccordionStatus =
    state.traumaMechanism || (state.eva !== null && state.eva > 6)
      ? 'warn'
      : state.durationWeeks !== null && state.eva !== null
        ? 'ok'
        : 'empty';
  const s1bStatus: AccordionStatus = hasAnyFilter0Flag ? 'critical' : filter0ReviewedNormal ? 'ok' : 'empty';
  const s1cStatus: AccordionStatus =
    (state.mrcMin !== null && state.mrcMin <= 4) ||
    (showKnee && state.kneeFlexionDeg !== null && state.kneeFlexionDeg < 90) ||
    (showHip && state.hipFlexionDeg !== null && state.hipFlexionDeg < 95) ||
    state.frankTrendelenburg
      ? 'warn'
      : eeii1cOk || (hasAnyRom && state.mrcMin !== null)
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
  const periph = state.peripheralInflam ?? {};
  const periphCount = (periph.acrAr?.length ?? 0) + (periph.caspar?.length ?? 0) + (periph.asasPeriph?.length ?? 0);
  const microCount = periph.microcrystal?.length ?? 0;
  const s2aStatus: AccordionStatus =
    state.morningStiffnessMin !== null ||
    state.activityRelatedJointPain !== null ||
    state.crepitusOrBonyEnlargement ||
    state.nightPainDisturbsSleep ||
    bodyChartStrokes.length > 0 ||
    (state.aliciaZones?.length ?? 0) > 0 ||
    (state.mechActivities24h?.length ?? 0) > 0 ||
    (state.riskFactors5?.length ?? 0) > 0
      ? 'info'
      : 'empty';
  const supportFlags = state.asasSupportFlags ?? {};
  const asasSupportCount =
    (state.vsgPcrElevated ? 1 : 0) +
    (state.hlaB27Positive ? 1 : 0) +
    (state.microcrystallineOrAutoimmune ? 1 : 0) +
    (supportFlags.psoriasis ? 1 : 0) +
    (supportFlags.ibd ? 1 : 0) +
    (supportFlags.enthesitis ? 1 : 0) +
    (supportFlags.peripheralArthritis ? 1 : 0);
  const ddxKneeSuspect = Object.values(state.ddxStatusKnee ?? {}).filter((v) => v === 'suspect').length;
  const ddxHipSuspect = Object.values(state.ddxStatusHip ?? {}).filter((v) => v === 'suspect').length;
  const ddxSuspectTotal = (showKnee ? ddxKneeSuspect : 0) + (showHip ? ddxHipSuspect : 0);
  const ddxDiscardedTotal =
    (showKnee ? Object.values(state.ddxStatusKnee ?? {}).filter((v) => v === 'discarded').length : 0) +
    (showHip ? Object.values(state.ddxStatusHip ?? {}).filter((v) => v === 'discarded').length : 0);
  const s2bStatus: AccordionStatus =
    eeii2bOk ||
    (showKnee && (state.anteriorKneePain || state.crepitusOrBonyEnlargement)) ||
    (showHip && (state.copenhagenSqueezeScore !== null || state.frankTrendelenburg || state.hipInternalRotLimited || state.posteriorHipPain))
      ? 'info'
      : 'empty';
  const s2cStatus: AccordionStatus =
    state.asasCount >= 4 || state.microcrystallineOrAutoimmune || microCount > 0 || periphCount >= 2
      ? 'warn'
      : eeii2cOk || state.asasCount > 0 || asasSupportCount > 0 || periphCount > 0
        ? 'ok'
        : 'empty';
  const s2dStatus: AccordionStatus = ddxSuspectTotal > 0 ? 'warn' : eeii2dOk || ddxDiscardedTotal > 0 || Boolean(state.dominantPhenotype) ? 'ok' : 'empty';
  const specificFlagsActiveCount = Object.values(state.specificFlags ?? {}).filter(Boolean).length;
  const optionalPromsFilledCount = Object.values(state.optionalProms ?? {}).filter((v) => typeof v === 'string' && v.trim().length > 0).length;
  const s3aStatus: AccordionStatus =
    (ev.womac.isComplete && ev.womac.rawScore >= 36) || ev.painDetect?.category === 'likely'
      ? 'warn'
      : ev.womac.answeredItems > 0 ||
          ev.painDetect !== null ||
          state.eq5dVas !== null ||
          state.eq5dMaxLevel !== null ||
          Object.keys(state.eq5dDimensions ?? {}).length > 0 ||
          yellowMythsCount + pinkFlagsCount + specificFlagsActiveCount > 0 ||
          optionalPromsFilledCount > 0
        ? 'ok'
        : 'empty';
  const s3bStatus: AccordionStatus = state.cim10 === '' ? 'empty' : ['M17', 'M16', 'M22', 'M70.6'].includes(state.cim10) ? 'ok' : 'warn';
  const s3cStatus: AccordionStatus =
    maxD >= 3
      ? 'warn'
      : state.cifActivitiesMax !== null || Object.values(cifDomains).some((v) => v !== 0)
        ? 'info'
        : 'empty';
  const s4aStatus: AccordionStatus = ev.taula3.total !== null || state.selectedSessionId !== null || ev.recommendedSessionId !== null ? 'info' : 'empty';
  const s4bStatus: AccordionStatus =
    ev.bsa2026Status.required && !ev.bsa2026Status.complete
      ? 'warn'
      : ev.trafficLight !== null
        ? 'ok'
        : 'empty';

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
      suggestedDot: state.asasCount >= 4 || ev.crossScreenHipForKnee || ev.crossScreenLumbarLaslettForHip,
    },
    {
      tier: 3,
      title: 'PROMs / CIF',
      subtitle: tr('3A–3C · Escales i CIF', '3A–3C · Escalas y CIF'),
      badgeText: ev.womac.answeredItems > 0 ? `${ev.womac.rawScore}/96` : undefined,
      suggestedDot: ev.womac.isComplete && ev.womac.rawScore >= 36,
    },
    {
      tier: 4,
      title: tr('Pla / PDF', 'Plan / PDF'),
      subtitle: tr('4A–4B · Exercicis i seguretat', '4A–4B · Ejercicios y seguridad'),
      badgeText: state.selectedSessionId || ev.recommendedSessionId ? activeSession.session_code : undefined,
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
                ev.destination === 'INSUFFICIENT_DATA'
                  ? tr('Completar mòduls clínics per calcular complexitat i circuit', 'Completar módulos clínicos para calcular complejidad y circuito')
                  : ev.bsa2026Status.required && !ev.bsa2026Status.complete
                    ? tr('ALERTA BSA 2026: pendent RX / conservador', 'ALERTA BSA 2026: pendiente RX / conservador')
                    : ev.imagingBlockedRoutine
                      ? tr('Sense imatge rutinària (Choosing Wisely)', 'Sin imagen rutinaria (Choosing Wisely)')
                      : tr('Valorar imatge dirigida', 'Valorar imagen dirigida')
              }
              scoreBand={ev.taula3.total !== null ? `T3: ${ev.taula3.total}/19` : tr('Sense estratificar', 'Sin estratificar')}
              cimLabel={state.cim10 ? `${state.cim10}${ev.womac.answeredItems > 0 ? ` · W ${ev.womac.rawScore}/96` : ''}` : tr('CIM-10 pendent', 'CIM-10 pendiente')}
              onJumpToCim={() => jumpTo(3, 'eeii_3b')}
              trajectory={
                ev.painMechanism
                  ? {
                      code: state.jointMode,
                      badge: concomitantEnabled
                        ? tr('Genoll + Maluc', 'Rodilla + Cadera')
                        : primaryJoint === 'knee'
                          ? tr('Genoll', 'Rodilla')
                          : tr('Maluc', 'Cadera'),
                      label: ev.painMechanism,
                      tone: ev.blockedImmediately ? 'red' : ev.destination === 'FISIOAPIC' ? 'green' : 'amber',
                    }
                  : null
              }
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
                  title={tr('Perfil, evolució i EVA', 'Perfil, evolución y EVA')}
                  subtitle={tr('Evolució, perfil, mecanisme i EVA 0–10.', 'Evolución, perfil, mecanismo y EVA 0–10.')}
                  isOpen={openSection === 'eeii_1a'}
                  onToggle={() => toggleSection('eeii_1a')}
                  status={s1aStatus}
                  badges={[
                    ...(state.age !== null ? [`${state.age} ${tr('anys', 'años')}`] : []),
                    ...(state.durationWeeks !== null ? [`${state.durationWeeks} ${tr('setm.', 'sem')}`] : []),
                    ...(state.eva !== null ? [`EVA ${state.eva}/10`] : []),
                  ]}
                  helpTip={help('section_1a')}
                >
                  <div className="space-y-3.5 text-xs">
                    {/* Fila 1: A - Temps d'evolució | A - Inici i mecanisme */}
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="font-semibold text-slate-700">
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
                              max={520}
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
                      <label className="font-semibold text-slate-700">
                        {tr('A - Inici i mecanisme', 'A - Inicio y mecanismo')}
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
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No especificat', 'No especificado')}</option>
                          <option value="insidious">{tr('Insidiós / sense trauma', 'Insidioso / sin trauma')}</option>
                          <option value="overload">{tr('Sobrecàrrega progressiva', 'Sobrecarga progresiva')}</option>
                          <option value="twist">{tr('Torçada / gir (activa Ottawa)', 'Torsión / giro (activa Ottawa)')}</option>
                          <option value="trauma">{tr('Traumatisme / caiguda (activa Ottawa)', 'Traumatismo / caída (activa Ottawa)')}</option>
                        </select>
                      </label>
                    </div>

                    {/* Fila 2: Edat | Sexe | Situació laboral / IT | Recurrència (12m) */}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="font-semibold text-slate-700">
                        <label className="block">
                          {tr('Edat (anys)', 'Edad (años)')}
                          <input
                            type="number"
                            min={14}
                            max={105}
                            value={state.age ?? ''}
                            placeholder="—"
                            onChange={(e) =>
                              setState((st) => ({
                                ...st,
                                age: e.target.value === '' ? null : Math.max(0, Math.min(120, Number(e.target.value))),
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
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
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No especificat', 'No especificado')}</option>
                          <option value="female">{tr('Dona', 'Mujer')}</option>
                          <option value="male">{tr('Home', 'Hombre')}</option>
                          <option value="other">{tr('Altre / No especificat', 'Otro / No especificado')}</option>
                        </select>
                      </label>
                      <label className="font-semibold text-slate-700">
                        {tr('Situació laboral / IT', 'Situación laboral / IT')}
                        <select
                          value={state.workStatus ?? ''}
                          onChange={(e) => {
                            const val = e.target.value as EeiiState['workStatus'];
                            setState((st) => ({ ...st, workStatus: val, activeIt: val === 'active_it' }));
                          }}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No valorada', 'No valorada')}</option>
                          <option value="active_no_it">{tr('Actiu sense IT', 'Activo sin IT')}</option>
                          <option value="active_it">{tr('En IT per dolor EEII', 'En IT por dolor EEII')}</option>
                          <option value="retired_other">{tr('Jubilat / altres', 'Jubilado / otros')}</option>
                        </select>
                      </label>
                      <label className="font-semibold text-slate-700">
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

                    {/* Alertas informativas por edad */}
                    {state.age !== null && (state.age >= 45 || state.age >= 55) && (
                      <div className="flex flex-wrap gap-2">
                        {state.age >= 45 && (
                          <span className="inline-flex items-center rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3 py-1 text-[11px] font-semibold text-[#003B5C]">
                            {tr('Edat ≥ 45 anys (criteri NICE OA)', 'Edad ≥ 45 años (criterio NICE OA)')}
                          </span>
                        )}
                        {state.age >= 55 && state.traumaMechanism && (
                          <span className="inline-flex items-center rounded-xl border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-900">
                            {tr('Edat ≥ 55 + trauma (revisar Ottawa)', 'Edad ≥ 55 + trauma (revisar Ottawa)')}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Fila 3: Extras regionales */}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <label className="font-semibold text-slate-700">
                        {tr('Costat afectat', 'Lado afectado')}
                        <select
                          value={state.affectedSide ?? ''}
                          onChange={(e) => setState((st) => ({ ...st, affectedSide: e.target.value as EeiiState['affectedSide'] }))}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No especificat', 'No especificado')}</option>
                          <option value="right">{tr('Dret', 'Derecho')}</option>
                          <option value="left">{tr('Esquerre', 'Izquierdo')}</option>
                          <option value="bilateral">{tr('Bilateral', 'Bilateral')}</option>
                        </select>
                      </label>
                      <label className="font-semibold text-slate-700">
                        {tr('Comportament nocturn', 'Comportamiento nocturno')}
                        <select
                          value={state.nightBehavior ?? ''}
                          onChange={(e) => setState((st) => ({ ...st, nightBehavior: e.target.value as EeiiState['nightBehavior'] }))}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        >
                          <option value="">{tr('No valorat', 'No valorado')}</option>
                          <option value="no_night">{tr('No molesta a la nit', 'No molesta por la noche')}</option>
                          <option value="positional">{tr('Dolor en girar-se / lateral (GTPS)', 'Dolor al girarse / lateral (GTPS)')}</option>
                          <option value="second_half">{tr('Desperta 2a meitat de nit (inflam.)', 'Despierta 2.ª mitad de noche (inflam.)')}</option>
                          <option value="constant">{tr('Dolor nocturn constant / no calma', 'Dolor nocturno constante / no calma')}</option>
                        </select>
                      </label>
                      <label className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 font-semibold text-amber-950">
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
                        <span className="text-[11px]">{tr('Trauma / caiguda (Ottawa)', 'Trauma / caída (Ottawa)')}</span>
                      </label>
                      <label className="font-semibold text-slate-700">
                        {tr('Pregunta RPS (Health Seeking)', 'Pregunta RPS (Health Seeking)')}
                        <input
                          type="text"
                          value={state.healthSeekingQuestion}
                          onChange={(e) => setState((st) => ({ ...st, healthSeekingQuestion: e.target.value }))}
                          placeholder={tr('Què voldria tornar a fer?', '¿Qué querría volver a hacer?')}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0066A1] focus:outline-none"
                        />
                      </label>
                    </div>

                    <EvaSliderCard
                      value={state.eva}
                      onChange={(val) => setState((st) => ({ ...st, eva: val, evaAssessed: val !== null }))}
                      testId="eeii-eva-slider"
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
                        <span>{tr('Irritabilitat alta (> 24 h / fàcil provocació)', 'Irritabilidad alta (> 24 h / fácil provocación)')}</span>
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
                  id="eeii_1b"
                  code="1B"
                  title={tr('Banderes vermelles', 'Banderas rojas')}
                  subtitle={tr('Descartar senyals d’alarma abans de continuar.', 'Descartar señales de alarma antes de continuar.')}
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

                        </div>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_1c"
                  code="1C"
                  title={tr('Balanç Articular (BA / ROM) i cribratge ràpid', 'Balance Articular (BA / ROM) y cribado rápido')}
                  subtitle={tr('BA genoll i maluc, MRC i cribratge creuat.', 'BA rodilla y cadera, MRC y cribado cruzado.')}
                  isOpen={openSection === 'eeii_1c'}
                  onToggle={() => toggleSection('eeii_1c')}
                  status={s1cStatus}
                  badges={[
                    ...(state.kneeFlexionDeg !== null ? [`G=${state.kneeFlexionDeg}°`] : []),
                    ...(state.hipFlexionDeg !== null ? [`M=${state.hipFlexionDeg}°`] : []),
                    ...(state.mrcMin !== null ? [`MRC ${state.mrcMin}/5`] : []),
                  ]}
                  helpTip={help('section_1c')}
                  guideIds={[{ id: 'eeii_layering_concept', label: tr('Capes 1–4', 'Capas 1–4') }]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-eeii_1c',
                    isNormal:
                      eeii1cOk &&
                      (state.kneeFlexionDeg === null || state.kneeFlexionDeg >= 90) &&
                      (state.hipFlexionDeg === null || state.hipFlexionDeg >= 95) &&
                      state.mrcMin === 5 &&
                      !state.instabilityOrGivingWay &&
                      !state.frankTrendelenburg &&
                      !state.hipInternalRotLimited,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((s) => ({
                        ...s,
                        kneeFlexionDeg: 130,
                        kneeExtensionDeficitDeg: 0,
                        kneeWblt: 'Normal / simètric',
                        kneeEffusionSweep: 'none',
                        hipFlexionDeg: 120,
                        hipExtensionDeg: 15,
                        hipInternalRotDeg: 35,
                        hipExternalRotDeg: 45,
                        hipAbductionDeg: 45,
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
                    const kneeCount = [
                      state.kneeFlexionDeg !== null,
                      state.kneeExtensionDeficitDeg !== null,
                      Boolean(state.kneeWblt),
                      Boolean(state.kneeEffusionSweep),
                    ].filter(Boolean).length;
                    const hipCount = [
                      state.hipFlexionDeg !== null,
                      state.hipExtensionDeg !== null && state.hipExtensionDeg !== undefined,
                      state.hipInternalRotDeg !== null && state.hipInternalRotDeg !== undefined,
                      state.hipExternalRotDeg !== null && state.hipExternalRotDeg !== undefined,
                      state.hipAbductionDeg !== null && state.hipAbductionDeg !== undefined,
                      state.frankTrendelenburg,
                    ].filter(Boolean).length;
                    const crossCount =
                      (state.instabilityOrGivingWay ? 1 : 0) +
                      (state.frankTrendelenburg ? 1 : 0) +
                      (state.hipInternalRotLimited ? 1 : 0) +
                      (state.anteriorKneePain ? 1 : 0) +
                      (state.posteriorHipPain ? 1 : 0);
                    return (
                      <div className="space-y-2.5 text-xs">
                        {showKnee && (
                          <SubAccordion
                            id="sub_eeii_1c_knee_rom"
                            dataTestId="sub-eeii-1c-knee-rom"
                            title={tr('Balanç Articular Genoll (flexió, extensió, WBLT, vessament)', 'Balance Articular Rodilla (flexión, extensión, WBLT, derrame)')}
                            subtitle={tr('APiC flexió ≥ 90° · dèficit extensió · WBLT · Sweep test', 'APiC flexión ≥ 90° · déficit extensión · WBLT · Sweep test')}
                            pill={`${kneeCount}/4`}
                            isOpen={openSub === '1c_knee'}
                            onToggle={() => toggleSub('1c_knee')}
                            tone={state.kneeFlexionDeg !== null && state.kneeFlexionDeg < 90 ? 'warning' : kneeCount > 0 ? 'info' : 'default'}
                          >
                            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                              <label className="font-semibold">
                                {tr('Flexió genoll (° · APiC ≥90°)', 'Flexión rodilla (° · APiC ≥90°)')}
                                <input
                                  type="number"
                                  min={0}
                                  max={150}
                                  placeholder="—"
                                  value={state.kneeFlexionDeg ?? ''}
                                  onChange={(e) => {
                                    setEeii1cOk(false);
                                    setState((s) => ({
                                      ...s,
                                      kneeFlexionDeg: e.target.value === '' ? null : Number(e.target.value),
                                    }));
                                  }}
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                />
                              </label>
                              <label className="font-semibold">
                                {tr('Dèficit extensió (°)', 'Déficit extensión (°)')}
                                <input
                                  type="number"
                                  min={0}
                                  max={45}
                                  placeholder="—"
                                  value={state.kneeExtensionDeficitDeg ?? ''}
                                  onChange={(e) => {
                                    setEeii1cOk(false);
                                    setState((s) => ({
                                      ...s,
                                      kneeExtensionDeficitDeg: e.target.value === '' ? null : Number(e.target.value),
                                    }));
                                  }}
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                />
                              </label>
                              <label className="font-semibold">
                                {tr('WBLT (dorsiflexió turmell)', 'WBLT (dorsiflexión tobillo)')}
                                <input
                                  type="text"
                                  placeholder={tr('Ex. 10 cm / simètric', 'Ej. 10 cm / simétrico')}
                                  value={state.kneeWblt ?? ''}
                                  onChange={(e) => {
                                    setEeii1cOk(false);
                                    setState((s) => ({ ...s, kneeWblt: e.target.value }));
                                  }}
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                />
                              </label>
                              <label className="font-semibold">
                                {tr('Vessament (Sweep test)', 'Derrame (Sweep test)')}
                                <select
                                  value={state.kneeEffusionSweep ?? ''}
                                  onChange={(e) => {
                                    setEeii1cOk(false);
                                    setState((s) => ({
                                      ...s,
                                      kneeEffusionSweep: e.target.value as EeiiState['kneeEffusionSweep'],
                                    }));
                                  }}
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                >
                                  <option value="">{tr('No valorat', 'No valorado')}</option>
                                  <option value="none">{tr('Sense vessament', 'Sin derrame')}</option>
                                  <option value="mild">{tr('Lleu (+1)', 'Leve (+1)')}</option>
                                  <option value="moderate_severe">{tr('Moderat–greu (+2/+3)', 'Moderado–grave (+2/+3)')}</option>
                                </select>
                              </label>
                            </div>
                          </SubAccordion>
                        )}

                        {showHip && (
                          <SubAccordion
                            id="sub_eeii_1c_hip_rom"
                            dataTestId="sub-eeii-1c-hip-rom"
                            title={tr('Balanç Articular Maluc (flexió, extensió, RI/RE, ABD)', 'Balance Articular Cadera (flexión, extensión, RI/RE, ABD)')}
                            subtitle={tr('APiC flexió ≥ 95° · patró capsular (RI)', 'APiC flexión ≥ 95° · patrón capsular (RI)')}
                            pill={`${hipCount}/6`}
                            isOpen={openSub === '1c_hip'}
                            onToggle={() => toggleSub('1c_hip')}
                            tone={state.hipFlexionDeg !== null && state.hipFlexionDeg < 95 ? 'warning' : hipCount > 0 ? 'info' : 'default'}
                          >
                            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                              {([
                                ['hipFlexionDeg', tr('Flexió maluc (° · ≥95°)', 'Flexión cadera (° · ≥95°)'), 140],
                                ['hipExtensionDeg', tr('Extensió maluc (°)', 'Extensión cadera (°)'), 40],
                                ['hipInternalRotDeg', tr('Rotació interna (°)', 'Rotación interna (°)'), 60],
                                ['hipExternalRotDeg', tr('Rotació externa (°)', 'Rotación externa (°)'), 70],
                                ['hipAbductionDeg', tr('Abducció maluc (°)', 'Abducción cadera (°)'), 70],
                              ] as const).map(([key, label, max]) => (
                                <label key={key} className="font-semibold">
                                  {label}
                                  <input
                                    type="number"
                                    min={0}
                                    max={max}
                                    placeholder="—"
                                    value={state[key] ?? ''}
                                    onChange={(e) => {
                                      setEeii1cOk(false);
                                      const v = e.target.value === '' ? null : Number(e.target.value);
                                      setState((s) => ({
                                        ...s,
                                        [key]: v,
                                        ...(key === 'hipInternalRotDeg' ? { hipInternalRotLimited: v !== null && v < 15 } : {}),
                                      }));
                                    }}
                                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                  />
                                </label>
                              ))}
                              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold">
                                <input
                                  type="checkbox"
                                  checked={state.frankTrendelenburg}
                                  onChange={(e) => {
                                    setEeii1cOk(false);
                                    setState((s) => ({ ...s, frankTrendelenburg: e.target.checked }));
                                  }}
                                />
                                <span>{tr('Trendelenburg franc (+)', 'Trendelenburg franco (+)')}</span>
                              </label>
                            </div>
                          </SubAccordion>
                        )}

                        <SubAccordion
                          id="sub_eeii_1c_mrc_cross"
                          dataTestId="sub-eeii-1c-cross"
                          title={tr('Força MRC mínima i cribratge creuat', 'Fuerza MRC mínima y cribado cruzado')}
                          subtitle={tr('MRC 0–5, inestabilitat i dolor referit maluc / lumbar', 'MRC 0–5, inestabilidad y dolor referido cadera / lumbar')}
                          pill={`${state.mrcMin !== null ? `MRC ${state.mrcMin}/5 · ` : ''}${crossCount}/5`}
                          isOpen={openSub === '1c_cross'}
                          onToggle={() => toggleSub('1c_cross')}
                          tone={(state.mrcMin !== null && state.mrcMin <= 4) || state.frankTrendelenburg || state.instabilityOrGivingWay ? 'warning' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <label className="block max-w-xs font-semibold">
                              {tr('Força MRC mínima (0–5)', 'Fuerza MRC mínima (0–5)')}
                              <select
                                value={state.mrcMin ?? ''}
                                onChange={(e) => {
                                  setEeii1cOk(false);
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
                                    MRC {v}/5 {v <= 4 ? tr('(→ SR)', '(→ SR)') : ''}
                                  </option>
                                ))}
                              </select>
                            </label>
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
                          </div>
                        </SubAccordion>
                      </div>
                    );
                  })()}
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_1d"
                  code="1D"
                  title={tr('Filtre CIF exprés', 'Filtro CIF exprés')}
                  subtitle={tr('6 passos ràpids (< 30 s).', '6 pasos rápidos (< 30 s).')}
                  isOpen={openSection === 'eeii_1d'}
                  onToggle={() => toggleSection('eeii_1d')}
                  status={s1dStatus}
                  badges={[
                    ...(state.floorTestAutonomous !== null ? [state.floorTestAutonomous ? tr('Sòl OK', 'Suelo OK') : tr('No sòl', 'No suelo')] : []),
                    ...(state.barthel !== null ? [`B=${state.barthel}`] : []),
                    ...(ev.womac.answeredItems > 0 ? [`W=${ev.womac.rawScore}/96`] : []),
                  ]}
                  helpTip={help('section_1d')}
                >
                  <div className="space-y-3">
                    <ExpressCifFilter1D
                      pathology="eeii"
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
                      autoTrajectoryLabel={ev.destination}
                      onTrajectoryOverrideChange={(trajectoryOverride) =>
                        setState((s) => ({
                          ...s,
                          trajectoryOverride: trajectoryOverride as '' | 'A' | 'B' | 'C' | 'D',
                        }))
                      }
                      onOpenGuide={openMappedGuide}
                      informativeOnlyNote
                      portfolioExclusions={
                        <details
                          data-testid="eeii-1d-exclusions"
                          className="group/excl rounded-xl border border-amber-200 bg-amber-50/50"
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-extrabold text-amber-900 [&::-webkit-details-marker]:hidden">
                            <span>
                              {tr('Exclusions directes de cartera FisioAPiC (NO APiC)', 'Exclusiones directas de cartera FisioAPiC (NO APiC)')}{' '}
                              <span className="ml-1.5 rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800 border border-amber-200">
                                {Object.values(state.exclusions).filter(Boolean).length}/7
                              </span>
                            </span>
                            <ChevronDown className="h-4 w-4 shrink-0 text-amber-700 transition-transform group-open/excl:rotate-180" />
                          </summary>
                          <div className="grid gap-1.5 border-t border-amber-200 bg-white p-3 text-xs sm:grid-cols-2">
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
                              <label key={k} className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-2">
                                <input
                                  type="checkbox"
                                  checked={state.exclusions[k]}
                                  onChange={(e) => {
                                    setFilter0ReviewedNormal(false);
                                    setState((st) => ({ ...st, exclusions: { ...st.exclusions, [k]: e.target.checked } }));
                                  }}
                                  className="mt-0.5 h-4 w-4 accent-amber-600"
                                />
                                <span>{tr(item.label_ca, item.label_es)}</span>
                              </label>
                            ))}
                          </div>
                        </details>
                      }
                    />

                    <div className="grid gap-2.5 rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] p-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                      <label className="rounded-lg border border-slate-200 bg-white p-2 font-semibold">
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
                      <button
                        type="button"
                        onClick={() => jumpTo(3, 'eeii_3a')}
                        className="flex items-center justify-between rounded-lg border border-[#0066A1]/30 bg-[#E6F2FA] px-3 py-2 font-bold text-[#003B5C] hover:bg-[#d7eaf7] sm:col-span-2 lg:col-span-3"
                      >
                        <span>
                          WOMAC: {ev.womac.answeredItems > 0 ? `${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%)` : '—'} —{' '}
                          {!ev.womac.isComplete
                            ? tr(`Pendent (${ev.womac.answeredItems}/24 ítems)`, `Pendiente (${ev.womac.answeredItems}/24 ítems)`)
                            : ev.womac.directExclusionApic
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
                      <span>{ev.taula3.total !== null ? `${tr('Taula 3', 'Tabla 3')}: ${ev.taula3.total}/19 pts` : tr('Taula 3: pendent (6 ítems)', 'Tabla 3: pendiente (6 ítems)')}</span>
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
                  title={tr('Anamnesi completa', 'Anamnesis completa')}
                  subtitle={tr('ALÍCIA, mapa corporal, patró 24 h i factors modificables.', 'ALÍCIA, mapa corporal, patrón 24 h y factores modificables.')}
                  isOpen={openSection === 'eeii_2a'}
                  onToggle={() => toggleSection('eeii_2a')}
                  status={s2aStatus}
                  badges={[...(state.morningStiffnessMin !== null ? [`${state.morningStiffnessMin} min`] : []), ...(bodyChartStrokes.length > 0 ? [`${bodyChartStrokes.length} ${tr('traços', 'trazos')}`] : []), ...((state.riskFactors5?.length ?? 0) > 0 ? [`${state.riskFactors5?.length} FR`] : [])]}
                  helpTip={help('section_2a')}
                >
                  {(() => {
                    const toggleArr = (list: string[] | undefined, val: string): string[] => {
                      const cur = list ?? [];
                      return cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val];
                    };
                    const zoneOpts = [
                      ...(showKnee ? [
                        ['knee_ant', tr('Genoll anterior', 'Rodilla anterior')],
                        ['knee_med', tr('Genoll medial', 'Rodilla medial')],
                        ['knee_lat', tr('Genoll lateral', 'Rodilla lateral')],
                        ['knee_post', tr('Genoll posterior / popliti', 'Rodilla posterior / poplíteo')],
                      ] : []),
                      ...(showHip ? [
                        ['hip_groin', tr('Maluc engonal / anterior', 'Cadera ingle / anterior')],
                        ['hip_troch', tr('Maluc trocànter lateral', 'Cadera trocánter lateral')],
                        ['hip_glute', tr('Maluc gluti / posterior', 'Cadera glúteo / posterior')],
                      ] : []),
                    ];
                    const irradOpts = [
                      ['ant_thigh', tr('Cuixa anterior', 'Muslo anterior')],
                      ['groin_knee', tr('Engonal → genoll', 'Ingle → rodilla')],
                      ['glute_post', tr('Gluti → cara posterior', 'Glúteo → cara posterior')],
                      ['paresthesia', tr('Parestèsies / formigueig', 'Parestesias / hormigueo')],
                    ];
                    const charOpts = [
                      ['mech_load', tr('Mecànic de càrrega', 'Mecánico de carga')],
                      ['sharp', tr('Punxant', 'Punzante')],
                      ['crepitus', tr('Crepitació', 'Crepitación')],
                      ['pop', tr('Espetec audible (pop)', 'Chasquido audible (pop)')],
                      ['true_lock', tr('Bloqueig veritable', 'Bloqueo verdadero')],
                      ['pseudo_lock', tr('Pseudobloqueig', 'Pseudobloqueo')],
                      ['giving_way', tr('Fallades / inestabilitat', 'Fallos / inestabilidad')],
                    ];
                    const mechOpts = [
                      ['stairs', tr('Escales (pujar / baixar)', 'Escaleras (subir / bajar)')],
                      ['squat_kneel', tr('Ajupir-se / agenollar-se', 'Cuclillas / arrodillarse')],
                      ['theatre_sign', tr('Signe de la butaca / cinema', 'Signo de la butaca / cine')],
                      ['walk_run', tr('Caminar / córrer', 'Caminar / correr')],
                      ['car_shoes', tr('Entrar-sortir del cotxe / calçar-se', 'Entrar-salir del coche / calzarse')],
                      ['side_lie', tr('Dormir de costat sobre maluc', 'Dormir de lado sobre cadera')],
                    ];
                    const aliciaCnt = (state.aliciaZones?.length ?? 0) + (state.aliciaIrradiation?.length ?? 0) + (state.aliciaCharacteristics?.length ?? 0);
                    const patCnt = (state.mechActivities24h?.length ?? 0) + (state.activityRelatedJointPain ? 1 : 0) + (state.nightPainDisturbsSleep ? 1 : 0) + (state.highIrritability ? 1 : 0);
                    const rfCnt = state.riskFactors5?.length ?? 0;

                    return (
                      <div className="space-y-2.5 text-xs">
                        {/* 1. Anamnesi ALÍCIA */}
                        <SubAccordion
                          id="sub_eeii_2a_alicia"
                          dataTestId="sub-eeii-2a-alicia"
                          title={tr('Anamnesi ALÍCIA (Localització, Irradiació i Característiques)', 'Anamnesis ALÍCIA (Localización, Irradiación y Características)')}
                          subtitle={tr('Zones de genoll/maluc, irradiació i trets del dolor', 'Zonas de rodilla/cadera, irradiación y características del dolor')}
                          pill={`${aliciaCnt}`}
                          isOpen={openSub === '2a_alicia'}
                          onToggle={() => toggleSub('2a_alicia')}
                          tone={aliciaCnt > 0 ? 'info' : 'default'}
                        >
                          <div className="space-y-3">
                            <div>
                              <div className="mb-1.5 font-extrabold text-[#003B5C]">{tr('Localització per zona', 'Localización por zona')}</div>
                              <div className="flex flex-wrap gap-1.5">
                                {zoneOpts.map(([k, lbl]) => {
                                  const on = (state.aliciaZones ?? []).includes(k);
                                  return (
                                    <button
                                      key={k}
                                      type="button"
                                      onClick={() => setState((st) => ({ ...st, aliciaZones: toggleArr(st.aliciaZones, k) }))}
                                      className={`rounded-lg border px-2.5 py-1 font-semibold transition ${on ? 'border-[#0066A1] bg-[#E6F2FA] text-[#003B5C]' : 'border-slate-200 bg-white text-slate-600 hover:border-[#0066A1]'}`}
                                    >
                                      {lbl}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                            <div>
                              <div className="mb-1.5 font-extrabold text-[#003B5C]">{tr('Irradiació', 'Irradiación')}</div>
                              <div className="flex flex-wrap gap-1.5">
                                {irradOpts.map(([k, lbl]) => {
                                  const on = (state.aliciaIrradiation ?? []).includes(k);
                                  return (
                                    <button
                                      key={k}
                                      type="button"
                                      onClick={() => setState((st) => ({ ...st, aliciaIrradiation: toggleArr(st.aliciaIrradiation, k) }))}
                                      className={`rounded-lg border px-2.5 py-1 font-semibold transition ${on ? 'border-[#0066A1] bg-[#E6F2FA] text-[#003B5C]' : 'border-slate-200 bg-white text-slate-600 hover:border-[#0066A1]'}`}
                                    >
                                      {lbl}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                            <div>
                              <div className="mb-1.5 font-extrabold text-[#003B5C]">{tr('Característiques', 'Características')}</div>
                              <div className="flex flex-wrap gap-1.5">
                                {charOpts.map(([k, lbl]) => {
                                  const on = (state.aliciaCharacteristics ?? []).includes(k);
                                  return (
                                    <button
                                      key={k}
                                      type="button"
                                      onClick={() => setState((st) => ({ ...st, aliciaCharacteristics: toggleArr(st.aliciaCharacteristics, k) }))}
                                      className={`rounded-lg border px-2.5 py-1 font-semibold transition ${on ? 'border-amber-500 bg-amber-50 text-amber-950' : 'border-slate-200 bg-white text-slate-600 hover:border-[#0066A1]'}`}
                                    >
                                      {lbl}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </SubAccordion>

                        {/* 2. Mapa Corporal */}
                        <SubAccordion
                          id="sub_bodychart_eeii"
                          dataTestId="sub-bodychart-eeii"
                          title={tr('Mapa Corporal de Símptomes (Body Chart en 1 clic)', 'Mapa Corporal de Síntomas (Body Chart en 1 clic)')}
                          subtitle={tr('Pelvis / Maluc / Genoll / Cama / Peu (anterior i posterior).', 'Pelvis / Cadera / Rodilla / Pierna / Pie (anterior y posterior).')}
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

                        {/* 3. Comportament Mecànic 24 h */}
                        <SubAccordion
                          id="sub_eeii_2a_pattern"
                          dataTestId="sub-eeii-2a-pattern"
                          title={tr('Comportament Mecànic (Agreujants / Alleujants i patró 24 h)', 'Comportamiento Mecánico (Agravantes / Aliviantes y patrón 24 h)')}
                          subtitle={tr('Escales, ajupir-se, cinema, cotxe, dormir de costat i rigidesa matinal', 'Escaleras, cuclillas, cine, coche, dormir de lado y rigidez matinal')}
                          pill={`${state.morningStiffnessMin !== null ? `${state.morningStiffnessMin}m · ` : ''}${patCnt}`}
                          isOpen={openSub === '2a_pattern'}
                          onToggle={() => toggleSub('2a_pattern')}
                          tone={state.morningStiffnessMin !== null && state.morningStiffnessMin > 45 ? 'warning' : 'default'}
                        >
                          <div className="space-y-3">
                            <div className="flex flex-wrap gap-1.5">
                              {mechOpts.map(([k, lbl]) => {
                                const on = (state.mechActivities24h ?? []).includes(k);
                                return (
                                  <button
                                    key={k}
                                    type="button"
                                    onClick={() => setState((st) => ({ ...st, mechActivities24h: toggleArr(st.mechActivities24h, k) }))}
                                    className={`rounded-lg border px-2.5 py-1 font-semibold transition ${on ? 'border-[#0066A1] bg-[#E6F2FA] text-[#003B5C]' : 'border-slate-200 bg-white text-slate-600 hover:border-[#0066A1]'}`}
                                  >
                                    {lbl}
                                  </button>
                                );
                              })}
                            </div>
                            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                              <label className="font-semibold">
                                {tr('Rigidesa matinal (min)', 'Rigidez matinal (min)')}
                                <input
                                  type="number"
                                  min={0}
                                  max={240}
                                  value={state.morningStiffnessMin ?? ''}
                                  placeholder="—"
                                  onChange={(e) => setState((st) => ({ ...st, morningStiffnessMin: e.target.value === '' ? null : Number(e.target.value) || 0 }))}
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                                />
                              </label>
                              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                                <input
                                  type="checkbox"
                                  checked={state.activityRelatedJointPain === true}
                                  onChange={(e) => setState((st) => ({ ...st, activityRelatedJointPain: e.target.checked }))}
                                />
                                <span>{tr('Dolor amb activitat (NICE OA)', 'Dolor con actividad (NICE OA)')}</span>
                              </label>
                              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                                <input
                                  type="checkbox"
                                  checked={state.crepitusOrBonyEnlargement}
                                  onChange={(e) => setState((st) => ({ ...st, crepitusOrBonyEnlargement: e.target.checked }))}
                                />
                                <span>{tr('Crepitació / engrossiment ossi', 'Crepitación / engrosamiento óseo')}</span>
                              </label>
                              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                                <input
                                  type="checkbox"
                                  checked={state.nightPainDisturbsSleep}
                                  onChange={(e) => setState((st) => ({ ...st, nightPainDisturbsSleep: e.target.checked }))}
                                />
                                <span>{tr('Dolor nocturn que desperta', 'Dolor nocturno que despierta')}</span>
                              </label>
                              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">
                                <input
                                  type="checkbox"
                                  checked={state.highIrritability === true}
                                  onChange={(e) => setState((st) => ({ ...st, highIrritability: e.target.checked }))}
                                />
                                <span>{tr('Alta irritabilitat / brot 24 h', 'Alta irritabilidad / brote 24 h')}</span>
                              </label>
                            </div>
                          </div>
                        </SubAccordion>

                        {/* 4. Factors de Risc Modificables (5 blocs) */}
                        <SubAccordion
                          id="sub_eeii_2a_factors"
                          dataTestId="sub-eeii-2a-factors"
                          title={tr('Factors de Risc Modificables', 'Factores de Riesgo Modificables')}
                          subtitle={tr('5 blocs clínics diferenciats genoll / maluc (generen consells a 4B)', '5 bloques clínicos diferenciados rodilla / cadera (generan consejos en 4B)')}
                          pill={`${rfCnt}/5`}
                          isOpen={openSub === '2a_factors'}
                          onToggle={() => toggleSub('2a_factors')}
                          tone={rfCnt > 0 ? 'info' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <div className="grid gap-2 sm:grid-cols-2">
                              {EEII_RISK_FACTOR_BLOCKS.map((rf) => {
                                const on = (state.riskFactors5 ?? []).includes(rf.key);
                                return (
                                  <label
                                    key={rf.key}
                                    className={`flex cursor-pointer items-start gap-2 rounded-xl border p-2.5 transition ${on ? 'border-[#0D9488] bg-teal-50/70 text-[#0F766E]' : 'border-slate-200 bg-white text-slate-700 hover:border-[#0066A1]'}`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={on}
                                      onChange={() => setState((st) => ({ ...st, riskFactors5: toggleArr(st.riskFactors5, rf.key) }))}
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#0D9488]"
                                    />
                                    <span>
                                      <span className="block font-extrabold text-[#003B5C]">{tr(rf.titleCa, rf.titleEs)}</span>
                                      <span className="mt-0.5 block text-[10.5px] leading-snug text-slate-600">{tr(rf.descCa, rf.descEs)}</span>
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#CBDCEB] bg-[#F8FBFE] px-3 py-2 text-[11px]">
                              <span>
                                {tr(
                                  `Mites grocs i banderes roses a 3A: ${yellowMythsCount} grocs · ${pinkFlagsCount} roses.`,
                                  `Mitos amarillos y banderas rosas en 3A: ${yellowMythsCount} amarillos · ${pinkFlagsCount} rosas.`
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => jumpTo(3, 'eeii_3a')}
                                className="font-bold text-[#0066A1] hover:underline"
                              >
                                {tr('Obrir 3A →', 'Abrir 3A →')}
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
                  title={tr('Clústers de cartera FisioAPiC', 'Clústeres de cartera FisioAPiC')}
                  subtitle={tr('Gonartrosi (NICE/ACR), DFP (M22), Coxartrosi (ACR) i GTPS (Falvey/Grimaldi).', 'Gonartrosis (NICE/ACR), DFP (M22), Coxartrosis (ACR) y GTPS (Falvey/Grimaldi).')}
                  isOpen={openSection === 'eeii_2b'}
                  onToggle={() => toggleSection('eeii_2b')}
                  status={s2bStatus}
                  badges={[
                    ...(showKnee && ev.niceNg226Met ? ['NICE+'] : []),
                    ...(showKnee && state.anteriorKneePain ? ['DFP'] : []),
                    ...(showHip && state.frankTrendelenburg ? ['GTPS'] : []),
                  ]}
                  helpTip={help('section_2b')}
                  guideIds={[
                    { id: 'eeii_knee_oa_clusters', label: 'OA' },
                    { id: 'eeii_dfp_squat_herrington', label: 'DFP' },
                    { id: 'eeii_gtps_falvey', label: 'GTPS' },
                  ]}
                  onOpenGuide={openGuide}
                  normalAction={{
                    testId: 'normal-btn-eeii_2b',
                    isNormal:
                      eeii2bOk &&
                      !state.anteriorKneePain &&
                      !state.crepitusOrBonyEnlargement &&
                      !state.frankTrendelenburg &&
                      !state.hipInternalRotLimited &&
                      !state.posteriorHipPain,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((st) => ({
                        ...st,
                        anteriorKneePain: false,
                        crepitusOrBonyEnlargement: false,
                        frankTrendelenburg: false,
                        hipInternalRotLimited: false,
                        posteriorHipPain: false,
                      }));
                      setEeii2bOk(true);
                    },
                  }}
                >
                  <div className="space-y-2.5 text-xs">
                    {!showKnee ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#CBDCEB] bg-white p-3 text-slate-700">
                        <span>{tr('Focus principal: Maluc. Activeu Genoll si hi ha dolor anterior o concomitant.', 'Foco principal: Cadera. Active Rodilla si existe dolor anterior o concomitante.')}</span>
                        <button
                          type="button"
                          onClick={() => toggleConcomitant(true)}
                          className="rounded-lg bg-[#0066A1] px-3 py-1.5 font-bold text-white hover:bg-[#003B5C]"
                        >
                          {tr('Activar dolor concomitant de genoll', 'Activar dolor concomitante de rodilla')}
                        </button>
                      </div>
                    ) : (
                      <>
                        <SubAccordion
                          id="sub_eeii_2b_knee_oa"
                          dataTestId="sub-eeii-2b-knee-oa"
                          title={tr('A. Gonartrosi (M17): NICE NG226, ACR genoll (Altman) i Décary', 'A. Gonartrosis (M17): NICE NG226, ACR rodilla (Altman) y Décary')}
                          subtitle={tr('>50 a, rigidesa <30 min, crepitació, dolor/eixamplament ossi i absència calor', '>50 a, rigidez <30 min, crepitación, dolor/ensanchamiento óseo y ausencia calor')}
                          pill={ev.niceNg226Met ? 'NICE+' : `${state.crepitusOrBonyEnlargement ? 1 : 0}/1`}
                          guideIds={[{ id: 'eeii_knee_oa_clusters', label: 'OA' }]}
                          onOpenGuide={openGuide}
                          isOpen={openSub === '2b_knee_oa'}
                          onToggle={() => toggleSub('2b_knee_oa')}
                          tone={ev.niceNg226Met ? 'info' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.crepitusOrBonyEnlargement}
                                onChange={(e) => {
                                  setEeii2bOk(false);
                                  setState((st) => ({ ...st, crepitusOrBonyEnlargement: e.target.checked }));
                                }}
                              />
                              <span>{tr('Crepitació / engrandiment ossi (NICE NG226 / ACR Altman)', 'Crepitación / agrandamiento óseo (NICE NG226 / ACR Altman)')}</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.hasOsteoarthritis}
                                onChange={(e) => {
                                  setEeii2bOk(false);
                                  setState((st) => ({ ...st, hasOsteoarthritis: e.target.checked }));
                                }}
                              />
                              <span>{tr('Artrosi confirmada / clínica (NICE NG226 / ACR)', 'Artrosis confirmada / clínica (NICE NG226 / ACR)')}</span>
                            </label>
                            <div className="grid gap-2 sm:grid-cols-2">
                              <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                                <div className="font-extrabold text-[#003B5C]">NICE NG226 / Modificat</div>
                                <p className="mt-1 text-[11px] text-slate-600">{tr('Sn 0.84 / Sp 0.85 (LR+ 5.60, LR- 0.19) · Modificat: Sn 0.89 / Sp 0.85 (LR+ 5.93, LR- 0.13).', 'Sn 0.84 / Sp 0.85 (LR+ 5.60, LR- 0.19) · Modificado: Sn 0.89 / Sp 0.85 (LR+ 5.93, LR- 0.13).')}</p>
                              </div>
                              <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                                <div className="font-extrabold text-[#003B5C]">{tr('Criteris clínics ACR (Altman) + Décary', 'Criterios clínicos ACR (Altman) + Décary')}</div>
                                <p className="mt-1 text-[11px] text-slate-600">{tr('>50 a, rigidesa <30 min, crepitació, dolor ossi, eixamplament ossi i sense calor palpable. Clúster Décary: LR+ 13.6 / LR- 0.11.', '>50 a, rigidez <30 min, crepitación, dolor óseo, ensanchamiento óseo y sin calor palpable. Clúster Décary: LR+ 13.6 / LR- 0.11.')}</p>
                              </div>
                            </div>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_eeii_2b_knee_dfp"
                          dataTestId="sub-eeii-2b-knee-dfp"
                          title={tr('B. Síndrome Femoropatel·lar / DFP (M22): Squat, Herrington i AKPP', 'B. Síndrome Femoropatelar / DFP (M22): Squat, Herrington y AKPP')}
                          subtitle={tr('Alerta vermella: Clarke aïllat desaconsellat', 'Alerta roja: Clarke aislado desaconsejado')}
                          pill={state.anteriorKneePain ? 'DFP+' : '0/1'}
                          guideIds={[{ id: 'eeii_dfp_squat_herrington', label: 'DFP' }]}
                          onOpenGuide={openGuide}
                          isOpen={openSub === '2b_knee_dfp'}
                          onToggle={() => toggleSub('2b_knee_dfp')}
                          tone={state.anteriorKneePain ? 'info' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-900">
                              {help('clarke_warning')}
                              <span className="font-bold">
                                {tr('Clarke aïllat desaconsellat (falsos positius). Prioritzar Squat, Herrington i AKPP.', 'Clarke aislado desaconsejado (falsos positivos). Priorizar Squat, Herrington y AKPP.')}
                              </span>
                            </div>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.anteriorKneePain}
                                onChange={(e) => {
                                  setEeii2bOk(false);
                                  setState((st) => ({ ...st, anteriorKneePain: e.target.checked }));
                                }}
                              />
                              <span>{tr('Dolor anterior / femoropatel·lar compatible (DFP)', 'Dolor anterior / femoropatelar compatible (DFP)')}</span>
                            </label>
                            <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-[11px] text-slate-600">
                              <strong>Squat</strong> (Sn 91–94%, LR- ~0.15–0.20) · <strong>Checklist Herrington</strong> (0–10 valg dinàmic) · <strong>AKPP</strong> (Sn 82%, Sp 89%, LR+ 7.6; monitor funcional).
                            </div>
                          </div>
                        </SubAccordion>
                      </>
                    )}

                    {!showHip ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#CBDCEB] bg-white p-3 text-slate-700">
                        <span>{tr('Focus principal: Genoll. Activeu Maluc si sospiteu dolor referit o coexistència.', 'Foco principal: Rodilla. Active Cadera si sospecha dolor referido o coexistencia.')}</span>
                        <button
                          type="button"
                          onClick={() => toggleConcomitant(true)}
                          className="rounded-lg bg-[#0066A1] px-3 py-1.5 font-bold text-white hover:bg-[#003B5C]"
                        >
                          {tr('Activar dolor concomitant de maluc', 'Activar dolor concomitante de cadera')}
                        </button>
                      </div>
                    ) : (
                      <>
                        <SubAccordion
                          id="sub_eeii_2b_hip_oa"
                          dataTestId="sub-eeii-2b-hip-oa"
                          title={tr('A. Coxartrosi (M16): Criteris clínics ACR (Altman) i patró capsular', 'A. Coxartrosis (M16): Criterios clínicos ACR (Altman) y patrón capsular')}
                          subtitle={tr('RI <15° + flexió ≤115° o dolor en RI + rigidesa ≤60 min + >50 a', 'RI <15° + flexión ≤115° o dolor en RI + rigidez ≤60 min + >50 a')}
                          pill={state.hipInternalRotLimited ? 'RI↓' : '0/1'}
                          guideIds={[{ id: 'eeii_layering_concept', label: 'Maluc' }]}
                          onOpenGuide={openGuide}
                          isOpen={openSub === '2b_hip_oa'}
                          onToggle={() => toggleSub('2b_hip_oa')}
                          tone={state.hipInternalRotLimited ? 'info' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.hipInternalRotLimited}
                                onChange={(e) => {
                                  setEeii2bOk(false);
                                  setState((st) => ({ ...st, hipInternalRotLimited: e.target.checked }));
                                }}
                              />
                              <span>{tr('RI maluc limitada / patró capsular (calçar-se / sortir del cotxe)', 'RI cadera limitada / patrón capsular (calzarse / salir del coche)')}</span>
                            </label>
                            <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-[11px] text-slate-600">
                              {tr('Criteris ACR (Altman) maluc: RI <15° + flexió ≤115°, o RI ≥15° amb dolor en RI + rigidesa matinal ≤60 min + edat >50 anys.', 'Criterios ACR (Altman) cadera: RI <15° + flexión ≤115°, o RI ≥15° con dolor en RI + rigidez matinal ≤60 min + edad >50 años.')}
                            </div>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_eeii_2b_hip_gtps"
                          dataTestId="sub-eeii-2b-hip-gtps"
                          title={tr('B. Síndrome Trocantèric / GTPS (M70.6): Falvey, SLS 30 s i ADD-R', 'B. Síndrome Trocantéreo / GTPS (M70.6): Falvey, SLS 30 s y ADD-R')}
                          subtitle={tr('Palpació rellotge Falvey, monopodal 30 s i Grimaldi ADD / ADD-R', 'Palpación reloj Falvey, monopodal 30 s y Grimaldi ADD / ADD-R')}
                          pill={state.frankTrendelenburg ? 'SLS+' : '0/1'}
                          guideIds={[{ id: 'eeii_gtps_falvey', label: 'GTPS' }]}
                          onOpenGuide={openGuide}
                          isOpen={openSub === '2b_hip_gtps'}
                          onToggle={() => toggleSub('2b_hip_gtps')}
                          tone={state.frankTrendelenburg ? 'info' : 'default'}
                        >
                          <div className="space-y-2.5">
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.frankTrendelenburg}
                                onChange={(e) => {
                                  setEeii2bOk(false);
                                  setState((st) => ({ ...st, frankTrendelenburg: e.target.checked }));
                                }}
                              />
                              <span>{tr('Trendelenburg franc / SLS 30 s dolorós (≥2/10)', 'Trendelenburg franco / SLS 30 s doloroso (≥2/10)')}</span>
                            </label>
                            <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-[11px] text-slate-600">
                              <strong>{tr('Rellotge Falvey', 'Reloj Falvey')}</strong> (Sn 80%, Sp 46.7%) · <strong>SLS 30 s</strong> · <strong>ADD</strong> (Sn 20%, Sp 68.7%) · <strong>ADD-R</strong> (Sn 38%, Sp 93.3%).
                            </div>
                          </div>
                        </SubAccordion>
                      </>
                    )}
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_2c"
                  code="2C"
                  title={tr('Cribratge inflamatori perifèric (AR / CASPAR / ASAS)', 'Cribado inflamatorio periférico (AR / CASPAR / ASAS)')}
                  subtitle={tr('ACR/EULAR 2010, CASPAR, ASAS perifèrica i microcristal·lina.', 'ACR/EULAR 2010, CASPAR, ASAS periférica y microcristalina.')}
                  isOpen={openSection === 'eeii_2c'}
                  onToggle={() => toggleSection('eeii_2c')}
                  status={s2cStatus}
                  badges={[
                    ...(state.asasCount > 0 ? [`ASAS ${state.asasCount}/5`] : []),
                    ...(periphCount > 0 ? [`${periphCount} crit.`] : []),
                    ...(microCount > 0 || state.microcrystallineOrAutoimmune ? ['Gota/CPPD'] : []),
                  ]}
                  helpTip={help('section_2c')}
                  normalAction={{
                    testId: 'normal-btn-eeii_2c',
                    isNormal: eeii2cOk && state.asasCount === 0 && asasSupportCount === 0 && periphCount === 0 && microCount === 0,
                    labelPending: tr('Marcar tot normal', 'Marcar todo normal'),
                    labelDone: tr('Tot normal', 'Todo normal'),
                    onMarkNormal: () => {
                      setState((st) => ({
                        ...st,
                        asasCount: 0,
                        vsgPcrElevated: false,
                        hlaB27Positive: false,
                        microcrystallineOrAutoimmune: false,
                        asasSupportFlags: {},
                        peripheralInflam: {},
                      }));
                      setEeii2cOk(true);
                    },
                  }}
                >
                  {(() => {
                    const togglePeriph = (group: 'acrAr' | 'caspar' | 'asasPeriph' | 'microcrystal', val: string) => {
                      setEeii2cOk(false);
                      setState((st) => {
                        const prev = st.peripheralInflam ?? {};
                        const cur = prev[group] ?? [];
                        const next = cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val];
                        return { ...st, peripheralInflam: { ...prev, [group]: next } };
                      });
                    };
                    return (
                      <div className="space-y-2.5 text-xs">
                        <div className="rounded-xl border border-[#CBDCEB] bg-white px-3.5 py-2.5 text-[11px] text-slate-600">
                          {tr(
                            'Criteris perifèrics rigorosos per a extremitat inferior: activen sospita cap a Reumatologia (MG30.30 · ID 2083458732).',
                            'Criterios periféricos rigurosos para extremidad inferior: activan sospecha hacia Reumatología (MG30.30 · ID 2083458732).'
                          )}
                        </div>

                        <SubAccordion
                          id="sub_eeii_2c_periph"
                          dataTestId="sub-eeii-2c-periph"
                          title={tr('ACR/EULAR 2010 (AR), CASPAR (Artritis Psoriàsica) i ASAS perifèrica', 'ACR/EULAR 2010 (AR), CASPAR (Artritis Psoriásica) y ASAS periférica')}
                          subtitle={tr('Afectació articular, FR/anti-CCP, psoriasi/dactilitis/entesitis i VSG/PCR', 'Afectación articular, FR/anti-CCP, psoriasis/dactilitis/entesitis y VSG/PCR')}
                          pill={`${periphCount} · ASAS ${state.asasCount}/5`}
                          isOpen={openSub === '2c_periph'}
                          onToggle={() => toggleSub('2c_periph')}
                          tone={state.asasCount >= 4 || periphCount >= 2 ? 'warning' : 'default'}
                        >
                          <div className="space-y-3">
                            <div>
                              <div className="mb-1.5 font-extrabold text-[#003B5C]">{tr('ACR/EULAR 2010 — Artritis Reumatoide (AR)', 'ACR/EULAR 2010 — Artritis Reumatoide (AR)')}</div>
                              <div className="grid gap-1.5 sm:grid-cols-2">
                                {[
                                  ['joints', tr('Afectació articular simètrica / petites articulacions', 'Afectación articular simétrica / pequeñas articulaciones')],
                                  ['serology', tr('FR o anti-CCP positius', 'FR o anti-CCP positivos')],
                                  ['apr', tr('VSG / PCR elevades', 'VSG / PCR elevadas')],
                                  ['dur6w', tr('Durada ≥ 6 setmanes', 'Duración ≥ 6 semanas')],
                                ].map(([k, lbl]) => (
                                  <label key={k} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
                                    <input type="checkbox" checked={(periph.acrAr ?? []).includes(k)} onChange={() => togglePeriph('acrAr', k)} />
                                    <span>{lbl}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                            <div>
                              <div className="mb-1.5 font-extrabold text-[#003B5C]">{tr('CASPAR — Artritis Psoriàsica', 'CASPAR — Artritis Psoriásica')}</div>
                              <div className="grid gap-1.5 sm:grid-cols-2">
                                {[
                                  ['psoriasis', tr('Psoriasi personal o familiar', 'Psoriasis personal o familiar')],
                                  ['nail', tr('Onicopatia psoriàsica', 'Onicopatía psoriásica')],
                                  ['dactylitis', tr('Dactilitis (dit en salsitxa)', 'Dactilitis (dedo en salchicha)')],
                                  ['rf_neg_bone', tr('FR (−) / neoformació òssia juxtaarticular', 'FR (−) / neoformación ósea yuxtaarticular')],
                                ].map(([k, lbl]) => (
                                  <label key={k} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
                                    <input type="checkbox" checked={(periph.caspar ?? []).includes(k)} onChange={() => togglePeriph('caspar', k)} />
                                    <span>{lbl}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                            <div>
                              <div className="mb-1.5 font-extrabold text-[#003B5C]">{tr('ASAS perifèrica', 'ASAS periférica')}</div>
                              <div className="grid gap-1.5 sm:grid-cols-2">
                                {[
                                  ['oligo', tr('Oligoartritis asimètrica (EEII)', 'Oligoartritis asimétrica (EEII)')],
                                  ['enthesitis', tr('Entesitis (Aquil·les / fàscia plantar)', 'Entesitis (Aquiles / fascia plantar)')],
                                  ['dact_spa', tr('Dactilitis o trets SpA (uveïtis / EII / HLA-B27)', 'Dactilitis o rasgos SpA (uveítis / EII / HLA-B27)')],
                                ].map(([k, lbl]) => (
                                  <label key={k} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
                                    <input type="checkbox" checked={(periph.asasPeriph ?? []).includes(k)} onChange={() => togglePeriph('asasPeriph', k)} />
                                    <span>{lbl}</span>
                                  </label>
                                ))}
                                <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#F8FBFE] p-2 font-semibold">
                                  <span>{tr('Ítem motor ASAS (0–5)', 'Ítem motor ASAS (0–5)')}</span>
                                  <input
                                    type="number"
                                    min={0}
                                    max={5}
                                    value={state.asasCount}
                                    onChange={(e) => {
                                      setEeii2cOk(false);
                                      setState((st) => ({ ...st, asasCount: Math.max(0, Math.min(5, Number(e.target.value) || 0)) }));
                                    }}
                                    className="w-14 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs"
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_eeii_2c_support"
                          dataTestId="sub-eeii-2c-support"
                          title={tr('Artritis microcristal·lina (Gota / Pseudogota CPPD) i marcadors', 'Artritis microcristalina (Gota / Pseudogota CPPD) y marcadores')}
                          subtitle={tr('Inici molt agut atraumàtic, vermellor/calor i analítica VSG/PCR/HLA-B27', 'Inicio muy agudo atraumático, enrojecimiento/calor y analítica VSG/PCR/HLA-B27')}
                          pill={`${microCount + asasSupportCount}`}
                          isOpen={openSub === '2c_support'}
                          onToggle={() => toggleSub('2c_support')}
                          tone={microCount > 0 || asasSupportCount > 0 ? 'warning' : 'default'}
                        >
                          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              <input type="checkbox" checked={(periph.microcrystal ?? []).includes('acute_red_hot')} onChange={() => togglePeriph('microcrystal', 'acute_red_hot')} />
                              <span>{tr('Inici molt agut atraumàtic + calor/vermellor', 'Inicio muy agudo atraumático + calor/rubor')}</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              <input type="checkbox" checked={(periph.microcrystal ?? []).includes('effusion_abundant')} onChange={() => togglePeriph('microcrystal', 'effusion_abundant')} />
                              <span>{tr('Vessament articular abundant', 'Derrame articular abundante')}</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.microcrystallineOrAutoimmune}
                                onChange={(e) => {
                                  setEeii2cOk(false);
                                  setState((st) => ({ ...st, microcrystallineOrAutoimmune: e.target.checked }));
                                }}
                              />
                              <span>{tr('Microcrist. / autoimmune (motor)', 'Microcrist. / autoinmune (motor)')}</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.vsgPcrElevated}
                                onChange={(e) => {
                                  setEeii2cOk(false);
                                  setState((st) => ({ ...st, vsgPcrElevated: e.target.checked }));
                                }}
                              />
                              <span>{tr('VSG / PCR elevats', 'VSG / PCR elevados')}</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 font-semibold">
                              <input
                                type="checkbox"
                                checked={state.hlaB27Positive}
                                onChange={(e) => {
                                  setEeii2cOk(false);
                                  setState((st) => ({ ...st, hlaB27Positive: e.target.checked }));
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
                  id="eeii_2d"
                  code="2D"
                  title={tr('Diagnòstic diferencial i fenotip', 'Diagnóstico diferencial y fenotipo')}
                  subtitle={tr('Desplegables A.–F. (genoll / maluc), COT/UD i fenotip dominant.', 'Desplegables A.–F. (rodilla / cadera), COT/UD y fenotipo dominante.')}
                  isOpen={openSection === 'eeii_2d'}
                  onToggle={() => toggleSection('eeii_2d')}
                  status={s2dStatus}
                  badges={[
                    ...(ddxSuspectTotal > 0 ? [`${ddxSuspectTotal} sosp.`] : []),
                    ...(showHip && ev.copenhagenLight ? [`Copen.: ${ev.copenhagenLight}`] : []),
                    ...(state.dominantPhenotype ? [state.dominantPhenotype] : []),
                  ]}
                  helpTip={help('section_2d')}
                  normalAction={{
                    testId: 'normal-btn-eeii_2d',
                    isNormal:
                      eeii2dOk &&
                      ddxSuspectTotal === 0 &&
                      state.copenhagenSqueezeScore === null &&
                      !state.posteriorHipPain &&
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
                      setState((st) => ({
                        ...st,
                        ddxStatusKnee: {},
                        ddxStatusHip: {},
                        copenhagenSqueezeScore: null,
                        posteriorHipPain: false,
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
                    const renderDdxList = (
                      group: 'knee' | 'hip',
                      items: EeiiDdxDef[]
                    ) =>
                      items.map((item) => {
                        const mapObj = group === 'knee' ? state.ddxStatusKnee : state.ddxStatusHip;
                        const st = mapObj?.[item.code] ?? '';
                        const statusLabel =
                          st === 'suspect'
                            ? tr('Sospita', 'Sospecha')
                            : st === 'discarded'
                              ? tr('Descartat', 'Descartado')
                              : tr('No valorat', 'No valorado');
                        const prefix = concomitantEnabled ? (group === 'knee' ? `[${tr('Genoll', 'Rodilla')}] ` : `[${tr('Maluc', 'Cadera')}] `) : '';
                        return (
                          <SubAccordion
                            key={`${group}_${item.code}`}
                            id={`sub_eeii_2d_${group}_${item.code}`}
                            dataTestId={`eeii-2d-${group}-${item.code}`}
                            title={`${prefix}${tr(item.titleCa, item.titleEs)}`}
                            pill={statusLabel}
                            guideIds={item.guideId ? [{ id: item.guideId, label: 'SVG' }] : undefined}
                            onOpenGuide={openGuide}
                            isOpen={openSub === `2d_${group}_${item.code}`}
                            onToggle={() => toggleSub(`2d_${group}_${item.code}`)}
                            tone={st === 'suspect' ? 'warning' : st === 'discarded' ? 'normal' : 'default'}
                          >
                            <div className="space-y-2.5">
                              <p className="text-[11px] leading-relaxed text-slate-700">
                                {tr(item.clueCa, item.clueEs)}
                              </p>
                              {group === 'hip' && item.code === 'C' && (
                                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-[#F8FBFE] p-2.5">
                                  {help('copenhagen_traffic_light')}
                                  <label className="flex items-center gap-2 font-bold text-[#003B5C]">
                                    <span>Copenhagen Squeeze (0–10):</span>
                                    <input
                                      type="number"
                                      min={0}
                                      max={10}
                                      value={state.copenhagenSqueezeScore ?? ''}
                                      onChange={(e) => {
                                        setEeii2dOk(false);
                                        setState((prev) => ({
                                          ...prev,
                                          copenhagenSqueezeScore:
                                            e.target.value === '' ? null : Math.max(0, Math.min(10, Number(e.target.value))),
                                        }));
                                      }}
                                      className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                    />
                                  </label>
                                  {ev.copenhagenLight && (
                                    <span className={`rounded-full px-2.5 py-0.5 font-extrabold ${ev.copenhagenLight === 'GREEN' ? 'bg-emerald-100 text-emerald-800' : ev.copenhagenLight === 'AMBER' ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-800'}`}>
                                      {ev.copenhagenLight}
                                    </span>
                                  )}
                                </div>
                              )}
                              {group === 'hip' && item.code === 'F' && (
                                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 font-semibold">
                                  <input
                                    type="checkbox"
                                    checked={state.posteriorHipPain}
                                    onChange={(e) => {
                                      setEeii2dOk(false);
                                      setState((prev) => ({ ...prev, posteriorHipPain: e.target.checked }));
                                    }}
                                  />
                                  <span>{tr('Dolor posterior gluti / sospita lumbar (Laslett)', 'Dolor posterior glúteo / sospecha lumbar (Laslett)')}</span>
                                </label>
                              )}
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
                                        setEeii2dOk(false);
                                        setState((prev) =>
                                          group === 'knee'
                                            ? { ...prev, ddxStatusKnee: { ...(prev.ddxStatusKnee ?? {}), [item.code]: val } }
                                            : { ...prev, ddxStatusHip: { ...(prev.ddxStatusHip ?? {}), [item.code]: val } }
                                        );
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
                      });

                    return (
                      <div className="space-y-2.5 text-xs">
                        <div className="rounded-xl border border-[#CBDCEB] bg-white px-3.5 py-2.5 text-slate-600">
                          {tr(
                            'Blocs diferencials A.–F. (filtrats per articulació), criteris COT/UD i fenotip dominant.',
                            'Bloques diferenciales A.–F. (filtrados por articulación), criterios COT/UD y fenotipo dominante.'
                          )}
                        </div>

                        {showKnee && renderDdxList('knee', EEII_KNEE_DDX_ITEMS)}
                        {showHip && renderDdxList('hip', EEII_HIP_DDX_ITEMS)}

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
                                    setState((st) => ({ ...st, [k]: e.target.checked }));
                                  }}
                                  className="mt-0.5"
                                />
                                <span>{lbl}</span>
                              </label>
                            ))}
                          </div>
                        </SubAccordion>

                        <SubAccordion
                          id="sub_eeii_2d_phenotype"
                          dataTestId="eeii-2d-phenotype"
                          title={tr('Fenotip dominant (OA / DFP / TR / LMD / GTPS / FAI / Doha / Isquiosural)', 'Fenotipo dominante (OA / DFP / TR / LMD / GTPS / FAI / Doha / Isquiosural)')}
                          pill={state.dominantPhenotype || tr('Pendent', 'Pendiente')}
                          isOpen={openSub === '2d_phenotype'}
                          onToggle={() => toggleSub('2d_phenotype')}
                          tone={state.dominantPhenotype ? 'info' : 'default'}
                        >
                          <select
                            value={state.dominantPhenotype ?? ''}
                            onChange={(e) => {
                              setEeii2dOk(false);
                              setState((st) => ({
                                ...st,
                                dominantPhenotype: e.target.value as NonNullable<EeiiState['dominantPhenotype']>,
                              }));
                            }}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#0066A1] focus:outline-none"
                          >
                            {EEII_PHENOTYPE_OPTIONS.map((opt) => (
                              <option key={opt.value || 'none'} value={opt.value}>
                                {tr(opt.ca, opt.es)}
                              </option>
                            ))}
                          </select>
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
                  title={tr('Filtre biopsicosocial i escales', 'Filtro biopsicosocial y escalas')}
                  subtitle={tr('Banderes, PROMs i Mode Pacient.', 'Banderas, PROMs y Modo Paciente.')}
                  isOpen={openSection === 'eeii_3a'}
                  onToggle={() => toggleSection('eeii_3a')}
                  status={s3aStatus}
                  badges={[
                    ...(ev.womac.answeredItems > 0 ? [`WOMAC ${ev.womac.rawScore}/96`] : []),
                    ...(ev.painDetect ? [`PD ${ev.painDetect.total}`] : []),
                    ...(state.eq5dVas !== null ? [`VAS ${state.eq5dVas}`] : []),
                  ]}
                  helpTip={help('section_3a')}
                  guideIds={[{ id: 'eeii_womac_oarsi_calcp', label: 'WOMAC / OARSI' }]}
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
                            {tr('Mode Pacient · Escales Interactives (WOMAC · painDETECT · EQ-5D)', 'Modo Paciente · Escalas Interactivas (WOMAC · painDETECT · EQ-5D)')}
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

                    {/* SubAccordion 1: Cribratge Ràpid de Banderes Biopsicosocials / Mites i Roses */}
                    <SubAccordion
                      id="sub_eeii_3a_flags"
                      dataTestId="eeii-3a-flags"
                      title={tr('Cribratge Ràpid de Banderes Biopsicosocials i Laborals', 'Cribado Rápido de Banderas Biopsicosociales y Laborales')}
                      subtitle={tr('Mites («os amb os»), crepitació, por d’escales i banderes ROSES', 'Mitos («hueso con hueso»), crepitación, miedo a escaleras y banderas ROSAS')}
                      pill={
                        yellowMythsCount + pinkFlagsCount + specificFlagsActiveCount > 0
                          ? `${yellowMythsCount + pinkFlagsCount + specificFlagsActiveCount} ${tr('act.', 'act.')}`
                          : undefined
                      }
                      tone={yellowMythsCount > 0 || specificFlagsActiveCount > 0 ? 'warning' : 'default'}
                      isOpen={openSub === '3a_flags'}
                      onToggle={() => toggleSub('3a_flags')}
                    >
                      <div className="space-y-2.5">
                        <div className="space-y-1.5">
                          {EEII_SPECIFIC_FLAGS.map((fl) => {
                            const checked = Boolean(state.specificFlags?.[fl.id]);
                            const isPink = fl.badgeCa === 'ROSA';
                            return (
                              <label
                                key={fl.id}
                                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                                  checked
                                    ? isPink
                                      ? 'border-pink-300 bg-pink-50 font-semibold text-pink-950'
                                      : 'border-amber-300 bg-amber-50 font-semibold text-amber-950'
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
                        <div className="grid gap-2 border-t border-slate-200 pt-2.5 sm:grid-cols-2">
                          <label className="rounded-lg border border-amber-200 bg-amber-50/70 p-2 font-semibold text-amber-900">
                            {tr('Recompte grogues / mites (0–3)', 'Recuento amarillas / mitos (0–3)')}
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
                            {tr('Recompte roses / fortaleses (0–2)', 'Recuento rosas / fortalezas (0–2)')}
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
                      </div>
                    </SubAccordion>

                    {/* SubAccordion 2: Escales Clíniques Essencials (Barem FisioAPiC) */}
                    <SubAccordion
                      id="sub_eeii_3a_essential"
                      dataTestId="eeii-3a-essential"
                      title={tr('Escales Clíniques Essencials (Barem FisioAPiC)', 'Escalas Clínicas Esenciales (Baremo FisioAPiC)')}
                      subtitle={tr('WOMAC (0–96 i %) i EuroQoL-5D-5L + EQ-VAS', 'WOMAC (0–96 y %) y EuroQoL-5D-5L + EQ-VAS')}
                      pill={`${state.womacItems.filter((v) => v !== null).length}/24 W`}
                      tone={ev.womac.isComplete && ev.womac.rawScore >= 36 ? 'warning' : ev.womac.answeredItems > 0 || state.eq5dVas !== null ? 'info' : 'default'}
                      isOpen={openSub === '3a_essential'}
                      onToggle={() => toggleSub('3a_essential')}
                    >
                      <div className="space-y-3.5">
                        {/* Tarjeta esencial WOMAC estilo Espatlla */}
                        <div className="rounded-xl border border-[#CBDCEB] bg-[#F8FAFC] p-3.5">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#003B5C]">
                              <span>{tr('WOMAC (24 ítems · 0–96 i %)', 'WOMAC (24 ítems · 0–96 y %)')}</span>
                              {help('womac_cutoffs')}
                              <span
                                className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                                  ev.womac.answeredItems === 0
                                    ? 'bg-slate-100 text-slate-600'
                                    : ev.womac.directExclusionApic
                                      ? 'bg-rose-100 text-rose-800'
                                      : ev.womac.breaksLowComplexity
                                        ? 'bg-amber-100 text-amber-950'
                                        : 'bg-emerald-100 text-[#15803D]'
                                }`}
                              >
                                {ev.womac.answeredItems === 0
                                  ? tr('No valorat', 'No valorado')
                                  : `${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%)${ev.womac.cifQualifier ? ` · CIF ${ev.womac.cifQualifier}` : ''}`}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setPatientModeTab('womac');
                                  setPatientModeOpen(true);
                                }}
                                className="rounded-md border border-[#CBDCEB] bg-white px-2 py-0.5 text-[10px] font-bold text-[#0066A1] hover:bg-[#E6F2FA]"
                              >
                                {tr('Mode Pacient', 'Modo Paciente')}
                              </button>
                              <button
                                type="button"
                                onClick={() => triggerPatientPrint('womac', ev.womac.answeredItems > 0)}
                                className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                              >
                                <Printer className="h-3 w-3 text-[#0066A1]" />
                                <span>A4</span>
                              </button>
                              {state.womacItems.some((v) => v !== null) && (
                                <button
                                  type="button"
                                  onClick={() => setState((st) => ({ ...st, womacItems: Array(24).fill(null) }))}
                                  className="text-[10.5px] font-semibold text-slate-500 underline hover:text-slate-800"
                                >
                                  {tr('Netejar', 'Limpiar')}
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="mb-2 grid grid-cols-3 gap-1.5 text-[10.5px] font-bold text-[#003B5C]">
                            <div className="rounded border border-slate-200 bg-white px-2 py-1">{tr('Dolor', 'Dolor')}: {ev.womac.painScore ?? '—'}/20</div>
                            <div className="rounded border border-slate-200 bg-white px-2 py-1">{tr('Rigidesa', 'Rigidez')}: {ev.womac.stiffnessScore ?? '—'}/8</div>
                            <div className="rounded border border-slate-200 bg-white px-2 py-1">{tr('Funció', 'Función')}: {ev.womac.functionScore ?? '—'}/68</div>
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
                                      <label key={it.id} className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-white px-2 py-1">
                                        <span className="min-w-0 text-[11px] leading-snug">{tr(it.ca, it.es)}</span>
                                        <select
                                          value={state.womacItems[idx] ?? ''}
                                          onChange={(e) => {
                                            const next = [...state.womacItems];
                                            next[idx] = e.target.value === '' ? null : Number(e.target.value);
                                            setState((st) => ({ ...st, womacItems: next }));
                                          }}
                                          className="shrink-0 rounded border border-slate-300 bg-[#F8FAFC] px-1.5 py-0.5 text-[11px]"
                                        >
                                          <option value="">—</option>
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
                          <p className="mt-2 text-[10.5px] text-slate-500">
                            {tr(
                              'Talls: ≤23 (.1) · 24–35 (.2 baix, APiC) · 36–47 (.2 alt, SR) · ≥48 (.3, exclusió directa APiC).',
                              'Cortes: ≤23 (.1) · 24–35 (.2 bajo, APiC) · 36–47 (.2 alto, SR) · ≥48 (.3, exclusión directa APiC).'
                            )}
                          </p>
                        </div>

                        {/* Shared EQ-5D-5L + EQ-VAS */}
                        <SharedEq5dCard
                          testIdPrefix="eeii-eq5d"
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

                        <div className="rounded-xl border border-slate-200 bg-white p-3">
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
                        </div>
                      </div>
                    </SubAccordion>

                    {/* SubAccordion 3: Escales Opcionals / Evolutives */}
                    <SubAccordion
                      id="sub_eeii_3a_optional"
                      dataTestId="eeii-3a-optional"
                      title={tr('Escales Opcionals / Evolutives (informatives · no alteren el triatge)', 'Escalas Opcionales / Evolutivas (informativas · no alteran el triaje)')}
                      subtitle="painDETECT · KOOS-12 / AKPS / VISA-P / IKDC / OARSI · HOOS-12 / iHOT-12 / VISA-G / Copenhagen · TSK-11 / PSEQ / PCS / PSFS / HADS"
                      pill={
                        (ev.painDetect ? 1 : 0) + optionalPromsFilledCount > 0
                          ? `${(ev.painDetect ? 1 : 0) + optionalPromsFilledCount}/15`
                          : undefined
                      }
                      tone={ev.painDetect?.category === 'likely' ? 'warning' : optionalPromsFilledCount > 0 ? 'info' : 'default'}
                      isOpen={openSub === '3a_optional'}
                      onToggle={() => toggleSub('3a_optional')}
                    >
                      <div className="space-y-3">
                        <PainDetectCard
                          testIdPrefix="eeii-paindetect"
                          value={state.painDetect}
                          helpEntry={isCa ? EEII_HELP_CA.paindetect : EEII_HELP_ES.paindetect}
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
                          testIdPrefix="eeii-opt-scales"
                          scales={EEII_OPTIONAL_SCALES}
                          values={state.optionalProms}
                          groupTabs={[
                            { id: 'all', labelCa: 'Totes (14)', labelEs: 'Todas (14)' },
                            { id: 'knee', labelCa: 'Genoll (5)', labelEs: 'Rodilla (5)' },
                            { id: 'hip', labelCa: 'Maluc (4)', labelEs: 'Cadera (4)' },
                            { id: 'common', labelCa: 'Comunes (5)', labelEs: 'Comunes (5)' },
                          ]}
                          onChangeValue={(id, val) =>
                            setState((st) => ({
                              ...st,
                              optionalProms: {
                                ...st.optionalProms,
                                [id]: val === null ? '' : String(val),
                              },
                            }))
                          }
                        />
                      </div>
                    </SubAccordion>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_3b"
                  code="3B"
                  title={tr('Codificació CIM i objectius pactats', 'Codificación CIM y objetivos pactados')}
                  subtitle={tr('Diagnòstic CIM-10 i objectiu compartit (SDM).', 'Diagnóstico CIM-10 y objetivo compartido (SDM).')}
                  isOpen={openSection === 'eeii_3b'}
                  onToggle={() => toggleSection('eeii_3b')}
                  status={s3bStatus}
                  badges={state.cim10 ? [state.cim10] : []}
                  helpTip={help('section_3b')}
                >
                  <div className="space-y-3 text-xs">
                    {(() => {
                      const selOpt = sharedSchema.cim10_options.find((o) => o.code === state.cim10);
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
                            onChange={(e) => setState((s) => ({ ...s, cim10: e.target.value as '' | EeiiCim10 }))}
                            className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#0066A1] focus:bg-white focus:outline-none"
                          >
                            <option value="">{tr('— Seleccionar —', '— Seleccionar —')}</option>
                            {sharedSchema.cim10_options.map((opt) => (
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
                          placeholder={tr('Ex.: caminar 30 min o pujar 2 pisos sense brot > 24 h.', 'Ej.: caminar 30 min o subir 2 pisos sin brote > 24 h.')}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs font-normal text-slate-800 focus:border-[#0066A1] focus:bg-white focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>
                </SectionAccordion>

                <SectionAccordion
                  id="eeii_3c"
                  code="3C"
                  title={tr('Matriu CIF', 'Matriz CIF')}
                  subtitle={tr('Dominis b · s · d · e (tall ≥ .3).', 'Dominios b · s · d · e (corte ≥ .3).')}
                  isOpen={openSection === 'eeii_3c'}
                  onToggle={() => toggleSection('eeii_3c')}
                  status={s3cStatus}
                  badges={Object.values(cifDomains).some((v) => v !== 0) ? [tr(`d màx. .${maxD}`, `d máx. .${maxD}`)] : []}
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
                  title={tr('Prescriptor i PDF', 'Prescriptor y PDF')}
                  subtitle={tr('Taula 3, S02–S07 i fenotips.', 'Tabla 3, S02–S07 y fenotipos.')}
                  isOpen={openSection === 'eeii_4a'}
                  onToggle={() => toggleSection('eeii_4a')}
                  status={s4aStatus}
                  badges={[...(state.selectedSessionId || ev.recommendedSessionId ? [activeSession.session_code] : []), ...(ev.taula3.total !== null ? [`T3 ${ev.taula3.total}/19`] : [])]}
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
                        <span className="font-extrabold text-[#003B5C]">{tr('Taula 3 CatSalut (6–19 pts)', 'Tabla 3 CatSalut (6–19 pts)')}: {ev.taula3.total ?? '—'}/19</span>
                        <span className="rounded-full bg-[#E6F2FA] px-2.5 py-0.5 text-[10.5px] font-bold text-[#003B5C]">
                          {ev.taula3.band === null ? tr('Pendent (6 ítems)', 'Pendiente (6 ítems)') : ev.taula3.band === 'LOW' ? tr('7–10 Baixa', '7–10 Baja') : tr('11–19 Mitjana-Alta', '11–19 Media-Alta')}
                        </span>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {sharedSchema.taula_3_catsalut.dimensions.map((dim) => {
                          const key = dim.key as keyof Taula3Input;
                          return (
                            <label key={dim.key} className="text-[11px] font-semibold text-slate-700">
                              {tr(dim.label_ca, dim.label_es)}
                              <select
                                value={state.taula3[key] ?? ''}
                                onChange={(e) => setState((s) => ({ ...s, taula3: { ...s.taula3, [key]: e.target.value === '' ? null : (Number(e.target.value) as 1 | 2 | 3 | 4) } }))}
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
                  title={tr('Factors modificables i xarxa de seguretat', 'Factores modificables y red de seguridad')}
                  subtitle={tr('Consells actius, CW/BSA i senyals d’alarma.', 'Consejos activos, CW/BSA y señales de alarma.')}
                  isOpen={openSection === 'eeii_4b'}
                  onToggle={() => toggleSection('eeii_4b')}
                  status={s4bStatus}
                  badges={[...(ev.trafficLight ? [ev.trafficLight.color] : []), ...(ev.bsa2026Status.required ? ['BSA 2026'] : [])]}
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
                        <span>{tr('Semàfor de càrrega 24–48 h', 'Semáforo de carga 24–48 h')}: {ev.trafficLight?.color ?? tr('Pendent', 'Pendiente')}</span>
                        {help('traffic_light_24h')}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <label className="font-semibold">
                          EVA {tr('durant exercici', 'durante ejercicio')}: {state.trafficLightInput.evaDuring ?? '—'}/10
                          <input type="range" min={0} max={10} value={state.trafficLightInput.evaDuring ?? 0} onChange={(e) => setState((st) => ({ ...st, trafficLightInput: { ...st.trafficLightInput, evaDuring: Number(e.target.value) } }))} className="clinical-slider mt-1 w-full" />
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={state.trafficLightInput.returnedToBaselineWithin24h === true} onChange={(e) => setState((st) => ({ ...st, trafficLightInput: { ...st.trafficLightInput, returnedToBaselineWithin24h: e.target.checked } }))} />
                          <span>{tr('Torna al basal ≤ 24 h', 'Vuelve al basal ≤ 24 h')}</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={state.trafficLightInput.extraMorningStiffnessOrSwelling === true} onChange={(e) => setState((st) => ({ ...st, trafficLightInput: { ...st.trafficLightInput, extraMorningStiffnessOrSwelling: e.target.checked } }))} />
                          <span>{tr('Vessament / rigidesa extra', 'Derrame / rigidez extra')}</span>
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
        /* ================= VISTA 2 — INFORME COMPLETO eCAP (MOLDE MAESTRO LUMBAR) ================= */
        (() => {
          const isInsufficient = ev.destination === 'INSUFFICIENT_DATA';
          const isUrgent = ev.destination === 'URGENCIES';
          const dateStr = new Date().toLocaleDateString(isCa ? 'ca-ES' : 'es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
          const profileStr = `${state.age !== null ? `${state.age}a` : tr('Edat N/V', 'Edad N/V')} · ${formatJointMode(state.jointMode, isCa)}`;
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
            { id: 't_f0', dimension: tr('Seguretat Filtre 0 (Sèptica / Ottawa / Wells)', 'Seguridad Filtro 0 (Séptica / Ottawa / Wells)'), lowCutoff: tr('0 alertes · Ottawa/Wells negatius', '0 alertas · Ottawa/Wells negativos'), highCutoff: tr('≥ 1 bandera o exclusió cartera APiC', '≥ 1 bandera o exclusión cartera APiC') },
            { id: 't_chr', dimension: tr('Cronologia i trauma', 'Cronología y trauma'), lowCutoff: tr('≥ 6 setm. · sense trauma agut', '≥ 6 sem · sin trauma agudo'), highCutoff: tr('< 6 setm. (EAP) o trauma agut', '< 6 sem (EAP) o trauma agudo') },
            { id: 't_eva', dimension: 'EVA (0–10)', lowCutoff: 'EVA ≤ 6/10', highCutoff: 'EVA > 6/10 (SR)' },
            { id: 't_wom', dimension: 'WOMAC (0–96)', lowCutoff: tr('≤ 23 (.1) · 24–35 (.2 baixa)', '≤ 23 (.1) · 24–35 (.2 baja)'), highCutoff: tr('36–47 (SR) · ≥ 48 (exclusió directa APiC)', '36–47 (SR) · ≥ 48 (exclusión directa APiC)') },
            { id: 't_eq', dimension: 'EQ-5D-5L / EQ-VAS', lowCutoff: tr('Màx. 1–2 · VAS ≥ 60', 'Máx. 1–2 · VAS ≥ 60'), highCutoff: tr('Màx. ≥ 3 · VAS < 60', 'Máx. ≥ 3 · VAS < 60') },
            { id: 't_flr', dimension: tr('Prova del sòl i Barthel', 'Prueba de suelo y Barthel'), lowCutoff: tr('Autònom · Barthel ≥ 80', 'Autónomo · Barthel ≥ 80'), highCutoff: tr('No autònom o Barthel < 80', 'No autónomo o Barthel < 80') },
            { id: 't_rom', dimension: tr('Flexió (90°/95°) i MRC', 'Flexión (90°/95°) y MRC'), lowCutoff: tr('Genoll ≥ 90° · Maluc ≥ 95° · MRC 5/5', 'Rodilla ≥ 90° · Cadera ≥ 95° · MRC 5/5'), highCutoff: tr('< 90° / < 95° · MRC ≤ 4 o Trendelenburg', '< 90° / < 95° · MRC ≤ 4 o Trendelenburg') },
            { id: 't_t3', dimension: tr('Taula 3 (6–19 pts) i BSA 2026', 'Tabla 3 (6–19 pts) y BSA 2026'), lowCutoff: tr('7–10 pts (Baixa complexitat)', '7–10 pts (Baja complejidad)'), highCutoff: tr('11–19 pts (SR) · RX + conservador previ COT maluc', '11–19 pts (SR) · RX + conservador previo COT cadera') },
          ];

          const summaryCards: ReportSummaryCard[] = [];
          const p1Items: string[] = [];
          if (state.age !== null) p1Items.push(`${tr('Edat:', 'Edad:')} ${state.age} ${tr('anys', 'años')}`);
          p1Items.push(`${tr('Articulació:', 'Articulación:')} ${formatJointMode(state.jointMode, isCa)}`);
          if (state.durationWeeks !== null) p1Items.push(`${tr('Evolució:', 'Evolución:')} ${state.durationWeeks} ${tr('setm.', 'sem')}`);
          if (state.eva !== null) p1Items.push(`EVA: ${state.eva}/10`);
          if (state.healthSeekingQuestion.trim()) p1Items.push(`RPS: ${state.healthSeekingQuestion.trim()}`);
          if (p1Items.length > 1 || !isInsufficient) summaryCards.push({ id: '1a', title: tr('1A · Perfil, evolució i EVA', '1A · Perfil, evolución y EVA'), items: p1Items, onEdit: () => jumpTo(1, 'eeii_1a') });

          const p1bItems: string[] = [];
          if (filter0ReviewedNormal && !hasAnyFilter0Flag) p1bItems.push(tr('Filtre 0 revisat negatiu (sèptica, Ottawa, Wells, exclusions)', 'Filtro 0 revisado negativo (séptica, Ottawa, Wells, exclusiones)'));
          if (hasAnyFilter0Flag) p1bItems.push(tr('Alertes actives al Filtre 0', 'Alertas activas en Filtro 0'));
          if (p1bItems.length) summaryCards.push({ id: '1b', title: tr('1B · Banderes vermelles', '1B · Banderas rojas'), items: p1bItems, onEdit: () => jumpTo(1, 'eeii_1b') });

          const p1cItems: string[] = [];
          if (state.kneeFlexionDeg !== null) p1cItems.push(`${tr('Flexió genoll:', 'Flexión rodilla:')} ${state.kneeFlexionDeg}°`);
          if (state.hipFlexionDeg !== null) p1cItems.push(`${tr('Flexió maluc:', 'Flexión cadera:')} ${state.hipFlexionDeg}°`);
          if (state.mrcMin !== null) p1cItems.push(`MRC mín.: ${state.mrcMin}/5`);
          if (ev.niceNg226Met) p1cItems.push('NICE NG226 OA+');
          if (state.asasCount > 0) p1cItems.push(`ASAS: ${state.asasCount}/5`);
          if (p1cItems.length) summaryCards.push({ id: '1c', title: tr('1C/2B–2D · BA/ROM i Clústers', '1C/2B–2D · BA/ROM y Clústeres'), items: p1cItems, onEdit: () => jumpTo(1, 'eeii_1c') });

          const p3Items: string[] = [];
          if (ev.womac.answeredItems > 0) p3Items.push(`WOMAC: ${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}%)`);
          if (ev.painDetect) p3Items.push(`painDETECT: ${ev.painDetect.total}/38 (${ev.painDetect.category})`);
          if (state.eq5dMaxLevel !== null || state.eq5dVas !== null) p3Items.push(`EQ-5D ${tr('màx.', 'máx.')} ${state.eq5dMaxLevel ?? '—'} · VAS ${state.eq5dVas ?? '—'}/100`);
          if (state.barthel !== null) p3Items.push(`Barthel: ${state.barthel}/100`);
          if (sdmGoal.trim()) p3Items.push(`SDM: ${sdmGoal.trim()}`);
          if (p3Items.length) summaryCards.push({ id: '3a', title: tr('3A/3B · PROMs i objectius', '3A/3B · PROMs y objetivos'), items: p3Items, onEdit: () => jumpTo(3, 'eeii_3a') });

          const cifItems: ReportCifItem[] = [
            { code: 'b280', value: cifDomains.bPain, name: tr('Dolor articular', 'Dolor articular'), affects: tr('Càrrega i tolerància postural', 'Carga y tolerancia postural') },
            { code: 'b710', value: cifDomains.bMobility, name: tr('Mobilitat articular', 'Movilidad articular'), affects: tr('Flexió / rotació funcional', 'Flexión / rotación funcional') },
            { code: 'b730', value: cifDomains.bStrength, name: tr('Força muscular', 'Fuerza muscular'), affects: tr('Control de genoll i pelvis', 'Control de rodilla y pelvis') },
            { code: 's750', value: cifDomains.sJoint, name: tr('Extremitat inferior', 'Extremidad inferior'), affects: tr('Cartílag, tendó o càpsula', 'Cartílago, tendón o cápsula') },
            { code: 'd450', value: cifDomains.dWalking, name: tr('Caminar', 'Caminar'), affects: tr('Distància i tolerància a la marxa', 'Distancia y tolerancia a la marcha'), isAct: true },
            { code: 'd4551', value: cifDomains.dStairs, name: tr('Pujar i baixar escales', 'Subir y bajar escaleras'), affects: tr('Control en càrrega excèntrica', 'Control en carga excéntrica'), isAct: true },
            { code: 'd850', value: cifDomains.dAvdWork, name: tr('Feina i AVD', 'Trabajo y AVD'), affects: tr('Jornada laboral i autonomia', 'Jornada laboral y autonomía'), isAct: true },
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
            : ev.imagingBlockedRoutine
              ? tr('Evitar RX/RM rutinària (Choosing Wisely). Documentar criteris clínics NICE / WOMAC / CIF.', 'Evitar RX/RM rutinaria (Choosing Wisely). Documentar criterios clínicos NICE / WOMAC / CIF.')
              : tr('Valorar imatge dirigida segons sospita clínica o protocol BSA 2026.', 'Valorar imagen dirigida según sospecha clínica o protocolo BSA 2026.');
          const reqItems = isInsufficient
            ? []
            : [
                tr('CIM-10 i exclusió explícita de sèptica / Ottawa / Wells / bloqueig meniscal', 'CIM-10 y exclusión explícita de séptica / Ottawa / Wells / bloqueo meniscal'),
                tr('Cronologia + EVA + WOMAC (0–96) + EQ-5D-5L + prova de sòl + Barthel', 'Cronología + EVA + WOMAC (0–96) + EQ-5D-5L + prueba de suelo + Barthel'),
                tr('BA/ROM funcional (genoll 90° / maluc 95°), MRC i cribratge creuat', 'BA/ROM funcional (rodilla 90° / cadera 95°), MRC y cribado cruzado'),
                ...(ev.bsa2026Status.required
                  ? [tr('BSA 2026 COT maluc: RX pelvis en càrrega + RX axial + tractament conservador previ', 'BSA 2026 COT cadera: RX pelvis en carga + RX axial + tratamiento conservador previo')]
                  : []),
              ];

          const planRecs = isInsufficient
            ? []
            : (showKnee ? kneeSchema.phenotype_protocols : [])
                .concat(showHip ? hipSchema.phenotype_protocols : [])
                .slice(0, 4)
                .map((p) => ({
                  id: p.id,
                  title: tr(p.title_ca, p.title_es),
                  body: tr(p.detail_ca, p.detail_es),
                }));

          return (
            <ReportViewShell
              title={tr('Informe Clínic eCAP — Extremitat Inferior (EEII v1.0.0)', 'Informe Clínico eCAP — Extremidad Inferior (EEII v1.0.0)')}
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
                  title={tr('Informe Clínic de Cribratge — Extremitat Inferior (EEII)', 'Informe Clínico de Cribado — Extremidad Inferior (EEII)')}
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
                trajectoryBadge={ev.painMechanism ? formatJointMode(state.jointMode, isCa) : null}
                extraBadges={[
                  ...(ev.bsa2026Status.required && !ev.bsa2026Status.complete ? ['BSA 2026!'] : []),
                  ...(ev.womac.directExclusionApic ? ['WOMAC ≥48'] : []),
                  ...(ev.niceNg226Met && showKnee ? ['NICE OA+'] : []),
                ]}
                ecapCode={isInsufficient ? null : ecapCodeDisplay}
                scoreBand={ev.taula3.total !== null ? `T3: ${ev.taula3.total}/19` : tr('Sense estratificar', 'Sin estratificar')}
                destinationText={
                  isInsufficient
                    ? tr('Completar mòduls clínics per calcular complexitat i circuit', 'Completar módulos clínicos para calcular complejidad y circuito')
                    : ev.bsa2026Status.required && !ev.bsa2026Status.complete
                      ? tr('ALERTA BSA 2026: pendent RX / conservador', 'ALERTA BSA 2026: pendiente RX / conservador')
                      : ev.imagingBlockedRoutine
                        ? tr('Sense imatge rutinària (Choosing Wisely)', 'Sin imagen rutinaria (Choosing Wisely)')
                        : tr('Valorar imatge dirigida', 'Valorar imagen dirigida')
                }
                rationaleItems={isInsufficient ? [] : (isCa ? ev.reasonsCa : ev.reasonsEs)}
                principleNote={tr(
                  'Algoritme estratificat ICS · APiC / CatSalut amb Filtre 0 (sèptica, Ottawa, Wells), NICE NG226, WOMAC (0–96), protocol BSA 2026 i Taula 3 (6–19 pts).',
                  'Algoritmo estratificado ICS · APiC / CatSalut con Filtro 0 (séptica, Ottawa, Wells), NICE NG226, WOMAC (0–96), protocolo BSA 2026 y Tabla 3 (6–19 pts).'
                )}
                topAlerts={
                  ev.bsa2026Status.required && !ev.bsa2026Status.complete ? (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-semibold text-amber-950">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <span>
                        {tr(`ALERTA BSA 2026 (COT maluc) — pendent: ${ev.bsa2026Status.missingCa.join(', ')}.`, `ALERTA BSA 2026 (COT cadera) — pendiente: ${ev.bsa2026Status.missingEs.join(', ')}.`)}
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
                  onAdjust={() => jumpTo(3, 'eeii_3c')}
                />
              </ReportSectionCard>

              <ReportChecklistCard
                serviceLabel={serviceLabel}
                summaryText={reqSummary}
                items={reqItems}
                checkedMap={reportChecklist}
                onToggleItem={(idx) => setReportChecklist((prev) => ({ ...prev, [idx]: !prev[idx] }))}
              >
                {ev.bsa2026Status.required && (
                  <div className={`rounded-xl border p-3 text-xs ${ev.bsa2026Status.complete ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>
                    <strong>
                      {ev.bsa2026Status.complete
                        ? tr('Protocol BSA 2026: COMPLET.', 'Protocolo BSA 2026: COMPLETO.')
                        : tr(`ALERTA BSA 2026 — pendent: ${ev.bsa2026Status.missingCa.join(', ')}.`, `ALERTA BSA 2026 — pendiente: ${ev.bsa2026Status.missingEs.join(', ')}.`)}
                    </strong>
                  </div>
                )}
              </ReportChecklistCard>

              <ReportPlanSafetyCard
                recommendations={planRecs}
                naturalHistoryTitle={tr(eeiiEducation.naturalHistory.title.ca, eeiiEducation.naturalHistory.title.es)}
                naturalHistoryBody={
                  <div className="space-y-1.5">
                    <p>{tr(sharedSchema.communication_scripts_nocebo_free.cartilage_sponge_ca, sharedSchema.communication_scripts_nocebo_free.cartilage_sponge_es)}</p>
                    <ul className="list-disc space-y-0.5 pl-4">
                      {eeiiEducation.naturalHistory.points.map((pt, i) => (
                        <li key={i}>{tr(pt.ca, pt.es)}</li>
                      ))}
                    </ul>
                  </div>
                }
                safetyNetText={tr(
                  'Reconsultar urgentment si apareixen febre amb articulació calenta o molt inflada, incapacitat per carregar pes / bloqueig real, inflor asimètrica o dolor al panxell (TVP), cama freda o pàl·lida, dolor nocturn insuportable o pèrdua de força neurològica.',
                  'Reconsultar urgentemente si aparecen fiebre con articulación caliente o muy hinchada, incapacidad para apoyar peso / bloqueo real, hinchazón asimétrica o dolor en pantorrilla (TVP), pierna fría o pálida, dolor nocturno insoportable o pérdida de fuerza neurológica.'
                )}
              >
                {!isInsufficient && !ev.blockedImmediately && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBDCEB] bg-[#F4F8FB] p-3.5 text-xs">
                    <div>
                      <div className="font-extrabold text-[#003B5C]">
                        {activeSession.session_code} — {tr(activeSession.title_ca, activeSession.title_es)} (RPE {activeSession.rpe_target})
                      </div>
                      <div className="text-[11px] text-slate-600">{activeSession.file}</div>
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
                preTestId="eeii-report-ecap-pre"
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

      {/* Modal Mode Pacient unificado (touch ≥ 44 px, Escape, sincronizado, sin RGPD) */}
      <PatientModeShell
        open={patientModeOpen}
        testId="eeii-patient-mode-modal"
        title={tr('Mode Pacient · Qüestionaris d’Extremitat Inferior (EEII)', 'Modo Paciente · Cuestionarios de Extremidad Inferior (EEII)')}
        subtitle={tr('Lectura còmoda per a pacient · Càlcul automàtic i impressió individual en A4', 'Lectura cómoda para paciente · Cálculo automático e impresión individual en A4')}
        tabs={[
          { id: 'womac', label: 'WOMAC', scoreBadge: ev.womac.answeredItems > 0 ? `${ev.womac.rawScore}/96` : `${state.womacItems.filter((v) => v !== null).length}/24` },
          { id: 'paindetect', label: 'painDETECT', scoreBadge: ev.painDetect ? `${ev.painDetect.total}/38` : 'NR' },
          { id: 'eq5d', label: 'EuroQoL-5D', scoreBadge: state.eq5dVas !== null ? `VAS ${state.eq5dVas}` : `${Object.keys(state.eq5dDimensions ?? {}).length}/5` },
        ]}
        activeTab={patientModeTab}
        onSelectTab={(id) => setPatientModeTab(id as 'womac' | 'paindetect' | 'eq5d')}
        onClose={() => setPatientModeOpen(false)}
        onPrintBlank={() => triggerPatientPrint(patientModeTab, false)}
        onPrintFilled={() => triggerPatientPrint(patientModeTab, true)}
        footerText={
          patientModeTab === 'womac'
            ? `WOMAC: ${ev.womac.answeredItems > 0 ? `${ev.womac.rawScore}/96` : '—/96'} (${ev.womac.percent ?? '—'}%)`
            : patientModeTab === 'paindetect'
              ? `painDETECT: ${ev.painDetect?.total ?? '—'}/38`
              : `EQ-VAS: ${state.eq5dVas ?? '—'}/100`
        }
      >
        <div className="space-y-4 text-sm">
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
                      <div key={it.id} className="rounded-xl border border-slate-200 bg-white p-3.5">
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
                </div>
              ))}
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
            <SharedEq5dCard
              touchMode
              testIdPrefix="eeii-modal-eq5d"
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
                  WOMAC Total: {ev.womac.answeredItems > 0 ? `${ev.womac.rawScore}/96` : '—/96'} ({ev.womac.percent ?? '—'}%)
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

export default EeiiModule;
