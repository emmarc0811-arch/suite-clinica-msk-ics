/* Motor compartido estricto (TypeScript sin @ts-nocheck) para Cervical, EEII y futuras reglas transversales ICS · APiC / CatSalut. */

export type TriageDestination =
  | 'URG_HOSP'
  | 'COT_PREF'
  | 'COT_ORD'
  | 'REUMA'
  | 'PAIN_UNIT'
  | 'SR'
  | 'FISIOAPIC'
  | 'EAP'
  | 'MENTAL_HEALTH_SR';

export type PainMechanism =
  | 'nociceptive_low_irritability'
  | 'nociceptive_moderate_high_irritability'
  | 'neuropathic'
  | 'nociplastic'
  | 'mixed'
  | 'inflammatory';

export type CifQualifier = '.0' | '.1' | '.2-low' | '.2-high' | '.3' | '.4';

export interface Cie11Suggestion {
  code: string;
  foundationId?: string;
  labelCa: string;
  labelEs: string;
  category: 'primary' | 'secondary' | 'double_parent';
  requiresUnderlyingCode: boolean;
  doubleParentCodes?: string[];
  underlyingNoteCa?: string;
  underlyingNoteEs?: string;
}

export type TrafficLight = 'GREEN' | 'AMBER' | 'RED';

export interface TrafficLightInput {
  evaDuring: number;
  returnedToBaselineWithin24h: boolean;
  extraMorningStiffnessOrSwelling: boolean;
  highIrritability: boolean;
}

export interface TrafficLightResult {
  color: TrafficLight;
  evaDuring: number;
  baselineWindowHours: 24 | 48;
  actionCa: string;
  actionEs: string;
}

export type PainDetectCategory = 'unlikely' | 'uncertain' | 'likely';

export interface PainDetectInput {
  sensoryItems7: ReadonlyArray<number>;
  courseScore: -1 | 0 | 1;
  radiates: boolean;
}

export interface PainDetectResult {
  sensorySubtotal: number;
  courseScore: -1 | 0 | 1;
  radiationScore: 0 | 2;
  total: number;
  category: PainDetectCategory;
  probabilityNote: '<15%' | 'ambiguous' | '>90%';
  labelCa: string;
  labelEs: string;
}

export interface NpqResult {
  drives: boolean;
  maxScore: 36 | 32;
  expectedItems: 9 | 8;
  answeredItems: number;
  isComplete: boolean;
  rawScore: number;
  percent: number | null;
  cifQualifier: CifQualifier | null;
  breaksLowComplexity: boolean;
  directSr: boolean;
  requiresContextualReview: boolean;
  interpretationCa: string;
  interpretationEs: string;
}

export interface WomacResult {
  expectedItems: 24;
  answeredItems: number;
  isComplete: boolean;
  painScore: number;
  stiffnessScore: number;
  functionScore: number;
  rawScore: number;
  maxScore: 96;
  percent: number | null;
  cifQualifier: CifQualifier | null;
  breaksLowComplexity: boolean;
  directExclusionApic: boolean;
  interpretationCa: string;
  interpretationEs: string;
}

function assertFiniteInRange(value: number, min: number, max: number, label: string): number {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`${label} ha de ser un número entre ${min} y ${max} (recibido: ${value}).`);
  }
  return value;
}

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Calcula painDETECT (Freynhagen et al., 2006).
 * Suma 7 ítems sensoriales (0–5 = 0–35) + patrón temporal (-1, 0 o +1) + irradiación (0 o +2).
 * Los ítems 1–3 de intensidad no puntúan. Rango real: -1..38.
 */
