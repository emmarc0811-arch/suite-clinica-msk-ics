/* Diccionario bilingüe (CA/ES) de tooltips contextuales `?` para Columna Cervical v1.0.0. */
import type { HelpEntry } from '../../ui/shared/HelpPopover.tsx';

export type CervicalHelpLang = 'ca' | 'es';
export type CervicalHelpKey =
  | 'section_1a'
  | 'section_1b'
  | 'section_1c'
  | 'section_1d'
  | 'section_2a'
  | 'section_2b'
  | 'section_2c'
  | 'section_2d'
  | 'section_3a'
  | 'section_3b'
  | 'section_3c'
  | 'section_4a'
  | 'section_4b'
  | 'vbi_5d3n'
  | 'myelopathy'
  | 'upper_instability'
  | 'trauma_s134'
  | 'nptf_ap_patterns'
  | 'wainner_cluster'
  | 'c5_t1_dermatomes'
  | 'paindetect'
  | 'npq_driving_toggle'
  | 'taula3_golden_rule'
  | 'choosing_wisely'
  | 'thoomes_do_not_do'
  | 'vor_stop_alert'
  | 'asas_braun'
  | 'arm_squeeze_davidson'
  | 'cal_cp_cie11'
  | 'traffic_light_24h';

export type CervicalHelpMap = Record<CervicalHelpKey, HelpEntry>;

