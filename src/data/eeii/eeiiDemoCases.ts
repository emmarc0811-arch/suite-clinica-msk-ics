/* 9 casos demo clínicos bilingües (CA/ES) tipados sobre EeiiState (src/engine/eeiiEngine.ts). */
import {
  createInitialEeiiState,
  type EeiiDestination,
  type EeiiState,
} from '../../engine/eeiiEngine.ts';
import type { BilingualText } from '../../ui/shared/GuideDrawer.tsx';

export type EeiiStatePatch = Partial<
  Omit<
    EeiiState,
    | 'redFlags'
    | 'ottawa'
    | 'wells'
    | 'exclusions'
    | 'painDetect'
    | 'bsa2026'
    | 'optionalProms'
    | 'taula3'
    | 'trafficLightInput'
  >
> & {
  redFlags?: Partial<EeiiState['redFlags']>;
  ottawa?: Partial<EeiiState['ottawa']>;
  wells?: Partial<EeiiState['wells']>;
  exclusions?: Partial<EeiiState['exclusions']>;
  painDetect?: Partial<EeiiState['painDetect']>;
  bsa2026?: Partial<EeiiState['bsa2026']>;
  optionalProms?: Partial<EeiiState['optionalProms']>;
  taula3?: Partial<EeiiState['taula3']>;
  trafficLightInput?: Partial<EeiiState['trafficLightInput']>;
};

export interface EeiiDemoCase {
  id: string;
  label: BilingualText;
  summary: BilingualText;
  expectedDestination: EeiiDestination;
  expectedNotes?: BilingualText;
  clinicianNoteBi?: BilingualText;
  healthSeekingQuestionBi?: BilingualText;
  patch: EeiiStatePatch;
}

export function buildDemoEeiiState(demo: EeiiDemoCase, lang: 'ca' | 'es' = 'ca'): EeiiState {
  const mode = demo.patch.jointMode ?? 'knee';
  const base = createInitialEeiiState(mode);
  const p = demo.patch;
  const note = demo.clinicianNoteBi ? demo.clinicianNoteBi[lang] : p.clinicianNote;
  const hsq = demo.healthSeekingQuestionBi ? demo.healthSeekingQuestionBi[lang] : p.healthSeekingQuestion;
  const isInflam = Boolean(p.exclusions?.inflammatoryArthropathy || (p.asasCount !== undefined && p.asasCount >= 4));
  const demoDefaults: Partial<EeiiState> = {
    age: 58,
    durationWeeks: 10,
    episodesPerYear: 1,
    eva: 4,
    highIrritability: false,
    activityRelatedJointPain: !isInflam,
    morningStiffnessMin: isInflam ? 60 : 15,
    anteriorKneePain: mode === 'knee',
    mrcMin: 5,
    kneeFlexionDeg: 120,
    kneeExtensionDeficitDeg: 0,
    hipFlexionDeg: 110,
    womacItems: [1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1],
    barthel: 100,
    floorTestAutonomous: true,
    eq5dMaxLevel: 1,
    eq5dVas: 75,
    cifActivitiesMax: 1,
    cim10: isInflam ? '' : mode === 'hip' ? 'M16' : 'M17',
    hasOsteoarthritis: false,
    calCpDistress: 2,
    calCpInterference: 2,
    groupCommitment: true,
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
  };
  return {
    ...base,
    ...demoDefaults,
    ...p,
    ...(note !== undefined ? { clinicianNote: note } : {}),
    ...(hsq !== undefined ? { healthSeekingQuestion: hsq } : {}),
    redFlags: { ...base.redFlags, ...p.redFlags },
    ottawa: { ...base.ottawa, ...p.ottawa },
    wells: { ...base.wells, ...p.wells },
    exclusions: { ...base.exclusions, ...p.exclusions },
    painDetect: { ...base.painDetect, ...p.painDetect },
    bsa2026: { ...base.bsa2026, ...p.bsa2026 },
    optionalProms: { ...base.optionalProms, ...p.optionalProms },
    taula3: { ...demoDefaults.taula3!, ...p.taula3 },
    trafficLightInput: { ...demoDefaults.trafficLightInput!, ...p.trafficLightInput },
  };
}