export function calcPainDetect(input: PainDetectInput): PainDetectResult {
  const { sensoryItems7, courseScore, radiates } = input;

  if (sensoryItems7.length !== 7) {
    throw new RangeError(`painDETECT requiere exactamente 7 ítems sensoriales (recibidos: ${sensoryItems7.length}).`);
  }
  if (courseScore !== -1 && courseScore !== 0 && courseScore !== 1) {
    throw new RangeError(`courseScore de painDETECT debe ser -1, 0 o 1 (recibido: ${String(courseScore)}).`);
  }

  let sensorySubtotal = 0;
  for (let i = 0; i < 7; i += 1) {
    const val = assertFiniteInRange(sensoryItems7[i], 0, 5, `painDETECT ítem sensorial ${i + 1}`);
    if (!Number.isInteger(val)) {
      throw new RangeError(`painDETECT ítem sensorial ${i + 1} debe ser un entero (recibido: ${val}).`);
    }
    sensorySubtotal += val;
  }

  const radiationScore: 0 | 2 = radiates ? 2 : 0;
  const total = sensorySubtotal + courseScore + radiationScore;

  if (total <= 12) {
    return {
      sensorySubtotal,
      courseScore,
      radiationScore,
      total,
      category: 'unlikely',
      probabilityNote: '<15%',
      labelCa: 'Component neuropàtic poc probable (<15%)',
      labelEs: 'Componente neuropático poco probable (<15%)',
    };
  }

  if (total <= 18) {
    return {
      sensorySubtotal,
      courseScore,
      radiationScore,
      total,
      category: 'uncertain',
      probabilityNote: 'ambiguous',
      labelCa: 'Resultat ambigu / incert (valorar exploració neurològica)',
      labelEs: 'Resultado ambiguo / incierto (valorar exploración neurológica)',
    };
  }

  return {
    sensorySubtotal,
    courseScore,
    radiationScore,
    total,
    category: 'likely',
    probabilityNote: '>90%',
    labelCa: 'Component neuropàtic probable (>90%)',
    labelEs: 'Componente neuropático probable (>90%)',
  };
}

/**
 * Calcula Northwick Park Neck Pain Questionnaire (NPQ).
 * - Si conduce: divisor /36 (9 ítems, 0–4).
 * - Si NO conduce: divisor /32 (excluye ítem 9, conducción).
 * Cortes: 0–24% (.1), 25–39% (.2-low), 40–49% (.2-high, rompe baja complejidad / valorar IT y ánimo), ≥50% (.3, SR directo).
 */
export function calcNpq(items: ReadonlyArray<number | null | undefined>, drives: boolean): NpqResult {
  const expectedItems: 9 | 8 = drives ? 9 : 8;
  const maxScore: 36 | 32 = drives ? 36 : 32;

  let answeredItems = 0;
  let rawScore = 0;

  for (let i = 0; i < expectedItems; i += 1) {
    const val = items[i];
    if (val === null || val === undefined) continue;
    const checked = assertFiniteInRange(val, 0, 4, `NPQ ítem ${i + 1}`);
    if (!Number.isInteger(checked)) {
      throw new RangeError(`NPQ ítem ${i + 1} debe ser un entero entre 0 y 4 (recibido: ${checked}).`);
    }
    rawScore += checked;
    answeredItems += 1;
  }

  const isComplete = answeredItems === expectedItems;
  if (!isComplete) {
    return {
      drives,
      maxScore,
      expectedItems,
      answeredItems,
      isComplete: false,
      rawScore,
      percent: null,
      cifQualifier: null,
      breaksLowComplexity: false,
      directSr: false,
      requiresContextualReview: false,
      interpretationCa: `NPQ incomplet (${answeredItems}/${expectedItems} ítems respostos).`,
      interpretationEs: `NPQ incompleto (${answeredItems}/${expectedItems} ítems respondidos).`,
    };
  }

  const rawPercent = (rawScore / maxScore) * 100;
  const percent = roundOneDecimal(rawPercent);

  if (rawPercent < 25) {
    return {
      drives,
      maxScore,
      expectedItems,
      answeredItems,
      isComplete: true,
      rawScore,
      percent,
      cifQualifier: '.1',
      breaksLowComplexity: false,
      directSr: false,
      requiresContextualReview: false,
      interpretationCa: 'Baixa complexitat òptima (0–24%, CIF .1) → apte per a FisioAPiC si compleix la resta de criteris.',
      interpretationEs: 'Baja complejidad óptima (0–24%, CIF .1) → apto para FisioAPiC si cumple el resto de criterios.',
    };
  }

  if (rawPercent < 40) {
    return {
      drives,
      maxScore,
      expectedItems,
      answeredItems,
      isComplete: true,
      rawScore,
      percent,
      cifQualifier: '.2-low',
      breaksLowComplexity: false,
      directSr: false,
      requiresContextualReview: false,
      interpretationCa: 'Baixa complexitat assumible (25–39%, CIF .2 baix) → FisioAPiC si Spurling (-), 5D-3N (-) i sense IT activa.',
      interpretationEs: 'Baja complejidad asumible (25–39%, CIF .2 bajo) → FisioAPiC si Spurling (-), 5D-3N (-) y sin IT activa.',
    };
  }

  if (rawPercent < 50) {
    return {
      drives,
      maxScore,
      expectedItems,
      answeredItems,
      isComplete: true,
      rawScore,
      percent,
      cifQualifier: '.2-high',
      breaksLowComplexity: true,
      directSr: false,
      requiresContextualReview: true,
      interpretationCa: 'Frontera / trenca baixa complexitat (40–49%, CIF .2 alt) → valorar IT, son i ànim (PHQ-9/HADS); si coexisteixen, derivar a SR.',
      interpretationEs: 'Frontera / rompe baja complejidad (40–49%, CIF .2 alto) → valorar IT, sueño y ánimo (PHQ-9/HADS); si coexisten, derivar a SR.',
    };
  }

  return {
    drives,
    maxScore,
    expectedItems,
    answeredItems,
    isComplete: true,
    rawScore,
    percent,
    cifQualifier: '.3',
    breaksLowComplexity: true,
    directSr: true,
    requiresContextualReview: false,
    interpretationCa: 'Afectació greu (≥50%, CIF .3) → SR directe (descartar mielopatia o radiculopatia quirúrgica).',
    interpretationEs: 'Afectación grave (≥50%, CIF .3) → SR directo (descartar mielopatía o radiculopatía quirúrgica).',
  };
}

