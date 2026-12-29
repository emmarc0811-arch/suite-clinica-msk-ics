/* Motor clínico estricto (TypeScript sin @ts-nocheck) para Columna Cervical v1.0.0 (ICS · APiC / CatSalut). */

import {
  calcNpq,
  calcPainDetect,
  evaluateTrafficLight24h,
  needsChronicPainCalCp,
  type Cie11Suggestion,
  type NpqResult,
  type PainDetectResult,
  type PainMechanism,
  type TrafficLightResult,
} from './sharedTriage.ts';
import { CANAL_SALUT_CERVICAL_CATALOG } from '../exercises/canalSalutCatalog.ts';

export type CervicalLang = 'ca' | 'es';

export type CervicalDestination =
  | 'URGENCIES'
  | 'COT_PREFERENT'
  | 'COT_ORDINARIA'
  | 'REUMATOLOGIA'
  | 'UNITAT_DOLOR'
  | 'SR'
  | 'FISIOAPIC'
  | 'EAP';

export type NptfGrade = 'I' | 'II' | 'III' | 'IV';
export type ApClinicalPattern = 'A' | 'B' | 'C' | 'D';
export type CervicalCim10 = 'M54.2' | 'M50' | 'M54.1' | 'S13.4';
export type CervicalSessionId =
  | 'CERV_S02'
  | 'CERV_S03'
  | 'CERV_S04'
  | 'CERV_S05'
  | 'CERV_S06'
  | 'CERV_S07';

export interface WainnerInput {
  ultt1: boolean;
  rotIpsiLt60: boolean;
  distraction: boolean;
  spurlingStepped: boolean;
}

export interface WainnerResult {
  positiveCount: 0 | 1 | 2 | 3 | 4;
  lrPlus: number | null;
  likelyRadiculopathy: boolean;
  labelCa: string;
  labelEs: string;
  warningCa: string;
  warningEs: string;
}

export interface Taula3Input {
  expertise: 1 | 2 | 3;
  profiles: 1 | 2 | 3;
  equipment: 1 | 2 | 3;
  modality: 1 | 2 | 3;
  intensityHours: 1 | 2 | 3 | 4;
  format: 1 | 2 | 3;
}

export interface Taula3Result {
  total: number;
  band: 'LOW' | 'INTERMEDIATE_HIGH';
  breakdown: Taula3Input;
}

export interface CervicalState {
  // Filtro 0: Seguridad & cronología
  durationWeeks: number;
  episodesPerYear: number;
  traumaS134: boolean;
  systemicRedFlags: {
    highEnergyTrauma: boolean;
    infectionSigns: boolean;
    oncologySigns: boolean;
  };
  myelopathy: {
    acuteOnsetOrSphincter: boolean;
    subacuteSymptomsOrSigns: boolean;
    hoffman: boolean;
    babinski: boolean;
    ankleClonus: boolean;
    lhermitte: boolean;
  };
  vbi5d3n: {
    dizziness: boolean;
    diplopia: boolean;
    dysarthria: boolean;
    dysphagia: boolean;
    dropAttacks: boolean;
    nausea: boolean;
    nystagmus: boolean;
    numbness: boolean;
    extRotTestPositive: boolean;
  };
  upperInstability: {
    riskFactorPresent: boolean;
    transverseLigamentPositive: boolean;
    sharpPurserPositive: boolean;
    acuteSevere: boolean;
  };

  // Filtro 1A: Patrón, ASAS/Braun, irritabilidad, painDETECT
  painLocation: 'axial' | 'scapular' | 'radicular_arm' | 'cervicogenic_headache';
  eva: number;
  highIrritability: boolean;
  asasCriteria: {
    ageLt45: boolean;
    insidiousOnset: boolean;
    morningStiffnessGt30: boolean;
    secondHalfNightPain: boolean;
    improvesExerciseNotRest: boolean;
    nsaidResponse48h: boolean;
    extraarticularOrHla: boolean;
  };
  vsgPcrElevated: boolean;
  hlaB27Positive: boolean;
  painDetect: {
    enabled: boolean;
    sensoryItems7: [number, number, number, number, number, number, number];
    courseScore: -1 | 0 | 1;
    radiates: boolean;
  };

  // Filtro 1B: Exploración, Wainner, C5-T1
  aromRotationIpsiDeg: number | null;
  wainner: WainnerInput;
  armSqueezePositive: boolean;
  shoulderAbductionRelief: boolean;
  valsalvaPositive: boolean;
  radiatingPain: boolean;
  neuroDeficitC5T1: boolean;
  progressiveMotorDeficit: boolean;
  mrcMin: 0 | 1 | 2 | 3 | 4 | 5;
  refractoryCervicobrachialgiaMri: boolean;
  surgicalLesion: boolean;
  failedWhoStep3: boolean;
  priorRhbDone: boolean;
  oralIntoleranceOrInterventional: boolean;
  priorSrAndUdFailed: boolean;
  acceptsSurgeryEvaluation: boolean;
  cervicogenicDizzinessActive: boolean;

  // Filtro 2: Banderas, PROMs, CIF, CIE-11
  yellowFlagsCount: number;
  blueFlagsCount: number;
  blackFlagsCount: number;
  activeIt: boolean;
  moodDecompensated: boolean;
  headacheOrOrofacialPrimary: boolean;
  hasSpondylosis: boolean;
  npqDrives: boolean;
  npqItems: Array<number | null>;
  barthel: number;
  floorTestAutonomous: boolean;
  eq5dMaxLevel: 1 | 2 | 3 | 4 | 5;
  eq5dVas: number;
  cim10: CervicalCim10;
  cifActivitiesMax: 0 | 1 | 2 | 3 | 4;
  calCpDistress: number;
  calCpInterference: number;

  // Filtro 3: Circuito, Taula 3, Semáforo 24h
  priorGroupLast12m: boolean;
  failedFisioApicGroup: boolean;
  relapsePostSr3m: boolean;
  groupCommitment: boolean;
  taula3: Taula3Input;
  trafficLightInput: {
    evaDuring: number;
    returnedToBaselineWithin24h: boolean;
    extraMorningStiffnessOrSwelling: boolean;
  };
  selectedSessionId: CervicalSessionId | null;
  clinicianNote: string;

