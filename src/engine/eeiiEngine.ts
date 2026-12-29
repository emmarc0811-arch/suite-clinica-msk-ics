/* Motor clínico estricto (TypeScript sin @ts-nocheck) para Extremidad Inferior (EEII v1.0.0 — ICS · APiC / CatSalut).
 * Fase A1: estado inicial 100 % vacío/nullable (INSUFFICIENT_DATA azul neutro), BA / ROM completo y eCAP limpio en blanco.
 */

import {
  calcPainDetect,
  calcWomac,
  evaluateTrafficLight24h,
  needsChronicPainCalCp,
  type Cie11Suggestion,
  type PainDetectResult,
  type PainMechanism,
  type TrafficLight,
  type TrafficLightResult,
  type WomacResult,
} from './sharedTriage.ts';
import {
  calcTaula3Complexity,
  type Taula3Input,
  type Taula3Result,
} from './cervicalEngine.ts';
import { CANAL_SALUT_EEII_CATALOG } from '../exercises/canalSalutCatalog.ts';

export type EeiiLang = 'ca' | 'es';
export type EeiiJointMode = 'knee' | 'hip' | 'mixed';

export type EeiiDestination =
  | 'INSUFFICIENT_DATA'
  | 'URGENCIES'
  | 'COT_PREFERENT'
  | 'COT_ORDINARIA'
  | 'REUMATOLOGIA'
  | 'UNITAT_DOLOR'
  | 'SR'
  | 'FISIOAPIC'
  | 'EAP';

export type EeiiCim10 =
  | 'M17'
  | 'M16'
  | 'M22'
  | 'M70.6'
  | 'M23.2'
  | 'M76.5'
  | 'M76.3'
  | 'Z96.64/65';

export type EeiiSessionId =
  | 'EEII_S02'
  | 'EEII_S03'
  | 'EEII_S04'
  | 'EEII_S05'
  | 'EEII_S06'
  | 'EEII_S07';

export interface EeiiState {
  jointMode: EeiiJointMode;
  healthSeekingQuestion: string;
  age: number | null;
  durationWeeks: number | null;
  episodesPerYear: number | null;
  traumaMechanism: boolean;

  // Filtro 0: Red flags
  redFlags: {
    septicArthritis: boolean;
    vascularDvtIschemia: boolean;
    neuroCaudaEquina: boolean;
    sonkSifkAvascularStress: boolean;
    neoplasiaBoneTumor: boolean;
  };
  ottawa: {
    age55WithTrauma: boolean;
    isolatedPatella: boolean;
    fibularHead: boolean;
    cannotFlex90: boolean;
    cannotWalk4Steps: boolean;
  };
  wells: {
    calfSwelling3cm: boolean;
    warmthErythemaDeepPain: boolean;
    immobilizationSurgeryCancer: boolean;
    distalColdNoPulse: boolean;
  };
  exclusions: {
    traumaAcuteOrSequelae: boolean;
    activeEffusionWarmth: boolean;
    trueMeniscalLock: boolean;
    acutePrepatellarBursitis: boolean;
    recentProsthesisZ96: boolean;
    mriBoneEdemaMeniscalLigCondro4: boolean;
    inflammatoryArthropathy: boolean;
  };

  // Filtro 1A: Patrón 24 h y fenotipado
  eva: number | null;
  evaAssessed?: boolean;
  highIrritability: boolean | null;
  activityRelatedJointPain: boolean | null;
  morningStiffnessMin: number | null;
  nightPainDisturbsSleep: boolean;
  asasCount: number; // 0..5
  vsgPcrElevated: boolean;
  hlaB27Positive: boolean;
  microcrystallineOrAutoimmune: boolean;
  crepitusOrBonyEnlargement: boolean;
  anteriorKneePain: boolean;
  posteriorHipPain: boolean;
  painDetect: {
    enabled: boolean;
    sensoryItems7: [number, number, number, number, number, number, number];
    courseScore: -1 | 0 | 1;
    radiates: boolean;
  };

  // Filtro 1B/1C: Exploración y BA / ROM completo
  mrcMin: 0 | 1 | 2 | 3 | 4 | 5 | null;
  instabilityOrGivingWay: boolean;
  kneeFlexionDeg: number | null;
  kneeExtensionDeficitDeg: number | null;
  kneeWblt?: string;
  kneeEffusionSweep?: '' | 'none' | 'mild' | 'moderate_severe';
  hipFlexionDeg: number | null;
  hipExtensionDeg?: number | null;
  hipInternalRotDeg?: number | null;
  hipExternalRotDeg?: number | null;
  hipAbductionDeg?: number | null;
  hipInternalRotLimited: boolean;
  frankTrendelenburg: boolean;
  copenhagenSqueezeScore: number | null; // 0..10
  failedWhoStep3: boolean;
  oralIntoleranceOrInterventional: boolean;
  verySevereAbvdOrInvalidatingIt: boolean;
  oaGrade34SurgicalOrInjection: boolean;
  postTraumaticSecondaryOa: boolean;
  severeCoxarthrosisOrYoung: boolean;
  symptomaticDeformity: boolean;
  surgicalPatellofemoral: boolean;
  refractoryTrochanteritisAfterRhb: boolean;

  // BSA 2026 previo a COT cadera
  bsa2026: {
    rxPelvisWeightBearing: boolean;
    rxAxialHip: boolean;
    priorConservativeDone: boolean;
  };

  // Filtro 2: PROMs, opcionales, CIF, CIE-11
  womacItems: Array<number | null>; // 24 ítems (0–4)
  barthel: number | null;
  floorTestAutonomous: boolean | null;
  eq5dMaxLevel: 1 | 2 | 3 | 4 | 5 | null;
  eq5dVas: number | null;
  eq5dDimensions?: Record<string, number>;
  specificFlags?: Record<string, boolean>;
  cifActivitiesMax: 0 | 1 | 2 | 3 | 4 | null;
  cim10: '' | EeiiCim10;
  hasOsteoarthritis: boolean;
  calCpDistress: number | null;
  calCpInterference: number | null;
  budapestSymptomCategories: number; // 0..4
  budapestSignCategories: number; // 0..4
  budapestDiscreteNerveInjury: boolean;

  // PROMs opcionales de seguimiento
  optionalProms: {
    akpsKujala: string;
    koos: string;
    hoos: string;
    oarsiCoreSet: string;
    psfs: string;
    tsk11: string;
    pseq: string;
    visaP?: string;
    ikdcLysholm?: string;
    ihot12?: string;
    visaG?: string;
    copenhagen?: string;
    pcs?: string;
    hads?: string;
  };

  // Filtro 3: Circuito, Taula 3 y semáforo
  priorGroupLast12m: boolean;
  failedFisioApicGroup: boolean;
  relapsePostSr3m: boolean;
  groupCommitment: boolean | null;
  taula3: Taula3Input;
  trafficLightInput: {
    evaDuring: number | null;
    returnedToBaselineWithin24h: boolean | null;
    extraMorningStiffnessOrSwelling: boolean | null;
  };
  selectedSessionId: EeiiSessionId | null;
  clinicianNote: string;