/**
 * Calcula WOMAC bruto (0–96) y porcentaje para EEII (Cadera/Rodilla).
 * Subescalas: dolor (5 ítems, 0–20), rigidez (2 ítems, 0–8), función (17 ítems, 0–68).
 * Cortes: ≤23 (.1), 24–35 (.2-low), 36–47 (.2-high, rompe baja complejidad), ≥48 (.3, exclusión directa APiC).
 */
export function calcWomac(items24: ReadonlyArray<number | null | undefined>): WomacResult {
  const expectedItems = 24 as const;
  const maxScore = 96 as const;

  let answeredItems = 0;
  let painScore = 0;
  let stiffnessScore = 0;
  let functionScore = 0;

  for (let i = 0; i < expectedItems; i += 1) {
    const val = items24[i];
    if (val === null || val === undefined) continue;
    const checked = assertFiniteInRange(val, 0, 4, `WOMAC ítem ${i + 1}`);
    if (!Number.isInteger(checked)) {
      throw new RangeError(`WOMAC ítem ${i + 1} debe ser un entero entre 0 y 4 (recibido: ${checked}).`);
    }
    if (i < 5) painScore += checked;
    else if (i < 7) stiffnessScore += checked;
    else functionScore += checked;
    answeredItems += 1;
  }

  const rawScore = painScore + stiffnessScore + functionScore;
  const isComplete = answeredItems === expectedItems;

  if (!isComplete) {
    return {
      expectedItems,
      answeredItems,
      isComplete: false,
      painScore,
      stiffnessScore,
      functionScore,
      rawScore,
      maxScore,
      percent: null,
      cifQualifier: null,
      breaksLowComplexity: false,
      directExclusionApic: false,
      interpretationCa: `WOMAC incomplet (${answeredItems}/24 ítems respostos).`,
      interpretationEs: `WOMAC incompleto (${answeredItems}/24 ítems respondidos).`,
    };
  }

  const percent = roundOneDecimal((rawScore / maxScore) * 100);

  if (rawScore <= 23) {
    return {
      expectedItems,
      answeredItems,
      isComplete: true,
      painScore,
      stiffnessScore,
      functionScore,
      rawScore,
      maxScore,
      percent,
      cifQualifier: '.1',
      breaksLowComplexity: false,
      directExclusionApic: false,
      interpretationCa: 'Baixa complexitat òptima (≤23/96, CIF .1) → apte per a FisioAPiC si compleix la resta de criteris.',
      interpretationEs: 'Baja complejidad óptima (≤23/96, CIF .1) → apto para FisioAPiC si cumple el resto de criterios.',
    };
  }

  if (rawScore <= 35) {
    return {
      expectedItems,
      answeredItems,
      isComplete: true,
      painScore,
      stiffnessScore,
      functionScore,
      rawScore,
      maxScore,
      percent,
      cifQualifier: '.2-low',
      breaksLowComplexity: false,
      directExclusionApic: false,
      interpretationCa: 'Frontera assumible (24–35/96, CIF .2 baix) → FisioAPiC si estable i sense IT ni inestabilitat.',
      interpretationEs: 'Frontera asumible (24–35/96, CIF .2 bajo) → FisioAPiC si estable y sin IT ni inestabilidad.',
    };
  }

  if (rawScore <= 47) {
    return {
      expectedItems,
      answeredItems,
      isComplete: true,
      painScore,
      stiffnessScore,
      functionScore,
      rawScore,
      maxScore,
      percent,
      cifQualifier: '.2-high',
      breaksLowComplexity: true,
      directExclusionApic: false,
      interpretationCa: 'Trenca baixa complexitat (36–47/96, CIF .2 alt) → zona de tall per a SR.',
      interpretationEs: 'Rompe baja complejidad (36–47/96, CIF .2 alto) → zona de corte para SR.',
    };
  }

  return {
    expectedItems,
    answeredItems,
    isComplete: true,
    painScore,
    stiffnessScore,
    functionScore,
    rawScore,
    maxScore,
    percent,
    cifQualifier: '.3',
    breaksLowComplexity: true,
    directExclusionApic: true,
    interpretationCa: 'Exclusió directa de FisioAPiC (≥48/96, CIF .3 greu) → derivar a SR / valorar COT.',
    interpretationEs: 'Exclusión directa de FisioAPiC (≥48/96, CIF .3 grave) → derivar a SR / valorar COT.',
  };
}