export const CERVICAL_HELP_CA: CervicalHelpMap = {
  section_1a: {
    title: '1A · Perfil, evolució, trauma S13.4 i EVA',
    badge: 'Nivell 1 · Inicial',
    whatHow:
      'Recull durada en setmanes (< 6, 6–12 o > 12), episodis/any, antecedent de traumatisme directe/indirecte (S13.4), localització i intensitat EVA (0–10).',
    purpose:
      'Separa quadres aguts/subaguts (< 6 setm. → EAP) de cervicàlgia persistent (> 6 setm. → FisioAPiC si baixa complexitat) i detecta exclusió immediata per fuetada cervical S13.4.',
  },
  section_1b: {
    title: '1B · Seguretat Filtre 0 (Banderes vermelles, 5D-3N, mielopatia)',
    badge: 'Bloqueig immediat',
    whatHow:
      'Cribratge sistemàtic de traumatisme d’alta energia, infecció, oncologia, insuficiència vertebrobasilar (5D-3N), mielopatia cervical i inestabilitat cervical alta C0–C2.',
    purpose:
      'Atura la prescripció d’exercicis i la manipulació davant sospita estructural o vascular greu, derivant a Urgències o COT Preferent.',
  },
  section_1c: {
    title: '1C · AROM cervical (< 60°) i cribratge neurològic ràpid',
    badge: 'Nivell 1 · Exploració',
    whatHow:
      'Registra la rotació cervical ipsilateral activa (alerta < 60°, normal ~80°), força MRC mínima C5–T1 i signes de via llarga (Hoffman, Babinski, clonus, Lhermitte).',
    purpose:
      'Detecta precoçment mielopatia subaguda o dèficit motor progressiu (MRC < 4) i alimenta el criteri de rotació < 60° del clúster de Wainner.',
  },
  section_1d: {
    title: '1D · Filtre CIF exprés (< 30 s) per a APiC vs. SR',
    badge: 'Idoneïtat grupal',
    whatHow:
      'Comprova autonomia de sòl, Barthel (≥ 80), EQ-5D/EQ-VAS, grup previ en els darrers 12 mesos, recaiguda post-SR i compromís actiu en format grupal.',
    purpose:
      'Confirma en segons si el pacient compleix la cartera bàsica FisioAPiC (9E CONS / FIS01) o requereix Servei de Rehabilitació (OC AD00001).',
  },
  section_2a: {
    title: '2A · Patró 24 h, localització, Body Chart i factors',
    badge: 'Nivell 2 · Detall',
    whatHow:
      'Documenta el comportament mecànic en 24 h, irritabilitat tissular, localització (axial, escapular, braquial o cefalea cervicogènica) i dibuix al Body Chart cervical/EESS.',
    purpose:
      'Diferencia dolor axial benigne de dolor irradiat o cefalea cervicogènica i guia el nivell inicial de càrrega i freqüència d’exercicis.',
  },
  section_2b: {
    title: '2B · Clúster de Wainner i proves complementàries',
    badge: 'Síndrome radicular',
    whatHow:
      'Agrupa ULTT1 (medià), rotació ipsilateral < 60°, distracció cervical i Spurling escalonat, juntament amb Arm Squeeze, Davidson (alleujament en abducció) i Valsalva.',
    purpose:
      'Estima la probabilitat clínica de radiculopatia cervical sense recórrer d’entrada a RM; evitar Spurling/ULTT agressius si hi ha alta irritabilitat.',
  },
  section_2c: {
    title: '2C · Cribratge inflamatori axial ASAS / Braun',
    badge: '≥ 3–4 → Reuma',
    whatHow:
      'Avalua 7 ítems: < 35–45 anys, inici insidiós, rigidesa matinal > 30–60 min, despertar a la 2a meitat de la nit, millora amb exercici, resposta a AINE ≤ 48 h i entesitis/psoriasi/MII o HLA-B27+.',
    purpose:
      'Identifica sospita d’espondiloartritis axial precoç per derivar a Reumatologia (OC AD00001) en lloc de tractar com a cervicàlgia mecànica.',
  },
  section_2d: {
    title: '2D · Mapa C5–T1, via llarga i matriu DDx braquial',
    badge: 'Diagnòstic diferencial',
    whatHow:
      'Guia la valoració de miotomes, ROT i sensibilitat C5–T1, signes de 1a motoneurona i el contrast ràpid amb SDT, maneguet rotador, túnel carpià, NIP, cubital, Parsonage-Turner i dolor visceral.',
    purpose:
      'Evita confondre atrapaments perifèrics o patologia d’espatlla/visceral amb una radiculopatia cervical (incloent-hi possibles quadres double crush).',
  },
  section_3a: {
    title: '3A · Banderes, painDETECT, NPQ i transversals',
    badge: 'Nivell 3 · Mode Pacient',
    whatHow:
      'Integra banderes grogues/blaves/negres, painDETECT (-1 a 38), qüestionari NPQ (9 ítems, /36 o /32 si no condueix), EQ-5D-5L, Barthel i prova de sòl.',
    purpose:
      'Quantifica discapacitat funcional, component neuropàtic/nociplàstic i barreres psicosocials o laborals (IT / ànim) que condicionen el destí APiC vs. SR.',
  },
  section_3b: {
    title: '3B · CIM-10, CAL-CP CIE-11 (> 3 mesos) i SDM',
    badge: 'Codificació clínica',
    whatHow:
      'Selecciona CIM-10 (M54.2 vs. M50/M54.1/S13.4), activa automàticament CAL-CP CIE-11 si > 12 setm. (excloent cefalea/orofacial) i permet pactar un objectiu funcional (SDM).',
    purpose:
      'Garanteix codificació precisa a eCAP (MG30.02, MG30.31, MG30.50/51, MG30.20) i alinea el pla terapèutic amb fites significatives per al pacient.',
  },
  section_3c: {
    title: '3C · Matriu funcional CIF explicada (b · s · d · e)',
    badge: 'CatSalut 2022',
    whatHow:
      'Estructura la severitat funcional de 0 a 4 en Funcions (b), Estructures (s), Activitats (d) i Factors Ambientals (e).',
    purpose:
      'Els qualificadors .3 o .4 en Activitats (d) trenquen la baixa complexitat i justifiquen la derivació a SR (OC AD00001).',
  },
  section_4a: {
    title: '4A · Prescriptor PDF Canal Salut S02–S07 i submòduls',
    badge: 'Nivell 4 · Pla actiu',
    whatHow:
      'Selecciona la sessió progressiva oficial de Canal Salut (S02–S07, RPE 3–4 a 7–8/10) i permet activar els submòduls de Radiculopatia (Thoomes), Mareig Cervicogènic (VOR) i Pauta de crisi.',
    purpose:
      'Genera un lliurable PDF imprimible amb portada institucional ICS, QR al portal oficial i exercicis ajustats a la irritabilitat actual.',
  },
  section_4b: {
    title: '4B · Gestió de càrregues, Semàfor 24–48 h i seguretat',
    badge: 'Autocura guiada',
    whatHow:
      'Mostra pautes de micropauses actives (2–3 min cada 30–45 min), progressió aeròbica ICS, Semàfor 24–48 h (verd/àmbar/vermell), història natural nocebo-free i criteris d’alta SEFID.',
    purpose:
      'Empodera el pacient per autogestionar brots amb el «botó de volum» i reconèixer signes d’alarma que obliguen a reconsultar.',
  },
  vbi_5d3n: {
    title: 'Regla 5D-3N i insuficiència vertebrobasilar (VBI)',
    badge: 'IFOMPT · Alerta vermella',
    whatHow:
      'Dizziness, Diplopia, Dysarthria, Dysphagia, Drop attacks + Nausea, Nystagmus, Numbness facial/perioral (o cefalea occipital sobtada atípica). Test Extensió-Rotació: Sn 0–57%, Sp 67–100%.',
    purpose:
      'El cribratge principal és l’anamnesi. Qualsevol sospita VBI o test positiu contraindica absolutament la manipulació cervical i exigeix derivació urgent.',
  },
  myelopathy: {
    title: 'Mielopatia cervical (1a motoneurona / via llarga)',
    badge: 'Urgències / COT Pref.',
    whatHow:
      'Cerca maldestresa manual fina, parestèsies bilaterals, sensació de caminar sobre cotó, esfínters i signes Hoffman, Babinski, clonus aquíl·lic o Lhermitte.',
    purpose:
      'Aparició/descompensació súbita o esfínters → Urgències. Curs subagut o progressiu → COT / Cirurgia de Raquis Preferent.',
  },
  upper_instability: {
    title: 'Inestabilitat cervical alta C0–C2',
    badge: 'Prevalença ~0,6%',
    whatHow:
      'Valora factors de risc (AR, EA, Down, Marfan, trauma) juntament amb Transverse Ligament Test / Anterior Shear (Sn 65%, Sp 99%), Sharp-Purser i Lateral Shear.',
    purpose:
      'Sharp-Purser i Lateral Shear tenen valor limitat aïllats; interpretar sempre amb la història. Positiu amb risc o gravetat aguda → Urgències.',
  },
  trauma_s134: {
    title: 'Exclusió estricta per traumatisme / fuetada cervical S13.4',
    badge: 'Fora cartera FisioAPiC',
    whatHow:
      'Registra qualsevol traumatisme directe o indirecte (contusió, esquinç, mal gest, accident de trànsit / fuetada cervical) agut o amb seqüela persistent.',
    purpose:
      'Tot S13.4 queda exclòs de la cartera bàsica FisioAPiC i es recondueix a EAP, SR o COT segons gravetat i temps d’evolució.',
  },
  nptf_ap_patterns: {
    title: 'Neck Pain Task Force (I–IV) i Quadres AP (A–D)',
    badge: 'Classificació integrada',
    whatHow:
      'NPTF: I (mínima interferència), II (interferència AVD sense neuro), III (radiculopatia), IV (patologia greu). Quadres AP: A (axial mecànic), B (radicular sense dèficit), C (radiculopatia establerta), D (sensibilització).',
    purpose:
      'Unifica el llenguatge clínic entre EAP, FisioAPiC, SR i AE per orientar intensitat terapèutica i pronòstic.',
  },
  wainner_cluster: {
    title: 'Clúster diagnòstic de Wainner (2003)',
    badge: '3/4 LR+ 6.1 · 4/4 LR+ 30.3',
    whatHow:
      'Combina 4 proves: ULTT1 (medià, Sn 97%/Sp 22%), rotació ipsilateral < 60° (Sn 89%/Sp 49%), distracció (Sn 44%/Sp 90–97%) i Spurling escalonat (Sn 30–50%/Sp 86–93%).',
    purpose:
      'Avís: IC ampli en 4/4 i validació original en entorn hospitalari. Interpretar sempre juntament amb exploració C5–T1 i evitar maniobres agressives en alta irritabilitat.',
  },
  c5_t1_dermatomes: {
    title: 'Variabilitat interindividual en dermatomes C5–T1',
    badge: 'Avís exploratori',
    whatHow:
      'Contrasta miotomes MRC (C5 deltoide, C6 bíceps/ext. canell, C7 tríceps/flex. canell, C8 abductor curt polze, T1 1r interossi) i ROT (C5/C6/C7) amb el mapa sensitiu.',
    purpose:
      'Els mapes dermatomèrics clàssics presenten una alta variabilitat interindividual i només orienten de forma aproximada; prioritzar coherència motora i reflectòria.',
  },
  paindetect: {
    title: 'painDETECT (Freynhagen et al., 2006)',
    badge: 'Rang real -1 a 38',
    whatHow:
      '7 ítems sensorials (0–5 = 0–35) + patró temporal (-1, 0 o +1) + irradiació (0 o +2). Els ítems 1–3 d’intensitat no puntuen. Sn paper 85%, Sp 80%, VPP 83%.',
    purpose:
      'Talls: -1 a 12 (poc probable < 15%), 13–18 (ambigu/incert), 19–38 (probable > 90%). Orienta a component neuropàtic/radicular o sensibilització central.',
  },
  npq_driving_toggle: {
    title: 'Toggle «Condueix?» del qüestionari NPQ',
    badge: 'Divisor /36 vs. /32',
    whatHow:
      'El Northwick Park Neck Pain Questionnaire consta de 9 ítems (0–4). Si el pacient condueix es divideix per 36; si NO condueix s’exclou l’ítem 9 i es divideix per 32.',
    purpose:
      'Talls CIF: 0–24% (.1), 25–39% (.2 baix, assumible a FisioAPiC), 40–49% (.2 alt, frontera: valorar IT/ànim) i ≥ 50% (.3, SR directe).',
  },
  taula3_golden_rule: {
    title: 'Taula 3 CatSalut (6–19 pts) i Regla d’Or',
    badge: '7–10 APiC · 11–19 SR',
    whatHow:
      'Suma 6 dimensions (perícia, perfils, equipament, modalitat, intensitat/hores i format). Ex. de referència: 1+1+1+3+1+1 = 8 pts (baixa complexitat).',
    purpose:
      'Regla d’Or: superar UN sol llindar crític (NPQ ≥ 50%, S13.4, EVA > 6, Barthel < 80, radiculopatia activa, sòl no autònom) força SR encara que la suma sigui ≤ 10.',
  },
  choosing_wisely: {
    title: 'Ús racional d’imatge (Choosing Wisely cervical)',
    badge: 'Sense imatge inicial',
    whatHow:
      'Sense RX/RM rutinària en cervicàlgia atraumàtica sense banderes vermelles. RX opcional si > 3 mesos o sospita degenerativa. RM/TC si red flags, mielopatia o radiculopatia > 6 setm. refractària.',
    purpose:
      'Evita l’efecte nocebo per troballes degeneratives incidentals; l’EMG es reserva per a discordança clínica-imatge o double crush (falsos negatius < 3 setm.).',
  },
  thoomes_do_not_do: {
    title: 'Bloqueig «No Fer» en Radiculopatia (Dr. Erik Thoomes)',
    badge: 'Seguretat i evidència',
    whatHow:
      'Contraindica HVLA cervical, tracció axial mecànica (equivalent a placebo, Colombo 2020) i basar el maneig en kinesiotape o punció seca.',
    purpose:
      'Prioritza posicions de descàrrega, lateral glide contralateral, neurodinàmia sliders (mai tensioners), educació (brases), DNF si dèficit i força progressiva.',
  },
  vor_stop_alert: {
    title: 'Alerta de parada obligatòria en VOR x1 / VOR x2',
    badge: 'Seguretat vestibular',
    whatHow:
      'Progressió gradual: oculomotors cap fix → VOR x1 (1–2 min per pla) → VOR x2 / fons complex / JPE. Ha de provocar mareig lleu recuperable, sense dèficits nous.',
    purpose:
      'Aturar immediatament i consultar si apareix debilitat, adormiment facial/extremitats, diplopia, disàrtria o canvis visuals diferents del mareig habitual.',
  },
  asas_braun: {
    title: 'Criteris inflamatoris axials ASAS / Braun',
    badge: 'Llindar ≥ 3–4/7',
    whatHow:
      'Identifica rigidesa matinal > 30–60 min, dolor nocturn en 2a meitat de la nit, millora amb exercici i resposta ràpida a AINE (≤ 48 h) en < 35–45 anys.',
    purpose:
      'Amb ≥ 3 criteris (o ≥ 2 amb VSG/PCR o HLA-B27+), deriva directament a Reumatologia (OC AD00001).',
  },
  arm_squeeze_davidson: {
    title: 'Arm Squeeze, Davidson i Valsalva',
    badge: 'Proves complementàries',
    whatHow:
      'Arm Squeeze (Gumina 2013): ≥ 3 pts més d’EVA en prémer el terç mitjà del braç vs. espatlla (Sn 96%, Sp 91–100%). Davidson: alleujament amb mà al cap (Sp 75–92%). Valsalva: alta especificitat.',
    purpose:
      'Ajuda a discriminar radiculopatia C5–T1 enfront de patologia d’espatlla (maneguet rotador) quan el dolor braquial proximal se solapa.',
  },
  cal_cp_cie11: {
    title: 'Algoritme CAL-CP CIE-11 (Korwisi et al., 2021)',
    badge: 'Només si > 3 mesos',
    whatHow:
      'Actiu a partir de > 12 setmanes (exclou cefalea/dolor orofacial → ICHD-3/ICOP). Exigeix distress ≥ 3 o interferència ≥ 3 (NRS 0–10) per a MG30.02.',
    purpose:
      'Suggereix MG30.02 (ID 2014134682), MG30.31 espondilosi (ID 1138151236), MG30.50 medul·lar (ID 869493945), MG30.51 perifèric o MG30.20 postraumàtic.',
  },
  traffic_light_24h: {
    title: 'Semàfor de càrrega 24–48 h',
    badge: 'Autoregulació',
    whatHow:
      'Verd: EVA ≤ 3–4/10 durant l’exercici i retorn al basal en ≤ 24 h. Àmbar: molèstia moderada o recuperació lenta. Vermell: brot > 24 h, irradiació distal nova o rigidesa extra.',
    purpose:
      'Guia l’ajustament de dosi en temps real sense alarmisme ni repòs absolut prolongat.',
  },
};

