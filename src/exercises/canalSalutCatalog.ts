// @ts-nocheck
/* Catálogo unificado de URLs de PDFs oficiales Canal Salut (GitHub Raw) y metadatos remotos. */

export const yn=`https://raw.githubusercontent.com/emmarc0811-arch/cribado-lumbar-db/main/data/`;

export const bn=[yn];

export let xn=null;

export let Sn=yn;

export function Cn(){return xn||(xn=(async()=>{for(let e of bn)try{let t=await fetch(`${e}manifest.json?t=${Date.now()}`,{cache:`no-store`});if(!t.ok)continue;let n=await t.json();if(n?.schema_format!==`ics-msk-modular-v2`||!n.shared||!n.pathologies)continue;return Sn=e,n}catch{}return null})(),xn)}

export async function wn(e){let t=e.replace(/^\/+/,``),n=`${Sn}${t}?t=${Date.now()}`,r=await fetch(n,{cache:`no-store`});if(!r.ok)throw Error(`HTTP ${r.status} al cargar ${t} desde GitHub Raw`);return await r.json()}

export const Vn=`https://canalsalut.gencat.cat/fisioapic-lumbar`;

export const Hn={CS_S2_INICIAL_1:`https://raw.githubusercontent.com/emmarc0811-arch/suite-clinica-msk-ics/main/archivos%20pdf/exercicis-columna-lumbar-S1.pdf`,CS_S3_INICIAL_2:`https://raw.githubusercontent.com/emmarc0811-arch/suite-clinica-msk-ics/main/archivos%20pdf/exercicis-columna-lumbar-S2.pdf`,CS_S4_INTERMEDI_1:`https://raw.githubusercontent.com/emmarc0811-arch/suite-clinica-msk-ics/main/archivos%20pdf/exercicis-columna-lumbar-S3.pdf`,CS_S5_INTERMEDI_2:`https://raw.githubusercontent.com/emmarc0811-arch/suite-clinica-msk-ics/main/archivos%20pdf/exercicis-columna-lumbar-S4.pdf`,CS_S6_AVANCAT_1:`https://raw.githubusercontent.com/emmarc0811-arch/suite-clinica-msk-ics/main/archivos%20pdf/exercicis-columna-lumbar-S5.pdf`,CS_S7_AVANCAT_2:`https://raw.githubusercontent.com/emmarc0811-arch/suite-clinica-msk-ics/main/archivos%20pdf/exercicis-columna-lumbar-S6.pdf`};

export function Un(e){return Hn[e.level_id]??`https://raw.githubusercontent.com/emmarc0811-arch/suite-clinica-msk-ics/main/archivos%20pdf/${e.local_pdf_filename}`}

export const Xp=`https://raw.githubusercontent.com/emmarc0811-arch/suite-clinica-msk-ics/main/archivos%20pdf/`;

export const Zp=`https://canalsalut.gencat.cat/fisioapic-espatlla`;

