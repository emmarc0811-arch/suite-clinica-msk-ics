/* Contenido bilingüe (CA/ES) para modales Metàfores, Derivació AP-AE y Biblio de EEII v1.0.0.
 * Rigor bibliográfico: sin DOIs, PMIDs, volúmenes, páginas ni URLs no verificadas en disco (docs/).
 */
import type { BilingualText } from '../../ui/shared/GuideDrawer.tsx';
import type { EeiiDestination } from '../../engine/eeiiEngine.ts';

export interface EeiiMetaphor {
  id: string;
  badge: BilingualText;
  title: BilingualText;
  source?: string;
  clinicalIdea: BilingualText;
  patientScript: BilingualText;
  microAction: BilingualText;
}

export interface EeiiActionableAdvice {
  id: string;
  factor: BilingualText;
  recommendation: BilingualText;
}

export interface EeiiEducationContent {
  naturalHistory: {
    title: BilingualText;
    points: BilingualText[];
  };
  metaphors: EeiiMetaphor[];
  actionableRecommendations: EeiiActionableAdvice[];
}

export const eeiiEducation: EeiiEducationContent = {
  naturalHistory: {
    title: {
      ca: 'Història Natural i Comunicació Mèdica (nocebo-free)',
      es: 'Historia Natural y Comunicación Médica (nocebo-free)',
    },
    points: [
      {
        ca: 'Desactivar el mite «os amb os / desgast irreversible»: el cartílag i el tendó responen positivament a la càrrega progressiva i dosificada.',
        es: 'Desactivar el mito «hueso con hueso / desgaste irreversible»: el cartílago y el tendón responden positivamente a la carga progresiva y dosificada.',
      },
      {
        ca: 'Una RX o RM no és necessària per diagnosticar artrosi típica (NICE NG226) ni dolor femoropatel·lar; el dolor no equival automàticament al grau de desgast.',
        es: 'Una RX o RM no es necesaria para diagnosticar artrosis típica (NICE NG226) ni dolor femoropatelar; el dolor no equivale automáticamente al grado de desgaste.',
      },
      {
        ca: 'Permís actiu per moure’s amb molèstia tolerable (≤ 3–4/10) que retorni al nivell basal en ≤ 24 h (o 48 h si alta irritabilitat).',
        es: 'Permiso activo para moverse con molestia tolerable (≤ 3–4/10) que retorne al nivel basal en ≤ 24 h (o 48 h si alta irritabilidad).',
      },
    ],
  },
  metaphors: [
    {
      id: 'cartilage_sponge',
      badge: { ca: 'Metàfora 1 · Artrosi (OA)', es: 'Metáfora 1 · Artrosis (OA)' },
      title: {
        ca: 'El cartílag com una esponja',
        es: 'El cartílago como una esponja',
      },
      source: 'GLA:D / OARSI / PEAK',
      clinicalIdea: {
        ca: 'El cartílag no té vasos sanguinis: es nodreix per difusió gràcies als cicles de compressió i descompressió del moviment.',
        es: 'El cartílago no tiene vasos sanguíneos: se nutre por difusión gracias a los ciclos de compresión y descompresión del movimiento.',
      },
      patientScript: {
        ca: '«El cartílag funciona com una esponja dins d’aigua. Quan camines o fas exercici de força adaptat, l’esponja es prem i torna a omplir-se de nutrients. Si deixes de moure l’articulació per por al desgast, l’esponja s’asseca i es torna més rígida.»',
        es: '«El cartílago funciona como una esponja dentro del agua. Cuando caminas o haces ejercicio de fuerza adaptado, la esponja se exprime y vuelve a llenarse de nutrientes. Si dejas de mover la articulación por miedo al desgaste, la esponja se seca y se vuelve más rígida.»',
      },
      microAction: {
        ca: 'Força 2–3 d/setm. (RPE 7–8/10, 3–4×8–12) + 150 min/setm. aeròbic (≥ 8–12 setm. → manteniment 1–2 d/setm.). NO artroscòpia de neteja.',
        es: 'Fuerza 2–3 d/sem (RPE 7–8/10, 3–4×8–12) + 150 min/sem aeróbico (≥ 8–12 sem → mantenimiento 1–2 d/sem). NO artroscopia de limpieza.',
      },
    },
    {
      id: 'load_budget_envelope',
      badge: { ca: 'Metàfora 2 · DFP / Caminades', es: 'Metáfora 2 · DFP / Caminatas' },
      title: {
        ca: 'Pressupost de càrrega i L’Embolcall de la Funció',
        es: 'Presupuesto de carga y La Envoltura de la Función',
      },
      source: 'Scott Dye / PEAK',
      clinicalIdea: {
        ca: 'Evita els pics bruscos tipus boom-and-bust repartint les caminades i les tasques al llarg del dia.',
        es: 'Evita los picos bruscos tipo boom-and-bust repartiendo las caminatas y las tareas a lo largo del día.',
      },
      patientScript: {
        ca: '«La teva articulació té un pressupost diari de càrrega. En lloc de fer una caminada llarga que et deixi adolorit a la nit, fracciona-la en 2–3 blocs més curts i aixeca’t cada 45–60 min per trencar el signe del cinema.»',
        es: '«Tu articulación tiene un presupuesto diario de carga. En lugar de dar un paseo largo que te deje dolorido por la noche, fraccionalo en 2–3 bloques más cortos y levántate cada 45–60 min para romper el signo del cine.»',
      },
      microAction: {
        ca: 'Fraccionar caminades per apagar el brot nocturn i evitar canvis bruscos d’escales, genolls flexionats o quilometratge.',
        es: 'Fraccionar caminatas para apagar el brote nocturno y evitar cambios bruscos de escaleras, rodillas flexionadas o kilometraje.',
      },
    },
    {
      id: 'peace_love_24_48',
      badge: { ca: 'Metàfora 3 · Agut i Semàfor', es: 'Metáfora 3 · Agudo y Semáforo' },
      title: {
        ca: 'PEACE & LOVE i Semàfor 24–48 h',
        es: 'PEACE & LOVE y Semáforo 24–48 h',
      },
      source: 'SEFID / Dubois & Esculier',
      clinicalIdea: {
        ca: 'Substitueix el repòs absolut per protecció inicial breu seguida de càrrega òptima autoregulada per la resposta de l’endemà.',
        es: 'Sustituye el reposo absoluto por protección inicial breve seguida de carga óptima autorregulada por la respuesta del día siguiente.',
      },
      patientScript: {
        ca: '«El dolor durant l’exercici funciona com un semàfor: fins a 3–4/10 que marxa en menys de 24 h és verd i segur. Si l’endemà el genoll s’infla o fa més mal, no és un fracàs: ajustem el volum i tornem a progressar.»',
        es: '«El dolor durante el ejercicio funciona como un semáforo: hasta 3–4/10 que cede en menos de 24 h es verde y seguro. Si al día siguiente la rodilla se hincha o duele más, no es un fracaso: ajustamos el volumen y volvemos a progresar.»',
      },
      microAction: {
        ca: 'Verd: mantenir/progressar · Àmbar: ajustar volum · Vermell (brot > 24 h o vessament): rebaixar dosi / revaluar.',
        es: 'Verde: mantener/progresar · Ámbar: ajustar volumen · Rojo (brote > 24 h o derrame): bajar dosis / reevaluar.',
      },
    },
    {
      id: 'shield_light_gtps',
      badge: { ca: 'Metàfora 4 · GTPS / Tendó', es: 'Metáfora 4 · GTPS / Tendón' },
      title: {
        ca: 'Estil «escut i llum» en GTPS i tendinopatia',
        es: 'Estilo «escudo y luz» en GTPS y tendinopatía',
      },
      source: 'Grimaldi / PTLE',
      clinicalIdea: {
        ca: 'Combina protecció enfront de la compressió nociva (escut) amb exposició gradual a la càrrega tensil (llum).',
        es: 'Combina protección frente a la compresión nociva (escudo) con exposición gradual a la carga tensil (luz).',
      },
      patientScript: {
        ca: '«Al tendó lateral del maluc no li agraden ni el repòs absolut ni l’aixafament continu. Primer fem d’escut (no creuar cames, no recolzar tot el pes en un maluc, coixí entre genolls per dormir) i alhora donem llum amb exercicis progressius de gluti.»',
        es: '«Al tendón lateral de la cadera no le gustan ni el reposo absoluto ni el aplastamiento continuo. Primero hacemos de escudo (no cruzar piernas, no cargar todo el peso en una cadera, almohada entre rodillas al dormir) y a la vez damos luz con ejercicios progresivos de glúteo.»',
      },
      microAction: {
        ca: 'Evitar adducció/compressió trocantèria + càrrega glútia progressiva (isomètrics → força lenta). En TR: PTLE 4 etapes.',
        es: 'Evitar aducción/compresión trocantérea + carga glútea progresiva (isométricos → fuerza lenta). En TR: PTLE 4 etapas.',
      },
    },
  ],
  actionableRecommendations: [
    {
      id: 'wear_myths',
      factor: { ca: 'Mites de «desgast» / os amb os', es: 'Mitos de «desgaste» / hueso con hueso' },
      recommendation: {
        ca: 'Explicar l’analogia de l’esponja i deslligar les troballes de la RX del pronòstic funcional; prioritzar força progressiva.',
        es: 'Explicar la analogía de la esponja y desligar los hallazgos de la RX del pronóstico funcional; priorizar fuerza progresiva.',
      },
    },
    {
      id: 'weight_aerobic',
      factor: { ca: 'Sobrepès i activitat aeròbica', es: 'Sobrepeso y actividad aeróbica' },
      recommendation: {
        ca: 'Fraccionar caminades, afegir bici estàtica o natació si alta irritabilitat i progressar cap a ≥ 150 min/setm. aeròbic moderat.',
        es: 'Fraccionar caminatas, añadir bici estática o natación si alta irritabilidad y progresar hacia ≥ 150 min/sem aeróbico moderado.',
      },
    },
    {
      id: 'kinesiophobia_tsk',
      factor: { ca: 'Kinesiofòbia (TSK-11 > 27)', es: 'Kinesiofobia (TSK-11 > 27)' },
      recommendation: {
        ca: 'Iniciar amb rangs còmodes (S02–S03) i fites funcionals petites (PSFS) reforçant autoeficàcia (PSEQ) amb el Semàfor 24–48 h.',
        es: 'Iniciar con rangos cómodos (S02–S03) y metas funcionales pequeñas (PSFS) reforzando autoeficacia (PSEQ) con el Semáforo 24–48 h.',
      },
    },
    {
      id: 'sleep_stress',
      factor: { ca: 'Son i estrès', es: 'Sueño y estrés' },
      recommendation: {
        ca: 'Coixí entre genolls (decúbit lateral) en GTPS o OA, regular la càrrega diària per reduir el dolor nocturn i rutines de son estables.',
        es: 'Almohada entre rodillas (decúbito lateral) en GTPS u OA, regular la carga diaria para reducir el dolor nocturno y rutinas de sueño estables.',
      },
    },
    {
      id: 'trochanteric_compression',
      factor: { ca: 'Compressió trocantèria (GTPS)', es: 'Compresión trocantérea (GTPS)' },
      recommendation: {
        ca: 'Evitar creuar les cames, recolzar-se sobre un maluc dret i estiraments intensos en adducció; progressar força d’abductors.',
        es: 'Evitar cruzar las piernas, apoyarse en una cadera de pie y estiramientos intensos en aducción; progresar fuerza de abductores.',
      },
    },
    {
      id: 'safety_net',
      factor: { ca: 'Xarxa de seguretat (reconsulta)', es: 'Red de seguridad (reconsulta)' },
      recommendation: {
        ca: 'Reconsultar urgentment si febre, calor/vessament tens sobtat, edema unilateral de panxell (> 3 cm), bloqueig real, pèrdua de força o dèficit esfinterià.',
        es: 'Reconsultar urgentemente si fiebre, calor/derrame tenso súbito, edema unilateral de pantorrilla (> 3 cm), bloqueo real, pérdida de fuerza o déficit esfinteriano.',
      },
    },
  ],
};

