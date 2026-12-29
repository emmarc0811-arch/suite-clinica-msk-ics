/* 8 casos demo clínicos bilingües (CA/ES) tipados sobre CervicalState (src/engine/cervicalEngine.ts). */
import {
  createInitialCervicalState,
  type CervicalDestination,
  type CervicalState,
} from '../../engine/cervicalEngine.ts';
import type { BilingualText } from '../../ui/shared/GuideDrawer.tsx';

export type CervicalStatePatch = Partial<
  Omit<
    CervicalState,
    | 'systemicRedFlags'
    | 'myelopathy'
    | 'vbi5d3n'
    | 'upperInstability'
    | 'asasCriteria'
    | 'painDetect'
    | 'wainner'
    | 'taula3'
    | 'trafficLightInput'
  >
> & {
  systemicRedFlags?: Partial<CervicalState['systemicRedFlags']>;
  myelopathy?: Partial<CervicalState['myelopathy']>;
  vbi5d3n?: Partial<CervicalState['vbi5d3n']>;
  upperInstability?: Partial<CervicalState['upperInstability']>;
  asasCriteria?: Partial<CervicalState['asasCriteria']>;
  painDetect?: Partial<CervicalState['painDetect']>;
  wainner?: Partial<CervicalState['wainner']>;
  taula3?: Partial<CervicalState['taula3']>;
  trafficLightInput?: Partial<CervicalState['trafficLightInput']>;
};

export interface CervicalDemoCase {
  id: string;
  label: BilingualText;
  summary: BilingualText;
  expectedDestination: CervicalDestination;
  expectedNotes?: BilingualText;
  clinicianNoteBi?: BilingualText;
  patch: CervicalStatePatch;
}

export function buildDemoCervicalState(demo: CervicalDemoCase, lang: 'ca' | 'es' = 'ca'): CervicalState {
  const base = createInitialCervicalState();
  const p = demo.patch;
  const note = demo.clinicianNoteBi ? demo.clinicianNoteBi[lang] : p.clinicianNote;
  const demoDefaults: Partial<CervicalState> = {
    durationWeeks: 8,
    episodesPerYear: 1,
    painLocation: 'axial',
    eva: 4,
    highIrritability: false,
    aromRotationIpsiDeg: 75,
    mrcMin: 5,
    npqItems: [1, 1, 0, 1, 1, 1, 1, 0, 0],
    barthel: 100,
    floorTestAutonomous: true,
    eq5dMaxLevel: 1,
    eq5dVas: 75,
    cim10: 'M54.2',
    cifActivitiesMax: 1,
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
    systemicRedFlags: { ...base.systemicRedFlags, ...p.systemicRedFlags },
    myelopathy: { ...base.myelopathy, ...p.myelopathy },
    vbi5d3n: { ...base.vbi5d3n, ...p.vbi5d3n },
    upperInstability: { ...base.upperInstability, ...p.upperInstability },
    asasCriteria: { ...base.asasCriteria, ...p.asasCriteria },
    painDetect: { ...base.painDetect, ...p.painDetect },
    wainner: { ...base.wainner, ...p.wainner },
    taula3: { ...demoDefaults.taula3!, ...p.taula3 },
    trafficLightInput: { ...demoDefaults.trafficLightInput!, ...p.trafficLightInput },
  };
}