export const Qp={id:`CANAL_SALUT_SHOULDER_PRESCRIBER`,source_authority:`Canal Salut — Departament de Salut (Generalitat de Catalunya) · FisioAPiC`,official_portal_url:Zp,pdf_folder_name:`pdfs`,sessions:[{level_id:`SH_S01`,session_code:`S1`,file:`exercicis-espatlla-S01-2025.pdf`,star_level_id:`STAR_ALTA_IRRITABILIDAD`,title_ca:`Sessió 1 · Nivell inicial 1`,title_es:`Sesión 1 · Nivel inicial 1`,level_badge_ca:`Inicial 1 (Alta irr.)`,level_badge_es:`Inicial 1 (Alta irr.)`},{level_id:`SH_S03`,session_code:`S3`,file:`exercicis-espatlla-S03-2025.pdf`,star_level_id:`STAR_ALTA_IRRITABILIDAD`,title_ca:`Sessió 3 · Nivell inicial 3`,title_es:`Sesión 3 · Nivel inicial 3`,level_badge_ca:`Inicial 3 (Alta irr.)`,level_badge_es:`Inicial 3 (Alta irr.)`},{level_id:`SH_S04`,session_code:`S4`,file:`exercicis-espatlla-S04-2025.pdf`,star_level_id:`STAR_MODERADA_IRRITABILIDAD`,title_ca:`Sessió 4 · Nivell intermedi 1`,title_es:`Sesión 4 · Nivel intermedio 1`,level_badge_ca:`Intermedi 1 (Moderada)`,level_badge_es:`Intermedio 1 (Moderada)`},{level_id:`SH_S05`,session_code:`S5`,file:`exercicis-espatlla-S05-2025.pdf`,star_level_id:`STAR_MODERADA_IRRITABILIDAD`,title_ca:`Sessió 5 · Nivell intermedi 2`,title_es:`Sesión 5 · Nivel intermedio 2`,level_badge_ca:`Intermedi 2 (Moderada)`,level_badge_es:`Intermedio 2 (Moderada)`},{level_id:`SH_S06`,session_code:`S6`,file:`exercicis-espatlla-S06-2025.pdf`,star_level_id:`STAR_BAJA_IRRITABILIDAD`,title_ca:`Sessió 6 · Nivell avançat 1`,title_es:`Sesión 6 · Nivel avanzado 1`,level_badge_ca:`Avançat 1 (Baixa irr.)`,level_badge_es:`Avanzado 1 (Baja irr.)`},{level_id:`SH_S07`,session_code:`S7`,file:`exercicis-espatlla-S07-2025.pdf`,star_level_id:`STAR_BAJA_IRRITABILIDAD`,title_ca:`Sessió 7 · Nivell avançat 2`,title_es:`Sesión 7 · Nivel avanzado 2`,level_badge_ca:`Avançat 2 (Baixa irr.)`,level_badge_es:`Avanzado 2 (Baja irr.)`}].map(e=>({...e,pdf_raw_url:`${Xp}${e.file}`})),fallback_note:{ca:`Si falla la fusió del PDF oficial, descarrega la portada ICS i obre canalsalut.gencat.cat/fisioapic-espatlla.`,es:`Si falla la fusión del PDF oficial, descarga la portada ICS y abre canalsalut.gencat.cat/fisioapic-espatlla.`}};

export function $p(e){return e?Qp.sessions.find(t=>t.level_id===e)??null:null}

export function em(e){return $p(e===`STAR_ALTA_IRRITABILIDAD`?`SH_S01`:e===`STAR_BAJA_IRRITABILIDAD`?`SH_S06`:`SH_S04`)??Qp.sessions[0]}

export function tm(e,t){return t?.pdf_raw_url??em(e.level_id).pdf_raw_url}

/* --- Extensión Turno 2: Catálogos Canal Salut Cervical y EEII (aditivos, sin alterar Lumbar ni Espatlla) --- */

export const RAW_PDF_BASE_URL = Xp;

export const CERVICAL_OFFICIAL_PORTAL_URL =
  'https://canalsalut.gencat.cat/ca/professionals/desenvolupament-professional/ordenacio/fisioterapeutes-atencio-primaria-comunitaria/exercicis-rehabilitacio-cervicals/';

