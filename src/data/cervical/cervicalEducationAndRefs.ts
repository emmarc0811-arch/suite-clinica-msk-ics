/* Contenido bilingüe (CA/ES) para modales Metàfores, Derivació AP-AE y Biblio de Columna Cervical v1.0.0.
 * Rigor bibliográfico: sin DOIs, PMIDs, páginas ni URLs no verificadas en disco (docs/).
 */
import type { BilingualText } from '../../ui/shared/GuideDrawer.tsx';
import type { CervicalDestination } from '../../engine/cervicalEngine.ts';

export interface CervicalMetaphor {
  id: string;
  badge: BilingualText;
  title: BilingualText;
  source?: string;
  clinicalIdea: BilingualText;
  patientScript: BilingualText;
  microAction: BilingualText;
}

export interface CervicalActionableAdvice {
  id: string;
  factor: BilingualText;
  recommendation: BilingualText;
}

export interface CervicalEducationContent {
  naturalHistory: {
    title: BilingualText;
    points: Array<BilingualText>;
  };
  metaphors: CervicalMetaphor[];
  actionableRecommendations: CervicalActionableAdvice[];
}

export const cervicalEducation: CervicalEducationContent = {
  naturalHistory: {
    title: {
      ca: 'Història Natural i Comunicació Mèdica (nocebo-free)',
      es: 'Historia Natural y Comunicación Médica (nocebo-free)',
    },
    points: [
      {
        ca: 'La majoria de les cervicàlgies atraumàtiques són quadres mecànics benignes sense signes de radiculopatia ni mielopatia; una RX o RM no és necessària per confirmar un dolor mecànic.',
        es: 'La mayoría de las cervicalgias atraumáticas son cuadros mecánicos benignos sin signos de radiculopatía ni mielopatía; una RX o RM no es necesaria para confirmar un dolor mecánico.',
      },
      {
        ca: 'En radiculopatia cervical sense dèficit motor greu ni mielopatia, el pronòstic habitual és favorable en 4–6 mesos i la cirurgia generalment no és necessària.',
        es: 'En radiculopatía cervical sin déficit motor grave ni mielopatía, el pronóstico habitual es favorable en 4–6 meses y la cirugía generalmente no es necesaria.',
      },
      {
        ca: 'Permís actiu per al moviment: una molèstia tolerable (≤ 3–4/10) que torna al nivell basal en ≤ 24 h és segura i ajuda a recuperar la funció.',
        es: 'Permiso activo para el movimiento: una molestia tolerable (≤ 3–4/10) que vuelve al nivel basal en ≤ 24 h es segura y ayuda a recuperar la función.',
      },
    ],
  },
  metaphors: [
    {
      id: 'embers_thoomes',
      badge: { ca: 'Metàfora 1 · Radiculopatia', es: 'Metáfora 1 · Radiculopatía' },
      title: {
        ca: 'Analogia del tronc cremant / les brases',
        es: 'Analogía del tronco ardiendo / las brasas',
      },
      source: 'Dr. Erik Thoomes',
      clinicalIdea: {
        ca: 'Explica la irritabilitat radicular i per què cal evitar gestos repetidament provocadors sense caure en el repòs absolut.',
        es: 'Explica la irritabilidad radicular y por qué conviene evitar gestos repetidamente provocadores sin caer en el reposo absoluto.',
      },
      patientScript: {
        ca: '«Ara mateix el nervi està com un tronc encès ple de brases. Si cada hora hi tirem llenya nova (postures o estiraments agressius que disparen el braç), el foc no s’apaga. Tampoc cal immobilitzar-se del tot: busquem posicions de descàrrega i moviment suau mentre les brases es refreden progressivament.»',
        es: '«Ahora mismo el nervio está como un tronco encendido lleno de brasas. Si cada hora echamos leña nueva (posturas o estiramientos agresivos que disparan el brazo), el fuego no se apaga. Tampoco hace falta inmovilizarse del todo: buscamos posiciones de descarga y movimiento suave mientras las brasas se enfrían progresivamente.»',
      },
      microAction: {
        ca: 'Prioritzar posicions de descàrrega, lateral glide contralateral i sliders suaus (MAI tensioners ni HVLA cervical).',
        es: 'Priorizar posiciones de descarga, lateral glide contralateral y sliders suaves (NUNCA tensioners ni HVLA cervical).',
      },
    },
    {
      id: 'volume_button',
      badge: { ca: 'Metàfora 2 · Pauta de crisi', es: 'Metáfora 2 · Pauta de crisis' },
      title: {
        ca: 'El «botó de volum» del coll',
        es: 'El «botón de volumen» del cuello',
      },
      clinicalIdea: {
        ca: 'Ofereix una eina immediata d’autogestió quan augmenta la rigidesa o el dolor durant la jornada, deslligant el brot d’una lesió nova.',
        es: 'Ofrece una herramienta inmediata de autogestión cuando aumenta la rigidez o el dolor durante la jornada, desligando el brote de una lesión nueva.',
      },
      patientScript: {
        ca: '«Quan puja el dolor no vol dir que s’hagi trencat res: és com si hagués pujat el volum d’una ràdio. Tenim una seqüència curta per baixar el volum en pocs minuts i recuperar marge de moviment.»',
        es: '«Cuando sube el dolor no significa que se haya roto nada: es como si hubiera subido el volumen de una radio. Tenemos una secuencia corta para bajar el volumen en pocos minutos y recuperar margen de movimiento.»',
      },
      microAction: {
        ca: 'Pauta de crisi: 10 retraccions assegut + 10 chin tucks suaus + 3×20 s d’autocorrecció escapular.',
        es: 'Pauta de crisis: 10 retracciones sentado + 10 chin tucks suaves + 3×20 s de autocorrección escapular.',
      },
    },
    {
      id: 'envelope_function_dye',
      badge: { ca: 'Metàfora 3 · Gestió de càrregues', es: 'Metáfora 3 · Gestión de cargas' },
      title: {
        ca: 'L’Embolcall de la Funció (Scott Dye) adaptat a pantalles',
        es: 'La Envoltura de la Función (Scott Dye) adaptada a pantallas',
      },
      source: 'Scott Dye (adaptado a cervicalgia)',
      clinicalIdea: {
        ca: 'Cada persona té una zona segura de càrrega mantinguda; les postures sostingudes sense pausa acaben sobrepassant el llindar temporal.',
        es: 'Cada persona tiene una zona segura de carga mantenida; las posturas sostenidas sin pausa acaban sobrepasando el umbral temporal.',
      },
      patientScript: {
        ca: '«No hi ha una sola postura perfecta prohibida ni obligatòria: el problema és quedar-se immòbil hores davant la pantalla o el volant. La millor postura és sempre la següent.»',
        es: '«No existe una única postura perfecta prohibida u obligatoria: el problema es quedarse inmóvil horas frente a la pantalla o el volante. La mejor postura es siempre la siguiente.»',
      },
      microAction: {
        ca: 'Micropauses actives de 2–3 min cada 30–45 min de pantalla o conducció (canvi de mirada, rotacions suaus i mobilitat escapular).',
        es: 'Micropausas activas de 2–3 min cada 30–45 min de pantalla o conducción (cambio de mirada, rotaciones suaves y movilidad escapular).',
      },
    },
    {
      id: 'outside_in_model',
      badge: { ca: 'Metàfora 4 · Estructures i 24–48 h', es: 'Metáfora 4 · Estructuras y 24–48 h' },
      title: {
        ca: 'Model «de fora cap endins» + Regla 24–48 h',
        es: 'Modelo «de fuera hacia dentro» + Regla 24–48 h',
      },
      clinicalIdea: {
        ca: 'Situa el dolor cervical en capes (múscul → càpsula/lligaments → facetes → disc → arrel/medul·la), mostrant que la majoria de dolors provenen de capes superficials recuperables.',
        es: 'Sitúa el dolor cervical en capas (músculo → cápsula/ligamentos → facetas → disco → raíz/médula), mostrando que la mayoría de dolores proceden de capas superficiales recuperables.',
      },
      patientScript: {
        ca: '«El coll no és un vidre fràgil. Com una ceba, té capes: músculs, càpsules i lligaments a fora, i el disc o l’arrel molt més endins. Si no hi ha signes d’alerta, treballem les capes actives amb la regla de 24–48 h: fins a un 3–4/10 tolerable que cedeixi l’endemà és normal.»',
        es: '«El cuello no es un cristal frágil. Como una cebolla, tiene capas: músculos, cápsulas y ligamentos fuera, y el disco o la raíz muy adentro. Sin signos de alerta, trabajamos las capas activas con la regla de 24–48 h: hasta un 3–4/10 tolerable que ceda al día siguiente es normal.»',
      },
      microAction: {
        ca: 'Semàfor 24–48 h: verd (≤ 3–4/10 i retorna ≤ 24 h), àmbar (ajustar dosi), vermell (brot > 24 h o irradiació nova → revisar).',
        es: 'Semáforo 24–48 h: verde (≤ 3–4/10 y retorna ≤ 24 h), ámbar (ajustar dosis), rojo (brote > 24 h o irradiación nueva → revisar).',
      },
    },
  ],
  actionableRecommendations: [
    {
      id: 'screens_ergonomics',
      factor: { ca: 'Pantalles i ergonomia', es: 'Pantallas y ergonomía' },
      recommendation: {
        ca: 'Alternar altura/posició i fer micropauses actives de 2–3 min cada 30–45 min. Afegir caminada diària progressiva (cap a ≥ 150 min/setm.).',
        es: 'Alternar altura/posición y realizar micropausas activas de 2–3 min cada 30–45 min. Añadir caminata diaria progresiva (hacia ≥ 150 min/sem).',
      },
    },
    {
      id: 'kinesiophobia',
      factor: { ca: 'Kinesiofòbia i por al moviment', es: 'Kinesiofobia y miedo al movimiento' },
      recommendation: {
        ca: 'Desmuntar llenguatge alarmista de desgast a la RX; començar en rang còmode i amb exercicis recolzats (S02–S03) verificant que l’endemà torna al basal.',
        es: 'Desmontar lenguaje alarmista de desgaste en la RX; comenzar en rango cómodo y con ejercicios apoyados (S02–S03) comprobando retorno al basal al día siguiente.',
      },
    },
    {
      id: 'sleep_stress',
      factor: { ca: 'Son i estrès', es: 'Sueño y estrés' },
      recommendation: {
        ca: 'Higiene del son, coixí que mantingui alineació neutra sense forçar flexió ni extensió, i respiració lenta diafragmàtica abans de dormir.',
        es: 'Higiene del sueño, almohada que mantenga alineación neutra sin forzar flexión ni extensión, y respiración lenta diafragmática antes de dormir.',
      },
    },
    {
      id: 'radiculopathy',
      factor: { ca: 'Radiculopatia cervical (Thoomes)', es: 'Radiculopatía cervical (Thoomes)' },
      recommendation: {
        ca: 'Descàrrega, mobilització toràcica, sliders suaus, control DNF si dèficit i força progressiva. Evitar HVLA cervical, tracció axial mecànica, kinesiotape o punció seca com a base.',
        es: 'Descarga, movilización torácica, sliders suaves, control DNF si déficit y fuerza progresiva. Evitar HVLA cervical, tracción axial mecánica, kinesiotape o punción seca como base.',
      },
    },
    {
      id: 'cervicogenic_dizziness',
      factor: { ca: 'Mareig cervicogènic (VOR)', es: 'Mareo cervicogénico (VOR)' },
      recommendation: {
        ca: 'Progressar només amb 5D-3N negatiu: oculomotors (cap fix) → VOR x1 → VOR x2 / punter làser (JPE). Aturar si debilitat, adormiment o canvis visuals nous.',
        es: 'Progresar solo con 5D-3N negativo: oculomotores (cabeza fija) → VOR x1 → VOR x2 / puntero láser (JPE). Detener si debilidad, adormecimiento o cambios visuales nuevos.',
      },
    },
    {
      id: 'safety_net',
      factor: { ca: 'Xarxa de seguretat (reconsulta)', es: 'Red de seguridad (reconsulta)' },
      recommendation: {
        ca: 'Reconsultar de forma urgent davant febre, pèrdua de força al braç/mà, maldestresa fina, inestabilitat en caminar, diplopia, disàrtria o mareig diferent de l’habitual.',
        es: 'Reconsultar de forma urgente ante fiebre, pérdida de fuerza en brazo/mano, torpeza fina, inestabilidad al caminar, diplopia, disartria o mareo distinto al habitual.',
      },
    },
  ],
};