  // Registro informativo de Filtre CIF exprés (1D)
  peg3?: { p: number | null; e: number | null; g: number | null };
  peg3PManual?: boolean;
  priorTreatments?: string[];
  diagnosticTests?: string[];
  diagnosticNote?: string;
  trajectoryOverride?: '' | 'A' | 'B' | 'C' | 'D';

  // Registro informativo de Perfil 1A
  sex?: '' | 'female' | 'male' | 'other';
  affectedSide?: '' | 'right' | 'left' | 'bilateral';
  workStatus?: '' | 'active_no_it' | 'active_it' | 'retired_other';
  activeIt?: boolean;
  onsetMechanism?: '' | 'insidious' | 'overload' | 'trauma' | 'twist';
  nightBehavior?: '' | 'no_night' | 'positional' | 'second_half' | 'constant';

  // Registro informativo de checklist DDx A.–E. (2D), fenotipo y marcadores de soporte ASAS (2C)
  ddxStatusKnee?: Partial<Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F', '' | 'discarded' | 'suspect'>>;
  ddxStatusHip?: Partial<Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F', '' | 'discarded' | 'suspect'>>;
  dominantPhenotype?: '' | 'OA' | 'DFP' | 'TR' | 'LMD' | 'GTPS' | 'FAI' | 'DOHA' | 'HAMSTRING';
  asasSupportFlags?: {
    psoriasis?: boolean;
    ibd?: boolean;
    enthesitis?: boolean;
    peripheralArthritis?: boolean;
  };
  // Registro informativo Fase B1: ALÍCIA, comportamiento mecánico 24h, 5 bloques de riesgo y cribado periférico 2C
  aliciaZones?: string[];
  aliciaIrradiation?: string[];
  aliciaCharacteristics?: string[];
  mechActivities24h?: string[];
  riskFactors5?: string[];
  peripheralInflam?: {
    acrAr?: string[];
    caspar?: string[];
    asasPeriph?: string[];
    microcrystal?: string[];
  };
}

export interface Bsa2026Status {
  required: boolean;
  complete: boolean;
  missingCa: string[];
  missingEs: string[];
}

export interface EeiiEvaluation {
  destination: EeiiDestination;
  ecapCode: string;
  filterReached: 0 | 1 | 2 | 3;
  blockedImmediately: boolean;
  titleCa: string;
  titleEs: string;
  reasonsCa: string[];
  reasonsEs: string[];
  ottawaPositive: boolean;
  wellsPositive: boolean;
  niceNg226Met: boolean;
  niceModifiedMet: boolean;
  crossScreenHipForKnee: boolean;
  crossScreenLumbarLaslettForHip: boolean;
  copenhagenLight: TrafficLight | null;
  womac: WomacResult;
  painDetect: PainDetectResult | null;
  painMechanism: PainMechanism | null;
  taula3: Taula3Result;
  goldenRuleBreaksCa: string[];
  goldenRuleBreaksEs: string[];
  bsa2026Status: Bsa2026Status;
  calCpActive: boolean;
  cie11Suggestions: Cie11Suggestion[];
  imagingBlockedRoutine: boolean;
  trafficLight: TrafficLightResult | null;
  recommendedSessionId: EeiiSessionId | null;
}

const FISIOAPIC_BASIC_CIM10: ReadonlySet<string> = new Set(['M17', 'M16', 'M22', 'M70.6']);

export function createInitialEeiiState(jointMode: EeiiJointMode = 'knee'): EeiiState {
  return {
    jointMode,
    healthSeekingQuestion: '',
    age: null,
    durationWeeks: null,
    episodesPerYear: null,
    traumaMechanism: false,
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
    eva: null,
    evaAssessed: false,
    highIrritability: null,
    activityRelatedJointPain: null,
    morningStiffnessMin: null,
    nightPainDisturbsSleep: false,
    asasCount: 0,
    vsgPcrElevated: false,
    hlaB27Positive: false,
    microcrystallineOrAutoimmune: false,
    crepitusOrBonyEnlargement: false,
    anteriorKneePain: false,
    posteriorHipPain: false,
    painDetect: {
      enabled: false,
      sensoryItems7: [0, 0, 0, 0, 0, 0, 0],
      courseScore: 0,
      radiates: false,
    },
    mrcMin: null,
    instabilityOrGivingWay: false,
    kneeFlexionDeg: null,
    kneeExtensionDeficitDeg: null,
    kneeWblt: '',
    kneeEffusionSweep: '',
    hipFlexionDeg: null,
    hipExtensionDeg: null,
    hipInternalRotDeg: null,
    hipExternalRotDeg: null,
    hipAbductionDeg: null,
    hipInternalRotLimited: false,
    frankTrendelenburg: false,
    copenhagenSqueezeScore: null,
    failedWhoStep3: false,
    oralIntoleranceOrInterventional: false,
    verySevereAbvdOrInvalidatingIt: false,
    oaGrade34SurgicalOrInjection: false,
    postTraumaticSecondaryOa: false,
    severeCoxarthrosisOrYoung: false,
    symptomaticDeformity: false,
    surgicalPatellofemoral: false,
    refractoryTrochanteritisAfterRhb: false,
    bsa2026: {
      rxPelvisWeightBearing: false,
      rxAxialHip: false,
      priorConservativeDone: false,
    },
    womacItems: Array(24).fill(null),
    barthel: null,
    floorTestAutonomous: null,
    eq5dMaxLevel: null,
    eq5dVas: null,
    eq5dDimensions: {},
    specificFlags: {},
    cifActivitiesMax: null,
    cim10: '',
    hasOsteoarthritis: false,
    calCpDistress: null,
    calCpInterference: null,
    budapestSymptomCategories: 0,
    budapestSignCategories: 0,
    budapestDiscreteNerveInjury: false,
    optionalProms: {
      akpsKujala: '',
      koos: '',
      hoos: '',
      oarsiCoreSet: '',
      psfs: '',
      tsk11: '',
      pseq: '',
    },
    priorGroupLast12m: false,
    failedFisioApicGroup: false,
    relapsePostSr3m: false,
    groupCommitment: null,
    taula3: {
      expertise: null,
      profiles: null,
      equipment: null,
      modality: null,
      intensityHours: null,
      format: null,
    },
    trafficLightInput: {
      evaDuring: null,
      returnedToBaselineWithin24h: null,
      extraMorningStiffnessOrSwelling: null,
    },
    selectedSessionId: null,
    clinicianNote: '',
    peg3: { p: null, e: null, g: null },
    peg3PManual: false,
    priorTreatments: [],
    diagnosticTests: [],
    diagnosticNote: '',
    trajectoryOverride: '',
    sex: '',
    affectedSide: '',
    workStatus: '',
    activeIt: false,
    onsetMechanism: '',
    nightBehavior: '',
  };
}

function chooseRecommendedEeiiSession(state: EeiiState, womac: WomacResult): EeiiSessionId | null {
  if (state.eva === null && state.durationWeeks === null && !womac.isComplete) return null;
  const eva = state.eva ?? 0;
  const weeks = state.durationWeeks ?? 0;
  const womacRaw = womac.isComplete ? womac.rawScore : 0;
  if (state.highIrritability === true || eva >= 6 || womacRaw >= 32) return 'EEII_S02';
  if (eva >= 5 || womacRaw >= 24) return 'EEII_S03';
  if (eva >= 4 || womacRaw >= 16) return 'EEII_S04';
  if (weeks >= 12 && eva <= 2 && womacRaw <= 10) return 'EEII_S07';
  if (eva <= 3 && womacRaw <= 14) return 'EEII_S06';
  return 'EEII_S05';
}