  // Registro informativo de Filtre CIF exprés (1D · H1 — no altera destinos del motor)
  peg3?: { p: number | null; e: number | null; g: number | null };
  peg3PManual?: boolean;
  priorTreatments?: string[];
  diagnosticTests?: string[];
  diagnosticNote?: string;
  trajectoryOverride?: '' | 'A' | 'B' | 'C' | 'D';

  // Registro informativo de Perfil 1A (H2 — no altera destinos del motor)
  age?: number | null;
  sex?: '' | 'female' | 'male' | 'other';
  affectedSide?: '' | 'right' | 'left' | 'bilateral' | 'central';
  onsetMechanism?: '' | 'insidious' | 'overload' | 'trauma' | 'sudden';
  nightBehavior?: '' | 'no_night' | 'positional' | 'second_half' | 'constant';
}

export interface CervicalImagingAdvice {
  code: 'NO_IMAGE' | 'RX_OPTIONAL' | 'RM_TC_INDICATED' | 'EMG_CONSIDER';
  blockedRoutineImage: boolean;
  labelCa: string;
  labelEs: string;
  detailCa: string;
  detailEs: string;
}

export interface CervicalEvaluation {
  destination: CervicalDestination;
  ecapCode: string;
  filterReached: 0 | 1 | 2 | 3;
  blockedImmediately: boolean;
  manipulationContraindicated: boolean;
  titleCa: string;
  titleEs: string;
  reasonsCa: string[];
  reasonsEs: string[];
  asasCount: number;
  wainner: WainnerResult;
  nptfGrade: NptfGrade;
  apPattern: ApClinicalPattern;
  painMechanism: PainMechanism;
  npq: NpqResult;
  painDetect: PainDetectResult;
  taula3: Taula3Result;
  goldenRuleBreaks: string[];
  goldenRuleBreaksEs: string[];
  calCpActive: boolean;
  calCpExcludedHeadache: boolean;
  cie11Suggestions: Cie11Suggestion[];
  imagingAdvice: CervicalImagingAdvice;
  trafficLight: TrafficLightResult;
  recommendedSessionId: CervicalSessionId;
  activeRadiculopathy: boolean;
}

export function createInitialCervicalState(): CervicalState {
  return {
    durationWeeks: 8,
    episodesPerYear: 1,
    traumaS134: false,
    systemicRedFlags: {
      highEnergyTrauma: false,
      infectionSigns: false,
      oncologySigns: false,
    },
    myelopathy: {
      acuteOnsetOrSphincter: false,
      subacuteSymptomsOrSigns: false,
      hoffman: false,
      babinski: false,
      ankleClonus: false,
      lhermitte: false,
    },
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
    upperInstability: {
      riskFactorPresent: false,
      transverseLigamentPositive: false,
      sharpPurserPositive: false,
      acuteSevere: false,
    },
    painLocation: 'axial',
    eva: 4,
    highIrritability: false,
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
    painDetect: {
      enabled: false,
      sensoryItems7: [0, 0, 0, 0, 0, 0, 0],
      courseScore: 0,
      radiates: false,
    },
    aromRotationIpsiDeg: 75,
    wainner: {
      ultt1: false,
      rotIpsiLt60: false,
      distraction: false,
      spurlingStepped: false,
    },
    armSqueezePositive: false,
    shoulderAbductionRelief: false,
    valsalvaPositive: false,
    radiatingPain: false,
    neuroDeficitC5T1: false,
    progressiveMotorDeficit: false,
    mrcMin: 5,
    refractoryCervicobrachialgiaMri: false,
    surgicalLesion: false,
    failedWhoStep3: false,
    priorRhbDone: false,
    oralIntoleranceOrInterventional: false,
    priorSrAndUdFailed: false,
    acceptsSurgeryEvaluation: false,
    cervicogenicDizzinessActive: false,
    yellowFlagsCount: 0,
    blueFlagsCount: 0,
    blackFlagsCount: 0,
    activeIt: false,
    moodDecompensated: false,
    headacheOrOrofacialPrimary: false,
    hasSpondylosis: false,
    npqDrives: true,
    npqItems: [1, 1, 0, 1, 1, 1, 1, 0, 0],
    barthel: 100,
    floorTestAutonomous: true,
    eq5dMaxLevel: 1,
    eq5dVas: 75,
    cim10: 'M54.2',
    cifActivitiesMax: 1,
    calCpDistress: 2,
    calCpInterference: 2,
    priorGroupLast12m: false,
    failedFisioApicGroup: false,
    relapsePostSr3m: false,
    groupCommitment: true,
    // Ejemplo de referencia 00_MASTER_ECOSYSTEM.md: 1 + 1 + 1 + 3 + 1 + 1 = 8 pts
    taula3: {
      expertise: 1,
      profiles: 1,
      equipment: 1,
      modality: 3,
      intensityHours: 1,
      format: 1,
    },
    trafficLightInput: {
      evaDuring: 2,
      returnedToBaselineWithin24h: true,
      extraMorningStiffnessOrSwelling: false,
    },
    selectedSessionId: null,
    clinicianNote: '',
    peg3: { p: null, e: null, g: null },
    peg3PManual: false,
    priorTreatments: [],
    diagnosticTests: [],
    diagnosticNote: '',
    trajectoryOverride: '',
  };
}

export function calcWainnerCluster(input: WainnerInput): WainnerResult {
  const positiveCount = (
    (input.ultt1 ? 1 : 0) +
    (input.rotIpsiLt60 ? 1 : 0) +
    (input.distraction ? 1 : 0) +
    (input.spurlingStepped ? 1 : 0)
  ) as 0 | 1 | 2 | 3 | 4;

  const lrPlus = positiveCount === 4 ? 30.3 : positiveCount === 3 ? 6.1 : null;
  const likelyRadiculopathy = positiveCount >= 3;

  return {
    positiveCount,
    lrPlus,
    likelyRadiculopathy,
    labelCa:
      positiveCount === 4
        ? '4/4 positius (LR+ 30.3) — Alta probabilitat de radiculopatia cervical'
        : positiveCount === 3
          ? '3/4 positius (LR+ 6.1) — Sospita moderada-alta de radiculopatia cervical'
          : `${positiveCount}/4 positius — Baixa probabilitat per clúster de Wainner`,
    labelEs:
      positiveCount === 4
        ? '4/4 positivos (LR+ 30.3) — Alta probabilidad de radiculopatía cervical'
        : positiveCount === 3
          ? '3/4 positivos (LR+ 6.1) — Sospecha moderada-alta de radiculopatía cervical'
          : `${positiveCount}/4 positivos — Baja probabilidad por clúster de Wainner`,
    warningCa:
      'Avís: IC ampli en 4/4 i estudi original en entorn hospitalari; interpretar amb exploració neurològica C5–T1.',
    warningEs:
      'Aviso: IC amplio en 4/4 y estudio original en entorno hospitalario; interpretar junto a exploración neurológica C5–T1.',
  };
}

