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