function buildEeiiCie11(state: EeiiState, painDetect: PainDetectResult | null): Cie11Suggestion[] {
  if (state.durationWeeks === null || !needsChronicPainCalCp(state.durationWeeks)) return [];
  const suggestions: Cie11Suggestion[] = [];

  if (state.exclusions.recentProsthesisZ96 || state.cim10 === 'Z96.64/65') {
    suggestions.push({
      code: 'MG30.21',
      foundationId: '500225460',
      labelCa: 'Dolor crònic postquirúrgic (artroplàstia)',
      labelEs: 'Dolor crónico posquirúrgico (artroplastia)',
      category: 'secondary',
      requiresUnderlyingCode: true,
      underlyingNoteCa: 'Afegir codi Z96.64/65 i comprovar criteris Budapest per a SDCR (8D8A.0).',
      underlyingNoteEs: 'Añadir código Z96.64/65 y comprobar criterios Budapest para SDCR (8D8A.0).',
    });
  }

  if (state.exclusions.traumaAcuteOrSequelae || state.postTraumaticSecondaryOa) {
    suggestions.push({
      code: 'MG30.20',
      foundationId: '1627253733',
      labelCa: 'Dolor crònic postraumàtic (lesió MSK)',
      labelEs: 'Dolor crónico postraumático (lesión MSK)',
      category: 'secondary',
      requiresUnderlyingCode: true,
      underlyingNoteCa: 'Comprovar SDCR (8D8A.0) o neuropàtic (MG30.5) si hi ha lesió nerviosa.',
      underlyingNoteEs: 'Comprobar SDCR (8D8A.0) o neuropático (MG30.5) si hay lesión nerviosa.',
    });
  }

  const hasInflammatoryPattern =
    state.exclusions.inflammatoryArthropathy ||
    state.microcrystallineOrAutoimmune ||
    state.asasCount >= 4;

  if (state.redFlags.septicArthritis) {
    suggestions.push({
      code: 'MG30.30',
      foundationId: '1288724318',
      labelCa: 'Dolor crònic MSK per inflamació persistent — infecció confirmada',
      labelEs: 'Dolor crónico MSK por inflamación persistente — infección confirmada',
      category: 'secondary',
      requiresUnderlyingCode: true,
    });
  }

  if (hasInflammatoryPattern) {
    suggestions.push({
      code: 'MG30.30',
      foundationId: '2083458732',
      labelCa:
        'Dolor crònic MSK per inflamació persistent autoimmune / autoinflamatòria (valorar 1763508894 si dipòsit de cristalls)',
      labelEs:
        'Dolor crónico MSK por inflamación persistente autoinmune / autoinflamatoria (valorar 1763508894 si depósito de cristales)',
      category: 'secondary',
      requiresUnderlyingCode: true,
    });
  }

  if (
    state.hasOsteoarthritis ||
    (!hasInflammatoryPattern && (state.cim10 === 'M17' || state.cim10 === 'M16'))
  ) {
    suggestions.push({
      code: 'MG30.31',
      foundationId: '1613844891',
      labelCa: 'Dolor crònic MSK secundari associat a artrosi',
      labelEs: 'Dolor crónico MSK secundario asociado a artrosis',
      category: 'secondary',
      requiresUnderlyingCode: true,
      underlyingNoteCa: 'Codificar malaltia subjacent (M17 / M16).',
      underlyingNoteEs: 'Codificar enfermedad subyacente (M17 / M16).',
    });
  }

  if (state.budapestSymptomCategories >= 3 && state.budapestSignCategories >= 2) {
    const isType2 = state.budapestDiscreteNerveInjury;
    suggestions.push({
      code: isType2 ? '8D8A.01' : '8D8A.00',
      foundationId: isType2 ? '1415867395' : '2067142665',
      labelCa: isType2 ? 'SDCR Tipus II (Budapest + lesió nerviosa)' : 'SDCR Tipus I (Budapest)',
      labelEs: isType2 ? 'SDCR Tipo II (Budapest + lesión nerviosa)' : 'SDCR Tipo I (Budapest)',
      category: 'double_parent',
      requiresUnderlyingCode: false,
      doubleParentCodes: ['MG30.0', 'MG30.2'],
    });
  }

  const meetsPrimaryWho =
    (state.calCpDistress !== null && state.calCpDistress >= 3) ||
    (state.calCpInterference !== null && state.calCpInterference >= 3);
  if (meetsPrimaryWho) {
    suggestions.push({
      code: 'MG30.02',
      foundationId: '413174579',
      labelCa: 'Dolor crònic primari en extremitats (CAL-CP)',
      labelEs: 'Dolor crónico primario en extremidades (CAL-CP)',
      category: 'primary',
      requiresUnderlyingCode: false,
    });
  } else if (suggestions.length === 0 && painDetect?.category !== 'likely') {
    suggestions.push({
      code: 'MG30.Y / MG30.Z',
      labelCa: 'No compleix distress ≥ 3 ni interferència ≥ 3 per a MG30.02',
      labelEs: 'No cumple distress ≥ 3 ni interferencia ≥ 3 para MG30.02',
      category: 'primary',
      requiresUnderlyingCode: false,
    });
  }

  return suggestions;
}

function buildBsa2026Status(state: EeiiState, destination: EeiiDestination): Bsa2026Status {
  const isHipCot =
    (destination === 'COT_ORDINARIA' || destination === 'COT_PREFERENT') &&
    (state.jointMode === 'hip' || state.jointMode === 'mixed' || state.cim10 === 'M16');

  if (!isHipCot) {
    return { required: false, complete: true, missingCa: [], missingEs: [] };
  }
  const missingCa: string[] = [];
  const missingEs: string[] = [];
  if (!state.bsa2026.rxPelvisWeightBearing) {
    missingCa.push('RX pelvis en càrrega');
    missingEs.push('RX pelvis en carga');
  }
  if (!state.bsa2026.rxAxialHip) {
    missingCa.push('RX axial de maluc');
    missingEs.push('RX axial de cadera');
  }
  if (!state.bsa2026.priorConservativeDone) {
    missingCa.push('Maneig farmacològic i rehabilitador previ');
    missingEs.push('Manejo farmacológico y rehabilitador previo');
  }
  return {
    required: true,
    complete: missingCa.length === 0,
    missingCa,
    missingEs,
  };
}