export function calcTaula3Complexity(input: Taula3Input): Taula3Result {
  const total =
    input.expertise +
    input.profiles +
    input.equipment +
    input.modality +
    input.intensityHours +
    input.format;

  if (total < 6 || total > 19) {
    throw new RangeError(`Taula 3 CatSalut fuera de rango 6–19 (calculado: ${total}).`);
  }

  return {
    total,
    band: total <= 10 ? 'LOW' : 'INTERMEDIATE_HIGH',
    breakdown: { ...input },
  };
}

function chooseRecommendedSession(state: CervicalState, npqPercent: number | null): CervicalSessionId {
  if (state.highIrritability || state.eva >= 6 || (npqPercent !== null && npqPercent >= 35)) {
    return 'CERV_S02';
  }
  if (state.eva >= 5 || (npqPercent !== null && npqPercent >= 25)) {
    return 'CERV_S03';
  }
  if (state.eva >= 4 || (npqPercent !== null && npqPercent >= 18)) {
    return 'CERV_S04';
  }
  if (state.durationWeeks >= 12 && state.eva <= 2 && (npqPercent === null || npqPercent < 12)) {
    return 'CERV_S07';
  }
  if (state.eva <= 3 && (npqPercent === null || npqPercent < 15)) {
    return 'CERV_S06';
  }
  return 'CERV_S05';
}

function buildCie11Suggestions(
  state: CervicalState,
  painDetect: PainDetectResult,
  hasMyelopathy: boolean,
  activeRadiculopathy: boolean,
  hasInflammatoryPattern: boolean
): Cie11Suggestion[] {
  if (!needsChronicPainCalCp(state.durationWeeks) || state.headacheOrOrofacialPrimary) {
    return [];
  }

  const suggestions: Cie11Suggestion[] = [];
  const hasSecondaryCause =
    hasInflammatoryPattern ||
    state.traumaS134 ||
    state.cim10 === 'S13.4' ||
    state.hasSpondylosis ||
    hasMyelopathy ||
    activeRadiculopathy ||
    painDetect.category === 'likely';

  if (hasInflammatoryPattern) {
    suggestions.push({
      code: 'MG30.30',
      foundationId: '2083458732',
      labelCa: 'Dolor crònic MSK per inflamació persistent autoimmune / autoinflamatòria (ASAS/Braun)',
      labelEs: 'Dolor crónico MSK por inflamación persistente autoinmune / autoinflamatoria (ASAS/Braun)',
      category: 'secondary',
      requiresUnderlyingCode: true,
      underlyingNoteCa: 'Valorar espondiloartritis axial / malaltia inflamatòria subjacent (Reumatologia).',
      underlyingNoteEs: 'Valorar espondiloartritis axial / enfermedad inflamatoria subyacente (Reumatología).',
    });
  }

  if (state.traumaS134 || state.cim10 === 'S13.4') {
    suggestions.push({
      code: 'MG30.20',
      foundationId: '1627253733',
      labelCa: 'Dolor crònic postraumàtic (fuetada cervical S13.4 / lesió MSK)',
      labelEs: 'Dolor crónico postraumático (latigazo cervical S13.4 / lesión MSK)',
      category: 'secondary',
      requiresUnderlyingCode: true,
      underlyingNoteCa: 'Afegir codi CIM-10/CIE-11 de la lesió subjacent (p. ex. S13.4).',
      underlyingNoteEs: 'Añadir código CIM-10/CIE-11 de la lesión subyacente (p. ej. S13.4).',
    });
  }

  if (state.hasSpondylosis) {
    suggestions.push({
      code: 'MG30.31',
      foundationId: '1138151236',
      labelCa: 'Dolor crònic MSK secundari associat a espondilosi',
      labelEs: 'Dolor crónico MSK secundario asociado a espondilosis',
      category: 'secondary',
      requiresUnderlyingCode: true,
      underlyingNoteCa: 'Cal restricció segmentària o al·lodínia local i codi de malaltia subjacent.',
      underlyingNoteEs: 'Requiere restricción segmentaria o alodinia local y código de enfermedad subyacente.',
    });
  }

  if (hasMyelopathy) {
    suggestions.push({
      code: 'MG30.50',
      foundationId: '869493945',
      labelCa: 'Dolor crònic neuropàtic central (lesió medul·lar / mielopatia)',
      labelEs: 'Dolor crónico neuropático central (lesión medular / mielopatía)',
      category: 'double_parent',
      requiresUnderlyingCode: true,
      doubleParentCodes: ['MG30.50', 'MG30.20'],
      underlyingNoteCa: 'Doble parentiu possible amb MG30.20 si origen traumàtic.',
      underlyingNoteEs: 'Doble parentesco posible con MG30.20 si origen traumático.',
    });
  }

  if (activeRadiculopathy || painDetect.category === 'likely') {
    suggestions.push({
      code: 'MG30.51',
      labelCa: 'Dolor crònic neuropàtic perifèric (radiculopatia cervical)',
      labelEs: 'Dolor crónico neuropático periférico (radiculopatía cervical)',
      category: 'secondary',
      requiresUnderlyingCode: true,
      underlyingNoteCa: 'Codificar també la causa radicular / atrapament (p. ex. M50 / M54.1).',
      underlyingNoteEs: 'Codificar también la causa radicular / atrapamiento (p. ej. M50 / M54.1).',
    });
  }

  const meetsPrimaryWho = state.calCpDistress >= 3 || state.calCpInterference >= 3;
  if (!hasSecondaryCause || meetsPrimaryWho) {
    if (meetsPrimaryWho) {
      suggestions.push({
        code: 'MG30.02',
        foundationId: '2014134682',
        labelCa: 'Dolor cervical crònic primari (CAL-CP)',
        labelEs: 'Dolor cervical crónico primario (CAL-CP)',
        category: 'primary',
        requiresUnderlyingCode: false,
      });
    } else if (!hasSecondaryCause) {
      suggestions.push({
        code: 'MG30.Y / MG30.Z',
        labelCa: 'Valorar MG30.Y / MG30.Z (no assoleix distress ≥ 3 ni interferència ≥ 3 per a MG30.02)',
        labelEs: 'Valorar MG30.Y / MG30.Z (no alcanza distress ≥ 3 ni interferencia ≥ 3 para MG30.02)',
        category: 'primary',
        requiresUnderlyingCode: false,
      });
    }
  }

  return suggestions;
}