export interface CervicalReferralRow {
  destination: CervicalDestination;
  ecapCode: string;
  priorityBadge: BilingualText;
  label: BilingualText;
  criteria: BilingualText;
  imagingAndEcap: BilingualText;
  tone: 'red' | 'amber' | 'teal' | 'blue' | 'slate';
}

export const cervicalReferralTable: {
  title: BilingualText;
  subtitle: BilingualText;
  rows: CervicalReferralRow[];
} = {
  title: {
    ca: 'Derivació AP-AE · Columna Cervical (CatSalut 2022)',
    es: 'Derivación AP-AE · Columna Cervical (CatSalut 2022)',
  },
  subtitle: {
    ca: 'Criteris unificats de triatge i requisits mínims de registre eCAP',
    es: 'Criterios unificados de triaje y requisitos mínimos de registro eCAP',
  },
  rows: [
    {
      destination: 'EAP',
      ecapCode: 'EAP_ACTIU',
      priorityBadge: { ca: 'AP · < 6 setm.', es: 'AP · < 6 sem' },
      label: { ca: 'Maneig actiu a EAP', es: 'Manejo activo en EAP' },
      criteria: {
        ca: 'Cervicàlgia aguda/subaguda (< 6 setm.), NPTF Grau I–II, sense banderes vermelles ni dèficit motor greu.',
        es: 'Cervicalgia aguda/subaguda (< 6 sem), NPTF Grado I–II, sin banderas rojas ni déficit motor grave.',
      },
      imagingAndEcap: {
        ca: 'Sense imatge rutinària (Choosing Wisely). Educació nocebo-free, analgèsia i exercici domiciliari.',
        es: 'Sin imagen rutinaria (Choosing Wisely). Educación nocebo-free, analgesia y ejercicio domiciliario.',
      },
      tone: 'blue',
    },
    {
      destination: 'FISIOAPIC',
      ecapCode: '9E CONS / FIS01',
      priorityBadge: { ca: 'Baixa · 7–10 pts', es: 'Baja · 7–10 pts' },
      label: { ca: 'FisioAPiC (Grup terapèutic)', es: 'FisioAPiC (Grupo terapéutico)' },
      criteria: {
        ca: 'M54.2 > 6 setm. (o ≥ 3 ep./any), NPQ < 40%, EVA ≤ 6, sense S13.4, 5D-3N (-), mielopatia (-), radiculopatia activa (-), sòl autònom, Barthel ≥ 80, no grup darrer any i compromís grupal.',
        es: 'M54.2 > 6 sem (o ≥ 3 ep./año), NPQ < 40%, EVA ≤ 6, sin S13.4, 5D-3N (-), mielopatía (-), radiculopatía activa (-), suelo autónomo, Barthel ≥ 80, no grupo último año y compromiso grupal.',
      },
      imagingAndEcap: {
        ca: 'Registre 9E CONS / FIS01: CIM-10, EVA, EQ-5D, NPQ, prova de sòl, grup a MEA[P]. Sense imatge prèvia.',
        es: 'Registro 9E CONS / FIS01: CIM-10, EVA, EQ-5D, NPQ, prueba de suelo, grupo en MEA[P]. Sin imagen previa.',
      },
      tone: 'teal',
    },
    {
      destination: 'SR',
      ecapCode: 'OC AD00001',
      priorityBadge: { ca: 'Mitjana-Alta · 11–19 pts', es: 'Media-Alta · 11–19 pts' },
      label: { ca: 'Servei de Rehabilitació (SR)', es: 'Servicio de Rehabilitación (SR)' },
      criteria: {
        ca: 'Trenca Regla d’Or: NPQ ≥ 50% (o 40–49% amb IT/ànim), EVA > 6 persistent, S13.4 trauma/fuetada, radiculopatia > 6–8 setm., M50/M54.1, fracàs grup FisioAPiC, recaiguda ≥ 3 m post-SR o no apte per a sòl/grup.',
        es: 'Rompe Regla de Oro: NPQ ≥ 50% (o 40–49% con IT/ánimo), EVA > 6 persistente, S13.4 trauma/latigazo, radiculopatía > 6–8 sem, M50/M54.1, fracaso grupo FisioAPiC, recaída ≥ 3 m post-SR o no apto para suelo/grupo.',
      },
      imagingAndEcap: {
        ca: 'Registre OC AD00001: CIM-10, absència de red flags sense filiar, cronologia + EVA, exploració neuro + sòl/Barthel, desglossament CIF + NPQ + EQ-5D.',
        es: 'Registro OC AD00001: CIM-10, ausencia de red flags sin filiar, cronología + EVA, exploración neuro + suelo/Barthel, desglose CIF + NPQ + EQ-5D.',
      },
      tone: 'amber',
    },
    {
      destination: 'REUMATOLOGIA',
      ecapCode: 'OC AD00001',
      priorityBadge: { ca: 'Filtre 1 · Inflamatori', es: 'Filtro 1 · Inflamatorio' },
      label: { ca: 'Reumatologia (ASAS / Braun)', es: 'Reumatología (ASAS / Braun)' },
      criteria: {
        ca: 'Patró inflamatori axial ASAS/Braun (≥ 3–4/7 criteris, o ≥ 2 amb VSG/PCR elevats o HLA-B27+).',
        es: 'Patrón inflamatorio axial ASAS/Braun (≥ 3–4/7 criterios, o ≥ 2 con VSG/PCR elevados o HLA-B27+).',
      },
      imagingAndEcap: {
        ca: 'OC AD00001 amb detall de criteris ASAS/Braun, analítica VSG/PCR i HLA-B27 si disponible.',
        es: 'OC AD00001 con detalle de criterios ASAS/Braun, analítica VSG/PCR y HLA-B27 si disponible.',
      },
      tone: 'amber',
    },
    {
      destination: 'COT_PREFERENT',
      ecapCode: 'OC AD00001 (Pref. / Ord.)',
      priorityBadge: { ca: 'AE · Raquis', es: 'AE · Raquis' },
      label: { ca: 'COT / Cirurgia de Raquis (Preferent / Ordinària)', es: 'COT / Cirugía de Raquis (Preferente / Ordinaria)' },
      criteria: {
        ca: 'Preferent: mielopatia subaguda, dèficit motor progressiu o MRC < 4, cervicobraquiàlgia refractària > 6 setm. amb RM concordant o lesió quirúrgica. Ordinària: dolor invalidant > 6 mesos post SR + UD si accepta cirurgia.',
        es: 'Preferente: mielopatía subaguda, déficit motor progresivo o MRC < 4, cervicobraquialgia refractaria > 6 sem con RM concordante o lesión quirúrgica. Ordinaria: dolor invalidante > 6 meses post SR + UD si acepta cirugía.',
      },
      imagingAndEcap: {
        ca: 'RM cervical indicada + balanç motor C5–T1 i signes de via llarga documentats.',
        es: 'RM cervical indicada + balance motor C5–T1 y signos de vía larga documentados.',
      },
      tone: 'amber',
    },
    {
      destination: 'UNITAT_DOLOR',
      ecapCode: 'PADEICS',
      priorityBadge: { ca: 'Dolor refractari', es: 'Dolor refractario' },
      label: { ca: 'Unitat del Dolor (UD · PADEICS)', es: 'Unidad del Dolor (UD · PADEICS)' },
      criteria: {
        ca: 'EVA > 6 refractari al 3r escaló OMS, o cervicàlgia refractària (EVA ≥ 4, > 3 mesos) després de 3r escaló i RHB, intolerància oral o indicació intervencionista.',
        es: 'EVA > 6 refractario al 3.er escalón OMS, o cervicalgia refractaria (EVA ≥ 4, > 3 meses) tras 3.er escalón y RHB, intolerancia oral o indicación intervencionista.',
      },
      imagingAndEcap: {
        ca: 'Sol·licitud PADEICS amb històric d’analgèsia, RHB prèvia i valoració CAL-CP CIE-11 si > 3 mesos.',
        es: 'Solicitud PADEICS con histórico de analgesia, RHB previa y valoración CAL-CP CIE-11 si > 3 meses.',
      },
      tone: 'slate',
    },
    {
      destination: 'URGENCIES',
      ecapCode: 'URGENCIES_HOSP',
      priorityBadge: { ca: 'BLOQUEIG · Filtre 0', es: 'BLOQUEO · Filtro 0' },
      label: { ca: 'Urgències Hospitalàries', es: 'Urgencias Hospitalarias' },
      criteria: {
        ca: 'Traumatisme major/alta energia, infecció/espondilodiscitis, sospita oncològica greu, regla 5D-3N / VBI o Ext-Rot (+), mielopatia aguda / esfínters o inestabilitat C0–C2 aguda.',
        es: 'Traumatismo mayor/alta energía, infección/espondilodiscitis, sospecha oncológica grave, regla 5D-3N / VBI o Ext-Rot (+), mielopatía aguda / esfínteres o inestabilidad C0–C2 aguda.',
      },
      imagingAndEcap: {
        ca: 'Derivació immediata. Contraindicació absoluta de manipulació i suspensió d’exercicis.',
        es: 'Derivación inmediata. Contraindicación absoluta de manipulación y suspensión de ejercicios.',
      },
      tone: 'red',
    },
  ],
};