export function evaluateEeii(state: EeiiState): EeiiEvaluation {
  const womac = calcWomac(state.womacItems);
  const painDetect = state.painDetect.enabled
    ? calcPainDetect({
        sensoryItems7: state.painDetect.sensoryItems7,
        courseScore: state.painDetect.courseScore,
        radiates: state.painDetect.radiates,
      })
    : null;
  const taula3 = calcTaula3Complexity(state.taula3);
  const trafficLight =
    state.trafficLightInput.evaDuring !== null &&
    state.trafficLightInput.returnedToBaselineWithin24h !== null
      ? evaluateTrafficLight24h({
          evaDuring: state.trafficLightInput.evaDuring,
          returnedToBaselineWithin24h: state.trafficLightInput.returnedToBaselineWithin24h,
          extraMorningStiffnessOrSwelling: Boolean(
            state.trafficLightInput.extraMorningStiffnessOrSwelling
          ),
          highIrritability: Boolean(state.highIrritability),
        })
      : null;

  const ottawaPositive =
    state.traumaMechanism &&
    (state.ottawa.age55WithTrauma ||
      state.ottawa.isolatedPatella ||
      state.ottawa.fibularHead ||
      state.ottawa.cannotFlex90 ||
      state.ottawa.cannotWalk4Steps);

  const wellsPositive =
    state.redFlags.vascularDvtIschemia ||
    state.wells.distalColdNoPulse ||
    (state.wells.calfSwelling3cm &&
      (state.wells.warmthErythemaDeepPain || state.wells.immobilizationSurgeryCancer));

  const niceNg226Met =
    state.age !== null &&
    state.age >= 45 &&
    state.activityRelatedJointPain === true &&
    state.morningStiffnessMin !== null &&
    state.morningStiffnessMin <= 30;
  const niceModifiedMet =
    niceNg226Met && (state.crepitusOrBonyEnlargement || state.hasOsteoarthritis);

  const crossScreenHipForKnee =
    state.jointMode === 'mixed' || (state.jointMode === 'knee' && state.anteriorKneePain);
  const crossScreenLumbarLaslettForHip =
    state.jointMode === 'mixed' || (state.jointMode === 'hip' && state.posteriorHipPain);

  const copenhagenLight: TrafficLight | null =
    state.copenhagenSqueezeScore === null
      ? null
      : state.copenhagenSqueezeScore <= 2
        ? 'GREEN'
        : state.copenhagenSqueezeScore <= 5
          ? 'AMBER'
          : 'RED';

  const hasInflammatory =
    state.exclusions.inflammatoryArthropathy ||
    state.asasCount >= 4 ||
    state.microcrystallineOrAutoimmune ||
    (state.morningStiffnessMin !== null &&
      state.morningStiffnessMin > 45 &&
      (state.vsgPcrElevated || state.hlaB27Positive));

  const durVal = state.durationWeeks;
  const evaVal = state.eva;
  const hasCoreInputs = durVal !== null && evaVal !== null;

  const painMechanism: PainMechanism | null = !hasCoreInputs && !hasInflammatory && painDetect?.category !== 'likely'
    ? null
    : hasInflammatory
      ? 'inflammatory'
      : painDetect?.category === 'likely'
        ? 'neuropathic'
        : state.highIrritability === true || (evaVal !== null && evaVal >= 6)
          ? 'nociceptive_moderate_high_irritability'
          : 'nociceptive_low_irritability';

  const calCpActive = durVal !== null && needsChronicPainCalCp(durVal);
  const cie11Suggestions = buildEeiiCie11(state, painDetect);
  const recommendedSessionId = chooseRecommendedEeiiSession(state, womac);

  const baseFields = {
    ottawaPositive,
    wellsPositive,
    niceNg226Met,
    niceModifiedMet,
    crossScreenHipForKnee,
    crossScreenLumbarLaslettForHip,
    copenhagenLight,
    womac,
    painDetect,
    painMechanism,
    taula3,
    calCpActive,
    cie11Suggestions,
    trafficLight,
    recommendedSessionId,
  };

  // --- Filtro 0: Urgencias ---
  const urgCa: string[] = [];
  const urgEs: string[] = [];
  if (state.redFlags.septicArthritis) {
    urgCa.push('Sospita d’artritis sèptica / infecció articular');
    urgEs.push('Sospecha de artritis séptica / infección articular');
  }
  if (ottawaPositive) {
    urgCa.push('Ottawa Knee Rules (+) — sospita de fractura aguda (Sn ~98–100%)');
    urgEs.push('Ottawa Knee Rules (+) — sospecha de fractura aguda (Sn ~98–100%)');
  }
  if (wellsPositive) {
    urgCa.push('Sospita vascular (TVP / Wells o isquèmia distal)');
    urgEs.push('Sospecha vascular (TVP / Wells o isquemia distal)');
  }
  if (state.redFlags.neuroCaudaEquina) {
    urgCa.push('Compromís neurològic greu / cauda equina');
    urgEs.push('Compromiso neurológico grave / cauda equina');
  }

  if (urgCa.length > 0) {
    const dest: EeiiDestination = 'URGENCIES';
    return {
      ...baseFields,
      destination: dest,
      ecapCode: 'URGENCIES_HOSP',
      filterReached: 0,
      blockedImmediately: true,
      titleCa: 'Urgències Hospitalàries (Bloqueig immediat · Filtre 0)',
      titleEs: 'Urgencias Hospitalarias (Bloqueo inmediato · Filtro 0)',
      reasonsCa: urgCa,
      reasonsEs: urgEs,
      goldenRuleBreaksCa: [],
      goldenRuleBreaksEs: [],
      bsa2026Status: buildBsa2026Status(state, dest),
      imagingBlockedRoutine: false,
    };
  }

  // --- Filtro 0 → COT Preferente (SONK/SIFK/neoplasia) ---
  const cotPrefCa: string[] = [];
  const cotPrefEs: string[] = [];
  if (state.redFlags.sonkSifkAvascularStress) {
    cotPrefCa.push('Sospita SONK / SIFK / necrosi avascular o fractura d’estrès (RM + descàrrega protegida)');
    cotPrefEs.push('Sospecha SONK / SIFK / necrosis avascular o fractura de estrés (RM + descarga protegida)');
  }
  if (state.redFlags.neoplasiaBoneTumor) {
    cotPrefCa.push('Banderes vermelles de neoplàsia / tumor ossi');
    cotPrefEs.push('Banderas rojas de neoplasia / tumor óseo');
  }
  if (state.verySevereAbvdOrInvalidatingIt) {
    cotPrefCa.push('Limitació molt greu ABVD / IT altament invalidant (prioritat laboral)');
    cotPrefEs.push('Limitación muy grave ABVD / IT altamente invalidante (prioridad laboral)');
  }

  if (cotPrefCa.length > 0) {
    const dest: EeiiDestination = 'COT_PREFERENT';
    return {
      ...baseFields,
      destination: dest,
      ecapCode: 'OC AD00001 (Preferent)',
      filterReached: state.redFlags.sonkSifkAvascularStress || state.redFlags.neoplasiaBoneTumor ? 0 : 1,
      blockedImmediately: state.redFlags.sonkSifkAvascularStress || state.redFlags.neoplasiaBoneTumor,
      titleCa: 'COT — Derivació Preferent (OC AD00001)',
      titleEs: 'COT — Derivación Preferente (OC AD00001)',
      reasonsCa: cotPrefCa,
      reasonsEs: cotPrefEs,
      goldenRuleBreaksCa: [],
      goldenRuleBreaksEs: [],
      bsa2026Status: buildBsa2026Status(state, dest),
      imagingBlockedRoutine: false,
    };
  }

  // --- Filtro 1: Reumatología ---
  if (hasInflammatory) {
    const dest: EeiiDestination = 'REUMATOLOGIA';
    const stiffTxt = state.morningStiffnessMin !== null ? `rigidesa ${state.morningStiffnessMin} min, ` : '';
    const stiffTxtEs = state.morningStiffnessMin !== null ? `rigidez ${state.morningStiffnessMin} min, ` : '';
    return {
      ...baseFields,
      destination: dest,
      ecapCode: 'OC AD00001',
      filterReached: 1,
      blockedImmediately: false,
      titleCa: 'Reumatologia (OC AD00001 · Filtre 1)',
      titleEs: 'Reumatología (OC AD00001 · Filtro 1)',
      reasonsCa: [
        `Patró inflamatori (${stiffTxt}ASAS ${state.asasCount}/5${state.microcrystallineOrAutoimmune ? ', microcristal·lina/autoimmune' : ''}).`,
      ],
      reasonsEs: [
        `Patrón inflamatorio (${stiffTxtEs}ASAS ${state.asasCount}/5${state.microcrystallineOrAutoimmune ? ', microcristalina/autoinmune' : ''}).`,
      ],
      goldenRuleBreaksCa: [],
      goldenRuleBreaksEs: [],
      bsa2026Status: buildBsa2026Status(state, dest),
      imagingBlockedRoutine: false,
    };
  }

  // --- Filtro 1: Unidad del Dolor ---
  if ((evaVal !== null && evaVal > 6 && state.failedWhoStep3) || state.oralIntoleranceOrInterventional) {
    const dest: EeiiDestination = 'UNITAT_DOLOR';
    return {
      ...baseFields,
      destination: dest,
      ecapCode: 'PADEICS',
      filterReached: 1,
      blockedImmediately: false,
      titleCa: 'Unitat del Dolor — PADEICS (Filtre 1)',
      titleEs: 'Unidad del Dolor — PADEICS (Filtro 1)',
      reasonsCa: [
        state.oralIntoleranceOrInterventional
          ? 'Intolerància oral, opioides alts o intervencionisme.'
          : `EVA > 6 (${evaVal}/10) refractari al 3r escaló OMS.`,
      ],
      reasonsEs: [
        state.oralIntoleranceOrInterventional
          ? 'Intolerancia oral, opioides altos o intervencionismo.'
          : `EVA > 6 (${evaVal}/10) refractario al 3.er escalón OMS.`,
      ],
      goldenRuleBreaksCa: [],
      goldenRuleBreaksEs: [],
      bsa2026Status: buildBsa2026Status(state, dest),
      imagingBlockedRoutine: false,
    };
  }

  // --- Filtro 1: COT Ordinaria ---
  const cotOrdCa: string[] = [];
  const cotOrdEs: string[] = [];
  if (state.exclusions.activeEffusionWarmth) {
    cotOrdCa.push('Vessament actiu / calor local → valorar COT primer');
    cotOrdEs.push('Derrame activo / calor local → valorar COT primero');
  }
  if (state.exclusions.trueMeniscalLock) {
    cotOrdCa.push('Bloqueig mecànic meniscal veritable');
    cotOrdEs.push('Bloqueo mecánico meniscal verdadero');
  }
  if (state.exclusions.mriBoneEdemaMeniscalLigCondro4) {
    cotOrdCa.push('Edema ossi subcondral / ruptura meniscal-lligamentosa / condropatia IV a la RMN');
    cotOrdEs.push('Edema óseo subcondral / rotura meniscal-ligamentosa / condropatía IV en RMN');
  }
  if (state.oaGrade34SurgicalOrInjection) {
    cotOrdCa.push('Artrosi grau III–IV tributària de cirurgia o infiltració');
    cotOrdEs.push('Artrosis grado III–IV tributaria de cirugía o infiltración');
  }
  if (state.postTraumaticSecondaryOa) {
    cotOrdCa.push('Artrosi secundària postraumàtica');
    cotOrdEs.push('Artrosis secundaria postraumática');
  }
  if (state.severeCoxarthrosisOrYoung) {
    cotOrdCa.push('Coxartrosi severa o en pacient jove');
    cotOrdEs.push('Coxartrosis severa o en paciente joven');
  }
  if (state.symptomaticDeformity) {
    cotOrdCa.push('Deformitat articular simptomàtica');
    cotOrdEs.push('Deformidad articular sintomática');
  }
  if (state.surgicalPatellofemoral) {
    cotOrdCa.push('Patologia femoropatel·lar quirúrgica');
    cotOrdEs.push('Patología femoropatelar quirúrgica');
  }
  if (state.refractoryTrochanteritisAfterRhb) {
    cotOrdCa.push('Trocanteritis refractària després de RHB');
    cotOrdEs.push('Trocanteritis refractaria tras RHB');
  }

  if (cotOrdCa.length > 0) {
    const dest: EeiiDestination = 'COT_ORDINARIA';
    return {
      ...baseFields,
      destination: dest,
      ecapCode: 'OC AD00001 (Ordinària)',
      filterReached: 1,
      blockedImmediately: false,
      titleCa: 'COT — Derivació Ordinària (OC AD00001)',
      titleEs: 'COT — Derivación Ordinaria (OC AD00001)',
      reasonsCa: cotOrdCa,
      reasonsEs: cotOrdEs,
      goldenRuleBreaksCa: [],
      goldenRuleBreaksEs: [],
      bsa2026Status: buildBsa2026Status(state, dest),
      imagingBlockedRoutine: false,
    };
  }

  // --- Estado vacío / datos insuficientes ---
  if (!hasCoreInputs) {
    const dest: EeiiDestination = 'INSUFFICIENT_DATA';
    return {
      ...baseFields,
      destination: dest,
      ecapCode: 'INSUFFICIENT_DATA',
      filterReached: 0,
      blockedImmediately: false,
      titleCa: 'Dades insuficients — introduïu evolució, banderes vermelles i EVA',
      titleEs: 'Datos insuficientes — introduzca evolución, banderas rojas y EVA',
      reasonsCa: [
        'Completeu com a mínim el temps d’evolució, les banderes vermelles (1B) i la intensitat EVA per estratificar.',
      ],
      reasonsEs: [
        'Complete como mínimo el tiempo de evolución, las banderas rojas (1B) y la intensidad EVA para estratificar.',
      ],
      goldenRuleBreaksCa: [],
      goldenRuleBreaksEs: [],
      bsa2026Status: buildBsa2026Status(state, dest),
      imagingBlockedRoutine: false,
    };
  }

  // --- Filtro 2: Cronología (< 6 sem -> EAP PEACE & LOVE) ---
  const episodes = state.episodesPerYear ?? 1;
  if (durVal < 6 && episodes < 3) {
    const dest: EeiiDestination = 'EAP';
    return {
      ...baseFields,
      destination: dest,
      ecapCode: 'EAP_ACTIU',
      filterReached: 2,
      blockedImmediately: false,
      titleCa: 'Maneig Actiu a EAP — PEACE & LOVE (Filtre 2 · < 6 setmanes)',
      titleEs: 'Manejo Activo en EAP — PEACE & LOVE (Filtro 2 · < 6 semanas)',
      reasonsCa: [
        `Evolució < 6 setmanes (${durVal} setm.) sense banderes vermelles ni criteris COT/Urgències.`,
        'Evitar prova d’imatge rutinària (Choosing Wisely).',
      ],
      reasonsEs: [
        `Evolución < 6 semanas (${durVal} sem) sin red flags ni criterios COT/Urgencias.`,
        'Evitar prueba de imagen rutinaria (Choosing Wisely).',
      ],
      goldenRuleBreaksCa: [],
      goldenRuleBreaksEs: [],
      bsa2026Status: buildBsa2026Status(state, dest),
      imagingBlockedRoutine: true,
    };
  }

  // --- Filtro 3: Regla de Oro + Taula 3 (6–19 pts) ---
  const breaksCa: string[] = [];
  const breaksEs: string[] = [];

  if (state.cim10 !== '' && !FISIOAPIC_BASIC_CIM10.has(state.cim10)) {
    breaksCa.push(`Codi CIM-10 (${state.cim10}) fora de cartera bàsica FisioAPiC`);
    breaksEs.push(`Código CIM-10 (${state.cim10}) fuera de cartera básica FisioAPiC`);
  }
  if (state.exclusions.traumaAcuteOrSequelae) {
    breaksCa.push('Traumatisme directe/indirecte agut o amb seqüela/inestabilitat (exclòs de FisioAPiC)');
    breaksEs.push('Traumatismo directo/indirecto agudo o con secuela/inestabilidad (excluido de FisioAPiC)');
  }
  if (state.exclusions.acutePrepatellarBursitis) {
    breaksCa.push('Bursitis prepatel·lar aguda');
    breaksEs.push('Bursitis prepatelar aguda');
  }
  if (state.exclusions.recentProsthesisZ96 || state.cim10 === 'Z96.64/65') {
    breaksCa.push('Pròtesi recent / Z96.64/65 → SR');
    breaksEs.push('Prótesis reciente / Z96.64/65 → SR');
  }
  if (evaVal > 6) {
    breaksCa.push(`EVA > 6/10 (${evaVal}/10)`);
    breaksEs.push(`EVA > 6/10 (${evaVal}/10)`);
  }
  if (womac.directExclusionApic) {
    breaksCa.push(`WOMAC ≥ 48/96 (${womac.rawScore}/96 · CIF .3 greu — exclusió directa APiC → SR / valorar COT)`);
    breaksEs.push(`WOMAC ≥ 48/96 (${womac.rawScore}/96 · CIF .3 grave — exclusión directa APiC → SR / valorar COT)`);
  } else if (womac.breaksLowComplexity) {
    breaksCa.push(`WOMAC 36–47/96 (${womac.rawScore}/96 · CIF .2 alt — zona de tall SR)`);
    breaksEs.push(`WOMAC 36–47/96 (${womac.rawScore}/96 · CIF .2 alto — zona de corte SR)`);
  }
  if (state.mrcMin !== null && state.mrcMin <= 4) {
    breaksCa.push(`Força MRC ≤ 4/5 (${state.mrcMin}/5)`);
    breaksEs.push(`Fuerza MRC ≤ 4/5 (${state.mrcMin}/5)`);
  }
  if (state.instabilityOrGivingWay) {
    breaksCa.push('Inestabilitat o fallades articulars');
    breaksEs.push('Inestabilidad o fallos articulares');
  }
  if ((state.jointMode === 'knee' || state.jointMode === 'mixed') && state.kneeFlexionDeg !== null && state.kneeFlexionDeg < 90) {
    breaksCa.push(`Flexió genoll < 90° (${state.kneeFlexionDeg}°)`);
    breaksEs.push(`Flexión rodilla < 90° (${state.kneeFlexionDeg}°)`);
  }
  if ((state.jointMode === 'hip' || state.jointMode === 'mixed') && state.hipFlexionDeg !== null && state.hipFlexionDeg < 95) {
    breaksCa.push(`Flexió maluc < 95° (${state.hipFlexionDeg}°)`);
    breaksEs.push(`Flexión cadera < 95° (${state.hipFlexionDeg}°)`);
  }
  if (state.frankTrendelenburg) {
    breaksCa.push('Signe de Trendelenburg franc');
    breaksEs.push('Signo de Trendelenburg franco');
  }
  if (state.floorTestAutonomous === false) {
    breaksCa.push('Prova de sòl no autònoma (exclusió directa APiC)');
    breaksEs.push('Prueba de suelo no autónoma (exclusión directa APiC)');
  }
  if (state.barthel !== null && state.barthel < 80) {
    breaksCa.push(`Barthel < 80 (${state.barthel})`);
    breaksEs.push(`Barthel < 80 (${state.barthel})`);
  }
  if (state.eq5dMaxLevel !== null && state.eq5dMaxLevel >= 3) {
    breaksCa.push(`EQ-5D-5L nivell ≥ 3 (${state.eq5dMaxLevel})`);
    breaksEs.push(`EQ-5D-5L nivel ≥ 3 (${state.eq5dMaxLevel})`);
  }
  if (state.eq5dVas !== null && state.eq5dVas < 60) {
    breaksCa.push(`EQ-VAS < 60/100 (${state.eq5dVas})`);
    breaksEs.push(`EQ-VAS < 60/100 (${state.eq5dVas})`);
  }
  if (state.cifActivitiesMax !== null && state.cifActivitiesMax >= 3) {
    breaksCa.push(`CIF Activitats ≥ .3 (.${state.cifActivitiesMax})`);
    breaksEs.push(`CIF Actividades ≥ .3 (.${state.cifActivitiesMax})`);
  }
  if (state.priorGroupLast12m) {
    breaksCa.push('Mateix grup FisioAPiC realitzat fa < 12 mesos');
    breaksEs.push('Mismo grupo FisioAPiC realizado hace < 12 meses');
  }
  if (state.failedFisioApicGroup) {
    breaksCa.push('Fracàs després de grup FisioAPiC');
    breaksEs.push('Fracaso tras grupo FisioAPiC');
  }
  if (state.relapsePostSr3m) {
    breaksCa.push('Recaiguda ≥ 3 mesos post-alta de SR');
    breaksEs.push('Recaída ≥ 3 meses post-alta de SR');
  }
  if (state.groupCommitment === false) {
    breaksCa.push('Absència de compromís / rebuig grupal');
    breaksEs.push('Ausencia de compromiso / rechazo grupal');
  }
  if (taula3.total !== null && taula3.total >= 11) {
    breaksCa.push(`Taula 3 CatSalut ≥ 11 pts (${taula3.total}/19)`);
    breaksEs.push(`Tabla 3 CatSalut ≥ 11 pts (${taula3.total}/19)`);
  }

  if (breaksCa.length > 0) {
    const dest: EeiiDestination = 'SR';
    const t3Ca = taula3.total !== null ? ` / Taula 3: ${taula3.total}` : '';
    const t3Es = taula3.total !== null ? ` / Tabla 3: ${taula3.total}` : '';
    return {
      ...baseFields,
      destination: dest,
      ecapCode: 'OC AD00001',
      filterReached: 3,
      blockedImmediately: false,
      titleCa: `Servei de Rehabilitació — SR (OC AD00001 · 11–19 pts${t3Ca})`,
      titleEs: `Servicio de Rehabilitación — SR (OC AD00001 · 11–19 pts${t3Es})`,
      reasonsCa: breaksCa,
      reasonsEs: breaksEs,
      goldenRuleBreaksCa: breaksCa,
      goldenRuleBreaksEs: breaksEs,
      bsa2026Status: buildBsa2026Status(state, dest),
      imagingBlockedRoutine: !womac.directExclusionApic,
    };
  }

  const dest: EeiiDestination = 'FISIOAPIC';
  const t3ApicCa = taula3.total !== null ? ` · Taula 3: ${taula3.total}/19` : '';
  const t3ApicEs = taula3.total !== null ? ` · Tabla 3: ${taula3.total}/19` : '';
  return {
    ...baseFields,
    destination: dest,
    ecapCode: '9E CONS / FIS01',
    filterReached: 3,
    blockedImmediately: false,
    titleCa: `FisioAPiC — Baixa Complexitat (7–10 pts${t3ApicCa} · 9E CONS / FIS01)`,
    titleEs: `FisioAPiC — Baja Complejidad (7–10 pts${t3ApicEs} · 9E CONS / FIS01)`,
    reasonsCa: [
      `${state.cim10 || (state.jointMode === 'hip' ? 'M16' : 'M17')} > 6 setmanes (${durVal} setm.), EVA ${evaVal}/10 (≤6)${womac.isComplete ? `, WOMAC ${womac.rawScore}/96 (≤35)` : ''}.`,
      'Sense vessament/calor/trauma, MRC 5/5, rang funcional, sòl autònom, Barthel ≥80, EQ-5D 1–2 (VAS ≥60) i compromís grupal.',
      'No requereix prova d’imatge rutinària (Choosing Wisely).',
    ],
    reasonsEs: [
      `${state.cim10 || (state.jointMode === 'hip' ? 'M16' : 'M17')} > 6 semanas (${durVal} sem), EVA ${evaVal}/10 (≤6)${womac.isComplete ? `, WOMAC ${womac.rawScore}/96 (≤35)` : ''}.`,
      'Sin derrame/calor/trauma, MRC 5/5, rango funcional, suelo autónomo, Barthel ≥80, EQ-5D 1–2 (VAS ≥60) y compromiso grupal.',
      'No requiere prueba de imagen rutinaria (Choosing Wisely).',
    ],
    goldenRuleBreaksCa: [],
    goldenRuleBreaksEs: [],
    bsa2026Status: buildBsa2026Status(state, dest),
    imagingBlockedRoutine: true,
  };
}

