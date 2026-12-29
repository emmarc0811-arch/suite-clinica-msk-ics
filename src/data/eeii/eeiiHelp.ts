/* Diccionario bilingüe (CA/ES) de tooltips contextuales `?` para Extremidad Inferior (EEII v1.0.0). */
import type { HelpEntry } from '../../ui/shared/HelpPopover.tsx';

export type EeiiHelpLang = 'ca' | 'es';
export type EeiiHelpKey =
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
  | 'ottawa_rules'
  | 'wells_tvp'
  | 'septic_arthritis'
  | 'sonk_sifk'
  | 'concomitant_joint'
  | 'clarke_warning'
  | 'faddir_rule_out'
  | 'hclk_warning'
  | 'copenhagen_traffic_light'
  | 'womac_cutoffs'
  | 'paindetect'
  | 'bsa_2026'
  | 'choosing_wisely_3_harms'
  | 'taula3_golden_rule'
  | 'traffic_light_24h'
  | 'cal_cp_cie11';

export type EeiiHelpMap = Record<EeiiHelpKey, HelpEntry>;

export const EEII_HELP_CA: EeiiHelpMap = {
  section_1a: {
    title: '1A · Perfil, articulació, RPS i evolució',
    badge: 'Nivell 1 · Inicial',
    whatHow:
      'Recull edat, articulació principal (Genoll | Maluc) + interruptor de dolor concomitant, pregunta RPS (Health Seeking Question), mecanisme traumàtic, durada (setmanes), episodis/any i EVA basal (0–10).',
    purpose:
      'Defineix el flux exploratori actiu (sense sobrecarregar la consulta), detecta quadres aguts (< 6 setm. → EAP PEACE & LOVE) i guia la sospita clínica inicial (p. ex. ≥ 45 anys per a NICE OA).',
  },
  section_1b: {
    title: '1B · Seguretat Filtre 0 i exclusions FisioAPiC',
    badge: 'Bloqueig immediat',
    whatHow:
      'Cribratge d’artritis sèptica, Ottawa Knee Rules, TVP/isquèmia (Wells), SONK/SIFK/fractura d’estrès, neoplàsia, cauda equina i exclusions de cartera (trauma, vessament actiu, bloqueig meniscal, Z96.64/65, bursitis aguda, artropatia inflamatòria).',
    purpose:
      'Atura l’exercici no supervisat i redirigeix immediatament a Urgències, COT Preferent/Ordinària, Reumatologia o SR abans de puntuar WOMAC o prescriure càrrega.',
  },
  section_1c: {
    title: '1C · Capa 1 ràpida (marxa, rang, vessament i creuat)',
    badge: 'Layering Concept',
    whatHow:
      'Valora força MRC mínima, flexió de genoll (< 90°) / maluc (< 95°), dèficit d’extensió, inestabilitat, Trendelenburg franc, dolor anterior de genoll o posterior de maluc (per activar cribratge creuat) i WBLT / sweep test.',
    purpose:
      'Permet detectar en segons pèrdues funcionals que trenquen baixa complexitat (MRC ≤ 4, genoll < 90°, maluc < 95°, Trendelenburg) i evita contaminar l’exploració amb provocació primerenca.',
  },
  section_1d: {
    title: '1D · Filtre CIF exprés (< 30 s) — APiC vs. SR',
    badge: 'Idoneïtat grupal',
    whatHow:
      'Comprova prova de sòl autònoma, Barthel (≥ 80), compromís grupal, no mateix grup < 12 mesos, fracàs FisioAPiC o recaiguda ≥ 3 m post-SR, i vista ràpida de WOMAC (≤ 35 vs. 36–47 vs. ≥ 48).',
    purpose:
      'Decideix ràpidament si el pacient encaixa a FisioAPiC (9E CONS / FIS01) o necessita Servei de Rehabilitació (OC AD00001).',
  },
  section_2a: {
    title: '2A · Patró 24 h, Body Chart EEII i factors',
    badge: 'Nivell 2 · Detall',
    whatHow:
      'Registra rigidesa matinal (≤ 30 vs. > 45–60 min), dolor amb activitat o nocturn, crepitació, Body Chart EEII interactiu (anterior/posterior) i factors/mites («os amb os», desgast per exercici).',
    purpose:
      'Distingeix patró mecànic/degeneratiu (NICE NG226) d’inflamatori (> 45–60 min) i documenta visualment el mapa de dolor per discriminar genoll, maluc i dolor lumbar referit.',
  },
  section_2b: {
    title: '2B · Clústers de Genoll (OA, DFP, TR, Menisc, Llig.)',
    badge: 'Badges d’evidència',
    whatHow:
      'Integra NICE NG226 / Modificat, Clúster de Décary (LR+ 13.6), Squat/Herrington/AKPP (amb avís vermell Clarke), Royal London/SLDS/Hoefus, Moving Patellar Apprehension, Lowery/Thessaly i Kastelein/LCP/SBIT.',
    purpose:
      'Prioritza clústers validats enfront de maniobres aïllades limitades (Clarke, Thessaly, Finochietto, Lever Sign sesgat) i orienta la sub-regla terapèutica.',
  },
  section_2c: {
    title: '2C · Clústers de Maluc, Engonal i Posterior',
    badge: 'Badges d’evidència',
    whatHow:
      'Avalua coxartrosi capsular, Warwick FAI (FADDIR només descarta, FPAW), Beighton + HEER/AB-HEER, GTPS (rellotge Falvey, SLS 30 s, ADD/ADD-R), Doha / Copenhagen Squeeze, isquiosural proximal, avís HCLK i Fulcrum Test.',
    purpose:
      'Evita sobrediagnosticar FAI amb un FADDIR aïllat (Sp 5%) o síndrome glútea profunda amb HCLK qüestionable, i destaca proves d’alta especificitat (ADD-R Sp 93.3%).',
  },
  section_2d: {
    title: '2D · Cribratge inflamatori ASAS, creuat i DDx',
    badge: 'Diferencial EEII',
    whatHow:
      'Criteris ASAS (0–5), VSG/PCR, HLA-B27+, artritis microcristal·lina/autoimmune, activació automàtica de cribratge creuat (maluc en genoll anterior; lumbar/Laslett en maluc posterior) i diagnòstic diferencial.',
    purpose:
      'Deriva sospites inflamatòries a Reumatologia (OC AD00001) i impedeix passar per alt dolor referit entre maluc, genoll i columna lumbar.',
  },
  section_3a: {
    title: '3A · Banderes, painDETECT, WOMAC (0–96) i opcionals',
    badge: 'Nivell 3 · Mode Pacient',
    whatHow:
      'Inclou banderes grogues/mites i roses, painDETECT (-1..38), Mode Pacient WOMAC de 24 ítems (Dolor 5 + Rigidesa 2 + Funció 17), EQ-5D-5L, Barthel i camps opcionals (AKPS, KOOS, HOOS, Core Set OARSI, PSFS, TSK-11, PSEQ).',
    purpose:
      'Calcula el barem oficial FisioAPiC (WOMAC ≤ 23 / 24–35 / 36–47 / ≥ 48), detecta dolor neuropàtic/sensibilització i quantifica evolució amb MCID.',
  },
  section_3b: {
    title: '3B · CIM-10, CIE-11 CAL-CP (> 3 m) i SDM',
    badge: 'Codificació clínica',
    whatHow:
      'Selecciona CIM-10 (M17/M16/M22/M70.6 compatibles vs. M23.2/M76.5/M76.3/Z96.64–65 fora APiC), activa CAL-CP CIE-11 (> 12 setm.) + Budapest (SDCR 8D8A.0) i registra l’objectiu funcional pactat (SDM).',
    purpose:
      'Assegura codificació precisa a eCAP (MG30.31 artrosi 1613844891, MG30.02 413174579, MG30.20/21, MG30.30) i centra la rehabilitació en fites del pacient.',
  },
  section_3c: {
    title: '3C · Matriu Funcional CIF Explicada (b · s · d · e)',
    badge: 'CatSalut 2022',
    whatHow:
      'Desplega Funcions (b), Estructures (s), Activitats (d) i Factors Ambientals (e) amb botó d’autosuggerència des de l’anamnesi i WOMAC.',
    purpose:
      'Qualsevol Activitat d en grau .3 (greu) o .4 (complet) trenca la baixa complexitat i justifica la derivació a SR (OC AD00001).',
  },
  section_4a: {
    title: '4A · Taula 3 (6–19), Prescriptor PDF S02–S07 i fenotips',
    badge: 'Nivell 4 · Pla actiu',
    whatHow:
      'Calcula Taula 3 CatSalut, genera portada ICS + PDF oficial Canal Salut (prefix singular exercici-extremitat-inferior-S02..S07-2025.pdf + QR) i desplega sub-regles per fenotip (OA GLA:D/OARSI/PEAK, DFP JOSPT, TR PTLE, LMD ESSKA, GTPS, FAI EPIC).',
    purpose:
      'Entrega al pacient una pauta personalitzada coherent amb la irritabilitat i la fase biològica (sem 1–3, 4–8, 9–12).',
  },
  section_4b: {
    title: '4B · Choosing Wisely (3 danys), BSA 2026 i Semàfor',
    badge: 'Seguretat i alta',
    whatHow:
      'Mostra l’alerta Choosing Wisely amb els 3 danys de la imatge inapropiada, el checklist BSA 2026 previ a COT maluc, el Semàfor 24–48 h, consells PEACE & LOVE, història natural nocebo-free, criteris SEFID i xarxa de seguretat.',
    purpose:
      'Evita proves innecessàries i artroscòpies en OA/LMD sense bloqueig, garanteix una derivació completa a COT maluc i reforça l’autogestió segura.',
  },
  ottawa_rules: {
    title: 'Regles d’Ottawa de Genoll (Fractura aguda)',
    badge: 'Sn ~98–100% · Urgències',
    whatHow:
      'Davant traumatisme/caiguda: edat ≥ 55 anys, dolor aïllat a la ròtula, dolor al cap del peroné, incapacitat de flexionar a 90° o incapacitat de fer 4 passos.',
    purpose:
      'Un sol criteri positiu després de trauma indica RX urgent per descartar fractura i bloqueja la càrrega no supervisada.',
  },
  wells_tvp: {
    title: 'Cribratge Vascular TVP (Wells) i Isquèmia',
    badge: 'Urgències IMMEDIATA',
    whatHow:
      'Edema unilateral de panxell (> 3 cm), calor, eritema, dolor gemel·lar profund, immobilització/viatge/cirurgia/neoplàsia, fredor distal o absència de polsos.',
    purpose:
      'Descarta trombosi venosa profunda o isquèmia arterial aguda abans de qualsevol teràpia manual o exercici.',
  },
  septic_arthritis: {
    title: 'Artritis sèptica / Infecció articular',
    badge: 'Emergència · Urgències',
    whatHow:
      'Calor intens, eritema, vessament agut tens, febre (> 38 °C), calfreds, incapacitat total de càrrega/flexió, immunosupressió o infiltració/cirurgia recent.',
    purpose:
      'Exigeix derivació hospitalària immediata per descartar infecció articular destructiva.',
  },
  sonk_sifk: {
    title: 'SONK / SIFK / Necrosi avascular / Fractura d’estrès',
    badge: 'COT Preferent · RM',
    whatHow:
      'Dolor medial sobtat intens (> 55–60 anys, osteoporosi, corticoides) o dolor inguinal/rama isquiàtica persistent (corredors/metabòlic) desproporcionat en repòs o de nit.',
    purpose:
      'Justifica RM preferent i descàrrega protegida per evitar col·lapse subcondral o fractura completa.',
  },
  concomitant_joint: {
    title: 'Dolor concomitant (Genoll + Maluc)',
    badge: 'Mode mixt / creuat',
    whatHow:
      'Activar aquest interruptor només quan coexisteixin símptomes en ambdues articulacions (o sospita de dolor referit). Manté la pantalla inicial neta per a casos aïllats.',
    purpose:
      'Activa automàticament el cribratge creuat (maluc en genoll anterior i lumbar/Laslett en maluc posterior) i mostra ambdós clústers a Nivell 2.',
  },
  clarke_warning: {
    title: 'Avís vermell: Signe de Clarke (Patellar Grind)',
    badge: 'Desaconsellat aïllat',
    whatHow:
      'Compressió retropatel·lar mentre es demana contracció del quàdriceps. Sn 28–48%, Sp 67–75%, LR+ ~1.5.',
    purpose:
      'Alta taxa de falsos positius fins i tot en sans. NO utilitzar-lo aïllat per diagnosticar DFP; prioritzar Squat, Step-down i Herrington.',
  },
  faddir_rule_out: {
    title: 'FADDIR en FAI (Warwick 2016)',
    badge: 'Sn 99% · Sp 5%',
    whatHow:
      'Flexió, adducció i rotació interna passiva de maluc (Reiman 2015). El diagnòstic de FAI exigeix la tríada completa: símptomes (signe en C) + signes + imatge.',
    purpose:
      'Per la seva especificitat del 5%, un FADDIR positiu NO confirma FAI; la seva utilitat real és descartar patologia intraarticular si és negatiu.',
  },
  hclk_warning: {
    title: 'Avís: Test HCLK (Síndrome glútea profunda)',
    badge: 'Evidència qüestionable',
    whatHow:
      'Heel-Contralateral Knee maneuver reporta Sn 100% / Sp 60%, però sense gold standard clar.',
    purpose:
      'Tractar sempre com a diagnòstic d’exclusió després de descartar origen lumbar (L4–S1) i sacroilíac (Laslett); combinar amb Slump.',
  },
  copenhagen_traffic_light: {
    title: 'Copenhagen Squeeze Test (Thorborg)',
    badge: 'Semàfor 0–2 / 3–5 / > 6',
    whatHow:
      'Compressió isomètrica bilateral d’aductors amb malucs i genolls en flexió/extensió puntuant EVA 0–10.',
    purpose:
      '0–2 verd (continuar càrrega), 3–5 àmbar (ajustar intensitat i monitorar 24 h), > 6 vermell (reduir càrrega / valorar).',
  },
  womac_cutoffs: {
    title: 'WOMAC brut (0–96) — Punts de tall FisioAPiC',
    badge: '24 ítems · Oficial',
    whatHow:
      'Suma Dolor (5 ítems: 0–20) + Rigidesa (2: 0–8) + Funció (17: 0–68). Percentatge = (brut / 96) × 100.',
    purpose:
      '0–23 (.1) i 24–35 (.2 baix): FisioAPiC. 36–47 (.2 alt): zona de tall SR. ≥ 48 (.3 greu): exclusió directa APiC → SR / valorar COT.',
  },
  paindetect: {
    title: 'painDETECT (Freynhagen et al., 2006)',
    badge: 'Rang real -1 a 38',
    whatHow:
      '7 ítems sensorials (0–5 = 0–35) + evolució (-1, 0 o +1) + irradiació (0 o +2). Els ítems 1–3 d’intensitat no puntuen. Sn paper 85%, Sp 80%, VPP 83%.',
    purpose:
      'Talls: -1 a 12 (< 15% poc probable), 13–18 (ambigu), 19–38 (> 90% probable neuropàtic/sensibilització).',
  },
  bsa_2026: {
    title: 'Protocol BSA 2026 previ a COT maluc (OC AD00001)',
    badge: 'Requisit obligatori',
    whatHow:
      'Comprova 3 elements abans de derivar coxartrosi/patologia de maluc a COT: RX pelvis en càrrega + RX axial de maluc + maneig farmacològic i rehabilitador previ.',
    purpose:
      'Evita retards o retorns administratius de la derivació i garanteix un estudi conservador i radiològic complet.',
  },
  choosing_wisely_3_harms: {
    title: 'Choosing Wisely — Els 3 danys de la imatge inapropiada',
    badge: 'Evitar RX/RM rutinària',
    whatHow:
      'No demanar RX ni RM inicial en OA típica (NICE), DFP ni dolor atraumàtic sense red flags.',
    purpose:
      'Preveu: (1) medicalització i efecte nocebo per troballes incidentals, (2) cascada diagnòstica i artroscòpies innecessàries, (3) costos i retard del tractament actiu.',
  },
  taula3_golden_rule: {
    title: 'Taula 3 CatSalut (6–19 pts) i Regla d’Or',
    badge: '7–10 APiC · 11–19 SR',
    whatHow:
      'Suma 6 dimensions (perícia, perfils, equipament, modalitat, intensitat i format). Exemple de referència: 1+1+1+3+1+1 = 8 pts.',
    purpose:
      'Regla d’Or: superar UN sol criteri crític (WOMAC ≥ 36, MRC ≤ 4, genoll < 90°, maluc < 95°, Trendelenburg, Z96.64/65, sòl no autònom, Barthel < 80) força SR.',
  },
  traffic_light_24h: {
    title: 'Semàfor de càrrega 24–48 h',
    badge: 'Autoregulació',
    whatHow:
      'Verd: EVA ≤ 3–4/10 i retorn al basal en ≤ 24 h. Àmbar: recuperació lenta o molèstia moderada. Vermell: brot > 24 h, vessament o rigidesa matinal extra.',
    purpose:
      'Permet dosificar la càrrega sense por al moviment ni sobreprotecció prolongada.',
  },
  cal_cp_cie11: {
    title: 'Algoritme CAL-CP CIE-11 (Korwisi et al., 2021)',
    badge: 'Només si > 3 mesos',
    whatHow:
      'S’activa a partir de > 12 setmanes. Per a MG30.02 exigeix distress ≥ 3 o interferència ≥ 3 (NRS 0–10). Inclou Budapest per a SDCR (8D8A.0).',
    purpose:
      'Documenta MG30.31 artrosi (1613844891), MG30.02 primari (413174579), MG30.30 inflamatori, MG30.20/21 posttraum./postquir. i 8D8A.0.',
  },
};