export const CERVICAL_HELP_ES: CervicalHelpMap = {
  section_1a: {
    title: '1A · Perfil, evolución, trauma S13.4 y EVA',
    badge: 'Nivel 1 · Inicial',
    whatHow:
      'Recoge duración en semanas (< 6, 6–12 o > 12), episodios/año, antecedente de traumatismo directo/indirecto (S13.4), localización e intensidad EVA (0–10).',
    purpose:
      'Separa cuadros agudos/subagudos (< 6 sem → EAP) de cervicalgia persistente (> 6 sem → FisioAPiC si baja complejidad) y detecta exclusión inmediata por latigazo S13.4.',
  },
  section_1b: {
    title: '1B · Seguridad Filtro 0 (Banderas rojas, 5D-3N, mielopatía)',
    badge: 'Bloqueo inmediato',
    whatHow:
      'Cribado sistemático de traumatismo de alta energía, infección, oncología, insuficiencia vertebrobasilar (5D-3N), mielopatía cervical e inestabilidad cervical alta C0–C2.',
    purpose:
      'Detiene la prescripción de ejercicios y la manipulación ante sospecha estructural o vascular grave, derivando a Urgencias o COT Preferente.',
  },
  section_1c: {
    title: '1C · AROM cervical (< 60°) y cribado neurológico rápido',
    badge: 'Nivel 1 · Exploración',
    whatHow:
      'Registra rotación cervical ipsilateral activa (alerta < 60°, normal ~80°), fuerza MRC mínima C5–T1 y signos de vía larga (Hoffman, Babinski, clonus, Lhermitte).',
    purpose:
      'Detecta precozmente mielopatía subaguda o déficit motor progresivo (MRC < 4) y alimenta el criterio de rotación < 60° del clúster de Wainner.',
  },
  section_1d: {
    title: '1D · Filtro CIF exprés (< 30 s) para APiC vs. SR',
    badge: 'Idoneidad grupal',
    whatHow:
      'Comprueba autonomía de suelo, Barthel (≥ 80), EQ-5D/EQ-VAS, grupo previo en últimos 12 meses, recaída post-SR y compromiso activo en formato grupal.',
    purpose:
      'Confirma en segundos si el paciente cumple la cartera básica FisioAPiC (9E CONS / FIS01) o requiere Servicio de Rehabilitación (OC AD00001).',
  },
  section_2a: {
    title: '2A · Patrón 24 h, localización, Body Chart y factores',
    badge: 'Nivel 2 · Detalle',
    whatHow:
      'Documenta comportamiento mecánico en 24 h, irritabilidad tisular, localización (axial, escapular, braquial o cefalea cervicogénica) y dibujo en el Body Chart cervical/EESS.',
    purpose:
      'Diferencia dolor axial benigno de dolor irradiado o cefalea cervicogénica y orienta el nivel inicial de carga y frecuencia de ejercicios.',
  },
  section_2b: {
    title: '2B · Clúster de Wainner y pruebas complementarias',
    badge: 'Síndrome radicular',
    whatHow:
      'Agrupa ULTT1 (mediano), rotación ipsilateral < 60°, distracción cervical y Spurling escalonado, junto con Arm Squeeze, Davidson (alivio en abducción) y Valsalva.',
    purpose:
      'Estima la probabilidad clínica de radiculopatía cervical sin recurrir de entrada a RM; evitar Spurling/ULTT agresivos en alta irritabilidad.',
  },
  section_2c: {
    title: '2C · Cribado inflamatorio axial ASAS / Braun',
    badge: '≥ 3–4 → Reuma',
    whatHow:
      'Evalúa 7 ítems: < 35–45 años, inicio insidioso, rigidez matinal > 30–60 min, despertar en 2.ª mitad de la noche, mejora con ejercicio, respuesta a AINE ≤ 48 h y entesitis/psoriasis/EII o HLA-B27+.',
    purpose:
      'Identifica sospecha de espondiloartritis axial precoz para derivar a Reumatología (OC AD00001) en lugar de tratar como cervicalgia mecánica.',
  },
  section_2d: {
    title: '2D · Mapa C5–T1, vía larga y matriz DDx braquial',
    badge: 'Diagnóstico diferencial',
    whatHow:
      'Guía la valoración de miotomas, ROT y sensibilidad C5–T1, signos de 1.ª motoneurona y el contraste rápido con SDT, manguito rotador, túnel carpiano, NIP, cubital, Parsonage-Turner y dolor visceral.',
    purpose:
      'Evita confundir atrapamientos periféricos o patología de hombro/visceral con una radiculopatía cervical (incluyendo posibles cuadros double crush).',
  },
  section_3a: {
    title: '3A · Banderas, painDETECT, NPQ y transversales',
    badge: 'Nivel 3 · Modo Paciente',
    whatHow:
      'Integra banderas amarillas/azules/negras, painDETECT (-1 a 38), cuestionario NPQ (9 ítems, /36 o /32 si no conduce), EQ-5D-5L, Barthel y prueba de suelo.',
    purpose:
      'Cuantifica discapacidad funcional, componente neuropático/nociplástico y barreras psicosociales o laborales (IT / ánimo) que condicionan el destino APiC vs. SR.',
  },
  section_3b: {
    title: '3B · CIM-10, CAL-CP CIE-11 (> 3 meses) y SDM',
    badge: 'Codificación clínica',
    whatHow:
      'Selecciona CIM-10 (M54.2 vs. M50/M54.1/S13.4), activa automáticamente CAL-CP CIE-11 si > 12 sem (excluyendo cefalea/orofacial) y permite pactar un objetivo funcional (SDM).',
    purpose:
      'Garantiza codificación precisa en eCAP (MG30.02, MG30.31, MG30.50/51, MG30.20) y alinea el plan terapéutico con metas significativas para el paciente.',
  },
  section_3c: {
    title: '3C · Matriz funcional CIF explicada (b · s · d · e)',
    badge: 'CatSalut 2022',
    whatHow:
      'Estructura la severidad funcional de 0 a 4 en Funciones (b), Estructuras (s), Actividades (d) y Factores Ambientales (e).',
    purpose:
      'Los calificadores .3 o .4 en Actividades (d) rompen la baja complejidad y justifican la derivación a SR (OC AD00001).',
  },
  section_4a: {
    title: '4A · Prescriptor PDF Canal Salut S02–S07 y submódulos',
    badge: 'Nivel 4 · Plan activo',
    whatHow:
      'Selecciona la sesión progresiva oficial de Canal Salut (S02–S07, RPE 3–4 a 7–8/10) y permite activar los submódulos de Radiculopatía (Thoomes), Mareo Cervicogénico (VOR) y Pauta de crisis.',
    purpose:
      'Genera un entregable PDF imprimible con portada institucional ICS, QR al portal oficial y ejercicios ajustados a la irritabilidad actual.',
  },
  section_4b: {
    title: '4B · Gestión de cargas, Semáforo 24–48 h y seguridad',
    badge: 'Autocuidado guiado',
    whatHow:
      'Muestra pautas de micropausas activas (2–3 min cada 30–45 min), progresión aeróbica ICS, Semáforo 24–48 h (verde/ámbar/rojo), historia natural nocebo-free y criterios de alta SEFID.',
    purpose:
      'Empodera al paciente para autogestionar brotes con el «botón de volumen» y reconocer signos de alarma que obligan a reconsultar.',
  },
  vbi_5d3n: {
    title: 'Regla 5D-3N e insuficiencia vertebrobasilar (VBI)',
    badge: 'IFOMPT · Alerta roja',
    whatHow:
      'Dizziness, Diplopia, Dysarthria, Dysphagia, Drop attacks + Nausea, Nystagmus, Numbness facial/perioral (o cefalea occipital súbita atípica). Test Extensión-Rotación: Sn 0–57%, Sp 67–100%.',
    purpose:
      'El cribado principal es la anamnesis. Cualquier sospecha VBI o test positivo contraindica absolutamente la manipulación cervical y exige derivación urgente.',
  },
  myelopathy: {
    title: 'Mielopatía cervical (1.ª motoneurona / vía larga)',
    badge: 'Urgencias / COT Pref.',
    whatHow:
      'Busca torpeza manual fina, parestesias bilaterales, sensación de caminar sobre algodón, esfínteres y signos Hoffman, Babinski, clonus aquíleo o Lhermitte.',
    purpose:
      'Aparición/descompensación súbita o esfínteres → Urgencias. Curso subagudo o progresivo → COT / Cirugía de Raquis Preferente.',
  },
  upper_instability: {
    title: 'Inestabilidad cervical alta C0–C2',
    badge: 'Prevalencia ~0,6%',
    whatHow:
      'Valora factores de riesgo (AR, EA, Down, Marfan, trauma) junto con Transverse Ligament Test / Anterior Shear (Sn 65%, Sp 99%), Sharp-Purser y Lateral Shear.',
    purpose:
      'Sharp-Purser y Lateral Shear tienen valor limitado aislados; interpretar siempre con la historia. Positivo con riesgo o gravedad aguda → Urgencias.',
  },
  trauma_s134: {
    title: 'Exclusión estricta por traumatismo / latigazo cervical S13.4',
    badge: 'Fuera cartera FisioAPiC',
    whatHow:
      'Registra cualquier traumatismo directo o indirecto (contusión, esguince, mal gesto, accidente de tráfico / latigazo cervical) agudo o con secuela persistente.',
    purpose:
      'Todo S13.4 queda excluido de la cartera básica FisioAPiC y se reconduce a EAP, SR o COT según gravedad y evolución.',
  },
  nptf_ap_patterns: {
    title: 'Neck Pain Task Force (I–IV) y Cuadros AP (A–D)',
    badge: 'Clasificación integrada',
    whatHow:
      'NPTF: I (mínima interferencia), II (interferencia AVD sin neuro), III (radiculopatía), IV (patología grave). Cuadros AP: A (axial mecánico), B (radicular sin déficit), C (radiculopatía establecida), D (sensibilización).',
    purpose:
      'Unifica el lenguaje clínico entre EAP, FisioAPiC, SR y AE para orientar intensidad terapéutica y pronóstico.',
  },
  wainner_cluster: {
    title: 'Clúster diagnóstico de Wainner (2003)',
    badge: '3/4 LR+ 6.1 · 4/4 LR+ 30.3',
    whatHow:
      'Combina 4 pruebas: ULTT1 (mediano, Sn 97%/Sp 22%), rotación ipsilateral < 60° (Sn 89%/Sp 49%), distracción (Sn 44%/Sp 90–97%) y Spurling escalonado (Sn 30–50%/Sp 86–93%).',
    purpose:
      'Aviso: IC amplio en 4/4 y validación original en entorno hospitalario. Interpretar siempre junto a exploración C5–T1 y evitar maniobras agresivas en alta irritabilidad.',
  },
  c5_t1_dermatomes: {
    title: 'Variabilidad interindividual en dermatomas C5–T1',
    badge: 'Aviso exploratorio',
    whatHow:
      'Contrasta miotomas MRC (C5 deltoides, C6 bíceps/ext. muñeca, C7 tríceps/flex. muñeca, C8 abductor corto pulgar, T1 1.er interóseo) y ROT (C5/C6/C7) con el mapa sensitivo.',
    purpose:
      'Los mapas dermatoméricos clásicos presentan alta variabilidad interindividual y solo orientan de forma aproximada; priorizar coherencia motora y refleja.',
  },
  paindetect: {
    title: 'painDETECT (Freynhagen et al., 2006)',
    badge: 'Rango real -1 a 38',
    whatHow:
      '7 ítems sensoriales (0–5 = 0–35) + patrón temporal (-1, 0 o +1) + irradiación (0 o +2). Los ítems 1–3 de intensidad no puntúan. Sn papel 85%, Sp 80%, VPP 83%.',
    purpose:
      'Cortes: -1 a 12 (poco probable < 15%), 13–18 (ambiguo/incierto), 19–38 (probable > 90%). Orienta a componente neuropático/radicular o sensibilización central.',
  },
  npq_driving_toggle: {
    title: 'Toggle «¿Conduce?» del cuestionario NPQ',
    badge: 'Divisor /36 vs. /32',
    whatHow:
      'El Northwick Park Neck Pain Questionnaire consta de 9 ítems (0–4). Si el paciente conduce se divide entre 36; si NO conduce se excluye el ítem 9 y se divide entre 32.',
    purpose:
      'Cortes CIF: 0–24% (.1), 25–39% (.2 bajo, asumible en FisioAPiC), 40–49% (.2 alto, frontera: valorar IT/ánimo) y ≥ 50% (.3, SR directo).',
  },
  taula3_golden_rule: {
    title: 'Taula 3 CatSalut (6–19 pts) y Regla de Oro',
    badge: '7–10 APiC · 11–19 SR',
    whatHow:
      'Suma 6 dimensiones (pericia, perfiles, equipamiento, modalidad, intensidad/horas y formato). Ej. de referencia: 1+1+1+3+1+1 = 8 pts (baja complejidad).',
    purpose:
      'Regla de Oro: superar UN solo umbral crítico (NPQ ≥ 50%, S13.4, EVA > 6, Barthel < 80, radiculopatía activa, suelo no autónomo) fuerza SR aunque la suma sea ≤ 10.',
  },
  choosing_wisely: {
    title: 'Uso racional de imagen (Choosing Wisely cervical)',
    badge: 'Sin imagen inicial',
    whatHow:
      'Sin RX/RM rutinaria en cervicalgia atraumática sin red flags. RX opcional si > 3 meses o sospecha degenerativa. RM/TC si red flags, mielopatía o radiculopatía > 6 sem refractaria.',
    purpose:
      'Evita el efecto nocebo por hallazgos degenerativos incidentales; el EMG se reserva para discordancia clínica-imagen o double crush (falsos negativos < 3 sem).',
  },
  thoomes_do_not_do: {
    title: 'Bloqueo «No Hacer» en Radiculopatía (Dr. Erik Thoomes)',
    badge: 'Seguridad y evidencia',
    whatHow:
      'Contraindica HVLA cervical, tracción axial mecánica (equivalente a placebo, Colombo 2020) y basar el manejo en kinesiotape o punción seca.',
    purpose:
      'Prioriza posiciones de descarga, lateral glide contralateral, neurodinamia sliders (nunca tensioners), educación (brasas), DNF si déficit y fuerza progresiva.',
  },
  vor_stop_alert: {
    title: 'Alerta de parada obligatoria en VOR x1 / VOR x2',
    badge: 'Seguridad vestibular',
    whatHow:
      'Progresión gradual: oculomotores cabeza fija → VOR x1 (1–2 min por plano) → VOR x2 / fondo complejo / JPE. Debe provocar mareo leve recuperable, sin déficits nuevos.',
    purpose:
      'Detener inmediatamente y consultar si aparece debilidad, adormecimiento facial/extremidades, diplopia, disartria o cambios visuales distintos al mareo habitual.',
  },
  asas_braun: {
    title: 'Criterios inflamatorios axiales ASAS / Braun',
    badge: 'Umbral ≥ 3–4/7',
    whatHow:
      'Identifica rigidez matinal > 30–60 min, dolor nocturno en 2.ª mitad de la noche, mejora con ejercicio y respuesta rápida a AINE (≤ 48 h) en < 35–45 años.',
    purpose:
      'Con ≥ 3 criterios (o ≥ 2 con VSG/PCR o HLA-B27+), deriva directamente a Reumatología (OC AD00001).',
  },
  arm_squeeze_davidson: {
    title: 'Arm Squeeze, Davidson y Valsalva',
    badge: 'Pruebas complementarias',
    whatHow:
      'Arm Squeeze (Gumina 2013): ≥ 3 pts más de EVA al presionar el tercio medio del brazo vs. hombro (Sn 96%, Sp 91–100%). Davidson: alivio con mano en la cabeza (Sp 75–92%). Valsalva: alta especificidad.',
    purpose:
      'Ayuda a discriminar radiculopatía C5–T1 frente a patología de hombro (manguito rotador) cuando el dolor braquial proximal se solapa.',
  },
  cal_cp_cie11: {
    title: 'Algoritmo CAL-CP CIE-11 (Korwisi et al., 2021)',
    badge: 'Solo si > 3 meses',
    whatHow:
      'Activo a partir de > 12 semanas (excluye cefalea/dolor orofacial → ICHD-3/ICOP). Exige distress ≥ 3 o interferencia ≥ 3 (NRS 0–10) para MG30.02.',
    purpose:
      'Sugiere MG30.02 (ID 2014134682), MG30.31 espondilosis (ID 1138151236), MG30.50 medular (ID 869493945), MG30.51 periférico o MG30.20 postraumático.',
  },
  traffic_light_24h: {
    title: 'Semáforo de carga 24–48 h',
    badge: 'Autorregulación',
    whatHow:
      'Verde: EVA ≤ 3–4/10 durante el ejercicio y retorno al basal en ≤ 24 h. Ámbar: molestia moderada o recuperación lenta. Rojo: brote > 24 h, irradiación distal nueva o rigidez extra.',
    purpose:
      'Guía el ajuste de dosis en tiempo real sin alarmismo ni reposo absoluto prolongado.',
  },
};

export function getCervicalHelp(key: string, lang: CervicalHelpLang): HelpEntry | undefined {
  const dict = lang === 'ca' ? CERVICAL_HELP_CA : CERVICAL_HELP_ES;
  return (dict as Record<string, HelpEntry>)[key];
}