export function buildEeiiEcapText(
  state: EeiiState,
  ev: EeiiEvaluation,
  lang: EeiiLang
): string {
  const isCa = lang === 'ca';
  const header = isCa
    ? `=== CRIBRATGE CLÍNIC EXTREM. INFERIOR (EEII v1.0.0 · ICS · APiC / CatSalut) ===`
    : `=== CRIBADO CLÍNICO EXTREM. INFERIOR (EEII v1.0.0 · ICS · APiC / CatSalut) ===`;

  if (ev.destination === 'INSUFFICIENT_DATA') {
    const lines = [
      header,
      isCa
        ? 'Pendent de valorar — introduïu evolució, banderes vermelles (1B) i EVA per generar l’informe eCAP.'
        : 'Pendiente de valorar — introduzca evolución, banderas rojas (1B) y EVA para generar el informe eCAP.',
    ];
    if (state.clinicianNote.trim()) {
      lines.push(`${isCa ? 'Notes' : 'Notas'}: ${state.clinicianNote.trim()}`);
    }
    return lines.join('\n');
  }

  const session =
    ev.recommendedSessionId || state.selectedSessionId
      ? CANAL_SALUT_EEII_CATALOG.sessions.find(
          (s) => s.level_id === (state.selectedSessionId ?? ev.recommendedSessionId)
        ) ?? null
      : null;

  const jointLabel =
    state.jointMode === 'knee'
      ? isCa
        ? 'Genoll'
        : 'Rodilla'
      : state.jointMode === 'hip'
        ? isCa
          ? 'Maluc / Engonal / Posterior'
          : 'Cadera / Ingle / Posterior'
        : isCa
          ? 'Mixt (cribratge creuat)'
          : 'Mixto (cribado cruzado)';

  const ecapCodeLocalized = isCa
    ? ev.ecapCode
    : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente');

  const lines: string[] = [
    header,
    `${isCa ? 'DESTÍ' : 'DESTINO'}: ${isCa ? ev.titleCa : ev.titleEs} [${ecapCodeLocalized}]`,
  ];

  const l1: string[] = [`${isCa ? 'Articulació' : 'Articulación'}: ${jointLabel}`];
  if (state.cim10) l1.push(`CIM-10: ${state.cim10}`);
  if (state.age !== null) l1.push(`${isCa ? 'Edat' : 'Edad'}: ${state.age}`);
  lines.push(l1.join(' | '));

  const l2: string[] = [];
  if (state.durationWeeks !== null) l2.push(`${isCa ? 'Cronologia' : 'Cronología'}: ${state.durationWeeks} ${isCa ? 'setm.' : 'sem'}`);
  if (state.eva !== null) l2.push(`EVA: ${state.eva}/10`);
  if (state.morningStiffnessMin !== null) l2.push(`${isCa ? 'Rigidesa' : 'Rigidez'}: ${state.morningStiffnessMin} min`);
  if (l2.length > 0) lines.push(l2.join(' | '));

  if (ev.womac.isComplete) {
    lines.push(
      `WOMAC: ${ev.womac.rawScore}/96 (${ev.womac.percent ?? '—'}% · Dolor ${ev.womac.painScore}/20, Rig. ${ev.womac.stiffnessScore}/8, ${isCa ? 'Funció' : 'Función'} ${ev.womac.functionScore}/68 · CIF ${ev.womac.cifQualifier ?? 'NR'})`
    );
  }

  lines.push(
    `NICE NG226: ${ev.niceNg226Met ? '+' : '-'} | ${isCa ? 'Modificat' : 'Modificado'}: ${ev.niceModifiedMet ? '+' : '-'} | Ottawa: ${ev.ottawaPositive ? '+' : '-'} | Wells: ${ev.wellsPositive ? '+' : '-'}`
  );

  const lExam: string[] = [];
  if (state.mrcMin !== null) lExam.push(`MRC mín.: ${state.mrcMin}/5`);
  if (state.kneeFlexionDeg !== null) lExam.push(`${isCa ? 'Flexió genoll' : 'Flexión rodilla'}: ${state.kneeFlexionDeg}°`);
  if (state.hipFlexionDeg !== null) lExam.push(`${isCa ? 'Flexió maluc' : 'Flexión cadera'}: ${state.hipFlexionDeg}°`);
  if (state.eq5dMaxLevel !== null) lExam.push(`EQ-5D ${isCa ? 'màx.' : 'máx.'}: ${state.eq5dMaxLevel}`);
  if (state.eq5dVas !== null) lExam.push(`EQ-VAS: ${state.eq5dVas}/100`);
  if (state.barthel !== null) lExam.push(`Barthel: ${state.barthel}`);
  if (lExam.length > 0) lines.push(lExam.join(' | '));

  const lPlan: string[] = [];
  if (ev.taula3.total !== null) lPlan.push(`${isCa ? 'Taula 3 CatSalut' : 'Tabla 3 CatSalut'}: ${ev.taula3.total}/19 pts`);
  if (ev.painDetect) lPlan.push(`painDETECT: ${ev.painDetect.total} (${ev.painDetect.category})`);
  if (session) lPlan.push(`Canal Salut: ${session.session_code} (${session.file})`);
  if (lPlan.length > 0) lines.push(lPlan.join(' | '));

  const soapS: string[] = [];
  if (state.healthSeekingQuestion.trim()) soapS.push(`HSQ: ${state.healthSeekingQuestion.trim()}`);
  if (state.activityRelatedJointPain !== null) {
    soapS.push(`${isCa ? 'Dolor activitat' : 'Dolor actividad'}: ${state.activityRelatedJointPain ? 'Sí' : 'No'}`);
  }
  if (soapS.length > 0) lines.push(`[SOAP - S] ${soapS.join(' | ')}.`);

  const soapO: string[] = [];
  if (ev.crossScreenHipForKnee) {
    soapO.push(isCa ? 'Cribratge creuat maluc indicat.' : 'Cribado cruzado cadera indicado.');
  }
  if (ev.crossScreenLumbarLaslettForHip) {
    soapO.push(isCa ? 'Cribratge creuat lumbar/Laslett indicat.' : 'Cribado cruzado lumbar/Laslett indicado.');
  }
  if (state.floorTestAutonomous !== null) {
    soapO.push(`${isCa ? 'Sòl autònom' : 'Suelo autónomo'}: ${state.floorTestAutonomous ? 'Sí' : 'No'}.`);
  }
  if (state.asasSupportFlags) {
    const sf: string[] = [];
    if (state.asasSupportFlags.psoriasis) sf.push(isCa ? 'psoriasi' : 'psoriasis');
    if (state.asasSupportFlags.ibd) sf.push('EII');
    if (state.asasSupportFlags.enthesitis) sf.push('entesitis');
    if (state.asasSupportFlags.peripheralArthritis) sf.push(isCa ? 'artritis perifèrica' : 'artritis periférica');
    if (sf.length > 0) soapO.push(`${isCa ? 'Suport ASAS' : 'Soporte ASAS'}: ${sf.join(', ')}.`);
  }
  const ddxKneeSusp = Object.entries(state.ddxStatusKnee ?? {}).filter(([, v]) => v === 'suspect').map(([k]) => `G-${k}`);
  const ddxHipSusp = Object.entries(state.ddxStatusHip ?? {}).filter(([, v]) => v === 'suspect').map(([k]) => `M-${k}`);
  if (ddxKneeSusp.length + ddxHipSusp.length > 0) {
    soapO.push(`DDx ${isCa ? 'sospita' : 'sospecha'}: ${[...ddxKneeSusp, ...ddxHipSusp].join('/')}.`);
  }
  if (state.dominantPhenotype) {
    soapO.push(`${isCa ? 'Fenotip dominant' : 'Fenotipo dominante'}: ${state.dominantPhenotype}.`);
  }
  if (soapO.length > 0) lines.push(`[SOAP - O] ${soapO.join(' ')}`);

  lines.push(`[SOAP - A] ${(isCa ? ev.reasonsCa : ev.reasonsEs).join(' ')}`);
  lines.push(
    `[SOAP - P] ${ev.imagingBlockedRoutine ? (isCa ? 'Evitar RX/RM rutinària (Choosing Wisely).' : 'Evitar RX/RM rutinaria (Choosing Wisely).') : isCa ? 'Valorar imatge dirigida.' : 'Valorar imagen dirigida.'}${ev.trafficLight ? ` ${isCa ? 'Semàfor 24–48 h' : 'Semáforo 24–48 h'}: ${ev.trafficLight.color}.` : ''}`
  );

  if (ev.bsa2026Status.required) {
    lines.push(
      ev.bsa2026Status.complete
        ? isCa
          ? 'Protocol BSA 2026 (COT maluc): COMPLET.'
          : 'Protocolo BSA 2026 (COT cadera): COMPLETO.'
        : isCa
          ? `ALERTA BSA 2026 (COT maluc) — pendent: ${ev.bsa2026Status.missingCa.join(', ')}.`
          : `ALERTA BSA 2026 (COT cadera) — pendiente: ${ev.bsa2026Status.missingEs.join(', ')}.`
    );
  }

  if (ev.calCpActive && ev.cie11Suggestions.length > 0) {
    lines.push(
      `CIE-11 CAL-CP (>3m): ${ev.cie11Suggestions
        .map((s) => `${s.code}${s.foundationId ? ` (ID ${s.foundationId})` : ''}`)
        .join(', ')}`
    );
  }

  if (ev.destination === 'FISIOAPIC') {
    lines.push(
      isCa
        ? 'Checklist eCAP 9E CONS / FIS01: CIM-10, EVA, EQ-5D, WOMAC, prova de sòl, grup a MEA[P], sense imatge prèvia.'
        : 'Checklist eCAP 9E CONS / FIS01: CIM-10, EVA, EQ-5D, WOMAC, prueba de suelo, grupo en MEA[P], sin imagen previa.'
    );
  } else if (ev.destination === 'SR') {
    lines.push(
      isCa
        ? 'Checklist eCAP OC AD00001 (SR): CIM-10 + absència red flags, cronologia + EVA, exploració/goniometria + sòl/Barthel, CIF + WOMAC + EQ-5D.'
        : 'Checklist eCAP OC AD00001 (SR): CIM-10 + ausencia red flags, cronología + EVA, exploración/goniometría + suelo/Barthel, CIF + WOMAC + EQ-5D.'
    );
  }

  if (state.clinicianNote.trim()) {
    lines.push(`${isCa ? 'Notes' : 'Notas'}: ${state.clinicianNote.trim()}`);
  }

  const pegVals = state.peg3
    ? [state.peg3.p, state.peg3.e, state.peg3.g].filter(
        (v): v is number => typeof v === 'number' && !Number.isNaN(v)
      )
    : [];
  const peg3LineParts: string[] = [];
  if (pegVals.length > 0) {
    const sum = pegVals.reduce((a, b) => a + b, 0);
    const avg = (Math.round((sum / pegVals.length) * 10) / 10).toFixed(1).replace('.', ',');
    peg3LineParts.push(`PEG-3: ${avg}/10 (${pegVals.length === 3 ? `${sum}/30` : `${pegVals.length}/3`})`);
  }
  if (state.priorTreatments && state.priorTreatments.length > 0) {
    peg3LineParts.push(
      `${isCa ? 'Tractaments previs' : 'Tratamientos previos'}: ${state.priorTreatments.join(', ')}`
    );
  }
  if (state.diagnosticTests && state.diagnosticTests.length > 0) {
    peg3LineParts.push(
      `${isCa ? 'Proves' : 'Pruebas'}: ${state.diagnosticTests.join(', ')}${state.diagnosticNote?.trim() ? ` (${state.diagnosticNote.trim()})` : ''}`
    );
  } else if (state.diagnosticNote?.trim()) {
    peg3LineParts.push(`${isCa ? 'Troballa' : 'Hallazgo'}: ${state.diagnosticNote.trim()}`);
  }
  if (state.trajectoryOverride) {
    peg3LineParts.push(
      `${isCa ? 'Trajectòria orientativa' : 'Trayectoria orientativa'}: ${state.trajectoryOverride}`
    );
  }
  if (peg3LineParts.length > 0) {
    lines.push(`[CIF 1D] ${peg3LineParts.join(' | ')}`);
  }

  return lines.join('\n');
}