const WOMAC_20: number[] = [1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1]; // 20/96
const WOMAC_24: number[] = Array(24).fill(1); // 24/96
const WOMAC_36: number[] = [...Array(12).fill(2), ...Array(12).fill(1)]; // 36/96
const WOMAC_50: number[] = [...Array(2).fill(3), ...Array(22).fill(2)]; // 50/96

export const EEII_DEMO_CASES: EeiiDemoCase[] = [
  {
    id: 'eeii_01_knee_oa_fisioapic',
    label: {
      ca: '1. Gonartrosi lleu (M17, WOMAC 20/96) → FisioAPiC (S04)',
      es: '1. Gonartrosis leve (M17, WOMAC 20/96) → FisioAPiC (S04)',
    },
    summary: {
      ca: 'Genoll mecànic de 16 setmanes, NICE NG226/Décary positiu, EVA 4, WOMAC 20/96 (20.8%), sòl autònom, Barthel 100. Taula 3 = 8 pts.',
      es: 'Rodilla mecánica de 16 semanas, NICE NG226/Décary positivo, EVA 4, WOMAC 20/96 (20.8%), suelo autónomo, Barthel 100. Tabla 3 = 8 pts.',
    },
    expectedDestination: 'FISIOAPIC',
    expectedNotes: {
      ca: '9E CONS / FIS01 · sense RX rutinària (Choosing Wisely) · CAL-CP MG30.31 (1613844891).',
      es: '9E CONS / FIS01 · sin RX rutinaria (Choosing Wisely) · CAL-CP MG30.31 (1613844891).',
    },
    patch: {
      jointMode: 'knee',
      age: 62,
      durationWeeks: 16,
      eva: 4,
      activityRelatedJointPain: true,
      morningStiffnessMin: 15,
      crepitusOrBonyEnlargement: true,
      hasOsteoarthritis: true,
      cim10: 'M17',
      womacItems: WOMAC_20,
      kneeFlexionDeg: 118,
      eq5dMaxLevel: 1,
      eq5dVas: 76,
      barthel: 100,
      floorTestAutonomous: true,
      groupCommitment: true,
      selectedSessionId: 'EEII_S04',
      healthSeekingQuestion: 'Vull caminar 40 min sense inflor ni por al desgast.',
      clinicianNote: 'OA clínica NICE/Décary (+). Explicada analogia de l’esponja; NO RX rutinària.',
    },
    healthSeekingQuestionBi: {
      ca: 'Vull caminar 40 min sense inflor ni por al desgast.',
      es: 'Quiero caminar 40 min sin hinchazón ni miedo al desgaste.',
    },
    clinicianNoteBi: {
      ca: 'OA clínica NICE/Décary (+). Explicada analogia de l’esponja; NO RX rutinària.',
      es: 'OA clínica NICE/Décary (+). Explicada analogía de la esponja; NO RX rutinaria.',
    },
  },
  {
    id: 'eeii_02_acute_eap',
    label: {
      ca: '2. Gonàlgia mecànica aguda (< 6 setm., sense Ottawa) → EAP',
      es: '2. Gonalgia mecánica aguda (< 6 sem, sin Ottawa) → EAP',
    },
    summary: {
      ca: 'Sobrecàrrega lleu de 3 setmanes, primer episodi, sense trauma greu, Ottawa negatiu ni banderes vermelles. Enfocament PEACE & LOVE.',
      es: 'Sobrecarga leve de 3 semanas, primer episodio, sin trauma grave, Ottawa negativo ni red flags. Enfoque PEACE & LOVE.',
    },
    expectedDestination: 'EAP',
    expectedNotes: {
      ca: 'EAP_ACTIU · Choosing Wisely bloqueja imatge rutinària.',
      es: 'EAP_ACTIU · Choosing Wisely bloquea imagen rutinaria.',
    },
    patch: {
      jointMode: 'knee',
      age: 38,
      durationWeeks: 3,
      episodesPerYear: 1,
      traumaMechanism: false,
      eva: 4,
      hasOsteoarthritis: false,
      cim10: 'M22',
      womacItems: WOMAC_20,
      clinicianNote: 'Maneig actiu a EAP (PEACE & LOVE + Semàfor 24–48 h).',
    },
    clinicianNoteBi: {
      ca: 'Maneig actiu a EAP (PEACE & LOVE + Semàfor 24–48 h).',
      es: 'Manejo activo en EAP (PEACE & LOVE + Semáforo 24–48 h).',
    },
  },
  {
    id: 'eeii_03_knee_womac_border_sr',
    label: {
      ca: '3. Genoll frontera WOMAC 36/96 (37.5%, .2 alt) → SR (OC AD00001)',
      es: '3. Rodilla frontera WOMAC 36/96 (37.5%, .2 alto) → SR (OC AD00001)',
    },
    summary: {
      ca: 'Gonartrosi de 14 setmanes amb WOMAC 36/96 (.2 alt, zona de tall SR). Trenca baixa complexitat per Regla d’Or.',
      es: 'Gonartrosis de 14 semanas con WOMAC 36/96 (.2 alto, zona de corte SR). Rompe baja complejidad por Regla de Oro.',
    },
    expectedDestination: 'SR',
    expectedNotes: {
      ca: 'OC AD00001 · WOMAC 36/96 activa tall SR.',
      es: 'OC AD00001 · WOMAC 36/96 activa corte SR.',
    },
    patch: {
      jointMode: 'knee',
      age: 64,
      durationWeeks: 14,
      eva: 5,
      cim10: 'M17',
      hasOsteoarthritis: true,
      womacItems: WOMAC_36,
      cifActivitiesMax: 2,
      eq5dMaxLevel: 2,
      eq5dVas: 65,
      clinicianNote: 'WOMAC 36/96 (37.5%): supera el tall ≤ 35 → derivar a SR (OC AD00001).',
    },
    clinicianNoteBi: {
      ca: 'WOMAC 36/96 (37.5%): supera el tall ≤ 35 → derivar a SR (OC AD00001).',
      es: 'WOMAC 36/96 (37.5%): supera el corte ≤ 35 → derivar a SR (OC AD00001).',
    },
  },
  {
    id: 'eeii_04_knee_womac_excl_48',
    label: {
      ca: '4. Genoll greu WOMAC 50/96 (52.1%, excl. directa ≥ 48) → SR / valorar COT',
      es: '4. Rodilla grave WOMAC 50/96 (52.1%, excl. directa ≥ 48) → SR / valorar COT',
    },
    summary: {
      ca: 'Limitació severa de 22 setmanes amb WOMAC 50/96 (≥ 48, CIF .3 greu): exclusió directa de FisioAPiC. Motor assigna SR (i recomana valorar COT).',
      es: 'Limitación severa de 22 semanas con WOMAC 50/96 (≥ 48, CIF .3 grave): exclusión directa de FisioAPiC. Motor asigna SR (y recomienda valorar COT).',
    },
    expectedDestination: 'SR',
    expectedNotes: {
      ca: 'OC AD00001 · directExclusionApic = true · imagingBlockedRoutine = false · valorar COT.',
      es: 'OC AD00001 · directExclusionApic = true · imagingBlockedRoutine = false · valorar COT.',
    },
    patch: {
      jointMode: 'knee',
      age: 69,
      durationWeeks: 22,
      eva: 6,
      cim10: 'M17',
      hasOsteoarthritis: true,
      womacItems: WOMAC_50,
      cifActivitiesMax: 3,
      eq5dMaxLevel: 3,
      eq5dVas: 52,
      calCpDistress: 5,
      calCpInterference: 6,
      clinicianNote: 'Exclusió directa APiC (WOMAC 50/96 ≥ 48): SR + valorar imatge/COT segons evolució.',
    },
    clinicianNoteBi: {
      ca: 'Exclusió directa APiC (WOMAC 50/96 ≥ 48): SR + valorar imatge/COT segons evolució.',
      es: 'Exclusión directa APiC (WOMAC 50/96 ≥ 48): SR + valorar imagen/COT según evolución.',
    },
  },
  {
    id: 'eeii_05_hip_gtps_fisioapic',
    label: {
      ca: '5. GTPS maluc (M70.6, Falvey/SLS/ADD-R, WOMAC 24/96) → FisioAPiC',
      es: '5. GTPS cadera (M70.6, Falvey/SLS/ADD-R, WOMAC 24/96) → FisioAPiC',
    },
    summary: {
      ca: 'Dolor lateral de maluc de 12 setmanes, palpació Falvey + SLS 30 s + ADD-R positius, WOMAC 24/96 (25%, .2 baix), sense trauma ni rigidesa capsular.',
      es: 'Dolor lateral de cadera de 12 semanas, palpación Falvey + SLS 30 s + ADD-R positivos, WOMAC 24/96 (25%, .2 bajo), sin trauma ni rigidez capsular.',
    },
    expectedDestination: 'FISIOAPIC',
    expectedNotes: {
      ca: '9E CONS / FIS01 · estil «escut i llum» (evitar compressió/adducció + càrrega glútia).',
      es: '9E CONS / FIS01 · estilo «escudo y luz» (evitar compresión/aducción + carga glútea).',
    },
    patch: {
      jointMode: 'hip',
      age: 54,
      durationWeeks: 12,
      eva: 4,
      cim10: 'M70.6',
      hasOsteoarthritis: false,
      hipFlexionDeg: 112,
      hipInternalRotLimited: false,
      frankTrendelenburg: false,
      womacItems: WOMAC_24,
      eq5dMaxLevel: 1,
      eq5dVas: 74,
      barthel: 100,
      floorTestAutonomous: true,
      groupCommitment: true,
      clinicianNote: 'GTPS confirmat clínicament (ADD-R Sp 93.3%). Evitar creuar cames + coixí entre genolls.',
    },
    clinicianNoteBi: {
      ca: 'GTPS confirmat clínicament (ADD-R Sp 93.3%). Evitar creuar cames + coixí entre genolls.',
      es: 'GTPS confirmado clínicamente (ADD-R Sp 93.3%). Evitar cruzar piernas + almohada entre rodillas.',
    },
  },
  {
    id: 'eeii_06_hip_cot_bsa2026',
    label: {
      ca: '6. Coxartrosi severa (M16, > 3 m) → COT Ordinària + Alerta BSA 2026',
      es: '6. Coxartrosis severa (M16, > 3 m) → COT Ordinaria + Alerta BSA 2026',
    },
    summary: {
      ca: 'Patró capsular de maluc de 24 setmanes amb coxartrosi severa i BSA 2026 incomplet (RX pelvis en càrrega, RX axial i conservador pendents).',
      es: 'Patrón capsular de cadera de 24 semanas con coxartrosis severa y BSA 2026 incompleto (RX pelvis en carga, RX axial y conservador pendientes).',
    },
    expectedDestination: 'COT_ORDINARIA',
    expectedNotes: {
      ca: 'BSA 2026 required=true, complete=false · CAL-CP MG30.31 (1613844891).',
      es: 'BSA 2026 required=true, complete=false · CAL-CP MG30.31 (1613844891).',
    },
    patch: {
      jointMode: 'hip',
      age: 66,
      durationWeeks: 24,
      eva: 6,
      cim10: 'M16',
      hasOsteoarthritis: true,
      hipFlexionDeg: 85,
      hipInternalRotLimited: true,
      severeCoxarthrosisOrYoung: true,
      bsa2026: {
        rxPelvisWeightBearing: false,
        rxAxialHip: false,
        priorConservativeDone: false,
      },
      womacItems: WOMAC_36,
      calCpDistress: 5,
      calCpInterference: 6,
      clinicianNote: 'Derivar a COT Ordinària només després de completar checklist BSA 2026.',
    },
    clinicianNoteBi: {
      ca: 'Derivar a COT Ordinària només després de completar checklist BSA 2026.',
      es: 'Derivar a COT Ordinaria solo tras completar checklist BSA 2026.',
    },
  },
  {
    id: 'eeii_07_septic_ottawa_urgencies',
    label: {
      ca: '7. Artritis sèptica / Ottawa (+) → Urgències (Bloqueig Filtre 0)',
      es: '7. Artritis séptica / Ottawa (+) → Urgencias (Bloqueo Filtro 0)',
    },
    summary: {
      ca: 'Vessament agut calent amb febre i traumatisme recent (incapacitat de flexionar 90° ni fer 4 passos). Bloqueig immediat.',
      es: 'Derrame agudo caliente con fiebre y traumatismo reciente (incapacidad de flexionar 90° ni dar 4 pasos). Bloqueo inmediato.',
    },
    expectedDestination: 'URGENCIES',
    expectedNotes: {
      ca: 'URGENCIES_HOSP · blockedImmediately = true · ottawaPositive = true.',
      es: 'URGENCIES_HOSP · blockedImmediately = true · ottawaPositive = true.',
    },
    patch: {
      jointMode: 'knee',
      age: 61,
      durationWeeks: 1,
      traumaMechanism: true,
      eva: 9,
      redFlags: {
        septicArthritis: true,
      },
      ottawa: {
        age55WithTrauma: true,
        cannotFlex90: true,
        cannotWalk4Steps: true,
      },
      kneeFlexionDeg: 70,
      clinicianNote: 'Derivació urgent immediata per sospita sèptica + Ottawa (+).',
    },
    clinicianNoteBi: {
      ca: 'Derivació urgent immediata per sospita sèptica + Ottawa (+).',
      es: 'Derivación urgente inmediata por sospecha séptica + Ottawa (+).',
    },
  },
  {
    id: 'eeii_08_inflammatory_reuma',
    label: {
      ca: '8. Artropatia inflamatòria (> 45–60 min, ASAS 4/5) → Reumatologia',
      es: '8. Artropatía inflamatoria (> 45–60 min, ASAS 4/5) → Reumatología',
    },
    summary: {
      ca: 'Rigidesa matinal de 65 min, ASAS 4/5 i VSG/PCR elevats. Derivació directa a Reumatologia (OC AD00001).',
      es: 'Rigidez matinal de 65 min, ASAS 4/5 y VSG/PCR elevados. Derivación directa a Reumatología (OC AD00001).',
    },
    expectedDestination: 'REUMATOLOGIA',
    expectedNotes: {
      ca: 'OC AD00001 · CAL-CP MG30.30 (ID 2083458732) sense MG30.31.',
      es: 'OC AD00001 · CAL-CP MG30.30 (ID 2083458732) sin MG30.31.',
    },
    patch: {
      jointMode: 'knee',
      age: 39,
      durationWeeks: 18,
      eva: 5,
      hasOsteoarthritis: false,
      morningStiffnessMin: 65,
      nightPainDisturbsSleep: true,
      asasCount: 4,
      vsgPcrElevated: true,
      exclusions: {
        inflammatoryArthropathy: true,
      },
      clinicianNote: 'Patró inflamatori: rigidesa > 60 min + VSG/PCR elevats → Reumatologia.',
    },
    clinicianNoteBi: {
      ca: 'Patró inflamatori: rigidesa > 60 min + VSG/PCR elevats → Reumatologia.',
      es: 'Patrón inflamatorio: rigidez > 60 min + VSG/PCR elevados → Reumatología.',
    },
  },
  {
    id: 'eeii_09_concomitant_hip_knee',
    label: {
      ca: '9. Dolor concomitant maluc + genoll (Mode mixt / creuat) → FisioAPiC',
      es: '9. Dolor concomitante cadera + rodilla (Modo mixto / cruzado) → FisioAPiC',
    },
    summary: {
      ca: 'Coxartrosi lleu + gonartrosi concomitant de 20 setmanes (mode mixt amb cribratge creuat automàtic), WOMAC 24/96, distress/interferència ≥ 3.',
      es: 'Coxartrosis leve + gonartrosis concomitante de 20 semanas (modo mixto con cribado cruzado automático), WOMAC 24/96, distress/interferencia ≥ 3.',
    },
    expectedDestination: 'FISIOAPIC',
    expectedNotes: {
      ca: 'crossScreenHipForKnee=true · crossScreenLumbarLaslettForHip=true · CAL-CP MG30.31 (1613844891) + MG30.02 (413174579).',
      es: 'crossScreenHipForKnee=true · crossScreenLumbarLaslettForHip=true · CAL-CP MG30.31 (1613844891) + MG30.02 (413174579).',
    },
    patch: {
      jointMode: 'mixed',
      age: 63,
      durationWeeks: 20,
      eva: 4,
      cim10: 'M17',
      hasOsteoarthritis: true,
      anteriorKneePain: true,
      posteriorHipPain: true,
      kneeFlexionDeg: 112,
      hipFlexionDeg: 102,
      womacItems: WOMAC_24,
      eq5dMaxLevel: 2,
      eq5dVas: 70,
      barthel: 100,
      floorTestAutonomous: true,
      groupCommitment: true,
      calCpDistress: 4,
      calCpInterference: 4,
      clinicianNote: 'Presentació concomitant maluc + genoll: cribratge creuat complet activat.',
    },
    clinicianNoteBi: {
      ca: 'Presentació concomitant maluc + genoll: cribratge creuat complet activat.',
      es: 'Presentación concomitante cadera + rodilla: cribado cruzado completo activado.',
    },
  },
];

export default EEII_DEMO_CASES;