export function evaluateCervical(state: CervicalState): CervicalEvaluation {
  const wainner = calcWainnerCluster(state.wainner);
  const npq = calcNpq(state.npqItems, state.npqDrives);
  const painDetect = calcPainDetect({
    sensoryItems7: state.painDetect.sensoryItems7,
    courseScore: state.painDetect.courseScore,
    radiates: state.painDetect.radiates,
  });
  const taula3 = calcTaula3Complexity(state.taula3);
  const trafficLight = evaluateTrafficLight24h({
    evaDuring: state.trafficLightInput.evaDuring,
    returnedToBaselineWithin24h: state.trafficLightInput.returnedToBaselineWithin24h,
    extraMorningStiffnessOrSwelling: state.trafficLightInput.extraMorningStiffnessOrSwelling,
    highIrritability: state.highIrritability,
  });

  const asasCount = Object.values(state.asasCriteria).filter(Boolean).length;
  const hasSystemicRedFlag =
    state.systemicRedFlags.highEnergyTrauma ||
    state.systemicRedFlags.infectionSigns ||
    state.systemicRedFlags.oncologySigns;
  const hasVbi =
    state.vbi5d3n.dizziness ||
    state.vbi5d3n.diplopia ||
    state.vbi5d3n.dysarthria ||
    state.vbi5d3n.dysphagia ||
    state.vbi5d3n.dropAttacks ||
    state.vbi5d3n.nausea ||
    state.vbi5d3n.nystagmus ||
    state.vbi5d3n.numbness ||
    state.vbi5d3n.extRotTestPositive;
  const hasMyelopathySigns =
    state.myelopathy.hoffman ||
    state.myelopathy.babinski ||
    state.myelopathy.ankleClonus ||
    state.myelopathy.lhermitte;
  const hasMyelopathy =
    state.myelopathy.acuteOnsetOrSphincter ||
    state.myelopathy.subacuteSymptomsOrSigns ||
    hasMyelopathySigns;
  const hasUpperInstabilityUrgent =
    state.upperInstability.acuteSevere ||
    (state.upperInstability.riskFactorPresent && state.upperInstability.transverseLigamentPositive);

  const activeRadiculopathy =
    state.neuroDeficitC5T1 || wainner.likelyRadiculopathy || state.cim10 === 'M54.1';

  const nptfGrade: NptfGrade =
    hasSystemicRedFlag || hasVbi || hasMyelopathy || hasUpperInstabilityUrgent
      ? 'IV'
      : state.radiatingPain && state.neuroDeficitC5T1
        ? 'III'
        : (npq.percent !== null && npq.percent >= 25) || state.eq5dMaxLevel >= 2
          ? 'II'
          : 'I';

  const apPattern: ApClinicalPattern =
    state.neuroDeficitC5T1 && (state.radiatingPain || wainner.likelyRadiculopathy)
      ? 'C'
      : painDetect.category === 'likely' || state.yellowFlagsCount >= 3
        ? 'D'
        : state.radiatingPain || wainner.likelyRadiculopathy
          ? 'B'
          : 'A';

  const painMechanism: PainMechanism =
    asasCount >= 3 || state.vsgPcrElevated || state.hlaB27Positive
      ? 'inflammatory'
      : activeRadiculopathy || painDetect.category === 'likely'
        ? 'neuropathic'
        : state.yellowFlagsCount >= 3 || state.moodDecompensated
          ? 'nociplastic'
          : state.highIrritability || state.eva >= 6
            ? 'nociceptive_moderate_high_irritability'
            : 'nociceptive_low_irritability';

  const hasInflammatoryPattern =
    asasCount >= 3 || (asasCount >= 2 && (state.vsgPcrElevated || state.hlaB27Positive));
  const calCpActive = needsChronicPainCalCp(state.durationWeeks) && !state.headacheOrOrofacialPrimary;
  const cie11Suggestions = buildCie11Suggestions(
    state,
    painDetect,
    hasMyelopathy,
    activeRadiculopathy,
    hasInflammatoryPattern
  );
  const recommendedSessionId = chooseRecommendedSession(state, npq.percent);

  // Choosing Wisely imaging logic
  let imagingAdvice: CervicalImagingAdvice;
  if (hasSystemicRedFlag || hasMyelopathy || hasUpperInstabilityUrgent || (activeRadiculopathy && (state.progressiveMotorDeficit || state.mrcMin < 4 || state.durationWeeks > 6)) || (state.durationWeeks > 12 && state.failedWhoStep3)) {
    imagingAdvice = {
      code: 'RM_TC_INDICATED',
      blockedRoutineImage: false,
      labelCa: 'RM / TC indicada',
      labelEs: 'RM / TC indicada',
      detailCa: 'Banderes vermelles, sospita de mielopatia, radiculopatia progressiva o > 6 setm. refractària, o dolor no radicular > 3 mesos refractari.',
      detailEs: 'Red flags, sospecha de mielopatía, radiculopatía progresiva o > 6 sem refractaria, o dolor no radicular > 3 meses refractario.',
    };
  } else if (state.durationWeeks > 12 || state.hasSpondylosis) {
    imagingAdvice = {
      code: 'RX_OPTIONAL',
      blockedRoutineImage: false,
      labelCa: 'RX simple opcional (valorar)',
      labelEs: 'RX simple opcional (valorar)',
      detailCa: 'Dolor crònic > 3 mesos o sospita degenerativa significativa. EMG només si discordança clínica-imatge o double crush.',
      detailEs: 'Dolor crónico > 3 meses o sospecha degenerativa significativa. EMG solo si discordancia clínica-imagen o double crush.',
    };
  } else {
    imagingAdvice = {
      code: 'NO_IMAGE',
      blockedRoutineImage: true,
      labelCa: 'Sense imatge inicial (Choosing Wisely)',
      labelEs: 'Sin imagen inicial (Choosing Wisely)',
      detailCa: 'Cervicàlgia atraumàtica sense banderes vermelles ni dèficit neurològic: evitar RX/RM rutinària.',
      detailEs: 'Cervicalgia atraumática sin red flags ni déficit neurológico: evitar RX/RM rutinaria.',
    };
  }

  // --- Filtro 0: Bloqueo inmediato ---
  const filter0Ca: string[] = [];
  const filter0Es: string[] = [];
  if (state.systemicRedFlags.highEnergyTrauma) {
    filter0Ca.push('Traumatisme major / alta energia o trauma menor en pacient de risc');
    filter0Es.push('Traumatismo mayor / alta energía o trauma menor en paciente de riesgo');
  }
  if (state.systemicRedFlags.infectionSigns) {
    filter0Ca.push('Sospita d’infecció / espondilodiscitis');
    filter0Es.push('Sospecha de infección / espondilodiscitis');
  }
  if (state.systemicRedFlags.oncologySigns) {
    filter0Ca.push('Banderes vermelles oncològiques / dolor nocturn incontrolable');
    filter0Es.push('Banderas rojas oncológicas / dolor nocturno incontrolable');
  }
  if (hasVbi) {
    filter0Ca.push('Regla 5D-3N / Test Extensió-Rotació positiu (sospita VBI — manipulació absolutament contraindicada)');
    filter0Es.push('Regla 5D-3N / Test Extensión-Rotación positivo (sospecha VBI — manipulación absolutamente contraindicada)');
  }
  if (state.myelopathy.acuteOnsetOrSphincter) {
    filter0Ca.push('Mielopatia cervical aguda / trastorns esfinterians');
    filter0Es.push('Mielopatía cervical aguda / trastornos esfinterianos');
  }
  if (hasUpperInstabilityUrgent) {
    filter0Ca.push('Inestabilitat cervical superior (Anterior Shear + factor de risc o gravetat aguda)');
    filter0Es.push('Inestabilidad cervical superior (Anterior Shear + factor de riesgo o gravedad aguda)');
  }

  if (filter0Ca.length > 0) {
    return {
      destination: 'URGENCIES',
      ecapCode: 'URGENCIES_HOSP',
      filterReached: 0,
      blockedImmediately: true,
      manipulationContraindicated: hasVbi || hasUpperInstabilityUrgent || hasMyelopathy,
      titleCa: 'Urgències Hospitalàries (Bloqueig immediat · Filtre 0)',
      titleEs: 'Urgencias Hospitalarias (Bloqueo inmediato · Filtro 0)',
      reasonsCa: filter0Ca,
      reasonsEs: filter0Es,
      asasCount,
      wainner,
      nptfGrade,
      apPattern,
      painMechanism,
      npq,
      painDetect,
      taula3,
      goldenRuleBreaks: [],
      goldenRuleBreaksEs: [],
      calCpActive,
      calCpExcludedHeadache: state.headacheOrOrofacialPrimary,
      cie11Suggestions,
      imagingAdvice,
      trafficLight,
      recommendedSessionId,
      activeRadiculopathy,
    };
  }

  // --- Filtro 1: Etiología específica / Atención Especializada ---
  if (asasCount >= 3 || (asasCount >= 2 && (state.vsgPcrElevated || state.hlaB27Positive))) {
    const rCa = [`Patró inflamatori axial ASAS/Braun (${asasCount}/7 criteris${state.vsgPcrElevated ? ', VSG/PCR elevats' : ''}${state.hlaB27Positive ? ', HLA-B27+' : ''})`];
    const rEs = [`Patrón inflamatorio axial ASAS/Braun (${asasCount}/7 criterios${state.vsgPcrElevated ? ', VSG/PCR elevados' : ''}${state.hlaB27Positive ? ', HLA-B27+' : ''})`];
    return {
      destination: 'REUMATOLOGIA',
      ecapCode: 'OC AD00001',
      filterReached: 1,
      blockedImmediately: false,
      manipulationContraindicated: false,
      titleCa: 'Reumatologia (OC AD00001 · Filtre 1)',
      titleEs: 'Reumatología (OC AD00001 · Filtro 1)',
      reasonsCa: rCa,
      reasonsEs: rEs,
      asasCount,
      wainner,
      nptfGrade,
      apPattern,
      painMechanism,
      npq,
      painDetect,
      taula3,
      goldenRuleBreaks: [],
      goldenRuleBreaksEs: [],
      calCpActive,
      calCpExcludedHeadache: state.headacheOrOrofacialPrimary,
      cie11Suggestions,
      imagingAdvice,
      trafficLight,
      recommendedSessionId,
      activeRadiculopathy,
    };
  }

  const cotPrefCa: string[] = [];
  const cotPrefEs: string[] = [];
  if (hasMyelopathy) {
    cotPrefCa.push('Mielopatia cervical subaguda / signes de via llarga (Hoffman/Babinski/clonus/Lhermitte)');
    cotPrefEs.push('Mielopatía cervical subaguda / signos de vía larga (Hoffman/Babinski/clonus/Lhermitte)');
  }
  if (state.progressiveMotorDeficit || state.mrcMin < 4) {
    cotPrefCa.push(`Dèficit motor significatiu o progressiu (MRC mínim ${state.mrcMin}/5)`);
    cotPrefEs.push(`Déficit motor significativo o progresivo (MRC mínimo ${state.mrcMin}/5)`);
  }
  if (state.refractoryCervicobrachialgiaMri) {
    cotPrefCa.push('Cervicobraquiàlgia refractària > 6 setm. amb RM concordant');
    cotPrefEs.push('Cervicobraquialgia refractaria > 6 sem con RM concordante');
  }
  if (state.surgicalLesion) {
    cotPrefCa.push('Lesió estructural tributària de cirurgia de raquis');
    cotPrefEs.push('Lesión estructural tributaria de cirugía de raquis');
  }

  if (cotPrefCa.length > 0) {
    return {
      destination: 'COT_PREFERENT',
      ecapCode: 'OC AD00001 (Preferent)',
      filterReached: 1,
      blockedImmediately: false,
      manipulationContraindicated: hasMyelopathy,
      titleCa: 'COT / Cirurgia de Raquis — Preferent (Filtre 1)',
      titleEs: 'COT / Cirugía de Raquis — Preferente (Filtro 1)',
      reasonsCa: cotPrefCa,
      reasonsEs: cotPrefEs,
      asasCount,
      wainner,
      nptfGrade,
      apPattern,
      painMechanism,
      npq,
      painDetect,
      taula3,
      goldenRuleBreaks: [],
      goldenRuleBreaksEs: [],
      calCpActive,
      calCpExcludedHeadache: state.headacheOrOrofacialPrimary,
      cie11Suggestions,
      imagingAdvice,
      trafficLight,
      recommendedSessionId,
      activeRadiculopathy,
    };
  }

  if (
    (state.eva > 6 && state.failedWhoStep3) ||
    (state.eva >= 4 && state.durationWeeks > 12 && state.failedWhoStep3 && state.priorRhbDone) ||
    state.oralIntoleranceOrInterventional
  ) {
    const uCa: string[] = [];
    const uEs: string[] = [];
    if (state.eva > 6 && state.failedWhoStep3) {
      uCa.push(`EVA > 6 (${state.eva}/10) refractari al 3r escaló OMS`);
      uEs.push(`EVA > 6 (${state.eva}/10) refractario al 3.er escalón OMS`);
    }
    if (state.eva >= 4 && state.durationWeeks > 12 && state.failedWhoStep3 && state.priorRhbDone) {
      uCa.push(`Cervicàlgia refractària (EVA ${state.eva}/10, ${state.durationWeeks} setm.) després de 3r escaló i RHB`);
      uEs.push(`Cervicalgia refractaria (EVA ${state.eva}/10, ${state.durationWeeks} sem) tras 3.er escalón y RHB`);
    }
    if (state.oralIntoleranceOrInterventional) {
      uCa.push('Intolerància oral, opioides alts o indicació intervencionista');
      uEs.push('Intolerancia oral, opioides altos o indicación intervencionista');
    }
    return {
      destination: 'UNITAT_DOLOR',
      ecapCode: 'PADEICS',
      filterReached: 1,
      blockedImmediately: false,
      manipulationContraindicated: false,
      titleCa: 'Unitat del Dolor — PADEICS (Filtre 1)',
      titleEs: 'Unidad del Dolor — PADEICS (Filtro 1)',
      reasonsCa: uCa,
      reasonsEs: uEs,
      asasCount,
      wainner,
      nptfGrade,
      apPattern,
      painMechanism,
      npq,
      painDetect,
      taula3,
      goldenRuleBreaks: [],
      goldenRuleBreaksEs: [],
      calCpActive,
      calCpExcludedHeadache: state.headacheOrOrofacialPrimary,
      cie11Suggestions,
      imagingAdvice,
      trafficLight,
      recommendedSessionId,
      activeRadiculopathy,
    };
  }

  if (state.durationWeeks > 24 && state.priorSrAndUdFailed && state.acceptsSurgeryEvaluation) {
    return {
      destination: 'COT_ORDINARIA',
      ecapCode: 'OC AD00001 (Ordinària)',
      filterReached: 1,
      blockedImmediately: false,
      manipulationContraindicated: false,
      titleCa: 'COT / Cirurgia de Raquis — Ordinària (Filtre 1)',
      titleEs: 'COT / Cirugía de Raquis — Ordinaria (Filtro 1)',
      reasonsCa: ['Dolor invalidant > 6 mesos després d’esgotar SR + Unitat del Dolor (accepta valorar cirurgia)'],
      reasonsEs: ['Dolor invalidante > 6 meses tras agotar SR + Unidad del Dolor (acepta valorar cirugía)'],
      asasCount,
      wainner,
      nptfGrade,
      apPattern,
      painMechanism,
      npq,
      painDetect,
      taula3,
      goldenRuleBreaks: [],
      goldenRuleBreaksEs: [],
      calCpActive,
      calCpExcludedHeadache: state.headacheOrOrofacialPrimary,
      cie11Suggestions,
      imagingAdvice,
      trafficLight,
      recommendedSessionId,
      activeRadiculopathy,
    };
  }

  // --- Filtro 2: Cronología (< 6 semanas -> EAP) ---
  if (state.durationWeeks < 6 && state.episodesPerYear < 3) {
    return {
      destination: 'EAP',
      ecapCode: 'EAP_ACTIU',
      filterReached: 2,
      blockedImmediately: false,
      manipulationContraindicated: false,
      titleCa: 'Maneig Actiu a EAP (Filtre 2 · < 6 setmanes)',
      titleEs: 'Manejo Activo en EAP (Filtro 2 · < 6 semanas)',
      reasonsCa: [
        `Evolució < 6 setmanes (${state.durationWeeks} setm.) sense banderes vermelles ni dèficit motor greu.`,
        'Educació biopsicosocial, analgèsia, exercici domiciliari i sense prova d’imatge rutinària.',
      ],
      reasonsEs: [
        `Evolución < 6 semanas (${state.durationWeeks} sem) sin red flags ni déficit motor grave.`,
        'Educación biopsicosocial, analgesia, ejercicio domiciliario y sin imagen rutinaria.',
      ],
      asasCount,
      wainner,
      nptfGrade,
      apPattern,
      painMechanism,
      npq,
      painDetect,
      taula3,
      goldenRuleBreaks: [],
      goldenRuleBreaksEs: [],
      calCpActive,
      calCpExcludedHeadache: state.headacheOrOrofacialPrimary,
      cie11Suggestions,
      imagingAdvice,
      trafficLight,
      recommendedSessionId,
      activeRadiculopathy,
    };
  }

  // --- Filtro 3: Regla de Oro + Taula 3 (6–19 pts) ---
  const breaksCa: string[] = [];
  const breaksEs: string[] = [];

  if (state.traumaS134 || state.cim10 === 'S13.4') {
    breaksCa.push('Traumatisme / fuetada cervical S13.4 (exclòs de cartera FisioAPiC)');
    breaksEs.push('Traumatismo / latigazo cervical S13.4 (excluido de cartera FisioAPiC)');
  }
  if (state.cim10 !== 'M54.2' && state.cim10 !== 'S13.4') {
    breaksCa.push(`Codi CIM-10 (${state.cim10}) fora de cartera bàsica FisioAPiC`);
    breaksEs.push(`Código CIM-10 (${state.cim10}) fuera de cartera básica FisioAPiC`);
  }
  if (state.eva > 6) {
    breaksCa.push(`EVA > 6/10 (${state.eva}/10)`);
    breaksEs.push(`EVA > 6/10 (${state.eva}/10)`);
  }
  if (npq.directSr) {
    breaksCa.push(`NPQ ≥ 50% (${npq.percent}% · CIF .3 greu — SR directe)`);
    breaksEs.push(`NPQ ≥ 50% (${npq.percent}% · CIF .3 grave — SR directo)`);
  } else if (npq.breaksLowComplexity) {
    const ctxNoteCa = state.activeIt || state.moodDecompensated ? ' amb IT activa o ànim descompensat' : '';
    const ctxNoteEs = state.activeIt || state.moodDecompensated ? ' con IT activa o ánimo descompensado' : '';
    breaksCa.push(`NPQ 40–49% (${npq.percent}% · frontera CIF .2 alt${ctxNoteCa})`);
    breaksEs.push(`NPQ 40–49% (${npq.percent}% · frontera CIF .2 alto${ctxNoteEs})`);
  }
  if (activeRadiculopathy) {
    breaksCa.push(
      `Radiculopatia activa / Wainner ${wainner.positiveCount}/4${state.neuroDeficitC5T1 ? ' + dèficit C5–T1' : ''}`
    );
    breaksEs.push(
      `Radiculopatía activa / Wainner ${wainner.positiveCount}/4${state.neuroDeficitC5T1 ? ' + déficit C5–T1' : ''}`
    );
  }
  if (!state.floorTestAutonomous) {
    breaksCa.push('Prova de sòl no autònoma (exclusió directa APiC)');
    breaksEs.push('Prueba de suelo no autónoma (exclusión directa APiC)');
  }
  if (state.barthel < 80) {
    breaksCa.push(`Barthel < 80 (${state.barthel})`);
    breaksEs.push(`Barthel < 80 (${state.barthel})`);
  }
  if (state.eq5dMaxLevel >= 3) {
    breaksCa.push(`EQ-5D-5L nivell ≥ 3 (${state.eq5dMaxLevel})`);
    breaksEs.push(`EQ-5D-5L nivel ≥ 3 (${state.eq5dMaxLevel})`);
  }
  if (state.eq5dVas < 60) {
    breaksCa.push(`EQ-VAS < 60/100 (${state.eq5dVas})`);
    breaksEs.push(`EQ-VAS < 60/100 (${state.eq5dVas})`);
  }
  if (state.cifActivitiesMax >= 3) {
    breaksCa.push(`CIF Activitats ≥ .3 (.${state.cifActivitiesMax})`);
    breaksEs.push(`CIF Actividades ≥ .3 (.${state.cifActivitiesMax})`);
  }
  if (state.priorGroupLast12m) {
    breaksCa.push('Mateix grup FisioAPiC realitzat en els darrers 12 mesos');
    breaksEs.push('Mismo grupo FisioAPiC realizado en los últimos 12 meses');
  }
  if (state.failedFisioApicGroup) {
    breaksCa.push('Fracàs previ després de grup FisioAPiC');
    breaksEs.push('Fracaso previo tras grupo FisioAPiC');
  }
  if (state.relapsePostSr3m) {
    breaksCa.push('Recaiguda ≥ 3 mesos després d’alta de SR');
    breaksEs.push('Recaída ≥ 3 meses tras alta de SR');
  }
  if (!state.groupCommitment) {
    breaksCa.push('Absència de compromís / rebuig al format grupal');
    breaksEs.push('Ausencia de compromiso / rechazo al formato grupal');
  }
  if (state.moodDecompensated) {
    breaksCa.push('Esfera emocional descompensada (valorar Salut Mental / RBEC + SR individual)');
    breaksEs.push('Esfera emocional descompensada (valorar Salud Mental / RBEC + SR individual)');
  }
  if (taula3.total >= 11) {
    breaksCa.push(`Taula 3 CatSalut ≥ 11 pts (${taula3.total}/19)`);
    breaksEs.push(`Tabla 3 CatSalut ≥ 11 pts (${taula3.total}/19)`);
  }

  if (breaksCa.length > 0) {
    return {
      destination: 'SR',
      ecapCode: 'OC AD00001',
      filterReached: 3,
      blockedImmediately: false,
      manipulationContraindicated: false,
      titleCa: `Servei de Rehabilitació — SR (OC AD00001 · 11–19 pts / Taula 3: ${taula3.total})`,
      titleEs: `Servicio de Rehabilitación — SR (OC AD00001 · 11–19 pts / Tabla 3: ${taula3.total})`,
      reasonsCa: breaksCa,
      reasonsEs: breaksEs,
      asasCount,
      wainner,
      nptfGrade,
      apPattern,
      painMechanism,
      npq,
      painDetect,
      taula3,
      goldenRuleBreaks: breaksCa,
      goldenRuleBreaksEs: breaksEs,
      calCpActive,
      calCpExcludedHeadache: state.headacheOrOrofacialPrimary,
      cie11Suggestions,
      imagingAdvice,
      trafficLight,
      recommendedSessionId,
      activeRadiculopathy,
    };
  }

  return {
    destination: 'FISIOAPIC',
    ecapCode: '9E CONS / FIS01',
    filterReached: 3,
    blockedImmediately: false,
    manipulationContraindicated: false,
    titleCa: `FisioAPiC — Baixa Complexitat (7–10 pts · Taula 3: ${taula3.total}/19 · 9E CONS / FIS01)`,
    titleEs: `FisioAPiC — Baja Complejidad (7–10 pts · Tabla 3: ${taula3.total}/19 · 9E CONS / FIS01)`,
    reasonsCa: [
      `M54.2 > 6 setmanes (${state.durationWeeks} setm.), EVA ${state.eva}/10 (≤ 6), NPQ ${npq.percent ?? '—'}% (< 40%).`,
      'Sense banderes vermelles, 5D-3N (-), mielopatia (-), radiculopatia activa (-), sòl autònom, Barthel ≥ 80 i compromís grupal.',
      'No requereix prova d’imatge prèvia.',
    ],
    reasonsEs: [
      `M54.2 > 6 semanas (${state.durationWeeks} sem), EVA ${state.eva}/10 (≤ 6), NPQ ${npq.percent ?? '—'}% (< 40%).`,
      'Sin red flags, 5D-3N (-), mielopatía (-), radiculopatía activa (-), suelo autónomo, Barthel ≥ 80 y compromiso grupal.',
      'No requiere prueba de imagen previa.',
    ],
    asasCount,
    wainner,
    nptfGrade,
    apPattern,
    painMechanism,
    npq,
    painDetect,
    taula3,
    goldenRuleBreaks: [],
    goldenRuleBreaksEs: [],
    calCpActive,
    calCpExcludedHeadache: state.headacheOrOrofacialPrimary,
    cie11Suggestions,
    imagingAdvice,
    trafficLight,
    recommendedSessionId,
    activeRadiculopathy,
  };
}