export const CERVICAL_DEMO_CASES: CervicalDemoCase[] = [
  {
    id: 'cerv_01_fisioapic_s04',
    label: {
      ca: '1. Mecànica crònica lleu (M54.2, NPQ 10/36 = 28%) → FisioAPiC (S04)',
      es: '1. Mecánica crónica leve (M54.2, NPQ 10/36 = 28%) → FisioAPiC (S04)',
    },
    summary: {
      ca: 'Cervicàlgia axial de 14 setmanes, EVA 4, sense red flags ni radiculopatia, sòl autònom, Barthel 100 i compromís grupal. Taula 3 = 8 pts.',
      es: 'Cervicalgia axial de 14 semanas, EVA 4, sin red flags ni radiculopatía, suelo autónomo, Barthel 100 y compromiso grupal. Tabla 3 = 8 pts.',
    },
    expectedDestination: 'FISIOAPIC',
    expectedNotes: {
      ca: '9E CONS / FIS01 · sessió seleccionada CERV_S04 (recomanació automàtica motor: S03 per NPQ 28%).',
      es: '9E CONS / FIS01 · sesión seleccionada CERV_S04 (recomendación automática motor: S03 por NPQ 28%).',
    },
    patch: {
      durationWeeks: 14,
      episodesPerYear: 1,
      traumaS134: false,
      painLocation: 'axial',
      eva: 4,
      highIrritability: false,
      aromRotationIpsiDeg: 72,
      npqDrives: true,
      npqItems: [2, 1, 0, 2, 1, 1, 1, 1, 1], // 10/36 = 28%
      barthel: 100,
      floorTestAutonomous: true,
      eq5dMaxLevel: 2,
      eq5dVas: 75,
      cim10: 'M54.2',
      cifActivitiesMax: 1,
      calCpDistress: 2,
      calCpInterference: 2,
      groupCommitment: true,
      selectedSessionId: 'CERV_S04',
      clinicianNote: 'Candidat ideal a grup FisioAPiC (9E CONS / FIS01) sense prova d’imatge.',
    },
    clinicianNoteBi: {
      ca: 'Candidat ideal a grup FisioAPiC (9E CONS / FIS01) sense prova d’imatge.',
      es: 'Candidato ideal a grupo FisioAPiC (9E CONS / FIS01) sin prueba de imagen.',
    },
  },
  {
    id: 'cerv_02_acute_eap',
    label: {
      ca: '2. Cervicàlgia aguda (< 6 setm.) sense red flags → EAP (no imatge)',
      es: '2. Cervicalgia aguda (< 6 sem) sin red flags → EAP (no imagen)',
    },
    summary: {
      ca: 'Evolució de 3 setmanes, primer episodi, EVA 4, NPTF Grau I–II, sense banderes vermelles ni dèficit neurològic.',
      es: 'Evolución de 3 semanas, primer episodio, EVA 4, NPTF Grado I–II, sin red flags ni déficit neurológico.',
    },
    expectedDestination: 'EAP',
    expectedNotes: {
      ca: 'EAP_ACTIU · Choosing Wisely bloqueja imatge rutinària inicial.',
      es: 'EAP_ACTIU · Choosing Wisely bloquea imagen rutinaria inicial.',
    },
    patch: {
      durationWeeks: 3,
      episodesPerYear: 1,
      traumaS134: false,
      painLocation: 'axial',
      eva: 4,
      highIrritability: false,
      aromRotationIpsiDeg: 68,
      npqDrives: true,
      npqItems: [1, 1, 0, 1, 1, 1, 0, 0, 0], // 5/36 = 14%
      cim10: 'M54.2',
      eq5dMaxLevel: 1,
      eq5dVas: 80,
      clinicianNote: 'Maneig actiu a EAP: educació nocebo-free, micropauses i botó de volum.',
    },
    clinicianNoteBi: {
      ca: 'Maneig actiu a EAP: educació nocebo-free, micropauses i botó de volum.',
      es: 'Manejo activo en EAP: educación nocebo-free, micropausas y botón de volumen.',
    },
  },
  {
    id: 'cerv_03_npq_no_drive_sr',
    label: {
      ca: '3. Frontera NPQ / No condueix (13/32 = 41%) → SR (OC AD00001)',
      es: '3. Frontera NPQ / No conduce (13/32 = 41%) → SR (OC AD00001)',
    },
    summary: {
      ca: 'Pacient no conductor (exclou ítem 9, divisor /32 → 13/32 = 41%) en IT activa amb evolució de 10 setmanes.',
      es: 'Paciente no conductor (excluye ítem 9, divisor /32 → 13/32 = 41%) en IT activa con evolución de 10 semanas.',
    },
    expectedDestination: 'SR',
    expectedNotes: {
      ca: 'Trenca baixa complexitat per llindar frontera NPQ 40–49% (amb IT activa) → OC AD00001.',
      es: 'Rompe baja complejidad por umbral frontera NPQ 40–49% (con IT activa) → OC AD00001.',
    },
    patch: {
      durationWeeks: 10,
      episodesPerYear: 2,
      traumaS134: false,
      painLocation: 'scapular',
      eva: 5,
      highIrritability: false,
      aromRotationIpsiDeg: 65,
      npqDrives: false,
      npqItems: [2, 2, 1, 2, 2, 2, 1, 1, 0], // 13/32 = 41%
      activeIt: true,
      cim10: 'M54.2',
      cifActivitiesMax: 2,
      eq5dMaxLevel: 2,
      eq5dVas: 65,
      clinicianNote: 'No condueix: càlcul correcte /32 (41%). Si es dividís /36 seria 36% (infraestimació).',
    },
    clinicianNoteBi: {
      ca: 'No condueix: càlcul correcte /32 (41%). Si es dividís /36 seria 36% (infraestimació).',
      es: 'No conduce: cálculo correcto /32 (41%). Si se dividiera /36 sería 36% (infraestimación).',
    },
  },
  {
    id: 'cerv_04_radiculopathy_c6_thoomes',
    label: {
      ca: '4. Radiculopatia C6 (Wainner 4/4, painDETECT ≥ 19, > 3 m) → SR + Thoomes',
      es: '4. Radiculopatía C6 (Wainner 4/4, painDETECT ≥ 19, > 3 m) → SR + Thoomes',
    },
    summary: {
      ca: 'Dolor braquial de 16 setmanes amb Wainner 4/4 (LR+ 30.3), painDETECT 22 (> 90% neuropàtic), MRC 4/5 estable. CAL-CP actiu (MG30.51).',
      es: 'Dolor braquial de 16 semanas con Wainner 4/4 (LR+ 30.3), painDETECT 22 (> 90% neuropático), MRC 4/5 estable. CAL-CP activo (MG30.51).',
    },
    expectedDestination: 'SR',
    expectedNotes: {
      ca: 'Submòdul Thoomes (sliders, NO HVLA ni tracció axial) + CAL-CP CIE-11 MG30.51 (radicular perifèric).',
      es: 'Submódulo Thoomes (sliders, NO HVLA ni tracción axial) + CAL-CP CIE-11 MG30.51 (radicular periférico).',
    },
    patch: {
      durationWeeks: 16,
      painLocation: 'radicular_arm',
      eva: 6,
      highIrritability: true,
      aromRotationIpsiDeg: 50,
      wainner: {
        ultt1: true,
        rotIpsiLt60: true,
        distraction: true,
        spurlingStepped: true,
      },
      armSqueezePositive: true,
      shoulderAbductionRelief: true,
      valsalvaPositive: false,
      radiatingPain: true,
      neuroDeficitC5T1: true,
      progressiveMotorDeficit: false,
      mrcMin: 4,
      painDetect: {
        enabled: true,
        sensoryItems7: [4, 3, 3, 3, 2, 2, 2], // 19 + 1 + 2 = 22
        courseScore: 1,
        radiates: true,
      },
      cim10: 'M54.1',
      npqDrives: true,
      npqItems: [3, 2, 3, 2, 2, 2, 2, 1, 1], // 18/36 = 50%
      calCpDistress: 6,
      calCpInterference: 6,
      clinicianNote: 'Radiculopatia C6: pronòstic favorable 4–6 m, analogia de les brases, NO HVLA / NO tracció axial.',
    },
    clinicianNoteBi: {
      ca: 'Radiculopatia C6: pronòstic favorable 4–6 m, analogia de les brases, NO HVLA / NO tracció axial.',
      es: 'Radiculopatía C6: pronóstico favorable 4–6 m, analogía de las brasas, NO HVLA / NO tracción axial.',
    },
  },
  {
    id: 'cerv_05_vbi_5d3n_urgencies',
    label: {
      ca: '5. Alerta 5D-3N (diplopia + disàrtria) → Urgències (Bloqueig Filtre 0)',
      es: '5. Alerta 5D-3N (diplopia + disartria) → Urgencias (Bloqueo Filtro 0)',
    },
    summary: {
      ca: 'Mareig atípic amb diplopia i disàrtria aguda. Contraindicació absoluta de manipulació i derivació urgent immediata.',
      es: 'Mareo atípico con diplopia y disartria aguda. Contraindicación absoluta de manipulación y derivación urgente inmediata.',
    },
    expectedDestination: 'URGENCIES',
    expectedNotes: {
      ca: 'Bloqueig immediat Filtre 0 · manipulationContraindicated = true.',
      es: 'Bloqueo inmediato Filtro 0 · manipulationContraindicated = true.',
    },
    patch: {
      durationWeeks: 1,
      eva: 6,
      painLocation: 'cervicogenic_headache',
      vbi5d3n: {
        dizziness: true,
        diplopia: true,
        dysarthria: true,
        nausea: true,
      },
      clinicianNote: 'Sospita insuficiència vertebrobasilar (5D-3N +): derivació urgent immediata.',
    },
    clinicianNoteBi: {
      ca: 'Sospita insuficiència vertebrobasilar (5D-3N +): derivació urgent immediata.',
      es: 'Sospecha de insuficiencia vertebrobasilar (5D-3N +): derivación urgente inmediata.',
    },
  },
  {
    id: 'cerv_06_myelopathy_subacute',
    label: {
      ca: '6. Mielopatia subaguda (Hoffman+, clonus, marxa) → COT Preferent',
      es: '6. Mielopatía subaguda (Hoffman+, clonus, marcha) → COT Preferente',
    },
    summary: {
      ca: 'Torpesa manual fina progressiva de 14 setmanes amb Hoffman (+), clonus aquíl·lic i sensació d’inestabilitat en caminar, sense alteració esfinteriana aguda.',
      es: 'Torpeza manual fina progresiva de 14 semanas con Hoffman (+), clonus aquíleo e inestabilidad al caminar, sin alteración esfinteriana aguda.',
    },
    expectedDestination: 'COT_PREFERENT',
    expectedNotes: {
      ca: 'OC AD00001 (Preferent) · RM indicada · manipulació contraindicada · CAL-CP MG30.50 (ID 869493945).',
      es: 'OC AD00001 (Preferente) · RM indicada · manipulación contraindicada · CAL-CP MG30.50 (ID 869493945).',
    },
    patch: {
      durationWeeks: 14,
      eva: 5,
      painLocation: 'radicular_arm',
      myelopathy: {
        acuteOnsetOrSphincter: false,
        subacuteSymptomsOrSigns: true,
        hoffman: true,
        babinski: false,
        ankleClonus: true,
        lhermitte: true,
      },
      radiatingPain: true,
      cim10: 'M50',
      calCpDistress: 5,
      calCpInterference: 6,
      clinicianNote: 'Signes de via llarga sense urgència esfinteriana: COT / Cirurgia de Raquis Preferent + RM.',
    },
    clinicianNoteBi: {
      ca: 'Signes de via llarga sense urgència esfinteriana: COT / Cirurgia de Raquis Preferent + RM.',
      es: 'Signos de vía larga sin urgencia esfinteriana: COT / Cirugía de Raquis Preferente + RM.',
    },
  },
  {
    id: 'cerv_07_inflammatory_asas_reuma',
    label: {
      ca: '7. Patró inflamatori axial (ASAS/Braun 5/7) → Reumatologia',
      es: '7. Patrón inflamatorio axial (ASAS/Braun 5/7) → Reumatología',
    },
    summary: {
      ca: 'Pacient de 32 anys, inici insidiós, rigidesa matinal > 45 min, despertar en 2a meitat de la nit, millora amb exercici i bona resposta a AINE ≤ 48 h.',
      es: 'Paciente de 32 años, inicio insidioso, rigidez matinal > 45 min, despertar en 2.ª mitad de la noche, mejora con ejercicio y buena respuesta a AINE ≤ 48 h.',
    },
    expectedDestination: 'REUMATOLOGIA',
    expectedNotes: {
      ca: 'OC AD00001 · Reumatologia (≥ 3–4/7 criteris ASAS/Braun).',
      es: 'OC AD00001 · Reumatología (≥ 3–4/7 criterios ASAS/Braun).',
    },
    patch: {
      durationWeeks: 20,
      eva: 5,
      painLocation: 'axial',
      asasCriteria: {
        ageLt45: true,
        insidiousOnset: true,
        morningStiffnessGt30: true,
        secondHalfNightPain: true,
        improvesExerciseNotRest: true,
        nsaidResponse48h: false,
        extraarticularOrHla: false,
      },
      vsgPcrElevated: true,
      clinicianNote: '5/7 criteris ASAS/Braun + VSG/PCR elevats: derivar a Reumatologia.',
    },
    clinicianNoteBi: {
      ca: '5/7 criteris ASAS/Braun + VSG/PCR elevats: derivar a Reumatologia.',
      es: '5/7 criterios ASAS/Braun + VSG/PCR elevados: derivar a Reumatología.',
    },
  },
  {
    id: 'cerv_08_s134_whiplash_dizziness',
    label: {
      ca: '8. Trauma indirecte / fuetada (S13.4) + mareig cervicogènic → SR + VOR',
      es: '8. Trauma indirecto / latigazo (S13.4) + mareo cervicogénico → SR + VOR',
    },
    summary: {
      ca: 'Fuetada cervical de 8 setmanes post accident lleu (exclòs de FisioAPiC), 5D-3N negatiu, amb mareig cervicogènic tributari de VOR x1/x2.',
      es: 'Latigazo cervical de 8 semanas tras colisión leve (excluido de FisioAPiC), 5D-3N negativo, con mareo cervicogénico tributario de VOR x1/x2.',
    },
    expectedDestination: 'SR',
    expectedNotes: {
      ca: 'Exclusió estricta FisioAPiC per S13.4 → SR (OC AD00001) + submòdul VOR x1/x2 amb alerta de parada.',
      es: 'Exclusión estricta FisioAPiC por S13.4 → SR (OC AD00001) + submódulo VOR x1/x2 con alerta de parada.',
    },
    patch: {
      durationWeeks: 8,
      traumaS134: true,
      cim10: 'S13.4',
      painLocation: 'axial',
      eva: 5,
      highIrritability: false,
      aromRotationIpsiDeg: 62,
      cervicogenicDizzinessActive: true,
      npqDrives: true,
      npqItems: [2, 1, 0, 2, 1, 2, 2, 1, 2], // 13/36 = 36%
      clinicianNote: '5D-3N negatiu. S13.4 exclòs de FisioAPiC → SR + progressió oculomotors → VOR x1 → VOR x2.',
    },
    clinicianNoteBi: {
      ca: '5D-3N negatiu. S13.4 exclòs de FisioAPiC → SR + progressió oculomotors → VOR x1 → VOR x2.',
      es: '5D-3N negativo. S13.4 excluido de FisioAPiC → SR + progresión oculomotores → VOR x1 → VOR x2.',
    },
  },
];

export default CERVICAL_DEMO_CASES;