export interface CervicalBiblioItem {
  id: string;
  year: number;
  category: 'guideline' | 'institutional' | 'study' | 'tool';
  authors: string;
  title: string;
  source: string;
  summary: BilingualText;
  url?: string;
}

/* Ordenado por año descendente. Sin DOIs, PMIDs ni páginas no verificadas en disco. */
export const cervicalBibliography: CervicalBiblioItem[] = [
  {
    id: 'CATSALUT_CERV_EX_2025',
    year: 2025,
    category: 'institutional',
    authors: 'Canal Salut · Generalitat de Catalunya (ICS)',
    title: 'Exercicis de rehabilitació cervicals — Programa FisioAPiC (S02–S07, 2025)',
    source: 'Canal Salut Gencat (portal oficial verificat)',
    summary: {
      ca: 'Catàleg oficial de 6 sessions progressives en PDF (S02–S07, RPE 3–4 fins a 7–8/10) integrat al prescriptor del mòdul.',
      es: 'Catálogo oficial de 6 sesiones progresivas en PDF (S02–S07, RPE 3–4 hasta 7–8/10) integrado en el prescriptor del módulo.',
    },
    url: 'https://canalsalut.gencat.cat/ca/professionals/desenvolupament-professional/ordenacio/fisioterapeutes-atencio-primaria-comunitaria/exercicis-rehabilitacio-cervicals/',
  },
  {
    id: 'ALT_EMPORDA_2025',
    year: 2025,
    category: 'institutional',
    authors: 'Grup de Coordinació Aparell Locomotor Alt Empordà (AP–AE)',
    title: 'Document de Coordinació Aparell Locomotor Alt Empordà AP–AE (desembre 2025)',
    source: 'Document intern territorial AP–AE',
    summary: {
      ca: 'Referència operativa territorial per a la derivació i retorn entre Atenció Primària i Atenció Especialitzada.',
      es: 'Referencia operativa territorial para la derivación y retorno entre Atención Primaria y Atención Especializada.',
    },
  },
  {
    id: 'CATSALUT_PLA_RHB_2022',
    year: 2022,
    category: 'institutional',
    authors: 'Servei Català de la Salut (CatSalut)',
    title: 'Pla de Rehabilitació — Model d’Estratificació de Complexitat (Taula 3 · 6–19 pts) i Cartera FisioAPiC',
    source: 'CatSalut · Generalitat de Catalunya',
    summary: {
      ca: 'Estableix els llindars de baixa complexitat (7–10 pts, 9E CONS / FIS01) enfront de Rehabilitació (11–19 pts, OC AD00001).',
      es: 'Establece los umbrales de baja complejidad (7–10 pts, 9E CONS / FIS01) frente a Rehabilitación (11–19 pts, OC AD00001).',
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
      ca: 'Algoritme oficial CIE-11 per a dolor crònic (> 3 mesos), amb exclusió de cefalea/orofacial i especificadors de distress/interferència ≥ 3.',
      es: 'Algoritmo oficial CIE-11 para dolor crónico (> 3 meses), con exclusión de cefalea/orofacial y especificadores de distress/interferencia ≥ 3.',
    },
  },
  {
    id: 'RUSHTON_IFOMPT_2020',
    year: 2020,
    category: 'guideline',
    authors: 'Rushton A, et al. (IFOMPT)',
    title: 'IFOMPT International Framework for Examination of the Cervical Region for Potential of Vascular Pathologies',
    source: 'IFOMPT Cervical Framework (2020)',
    summary: {
      ca: 'Marc de raonament clínic per al cribratge de patologia vascular cervical (5D-3N) i seguretat en teràpia manual.',
      es: 'Marco de razonamiento clínico para el cribado de patología vascular cervical (5D-3N) y seguridad en terapia manual.',
    },
  },
  {
    id: 'COLOMBO_2020',
    year: 2020,
    category: 'study',
    authors: 'Colombo C, et al.',
    title: 'Evidència sobre tracció axial mecànica en radiculopatia cervical (citada al document clínic cervical ICS)',
    source: 'Referència citada a 02_MODULE_CERVICAL.md (2020)',
    summary: {
      ca: 'Fonamenta el bloqueig «No Fer» respecte a la tracció axial mecànica (equivalent a placebo).',
      es: 'Fundamenta el bloqueo «No Hacer» respecto a la tracción axial mecánica (equivalente a placebo).',
    },
  },
  {
    id: 'THOOMES_2018',
    year: 2018,
    category: 'study',
    authors: 'Thoomes E, et al.',
    title: 'Abordatge conservador basat en l’evidència de la radiculopatia cervical',
    source: 'Referència citada a 02_MODULE_CERVICAL.md (Dr. Erik Thoomes)',
    summary: {
      ca: 'Sustenta l’analogia de les brases, posicions de descàrrega, neurodinàmia sliders (mai tensioners) i la contraindicació d’HVLA cervical.',
      es: 'Sustenta la analogía de las brasas, posiciones de descarga, neurodinamia sliders (nunca tensioners) y la contraindicación de HVLA cervical.',
    },
  },
  {
    id: 'BLANPIED_JOSPT_2017',
    year: 2017,
    category: 'guideline',
    authors: 'Blanpied PR, et al. (JOSPT)',
    title: 'Neck Pain: Revision 2017 — Clinical Practice Guidelines',
    source: 'JOSPT (2017)',
    summary: {
      ca: 'Classificació funcional en 4 subgrups (mobilitat, coordinació motora, cefalea cervicogènica i dolor irradiat).',
      es: 'Clasificación funcional en 4 subgrupos (movilidad, coordinación motora, cefalea cervicogénica y dolor irradiado).',
    },
  },
  {
    id: 'GUMINA_2013',
    year: 2013,
    category: 'study',
    authors: 'Gumina S, et al.',
    title: 'The Arm Squeeze Test: a new clinical test to distinguish neck from shoulder pain',
    source: 'Referència citada a 02_MODULE_CERVICAL.md (2013)',
    summary: {
      ca: 'Sn 96% i Sp 91–100% quan la compressió del terç mitjà del braç genera ≥ 3 pts més d’EVA que les zones AC/subacromial.',
      es: 'Sn 96% y Sp 91–100% cuando la compresión del tercio medio del brazo genera ≥ 3 pts más de EVA que las zonas AC/subacromial.',
    },
  },
  {
    id: 'GUZMAN_HALDEMAN_NPTF_2008',
    year: 2008,
    category: 'guideline',
    authors: 'Guzman J, Haldeman S, et al. (Neck Pain Task Force)',
    title: 'Bone and Joint Decade 2000–2010 Task Force on Neck Pain and Its Associated Disorders (NPTF)',
    source: 'Neck Pain Task Force (2008)',
    summary: {
      ca: 'Estableix la classificació pronòstica en Graus I–IV de dolor cervical per al triatge d’Atenció Primària.',
      es: 'Establece la clasificación pronóstica en Grados I–IV de dolor cervical para el triaje de Atención Primaria.',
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
      ca: 'Rang -1 a 38 (7 ítems sensorials + evolució -1/0/+1 + irradiació 0/+2). Talls ≤ 12 / 13–18 / ≥ 19; Sn paper 85%, Sp 80%, VPP 83%.',
      es: 'Rango -1 a 38 (7 ítems sensoriales + evolución -1/0/+1 + irradiación 0/+2). Cortes ≤ 12 / 13–18 / ≥ 19; Sn papel 85%, Sp 80%, VPP 83%.',
    },
  },
  {
    id: 'WAINNER_2003',
    year: 2003,
    category: 'study',
    authors: 'Wainner RS, et al.',
    title: 'Reliability and diagnostic accuracy of the clinical examination and patient self-report measures for cervical radiculopathy',
    source: 'Referència citada a 02_MODULE_CERVICAL.md (2003)',
    summary: {
      ca: 'Clúster de 4 proves (ULTT1, rotació ipsi < 60°, distracció, Spurling): 3/4 LR+ 6.1, 4/4 LR+ 30.3 (amb avís d’IC ampli i entorn hospitalari).',
      es: 'Clúster de 4 pruebas (ULTT1, rotación ipsi < 60°, distracción, Spurling): 3/4 LR+ 6.1, 4/4 LR+ 30.3 (con aviso de IC amplio y entorno hospitalario).',
    },
  },
];