export const CANAL_SALUT_CERVICAL_CATALOG = {
  id: 'CANAL_SALUT_CERVICAL_PRESCRIBER',
  region: 'cervical',
  source_authority: 'Canal Salut — Departament de Salut (Generalitat de Catalunya) · FisioAPiC',
  official_portal_url: CERVICAL_OFFICIAL_PORTAL_URL,
  pdf_base_url: RAW_PDF_BASE_URL,
  sessions: [
    {
      level_id: 'CERV_S02',
      session_code: 'S02',
      file: 'exercicis-columna-cervical-S02-2025.pdf',
      level_badge_ca: 'Inicial 1',
      level_badge_es: 'Inicial 1',
      title_ca: 'Sessió 2 · Nivell inicial 1',
      title_es: 'Sesión 2 · Nivel inicial 1',
      rpe_target: '3–4/10',
      focus_ca: 'Mobilitat suau, espatlles, automassatge amb pilotes, respiració. Passa a S03 després de 3 sessions sense brot <24 h.',
      focus_es: 'Movilidad suave, hombros, automasaje con pelotas, respiración. Pasa a S03 tras 3 sesiones sin brote <24 h.',
    },
    {
      level_id: 'CERV_S03',
      session_code: 'S03',
      file: 'exercicis-columna-cervical-S03-2025.pdf',
      level_badge_ca: 'Inicial 2',
      level_badge_es: 'Inicial 2',
      title_ca: 'Sessió 3 · Nivell inicial 2',
      title_es: 'Sesión 3 · Nivel inicial 2',
      rpe_target: '4–5/10',
      focus_ca: 'Flexió cervical alta supí, autoelongació, dissociació sedestació. Passa a S04 amb chin tuck 10×10 s sense irradiació.',
      focus_es: 'Flexión cervical alta supino, autoelongación, disociación sedestación. Pasa a S04 con chin tuck 10×10 s sin irradiación.',
    },
    {
      level_id: 'CERV_S04',
      session_code: 'S04',
      file: 'exercicis-columna-cervical-S04-2025.pdf',
      level_badge_ca: 'Intermedi 1',
      level_badge_es: 'Intermedio 1',
      title_ca: 'Sessió 4 · Nivell intermedi 1',
      title_es: 'Sesión 4 · Nivel intermedio 1',
      rpe_target: '5–6/10',
      focus_ca: 'Mobilitat toràcica, dissociació bipedestació, isomètrics flex/ext.',
      focus_es: 'Movilidad torácica, disociación bipedestación, isométricos flex/ext.',
    },
    {
      level_id: 'CERV_S05',
      session_code: 'S05',
      file: 'exercicis-columna-cervical-S05-2025.pdf',
      level_badge_ca: 'Intermedi 2',
      level_badge_es: 'Intermedio 2',
      title_ca: 'Sessió 5 · Nivell intermedi 2',
      title_es: 'Sesión 5 · Nivel intermedio 2',
      rpe_target: '6–7/10',
      focus_ca: 'Isomètrics rot/incl, autoelongació amb gomes, estiraments. Passa a S06 després de 2–3 setmanes sense cefalea ni brot 24 h.',
      focus_es: 'Isométricos rot/incl, autoelongación con gomas, estiramientos. Pasa a S06 tras 2–3 sem sin cefalea ni brote 24 h.',
    },
    {
      level_id: 'CERV_S06',
      session_code: 'S06',
      file: 'exercicis-columna-cervical-S06-2025.pdf',
      level_badge_ca: 'Avançat 1',
      level_badge_es: 'Avanzado 1',
      title_ca: 'Sessió 6 · Nivell avançat 1',
      title_es: 'Sesión 6 · Nivel avanzado 1',
      rpe_target: '7–8/10',
      focus_ca: 'Mobilitat global quadrupèdia, rotació supí, càrregues.',
      focus_es: 'Movilidad global cuadrupedia, rotación supino, cargas.',
    },
    {
      level_id: 'CERV_S07',
      session_code: 'S07',
      file: 'exercicis-columna-cervical-S07-2025.pdf',
      level_badge_ca: 'Avançat 2',
      level_badge_es: 'Avanzado 2',
      title_ca: 'Sessió 7 · Nivell avançat 2',
      title_es: 'Sesión 7 · Nivel avanzado 2',
      rpe_target: '7–8/10',
      focus_ca: 'Extensió dorsal (foam/pilota), exercici del nadador, Superman, estirament en extensió.',
      focus_es: 'Extensión dorsal (foam/pelota), exercici del nadador, Superman, estiramiento en extensión.',
    },
  ].map((s) => ({ ...s, pdf_raw_url: `${RAW_PDF_BASE_URL}${s.file}` })),
};

export function getCervicalSession(levelId) {
  return levelId ? CANAL_SALUT_CERVICAL_CATALOG.sessions.find((s) => s.level_id === levelId) ?? null : null;
}

export function getCervicalPdfUrl(levelId) {
  const session = getCervicalSession(levelId) ?? CANAL_SALUT_CERVICAL_CATALOG.sessions[0];
  return session.pdf_raw_url;
}

export const EEII_OFFICIAL_PORTAL_URL =
  'https://canalsalut.gencat.cat/fisioapic-extremitatsinferiors';