export function buildCervicalEcapText(
  state: CervicalState,
  ev: CervicalEvaluation,
  lang: CervicalLang
): string {
  const isCa = lang === 'ca';
  const session =
    CANAL_SALUT_CERVICAL_CATALOG.sessions.find(
      (s) => s.level_id === (state.selectedSessionId ?? ev.recommendedSessionId)
    ) ?? CANAL_SALUT_CERVICAL_CATALOG.sessions[0];

  const ecapCodeLocalized = isCa
    ? ev.ecapCode
    : ev.ecapCode.replace('Ordinària', 'Ordinaria').replace('Preferent', 'Preferente');

  const lines: string[] = [
    isCa
      ? `=== CRIBRATGE CLÍNIC CERVICAL v1.0.0 (ICS · APiC / CatSalut) ===`
      : `=== CRIBADO CLÍNICO CERVICAL v1.0.0 (ICS · APiC / CatSalut) ===`,
    `${isCa ? 'DESTÍ' : 'DESTINO'}: ${isCa ? ev.titleCa : ev.titleEs} [${ecapCodeLocalized}]`,
    `CIM-10: ${state.cim10} | NPTF: ${isCa ? 'Grau' : 'Grado'} ${ev.nptfGrade} | ${isCa ? 'Quadre AP' : 'Cuadro AP'}: ${ev.apPattern}`,
    `${isCa ? 'Cronologia' : 'Cronología'}: ${state.durationWeeks} ${isCa ? 'setm.' : 'sem'} | EVA: ${state.eva}/10 | ASAS/Braun: ${ev.asasCount}/7`,
    `Wainner: ${ev.wainner.positiveCount}/4${ev.wainner.lrPlus ? ` (LR+ ${ev.wainner.lrPlus})` : ''} | ${isCa ? 'Rotació ipsi' : 'Rotación ipsi'}: ${state.aromRotationIpsiDeg ?? 'NR'}° | MRC mín.: ${state.mrcMin}/5`,
    `NPQ: ${ev.npq.percent !== null ? `${ev.npq.percent}% (${ev.npq.rawScore}/${ev.npq.maxScore}, CIF ${ev.npq.cifQualifier})` : isCa ? 'incomplet' : 'incompleto'} | painDETECT: ${ev.painDetect.total} (${ev.painDetect.category})`,
    `EQ-5D-5L máx.: ${state.eq5dMaxLevel} | EQ-VAS: ${state.eq5dVas}/100 | Barthel: ${state.barthel} | ${isCa ? 'Sòl autònom' : 'Suelo autónomo'}: ${state.floorTestAutonomous ? (isCa ? 'Sí' : 'Sí') : 'No'}`,
    `${isCa ? 'Taula 3 CatSalut' : 'Tabla 3 CatSalut'}: ${ev.taula3.total}/19 pts (${ev.taula3.band === 'LOW' ? (isCa ? 'Baixa' : 'Baja') : isCa ? 'Mitjana-Alta' : 'Media-Alta'})`,
    `[SOAP - S] Dolor ${({ axial: 'axial', scapular: 'escapular', radicular_arm: isCa ? 'irradiat a braç / EESS' : 'irradiado a brazo / EESS', cervicogenic_headache: isCa ? 'cefalea cervicogènica' : 'cefalea cervicogénica' })[state.painLocation]}, ${isCa ? 'irritabilitat' : 'irritabilidad'} ${state.highIrritability ? (isCa ? 'alta' : 'alta') : isCa ? 'baixa-moderada' : 'baja-moderada'}, ${isCa ? 'traumatisme S13.4' : 'trauma S13.4'}: ${state.traumaS134 ? 'Sí' : 'No'}.`,
    `[SOAP - O] ${isCa ? 'Seguretat' : 'Seguridad'}: 5D-3N=${ev.manipulationContraindicated ? '+' : '-'}, ${isCa ? 'mielopatia' : 'mielopatía'}=${state.myelopathy.acuteOnsetOrSphincter || state.myelopathy.subacuteSymptomsOrSigns ? '+' : '-'}, ${isCa ? 'banderes vermelles' : 'red flags'}=${ev.filterReached === 0 ? '+' : '-'}.`,
    `[SOAP - A] ${(isCa ? ev.reasonsCa : ev.reasonsEs).join(' ')}`,
    `[SOAP - P] ${isCa ? 'Imatge' : 'Imagen'}: ${isCa ? ev.imagingAdvice.labelCa : ev.imagingAdvice.labelEs}. Canal Salut: ${session.session_code} (${session.file}, RPE ${session.rpe_target}). ${isCa ? 'Semàfor 24–48 h' : 'Semáforo 24–48 h'}: ${ev.trafficLight.color}.`,
  ];

  if (ev.calCpActive && ev.cie11Suggestions.length > 0) {
    const codes = ev.cie11Suggestions
      .map((s) => `${s.code}${s.foundationId ? ` (ID ${s.foundationId})` : ''}`)
      .join(', ');
    lines.push(`CIE-11 CAL-CP (>3m): ${codes}`);
  } else if (ev.calCpExcludedHeadache) {
    lines.push(
      isCa
        ? 'CIE-11 CAL-CP: exclòs per cefalea/orofacial → remetre a ICHD-3 / ICOP.'
        : 'CIE-11 CAL-CP: excluido por cefalea/orofacial → remitir a ICHD-3 / ICOP.'
    );
  }

  if (ev.destination === 'FISIOAPIC') {
    lines.push(
      isCa
        ? 'Checklist eCAP 9E CONS / FIS01: CIM-10, EVA, EQ-5D, NPQ, prova de sòl, grup a MEA[P], sense imatge prèvia.'
        : 'Checklist eCAP 9E CONS / FIS01: CIM-10, EVA, EQ-5D, NPQ, prueba de suelo, grupo en MEA[P], sin imagen previa.'
    );
  } else if (ev.destination === 'SR') {
    lines.push(
      isCa
        ? 'Checklist eCAP OC AD00001 (SR): CIM-10 + absència de banderes vermelles sense filiar, cronologia + EVA, exploració neurològica + sòl/Barthel, desglossament CIF + NPQ + EQ-5D.'
        : 'Checklist eCAP OC AD00001 (SR): CIM-10 + ausencia de red flags sin filiar, cronología + EVA, exploración neurológica + suelo/Barthel, desglose CIF + NPQ + EQ-5D.'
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