export const EEII_HELP_ES: EeiiHelpMap = {
  section_1a: {
    title: '1A · Perfil, articulación, RPS y evolución',
    badge: 'Nivel 1 · Inicial',
    whatHow:
      'Recoge edad, articulación principal (Rodilla | Cadera) + interruptor de dolor concomitante, pregunta RPS (Health Seeking Question), mecanismo traumático, duración (semanas), episodios/año y EVA basal (0–10).',
    purpose:
      'Define el flujo exploratorio activo (sin sobrecargar la consulta), detecta cuadros agudos (< 6 sem → EAP PEACE & LOVE) y guía la sospecha clínica inicial (p. ej. ≥ 45 años para NICE OA).',
  },
  section_1b: {
    title: '1B · Seguridad Filtro 0 y exclusiones FisioAPiC',
    badge: 'Bloqueo inmediato',
    whatHow:
      'Cribado de artritis séptica, Ottawa Knee Rules, TVP/isquemia (Wells), SONK/SIFK/fractura de estrés, neoplasia, cauda equina y exclusiones de cartera (trauma, derrame activo, bloqueo meniscal, Z96.64/65, bursitis aguda, artropatía inflamatoria).',
    purpose:
      'Detiene el ejercicio no supervisado y redirige inmediatamente a Urgencias, COT Preferente/Ordinaria, Reumatología o SR antes de puntuar WOMAC o prescribir carga.',
  },
  section_1c: {
    title: '1C · Capa 1 rápida (marcha, rango, derrame y cruzado)',
    badge: 'Layering Concept',
    whatHow:
      'Valora fuerza MRC mínima, flexión de rodilla (< 90°) / cadera (< 95°), déficit de extensión, inestabilidad, Trendelenburg franco, dolor anterior de rodilla o posterior de cadera (para activar cribado cruzado) y WBLT / sweep test.',
    purpose:
      'Permite detectar en segundos pérdidas funcionales que rompen baja complejidad (MRC ≤ 4, rodilla < 90°, cadera < 95°, Trendelenburg) y evita contaminar la exploración con provocación temprana.',
  },
  section_1d: {
    title: '1D · Filtro CIF exprés (< 30 s) — APiC vs. SR',
    badge: 'Idoneidad grupal',
    whatHow:
      'Comprueba prueba de suelo autónoma, Barthel (≥ 80), compromiso grupal, no mismo grupo < 12 meses, fracaso FisioAPiC o recaída ≥ 3 m post-SR, y vista rápida de WOMAC (≤ 35 vs. 36–47 vs. ≥ 48).',
    purpose:
      'Decide rápidamente si el paciente encaja en FisioAPiC (9E CONS / FIS01) o necesita Servicio de Rehabilitación (OC AD00001).',
  },
  section_2a: {
    title: '2A · Patrón 24 h, Body Chart EEII y factores',
    badge: 'Nivel 2 · Detalle',
    whatHow:
      'Registra rigidez matinal (≤ 30 vs. > 45–60 min), dolor con actividad o nocturno, crepitación, Body Chart EEII interactivo (anterior/posterior) y factores/mitos («hueso con hueso», desgaste por ejercicio).',
    purpose:
      'Distingue patrón mecánico/degenerativo (NICE NG226) de inflamatorio (> 45–60 min) y documenta visualmente el mapa de dolor para discriminar rodilla, cadera y dolor lumbar referido.',
  },
  section_2b: {
    title: '2B · Clústeres de Rodilla (OA, DFP, TR, Menisco, Lig.)',
    badge: 'Badges de evidencia',
    whatHow:
      'Integra NICE NG226 / Modificado, Clúster de Décary (LR+ 13.6), Squat/Herrington/AKPP (con aviso rojo Clarke), Royal London/SLDS/Hoefus, Moving Patellar Apprehension, Lowery/Thessaly y Kastelein/LCP/SBIT.',
    purpose:
      'Prioriza clústeres validados frente a maniobras aisladas limitadas (Clarke, Thessaly, Finochietto, Lever Sign sesgado) y orienta la sub-regla terapéutica.',
  },
  section_2c: {
    title: '2C · Clústeres de Cadera, Ingle y Posterior',
    badge: 'Badges de evidencia',
    whatHow:
      'Evalúa coxartrosis capsular, Warwick FAI (FADDIR solo descarta, FPAW), Beighton + HEER/AB-HEER, GTPS (reloj Falvey, SLS 30 s, ADD/ADD-R), Doha / Copenhagen Squeeze, isquiosural proximal, aviso HCLK y Fulcrum Test.',
    purpose:
      'Evita sobrediagnosticar FAI con un FADDIR aislado (Sp 5%) o síndrome glúteo profundo con HCLK cuestionable, y destaca pruebas de alta especificidad (ADD-R Sp 93.3%).',
  },
  section_2d: {
    title: '2D · Cribado inflamatorio ASAS, cruzado y DDx',
    badge: 'Diferencial EEII',
    whatHow:
      'Criterios ASAS (0–5), VSG/PCR, HLA-B27+, artritis microcristalina/autoinmune, activación automática de cribado cruzado (cadera en rodilla anterior; lumbar/Laslett en cadera posterior) y diagnóstico diferencial.',
    purpose:
      'Deriva sospechas inflamatorias a Reumatología (OC AD00001) e impide pasar por alto dolor referido entre cadera, rodilla y columna lumbar.',
  },
  section_3a: {
    title: '3A · Banderas, painDETECT, WOMAC (0–96) y opcionales',
    badge: 'Nivel 3 · Modo Paciente',
    whatHow:
      'Incluye banderas amarillas/mitos y rosas, painDETECT (-1..38), Modo Paciente WOMAC de 24 ítems (Dolor 5 + Rigidez 2 + Función 17), EQ-5D-5L, Barthel y campos opcionales (AKPS, KOOS, HOOS, Core Set OARSI, PSFS, TSK-11, PSEQ).',
    purpose:
      'Calcula el baremo oficial FisioAPiC (WOMAC ≤ 23 / 24–35 / 36–47 / ≥ 48), detecta dolor neuropático/sensibilización y cuantifica evolución con MCID.',
  },
  section_3b: {
    title: '3B · CIM-10, CIE-11 CAL-CP (> 3 m) y SDM',
    badge: 'Codificación clínica',
    whatHow:
      'Selecciona CIM-10 (M17/M16/M22/M70.6 compatibles vs. M23.2/M76.5/M76.3/Z96.64–65 fuera APiC), activa CAL-CP CIE-11 (> 12 sem) + Budapest (SDCR 8D8A.0) y registra el objetivo funcional pactado (SDM).',
    purpose:
      'Asegura codificación precisa en eCAP (MG30.31 artrosis 1613844891, MG30.02 413174579, MG30.20/21, MG30.30) y centra la rehabilitación en metas del paciente.',
  },
  section_3c: {
    title: '3C · Matriz Funcional CIF Explicada (b · s · d · e)',
    badge: 'CatSalut 2022',
    whatHow:
      'Despliega Funciones (b), Estructuras (s), Actividades (d) y Factores Ambientales (e) con botón de autosugerencia desde la anamnesis y WOMAC.',
    purpose:
      'Cualquier Actividad d en grado .3 (grave) o .4 (completo) rompe la baja complejidad y justifica la derivación a SR (OC AD00001).',
  },
  section_4a: {
    title: '4A · Tabla 3 (6–19), Prescriptor PDF S02–S07 y fenotipos',
    badge: 'Nivel 4 · Plan activo',
    whatHow:
      'Calcula Tabla 3 CatSalut, genera portada ICS + PDF oficial Canal Salut (prefijo singular exercici-extremitat-inferior-S02..S07-2025.pdf + QR) y despliega sub-reglas por fenotipo (OA GLA:D/OARSI/PEAK, DFP JOSPT, TR PTLE, LMD ESSKA, GTPS, FAI EPIC).',
    purpose:
      'Entrega al paciente una pauta personalizada coherente con la irritabilidad y la fase biológica (sem 1–3, 4–8, 9–12).',
  },
  section_4b: {
    title: '4B · Choosing Wisely (3 daños), BSA 2026 y Semáforo',
    badge: 'Seguridad y alta',
    whatHow:
      'Muestra la alerta Choosing Wisely con los 3 daños de la imagen inapropiada, el checklist BSA 2026 previo a COT cadera, el Semáforo 24–48 h, consejos PEACE & LOVE, historia natural nocebo-free, criterios SEFID y red de seguridad.',
    purpose:
      'Evita pruebas innecesarias y artroscopias en OA/LMD sin bloqueo, garantiza una derivación completa a COT cadera y refuerza la autogestión segura.',
  },
  ottawa_rules: {
    title: 'Reglas de Ottawa de Rodilla (Fractura aguda)',
    badge: 'Sn ~98–100% · Urgencias',
    whatHow:
      'Ante traumatismo/caída: edad ≥ 55 años, dolor aislado en rótula, dolor en cabeza del peroné, incapacidad de flexionar a 90° o incapacidad de dar 4 pasos.',
    purpose:
      'Un solo criterio positivo tras trauma indica RX urgente para descartar fractura y bloquea la carga no supervisada.',
  },
  wells_tvp: {
    title: 'Cribado Vascular TVP (Wells) e Isquemia',
    badge: 'Urgencias INMEDIATA',
    whatHow:
      'Edema unilateral de pantorrilla (> 3 cm), calor, eritema, dolor gemelar profundo, inmovilización/viaje/cirugía/neoplasia, frialdad distal o ausencia de pulsos.',
    purpose:
      'Descarta trombosis venosa profunda o isquemia arterial aguda antes de cualquier terapia manual o ejercicio.',
  },
  septic_arthritis: {
    title: 'Artritis séptica / Infección articular',
    badge: 'Emergencia · Urgencias',
    whatHow:
      'Calor intenso, eritema, derrame agudo tenso, fiebre (> 38 °C), escalofríos, incapacidad total de carga/flexión, inmunosupresión o infiltración/cirugía reciente.',
    purpose:
      'Exige derivación hospitalaria inmediata para descartar infección articular destructiva.',
  },
  sonk_sifk: {
    title: 'SONK / SIFK / Necrosis avascular / Fractura de estrés',
    badge: 'COT Preferente · RM',
    whatHow:
      'Dolor medial súbito intenso (> 55–60 años, osteoporosis, corticoides) o dolor inguinal/rama isquiática persistente (corredores/metabólico) desproporcionado en reposo o nocturno.',
    purpose:
      'Justifica RM preferente y descarga protegida para evitar colapso subcondral o fractura completa.',
  },
  concomitant_joint: {
    title: 'Dolor concomitante (Rodilla + Cadera)',
    badge: 'Modo mixto / cruzado',
    whatHow:
      'Activar este interruptor solo cuando coexistan síntomas en ambas articulaciones (o sospecha de dolor referido). Mantiene la pantalla inicial limpia para casos aislados.',
    purpose:
      'Activa automáticamente el cribado cruzado (cadera en rodilla anterior y lumbar/Laslett en cadera posterior) y muestra ambos clústeres en Nivel 2.',
  },
  clarke_warning: {
    title: 'Aviso rojo: Signo de Clarke (Patellar Grind)',
    badge: 'Desaconsejado aislado',
    whatHow:
      'Compresión retropatelar mientras se pide contracción del cuádriceps. Sn 28–48%, Sp 67–75%, LR+ ~1.5.',
    purpose:
      'Alta tasa de falsos positivos incluso en sanos. NO usarlo aislado para diagnosticar DFP; priorizar Squat, Step-down y Herrington.',
  },
  faddir_rule_out: {
    title: 'FADDIR en FAI (Warwick 2016)',
    badge: 'Sn 99% · Sp 5%',
    whatHow:
      'Flexión, aducción y rotación interna pasiva de cadera (Reiman 2015). El diagnóstico de FAI exige la tríada completa: síntomas (signo en C) + signos + imagen.',
    purpose:
      'Por su especificidad del 5%, un FADDIR positivo NO confirma FAI; su utilidad real es descartar patología intraarticular si es negativo.',
  },
  hclk_warning: {
    title: 'Aviso: Test HCLK (Síndrome glúteo profundo)',
    badge: 'Evidencia cuestionable',
    whatHow:
      'Heel-Contralateral Knee maneuver reporta Sn 100% / Sp 60%, pero sin gold standard claro.',
    purpose:
      'Tratar siempre como diagnóstico de exclusión tras descartar origen lumbar (L4–S1) y sacroilíaco (Laslett); combinar con Slump.',
  },
  copenhagen_traffic_light: {
    title: 'Copenhagen Squeeze Test (Thorborg)',
    badge: 'Semáforo 0–2 / 3–5 / > 6',
    whatHow:
      'Compresión isométrica bilateral de aductores con caderas y rodillas en flexión/extensión puntuando EVA 0–10.',
    purpose:
      '0–2 verde (continuar carga), 3–5 ámbar (ajustar intensidad y monitorizar 24 h), > 6 rojo (reducir carga / valorar).',
  },
  womac_cutoffs: {
    title: 'WOMAC bruto (0–96) — Puntos de corte FisioAPiC',
    badge: '24 ítems · Oficial',
    whatHow:
      'Suma Dolor (5 ítems: 0–20) + Rigidez (2: 0–8) + Función (17: 0–68). Porcentaje = (bruto / 96) × 100.',
    purpose:
      '0–23 (.1) y 24–35 (.2 bajo): FisioAPiC. 36–47 (.2 alto): zona de corte SR. ≥ 48 (.3 grave): exclusión directa APiC → SR / valorar COT.',
  },
  paindetect: {
    title: 'painDETECT (Freynhagen et al., 2006)',
    badge: 'Rango real -1 a 38',
    whatHow:
      '7 ítems sensoriales (0–5 = 0–35) + evolución (-1, 0 o +1) + irradiación (0 o +2). Los ítems 1–3 de intensidad no puntúan. Sn papel 85%, Sp 80%, VPP 83%.',
    purpose:
      'Cortes: -1 a 12 (< 15% poco probable), 13–18 (ambiguo), 19–38 (> 90% probable neuropático/sensibilización).',
  },
  bsa_2026: {
    title: 'Protocolo BSA 2026 previo a COT cadera (OC AD00001)',
    badge: 'Requisito obligatorio',
    whatHow:
      'Comprueba 3 elementos antes de derivar coxartrosis/patología de cadera a COT: RX pelvis en carga + RX axial de cadera + manejo farmacológico y rehabilitador previo.',
    purpose:
      'Evita retrasos o devoluciones administrativas de la derivación y garantiza un estudio conservador y radiológico completo.',
  },
  choosing_wisely_3_harms: {
    title: 'Choosing Wisely — Los 3 daños de la imagen inapropiada',
    badge: 'Evitar RX/RM rutinaria',
    whatHow:
      'No pedir RX ni RM inicial en OA típica (NICE), DFP ni dolor atraumático sin red flags.',
    purpose:
      'Previene: (1) medicalización y efecto nocebo por hallazgos incidentales, (2) cascada diagnóstica y artroscopias innecesarias, (3) costes y retraso del tratamiento activo.',
  },
  taula3_golden_rule: {
    title: 'Tabla 3 CatSalut (6–19 pts) y Regla de Oro',
    badge: '7–10 APiC · 11–19 SR',
    whatHow:
      'Suma 6 dimensiones (pericia, perfiles, equipamiento, modalidad, intensidad y formato). Ejemplo de referencia: 1+1+1+3+1+1 = 8 pts.',
    purpose:
      'Regla de Oro: superar UN solo criterio crítico (WOMAC ≥ 36, MRC ≤ 4, rodilla < 90°, cadera < 95°, Trendelenburg, Z96.64/65, suelo no autónomo, Barthel < 80) fuerza SR.',
  },
  traffic_light_24h: {
    title: 'Semáforo de carga 24–48 h',
    badge: 'Autorregulación',
    whatHow:
      'Verde: EVA ≤ 3–4/10 y retorno al basal en ≤ 24 h. Ámbar: recuperación lenta o molestia moderada. Rojo: brote > 24 h, derrame o rigidez matinal extra.',
    purpose:
      'Permite dosificar la carga sin miedo al movimiento ni sobreprotección prolongada.',
  },
  cal_cp_cie11: {
    title: 'Algoritmo CAL-CP CIE-11 (Korwisi et al., 2021)',
    badge: 'Solo si > 3 meses',
    whatHow:
      'Se activa a partir de > 12 semanas. Para MG30.02 exige distress ≥ 3 o interferencia ≥ 3 (NRS 0–10). Incluye Budapest para SDCR (8D8A.0).',
    purpose:
      'Documenta MG30.31 artrosis (1613844891), MG30.02 primario (413174579), MG30.30 inflamatorio, MG30.20/21 postraum./postquir. y 8D8A.0.',
  },
};

export function getEeiiHelp(key: string, lang: EeiiHelpLang): HelpEntry | undefined {
  const dict = lang === 'ca' ? EEII_HELP_CA : EEII_HELP_ES;
  return (dict as Record<string, HelpEntry>)[key];
}