export const CANAL_SALUT_EEII_CATALOG = {
  id: 'CANAL_SALUT_EEII_PRESCRIBER',
  region: 'eeii',
  source_authority: 'Canal Salut — Departament de Salut (Generalitat de Catalunya) · FisioAPiC',
  official_portal_url: EEII_OFFICIAL_PORTAL_URL,
  pdf_base_url: RAW_PDF_BASE_URL,
  filename_note: 'Prefijo SINGULAR oficial: exercici-extremitat-inferior-S02..S07-2025.pdf',
  sessions: [
    {
      level_id: 'EEII_S02',
      session_code: 'S02',
      file: 'exercici-extremitat-inferior-S02-2025.pdf',
      phase: 'Fase 1 (sem 1–3)',
      level_badge_ca: 'Inicial 1',
      level_badge_es: 'Inicial 1',
      title_ca: 'Sessió 2 · Nivell inicial 1',
      title_es: 'Sesión 2 · Nivel inicial 1',
      rpe_target: '3–4/10',
      focus_ca: 'Extensió maluc dempeus amb suport, flexió maluc amb cadira, extensió cama assegut, mitja flexió cames.',
      focus_es: 'Extensión cadera de pie con soporte, flexión cadera con silla, extensión pierna sentado, media flexión piernas.',
    },
    {
      level_id: 'EEII_S03',
      session_code: 'S03',
      file: 'exercici-extremitat-inferior-S03-2025.pdf',
      phase: 'Fase 1 (sem 1–3)',
      level_badge_ca: 'Inicial 2',
      level_badge_es: 'Inicial 2',
      title_ca: 'Sessió 3 · Nivell inicial 2',
      title_es: 'Sesión 3 · Nivel inicial 2',
      rpe_target: '4–5/10',
      focus_ca: 'La cloïssa, enfortiment glutis lateral, balanceig enrere quadrupèdia.',
      focus_es: 'La cloïssa, fortalecimiento glúteos lateral, balanceo atrás cuadrupedia.',
    },
    {
      level_id: 'EEII_S04',
      session_code: 'S04',
      file: 'exercici-extremitat-inferior-S04-2025.pdf',
      phase: 'Fase 2 (sem 4–8)',
      level_badge_ca: 'Intermedi 1',
      level_badge_es: 'Intermedio 1',
      title_ca: 'Sessió 4 · Nivell intermedi 1',
      title_es: 'Sesión 4 · Nivel intermedio 1',
      rpe_target: '5–6/10',
      focus_ca: 'Extensió quàdriceps assegut amb goma, extensió cama amb goma.',
      focus_es: 'Extensión cuádriceps sentado con goma, extensión pierna con goma.',
    },
    {
      level_id: 'EEII_S05',
      session_code: 'S05',
      file: 'exercici-extremitat-inferior-S05-2025.pdf',
      phase: 'Fase 2 (sem 4–8)',
      level_badge_ca: 'Intermedi 2',
      level_badge_es: 'Intermedio 2',
      title_ca: 'Sessió 5 · Nivell intermedi 2',
      title_es: 'Sesión 5 · Nivel intermedio 2',
      rpe_target: '6–7/10',
      focus_ca: 'Baixada d’esglaó, elevació de bessons (5.2).',
      focus_es: 'Bajada de escalón, elevación de gemelos (5.2).',
    },
    {
      level_id: 'EEII_S06',
      session_code: 'S06',
      file: 'exercici-extremitat-inferior-S06-2025.pdf',
      phase: 'Fase 3 (sem 9–12)',
      level_badge_ca: 'Avançat 1',
      level_badge_es: 'Avanzado 1',
      title_ca: 'Sessió 6 · Nivell avançat 1',
      title_es: 'Sesión 6 · Nivel avanzado 1',
      rpe_target: '7–8/10',
      focus_ca: 'Readaptació funcional, equilibri, càrregues.',
      focus_es: 'Readaptación funcional, equilibrio, cargas.',
    },
    {
      level_id: 'EEII_S07',
      session_code: 'S07',
      file: 'exercici-extremitat-inferior-S07-2025.pdf',
      phase: 'Fase 3 (sem 9–12)',
      level_badge_ca: 'Avançat 2',
      level_badge_es: 'Avanzado 2',
      title_ca: 'Sessió 7 · Nivell avançat 2',
      title_es: 'Sesión 7 · Nivel avanzado 2',
      rpe_target: '7–8/10',
      focus_ca: 'Estirament gluti assegut, estirament bessó a la paret (7.2).',
      focus_es: 'Estiramiento glúteo sentado, estiramiento gemelo en pared (7.2).',
    },
  ].map((s) => ({ ...s, pdf_raw_url: `${RAW_PDF_BASE_URL}${s.file}` })),
};

export function getEeiiSession(levelId) {
  return levelId ? CANAL_SALUT_EEII_CATALOG.sessions.find((s) => s.level_id === levelId) ?? null : null;
}

export function getEeiiPdfUrl(levelId) {
  const session = getEeiiSession(levelId) ?? CANAL_SALUT_EEII_CATALOG.sessions[0];
  return session.pdf_raw_url;
}

export const CANAL_SALUT_CATALOG = {
  pdfBaseUrl: RAW_PDF_BASE_URL,
  lumbar: { official_portal_url: Vn, urls: Hn },
  shoulder: Qp,
  cervical: CANAL_SALUT_CERVICAL_CATALOG,
  eeii: CANAL_SALUT_EEII_CATALOG,
};