export interface EeiiReferralRow {
  destination: EeiiDestination;
  ecapCode: string;
  priorityBadge: BilingualText;
  label: BilingualText;
  criteria: BilingualText;
  imagingAndEcap: BilingualText;
  tone: 'red' | 'amber' | 'teal' | 'blue' | 'slate';
}

export const eeiiReferralTable: {
  title: BilingualText;
  subtitle: BilingualText;
  rows: EeiiReferralRow[];
} = {
  title: {
    ca: 'Derivació AP-AE · Extremitat Inferior (CatSalut 2022 · BSA 2026)',
    es: 'Derivación AP-AE · Extremidad Inferior (CatSalut 2022 · BSA 2026)',
  },
  subtitle: {
    ca: 'Criteris unificats de triatge, protocol BSA 2026 (maluc) i requisits mínims eCAP',
    es: 'Criterios unificados de triaje, protocolo BSA 2026 (cadera) y requisitos mínimos eCAP',
  },
  rows: [
    {
      destination: 'EAP',
      ecapCode: 'EAP_ACTIU',
      priorityBadge: { ca: 'AP · < 6 setm.', es: 'AP · < 6 sem' },
      label: { ca: 'Maneig actiu a EAP (PEACE & LOVE)', es: 'Manejo activo en EAP (PEACE & LOVE)' },
      criteria: {
        ca: 'Quadre agut/subagut (< 6 setm.) sense banderes vermelles, Ottawa negatiu ni criteris de COT/Urgències.',
        es: 'Cuadro agudo/subagudo (< 6 sem) sin red flags, Ottawa negativo ni criterios de COT/Urgencias.',
      },
      imagingAndEcap: {
        ca: 'Evitar RX/RM rutinària (Choosing Wisely). Educació, dosificació i exercici domiciliari.',
        es: 'Evitar RX/RM rutinaria (Choosing Wisely). Educación, dosificación y ejercicio domiciliario.',
      },
      tone: 'blue',
    },
    {
      destination: 'FISIOAPIC',
      ecapCode: '9E CONS / FIS01',
      priorityBadge: { ca: 'Baixa · 7–10 pts', es: 'Baja · 7–10 pts' },
      label: { ca: 'FisioAPiC (Grup terapèutic EEII)', es: 'FisioAPiC (Grupo terapéutico EEII)' },
      criteria: {
        ca: 'M17 / M16 / M22 / M70.6 > 6 setm. (o ≥ 3 ep./any), WOMAC ≤ 35/96, EVA ≤ 6, sense vessament/calor/trauma, MRC 5/5, genoll ≥ 90°, maluc ≥ 95°, sòl autònom, Barthel ≥ 80, EQ-5D 1–2 (VAS ≥ 60) i compromís grupal.',
        es: 'M17 / M16 / M22 / M70.6 > 6 sem (o ≥ 3 ep./año), WOMAC ≤ 35/96, EVA ≤ 6, sin derrame/calor/trauma, MRC 5/5, rodilla ≥ 90°, cadera ≥ 95°, suelo autónomo, Barthel ≥ 80, EQ-5D 1–2 (VAS ≥ 60) y compromiso grupal.',
      },
      imagingAndEcap: {
        ca: 'Registre 9E CONS / FIS01: CIM-10, EVA, EQ-5D, WOMAC, prova de sòl, grup a MEA[P]. Sense imatge prèvia.',
        es: 'Registro 9E CONS / FIS01: CIM-10, EVA, EQ-5D, WOMAC, prueba de suelo, grupo en MEA[P]. Sin imagen previa.',
      },
      tone: 'teal',
    },
    {
      destination: 'SR',
      ecapCode: 'OC AD00001',
      priorityBadge: { ca: 'Mitjana-Alta · 11–19 pts', es: 'Media-Alta · 11–19 pts' },
      label: { ca: 'Servei de Rehabilitació (SR)', es: 'Servicio de Rehabilitación (SR)' },
      criteria: {
        ca: 'WOMAC 36–47/96 (zona de tall) o ≥ 48/96 (exclusió directa APiC → SR / valorar COT), MRC ≤ 4/5, inestabilitat, genoll < 90°, maluc < 95°, Trendelenburg franc, Z96.64/65, M23.2/M76.5/M76.3, no sòl, Barthel < 80, fracàs grup o recaiguda ≥ 3 m post-SR.',
        es: 'WOMAC 36–47/96 (zona de corte) o ≥ 48/96 (exclusión directa APiC → SR / valorar COT), MRC ≤ 4/5, inestabilidad, rodilla < 90°, cadera < 95°, Trendelenburg franco, Z96.64/65, M23.2/M76.5/M76.3, no suelo, Barthel < 80, fracaso grupo o recaída ≥ 3 m post-SR.',
      },
      imagingAndEcap: {
        ca: 'Registre OC AD00001: CIM-10, absència red flags, cronologia + EVA, goniometria + sòl/Barthel, desglossament CIF + WOMAC + EQ-5D.',
        es: 'Registro OC AD00001: CIM-10, ausencia red flags, cronología + EVA, goniometría + suelo/Barthel, desglose CIF + WOMAC + EQ-5D.',
      },
      tone: 'amber',
    },
    {
      destination: 'REUMATOLOGIA',
      ecapCode: 'OC AD00001',
      priorityBadge: { ca: 'Filtre 1 · Inflamatori', es: 'Filtro 1 · Inflamatorio' },
      label: { ca: 'Reumatologia (ASAS / Artropatia)', es: 'Reumatología (ASAS / Artropatía)' },
      criteria: {
        ca: 'Artropatia inflamatòria (rigidesa > 45–60 min), ASAS ≥ 4/5, VSG/PCR o HLA-B27+ o artritis microcristal·lina/autoimmune.',
        es: 'Artropatía inflamatoria (rigidez > 45–60 min), ASAS ≥ 4/5, VSG/PCR o HLA-B27+ o artritis microcristalina/autoinmune.',
      },
      imagingAndEcap: {
        ca: 'OC AD00001 amb detall de rigidesa, criteris ASAS i analítica VSG/PCR / HLA-B27.',
        es: 'OC AD00001 con detalle de rigidez, criterios ASAS y analítica VSG/PCR / HLA-B27.',
      },
      tone: 'amber',
    },
    {
      destination: 'COT_ORDINARIA',
      ecapCode: 'OC AD00001 (Ordinària)',
      priorityBadge: { ca: 'AE · BSA 2026', es: 'AE · BSA 2026' },
      label: { ca: 'COT Ordinària (incl. BSA 2026 Maluc)', es: 'COT Ordinaria (incl. BSA 2026 Cadera)' },
      criteria: {
        ca: 'OA grau III–IV quirúrgica/infiltrable, coxartrosi severa o jove, bloqueig meniscal veritable, edema ossi/condropatia IV en RMN, vessament actiu, deformitat simptomàtica o trocanteritis refractària post-RHB.',
        es: 'OA grado III–IV quirúrgica/infiltrable, coxartrosis severa o joven, bloqueo meniscal verdadero, edema óseo/condropatía IV en RMN, derrame activo, deformidad sintomática o trocanteritis refractaria post-RHB.',
      },
      imagingAndEcap: {
        ca: 'BSA 2026 previ a COT maluc: RX pelvis en càrrega + RX axial de maluc + maneig farmacològic i rehabilitador previ.',
        es: 'BSA 2026 previo a COT cadera: RX pelvis en carga + RX axial de cadera + manejo farmacológico y rehabilitador previo.',
      },
      tone: 'amber',
    },
    {
      destination: 'COT_PREFERENT',
      ecapCode: 'OC AD00001 (Preferent)',
      priorityBadge: { ca: 'AE · Preferent', es: 'AE · Preferente' },
      label: { ca: 'COT Preferent', es: 'COT Preferente' },
      criteria: {
        ca: 'Sospita SONK / SIFK / necrosi avascular o fractura d’estrès, neoplàsia / tumor ossi, o limitació molt greu ABVD / IT altament invalidant.',
        es: 'Sospecha SONK / SIFK / necrosis avascular o fractura de estrés, neoplasia / tumor óseo, o limitación muy grave ABVD / IT altamente invalidante.',
      },
      imagingAndEcap: {
        ca: 'RM dirigida + descàrrega protegida immediata en SONK/SIFK/fractura d’estrès.',
        es: 'RM dirigida + descarga protegida inmediata en SONK/SIFK/fractura de estrés.',
      },
      tone: 'amber',
    },
    {
      destination: 'UNITAT_DOLOR',
      ecapCode: 'PADEICS',
      priorityBadge: { ca: 'Dolor refractari', es: 'Dolor refractario' },
      label: { ca: 'Unitat del Dolor (PADEICS)', es: 'Unidad del Dolor (PADEICS)' },
      criteria: {
        ca: 'EVA > 6 refractari al 3r escaló OMS, intolerància oral, opioides alts o indicació intervencionista.',
        es: 'EVA > 6 refractario al 3.er escalón OMS, intolerancia oral, opioides altos o indicación intervencionista.',
      },
      imagingAndEcap: {
        ca: 'Sol·licitud PADEICS amb històric analgèsic i codificació CAL-CP CIE-11 si > 3 mesos.',
        es: 'Solicitud PADEICS con histórico analgésico y codificación CAL-CP CIE-11 si > 3 meses.',
      },
      tone: 'slate',
    },
    {
      destination: 'URGENCIES',
      ecapCode: 'URGENCIES_HOSP',
      priorityBadge: { ca: 'BLOQUEIG · Filtre 0', es: 'BLOQUEO · Filtro 0' },
      label: { ca: 'Urgències Hospitalàries', es: 'Urgencias Hospitalarias' },
      criteria: {
        ca: 'Artritis sèptica / infecció, fractura aguda (Ottawa +), TVP / isquèmia (Wells + / absència polsos) o cauda equina / dèficit motor ràpid.',
        es: 'Artritis séptica / infección, fractura aguda (Ottawa +), TVP / isquemia (Wells + / ausencia pulsos) o cauda equina / déficit motor rápido.',
      },
      imagingAndEcap: {
        ca: 'Derivació immediata. RX urgent si Ottawa (+). Suspensió d’exercicis i càrrega.',
        es: 'Derivación inmediata. RX urgente si Ottawa (+). Suspensión de ejercicios y carga.',
      },
      tone: 'red',
    },
  ],
};