/**
 * Evalúa el Semáforo del Dolor y la Regla 24–48 h (transversal a todas las regiones).
 */
export function evaluateTrafficLight24h(input: TrafficLightInput): TrafficLightResult {
  const evaDuring = assertFiniteInRange(input.evaDuring, 0, 10, 'evaDuring');
  const { returnedToBaselineWithin24h, extraMorningStiffnessOrSwelling, highIrritability } = input;
  const baselineWindowHours: 24 | 48 = highIrritability ? 48 : 24;

  if (evaDuring > 5 || !returnedToBaselineWithin24h || extraMorningStiffnessOrSwelling) {
    return {
      color: 'RED',
      evaDuring,
      baselineWindowHours,
      actionCa: `Vermell — Hold / Step-back: reduir volum o càrrega un 20–30% o baixar 1 nivell durant 48–72 h sense repòs absolut (brote > ${baselineWindowHours} h, EVA > 5 o més rigidesa/vessament).`,
      actionEs: `Rojo — Hold / Step-back: reducir volumen o carga un 20–30% o bajar 1 nivel durante 48–72 h sin reposo absoluto (brote > ${baselineWindowHours} h, EVA > 5 o más rigidez/derrame).`,
    };
  }

  const greenMax = highIrritability ? 2 : 3;
  if (evaDuring <= greenMax) {
    return {
      color: 'GREEN',
      evaDuring,
      baselineWindowHours,
      actionCa: 'Verd — Progressar segons rendiment (RPE/repeticions), mantenint tècnica neta.',
      actionEs: 'Verde — Progresar según rendimiento (RPE/repeticiones), manteniendo técnica limpia.',
    };
  }

  return {
    color: 'AMBER',
    evaDuring,
    baselineWindowHours,
    actionCa: `Ambre — Tolerable si no escala intra-sessió i torna al basal en ≤ ${baselineWindowHours} h sense més vessament ni rigidesa matinal. Mantenir dosi actual.`,
    actionEs: `Ámbar — Tolerable si no escala intra-sesión y retorna al basal en ≤ ${baselineWindowHours} h sin más derrame ni rigidez matutina. Mantener dosis actual.`,
  };
}

/**
 * Criterio temporal obligatorio CIE-11 CAL-CP (> 3 meses / > 12 semanas).
 */
export function needsChronicPainCalCp(durationWeeks: number): boolean {
  if (!Number.isFinite(durationWeeks) || durationWeeks < 0) {
    throw new RangeError(`durationWeeks debe ser un número >= 0 (recibido: ${durationWeeks}).`);
  }
  return durationWeeks > 12;
}