export interface EeiiBiblioItem {
  id: string;
  year: number | null;
  category: 'guideline' | 'institutional' | 'study' | 'tool';
  authors: string;
  title: string;
  source: string;
  summary: BilingualText;
  url?: string;
}

/* Ordenado por año descendente (sin año al final). Sin DOIs, PMIDs, volúmenes ni páginas no confirmados en disco. */
export const eeiiBibliography: EeiiBiblioItem[] = [
  {
    id: 'BSA_PROTOCOL_2026',
    year: 2026,
    category: 'institutional',
    authors: 'Badalona Serveis Assistencials / Coordinació AP–AE',
    title: 'Protocol BSA 2026 previ a derivació a COT de maluc (OC AD00001)',
    source: 'Referència citada a 03_MODULE_EEII.md (2026)',
    summary: {
      ca: 'Exigeix RX pelvis en càrrega + RX axial de maluc + maneig farmacològic i rehabilitador previ abans de derivar a COT.',
      es: 'Exige RX pelvis en carga + RX axial de cadera + manejo farmacológico y rehabilitador previo antes de derivar a COT.',
    },
  },
  {
    id: 'CATSALUT_EEII_EX_2025',
    year: 2025,
    category: 'institutional',
    authors: 'Canal Salut · Generalitat de Catalunya (ICS)',
    title: 'Exercicis de rehabilitació d’extremitat inferior — Programa FisioAPiC (S02–S07, 2025)',
    source: 'Canal Salut Gencat (portal oficial verificat)',
    summary: {
      ca: 'Catàleg oficial de 6 sessions progressives (prefix singular exercici-extremitat-inferior-S02..S07-2025.pdf, RPE 3–4 a 7–8/10).',
      es: 'Catálogo oficial de 6 sesiones progresivas (prefijo singular exercici-extremitat-inferior-S02..S07-2025.pdf, RPE 3–4 a 7–8/10).',
    },
    url: 'https://canalsalut.gencat.cat/fisioapic-extremitatsinferiors',
  },
  {
    id: 'ALT_EMPORDA_2025',
    year: 2025,
    category: 'institutional',
    authors: 'Grup de Coordinació Aparell Locomotor Alt Empordà (AP–AE)',
    title: 'Document de Coordinació Aparell Locomotor Alt Empordà AP–AE (desembre 2025)',
    source: 'Document intern territorial AP–AE',
    summary: {
      ca: 'Referència operativa territorial per a la derivació i retorn entre AP i AE.',
      es: 'Referencia operativa territorial para la derivación y retorno entre AP y AE.',
    },
  },
  {
    id: 'ESSKA_LMD_2024',
    year: 2024,
    category: 'guideline',
    authors: 'ESSKA Meniscus Consensus',
    title: 'ESSKA Consensus on Degenerative Meniscal Lesions (2024/2025)',
    source: 'Referència citada a 03_MODULE_EEII.md (ESSKA 2024/2025)',
    summary: {
      ca: 'Recomana tractament conservador estructurat (8–12 setm., 2–3 d/setm.) i evitar artroscòpia de neteja sense bloqueig mecànic real.',
      es: 'Recomienda tratamiento conservador estructurado (8–12 sem, 2–3 d/sem) y evitar artroscopia de limpieza sin bloqueo mecánico real.',
    },
  },
  {
    id: 'CATSALUT_PLA_RHB_2022',
    year: 2022,
    category: 'institutional',
    authors: 'Servei Català de la Salut (CatSalut)',
    title: 'Pla de Rehabilitació — Estratificació de Complexitat (Taula 3 · 6–19 pts) i Cartera FisioAPiC',
    source: 'CatSalut · Generalitat de Catalunya',
    summary: {
      ca: 'Defineix barems oficials WOMAC (≤ 35 / 36–47 / ≥ 48), 9E CONS / FIS01 i OC AD00001.',
      es: 'Define baremos oficiales WOMAC (≤ 35 / 36–47 / ≥ 48), 9E CONS / FIS01 y OC AD00001.',
    },
  },
  {
    id: 'BREDA_PTLE_2021',
    year: 2021,
    category: 'study',
    authors: 'Breda SJ, et al. / Malliaras',
    title: 'Progressive Tendon-Loading Exercise (PTLE) per a tendinopatia rotuliana',
    source: 'Referència citada a 03_MODULE_EEII.md (2021)',
    summary: {
      ca: 'Progressió en 4 etapes: isomètrics 70% MVC → HSR cada 48 h → emmagatzematge d’energia → retorn esportiu amb SLDS 25°.',
      es: 'Progresión en 4 etapas: isométricos 70% MVC → HSR cada 48 h → almacenamiento de energía → retorno deportivo con SLDS 25°.',
    },
  },
  {
    id: 'KORWISI_CALCP_2021',
    year: 2021,
    category: 'tool',
    authors: 'Korwisi B, et al.',
    title: 'Classification Algorithm for Chronic Pain (CAL-CP) — WHO ICD-11 MMS / Foundation',
    source: 'PAIN (2021)',
    summary: {
      ca: 'Algoritme oficial CIE-11 (> 3 mesos): MG30.31 artrosi (1613844891), MG30.02 (413174579), MG30.20/21, MG30.30 i Budapest 8D8A.0.',
      es: 'Algoritmo oficial CIE-11 (> 3 meses): MG30.31 artrosis (1613844891), MG30.02 (413174579), MG30.20/21, MG30.30 y Budapest 8D8A.0.',
    },
  },
  {
    id: 'WARWICK_FAI_2016',
    year: 2016,
    category: 'guideline',
    authors: 'Warwick Agreement (2016)',
    title: 'Warwick Agreement on femoroacetabular impingement syndrome (FAI)',
    source: 'Referència citada a 03_MODULE_EEII.md (2016)',
    summary: {
      ca: 'Estableix la tríada diagnòstica obligatòria: símptomes (signe en C) + signes clínics + imatge (cam/pincer/mixt).',
      es: 'Establece la tríada diagnóstica obligatoria: síntomas (signo en C) + signos clínicos + imagen (cam/pincer/mixto).',
    },
  },
  {
    id: 'GRIMALDI_GTPS_2016',
    year: 2016,
    category: 'study',
    authors: 'Grimaldi A, et al.',
    title: 'Clinical diagnostic accuracy for gluteal tendinopathy (GTPS): palpation, SLS, ADD and ADD-R',
    source: 'Referència citada a 03_MODULE_EEII.md (2016)',
    summary: {
      ca: 'Palpació (Sn 80%, Sp 46.7%), ADD (Sn 20%, Sp 68.7%) i ADD-R (Sn 38%, Sp 93.3%) en síndrome de dolor trocantèric.',
      es: 'Palpación (Sn 80%, Sp 46.7%), ADD (Sn 20%, Sp 68.7%) y ADD-R (Sn 38%, Sp 93.3%) en síndrome de dolor trocantéreo.',
    },
  },
  {
    id: 'REIMAN_HIP_2015',
    year: 2015,
    category: 'study',
    authors: 'Reiman MP, et al.',
    title: 'Diagnostic accuracy of clinical tests for FAI (FADDIR) and femoral stress fracture (Fulcrum Test)',
    source: 'Referència citada a 03_MODULE_EEII.md (2015)',
    summary: {
      ca: 'FADDIR (Sn 99%, Sp 5%: només descarta), Fulcrum Test (Sn 88–93%, Sp 13–75%) i metaanàlisi de retorn esportiu en FAI (~74% / ~57% / ~17%).',
      es: 'FADDIR (Sn 99%, Sp 5%: solo descarta), Fulcrum Test (Sn 88–93%, Sp 13–75%) y metaanálisis de retorno deportivo en FAI (~74% / ~57% / ~17%).',
    },
  },
  {
    id: 'KASTELEIN_LCM_2008',
    year: 2008,
    category: 'study',
    authors: 'Kastelein M, et al.',
    title: 'Assessing medial collateral ligament knee lesions in general practice',
    source: 'Referència citada a 03_MODULE_EEII.md (2008)',
    summary: {
      ca: 'Clúster LCM (dolor valg 30° LR+ 4.8; + laxitud LR+ 6.4) útil per a Atenció Primària.',
      es: 'Clúster LCM (dolor valgo 30° LR+ 4.8; + laxitud LR+ 6.4) útil para Atención Primaria.',
    },
  },
  {
    id: 'FREYNHAGEN_PAINDETECT_2006',
    year: 2006,
    category: 'tool',
    authors: 'Freynhagen R, Baron R, Gockel U, Tölle TR.',
    title: 'painDETECT: a new screening questionnaire to identify neuropathic components in patients with back pain',
    source: 'Curr Med Res Opin. 2006;22(10):1911-1920',
    summary: {
      ca: 'Rang -1 a 38 (talls ≤ 12 / 13–18 / ≥ 19). Validació paper: Sn 85%, Sp 80%, VPP 83%.',
      es: 'Rango -1 a 38 (cortes ≤ 12 / 13–18 / ≥ 19). Validación papel: Sn 85%, Sp 80%, VPP 83%.',
    },
  },
  {
    id: 'NICE_NG226_REF',
    year: null,
    category: 'guideline',
    authors: 'NICE (National Institute for Health and Care Excellence)',
    title: 'Osteoarthritis in over 16s: diagnosis and management (NG226)',
    source: 'Referència citada a 03_MODULE_EEII.md (any no especificat a docs/)',
    summary: {
      ca: 'Diagnòstic clínic d’OA (≥ 45 anys + dolor activitat + rigidesa ≤ 30 min; LR+ 5.60, Mod. LR+ 5.93) sense RX rutinària.',
      es: 'Diagnóstico clínico de OA (≥ 45 años + dolor actividad + rigidez ≤ 30 min; LR+ 5.60, Mod. LR+ 5.93) sin RX rutinaria.',
    },
  },
  {
    id: 'GLAD_OARSI_PEAK_REF',
    year: null,
    category: 'guideline',
    authors: 'GLA:D / OARSI / PEAK Guide',
    title: 'Programes d’exercici i educació de primera línia en artrosi de genoll i maluc (incl. Core Set OARSI)',
    source: 'Referències consolidades a 03_MODULE_EEII.md',
    summary: {
      ca: 'Fonamenta l’exercici terapèutic de força (60–80% 1RM, RPE 7–8/10), aeròbic 150 min/setm. i proves funcionals 30s-CST, 40m-FPWT i SCT.',
      es: 'Fundamenta el ejercicio terapéutico de fuerza (60–80% 1RM, RPE 7–8/10), aeróbico 150 min/sem y pruebas funcionales 30s-CST, 40m-FPWT y SCT.',
    },
  },
  {
    id: 'DOHA_THORBORG_REF',
    year: null,
    category: 'guideline',
    authors: 'Doha Agreement / Thorborg K, et al.',
    title: 'Classificació clínica del dolor inguinal (Doha) i Copenhagen Squeeze Test',
    source: 'Referència citada a 03_MODULE_EEII.md',
    summary: {
      ca: 'Terminologia estandarditzada d’engonal i semàfor del Squeeze Test (0–2 / 3–5 / > 6).',
      es: 'Terminología estandarizada de ingle y semáforo del Squeeze Test (0–2 / 3–5 / > 6).',
    },
  },
  {
    id: 'DECARY_HERRINGTON_REF',
    year: null,
    category: 'study',
    authors: 'Décary S, et al. / Herrington L',
    title: 'Clúster diagnòstic d’OA de genoll (Décary) i checklist qualitatiu de valc dinàmic (Herrington 0–10)',
    source: 'Referències consolidades a 03_MODULE_EEII.md',
    summary: {
      ca: 'Décary: LR+ 13.6 / LR- 0.11 per a OA de genoll. Herrington: valoració qualitativa en squat/step-down per a DFP.',
      es: 'Décary: LR+ 13.6 / LR- 0.11 para OA de rodilla. Herrington: valoración cualitativa en squat/step-down para DFP.',
    },
  },
];
