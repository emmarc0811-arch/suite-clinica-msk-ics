/* 12 guías clínicas bilingües (CA/ES) con esquemas SVG animados 100 % offline para Columna Cervical v1.0.0.
 * Usa exclusivamente las clases globales de animación de src/index.css (sin @keyframes en JS).
 * Todos los SVG emplean viewBox="0 0 380 200", márgenes amplios y etiquetas cortas para evitar desbordamientos.
 */
import type { ClinicalGuideItem } from '../../ui/shared/GuideDrawer.tsx';

const SVG_OPEN = (ariaLabel: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 200" class="cl-anim-svg" role="img" aria-label="${ariaLabel}" font-family="system-ui, -apple-system, sans-serif">`;

const SVG_BG =
  `<rect x="0" y="0" width="380" height="200" rx="10" fill="#F8FBFE"/>` +
  `<rect x="6" y="6" width="368" height="188" rx="8" fill="#FFFFFF" stroke="#CBDCEB" stroke-width="1.2"/>`;

export const CERVICAL_GUIDES: ClinicalGuideItem[] = [
  /* 1. Porta de Seguretat Cervical */
  {
    id: 'cerv_red_flags',
    category: { ca: 'Seguretat · Filtre 0', es: 'Seguridad · Filtro 0' },
    title: {
      ca: 'Porta de Seguretat Cervical (5D-3N, Red Flags i S13.4)',
      es: 'Puerta de Seguridad Cervical (5D-3N, Red Flags y S13.4)',
    },
    howTo: {
      ca: 'Abans de puntuar o mobilitzar, cribatge sistemàtic en 3 blocs: banderes sistèmiques/traumàtiques (alta energia, infecció, oncologia), exclusió de fuetada cervical S13.4 i regla vascular 5D-3N (Dizziness, Diplopia, Dysarthria, Dysphagia, Drop attacks + Nausea, Nystagmus, Numbness). El test Extensió-Rotació només complementa l’anamnesi.',
      es: 'Antes de puntuar o movilizar, cribado sistemático en 3 bloques: banderas sistémicas/traumáticas (alta energía, infección, oncología), exclusión de latigazo cervical S13.4 y regla vascular 5D-3N (Dizziness, Diplopia, Dysarthria, Dysphagia, Drop attacks + Nausea, Nystagmus, Numbness). El test Extensión-Rotación solo complementa la anamnesis.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: símptomes neurològics/vasculars nous, febre, pèrdua de pes o dolor nocturn persistent. Fals positiu freqüent: mareig cervicogènic mecànic sense diplopia/disàrtria ni nistagme central; tot i això, davant el dubte, NO manipular.',
      es: 'Positivo real: síntomas neurológicos/vasculares nuevos, fiebre, pérdida de peso o dolor nocturno persistente. Falso positivo frecuente: mareo cervicogénico mecánico sin diplopia/disartria ni nistagmo central; ante la duda, NO manipular.',
    },
    cutoffs: {
      ca: 'Test Extensió-Rotació VBI: Sn 0–57%, Sp 67–100%. L’anamnesi 5D-3N és el cribratge principal. Qualsevol S13.4 queda exclòs de FisioAPiC.',
      es: 'Test Extensión-Rotación VBI: Sn 0–57%, Sp 67–100%. La anamnesis 5D-3N es el cribado principal. Todo S13.4 queda excluido de FisioAPiC.',
    },
    clinicalImpact: {
      ca: 'Sistèmica / 5D-3N / Ext-Rot (+): Urgències immediates + contraindicació absoluta de manipulació. S13.4 sense alarma vital: exclòs de FisioAPiC (EAP / SR / COT).',
      es: 'Sistémica / 5D-3N / Ext-Rot (+): Urgencias inmediatas + contraindicación absoluta de manipulación. S13.4 sin alarma vital: excluido de FisioAPiC (EAP / SR / COT).',
    },
    visual: {
      svg:
        SVG_OPEN('Puerta de seguridad cervical 5D-3N') +
        SVG_BG +
        `<rect x="16" y="16" width="166" height="24" rx="5" fill="#003B5C"/>` +
        `<text x="99" y="31" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">FILTRE 0 · IFOMPT</text>` +
        /* Silueta cuello + arteria vertebral */
        `<circle cx="72" cy="72" r="18" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.5"/>` +
        `<rect x="61" y="90" width="22" height="58" rx="6" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.5"/>` +
        `<path d="M50 148 Q72 138 94 148 L108 176 L36 176 Z" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.5"/>` +
        `<path d="M67 148 L67 84 Q72 72 78 84 L78 148" fill="none" stroke="#DC2626" stroke-width="2.2" stroke-dasharray="5 3" class="anim-flow"/>` +
        `<circle cx="72" cy="72" r="5" fill="#DC2626" class="anim-pulse"/>` +
        `<text x="72" y="186" text-anchor="middle" fill="#003B5C" font-size="8.5" font-weight="700">Art. vertebral (VBI)</text>` +
        /* 3 cajas derechas holgadas */
        `<rect x="196" y="20" width="166" height="46" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3"/>` +
        `<text x="206" y="36" fill="#991B1B" font-size="9" font-weight="700">1. Red Flags sistèmiques</text>` +
        `<text x="206" y="50" fill="#7F1D1D" font-size="8.5">Trauma · Febre · Tumor → Urg.</text>` +
        `<rect x="196" y="76" width="166" height="48" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3" class="anim-pulse"/>` +
        `<text x="206" y="92" fill="#991B1B" font-size="9" font-weight="700">2. Regla 5D-3N (VBI)</text>` +
        `<text x="206" y="106" fill="#7F1D1D" font-size="8.5">Diplopia · Disàrtria · Drop</text>` +
        `<text x="206" y="117" fill="#991B1B" font-size="8">NO manipulació · Urgències</text>` +
        `<rect x="196" y="134" width="166" height="46" rx="7" fill="#FFFBEB" stroke="#D97706" stroke-width="1.3"/>` +
        `<text x="206" y="150" fill="#92400E" font-size="9" font-weight="700">3. Trauma / S13.4</text>` +
        `<text x="206" y="164" fill="#78350F" font-size="8.5">Exclòs de FisioAPiC → SR/EAP</text>` +
        `<path d="M96 98 L192 98" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="4 3" class="anim-flow"/>` +
        `</svg>`,
      caption: {
        ca: 'Bloqueig immediat davant banderes sistèmiques, regla 5D-3N o traumatisme S13.4.',
        es: 'Bloqueo inmediato ante banderas sistémicas, regla 5D-3N o traumatismo S13.4.',
      },
    },
  },

  /* 2. Mielopatia / Via Llarga */
  {
    id: 'cerv_myelopathy',
    category: { ca: 'Seguretat · Filtre 0', es: 'Seguridad · Filtro 0' },
    title: {
      ca: 'Mielopatia Cervical i Signes de Via Llarga',
      es: 'Mielopatía Cervical y Signos de Vía Larga',
    },
    howTo: {
      ca: 'Interrogar per maldestresa manual fina (botons, caiguda d’objectes), parestèsies bilaterals, sensació de «caminar sobre cotó» i esfínters. Explorar Hoffman (pinça a falange distal 3r dit), Babinski plantar, clonus aquíl·lic i Lhermitte (flexió cervical).',
      es: 'Interrogar por torpeza manual fina (botones, caída de objetos), parestesias bilaterales, sensación de «caminar sobre algodón» y esfínteres. Explorar Hoffman (pinza en falange distal 3.er dedo), Babinski plantar, clonus aquíleo y Lhermitte (flexión cervical).',
    },
    positiveVsFalse: {
      ca: 'Positiu real: flexió involuntària del polze/índex (Hoffman bilateral o asimètric clar), extensió del 1r dit del peu (Babinski), clonus sostingut > 3 batudes o descàrrega elèctrica descendent (Lhermitte). Fals positiu: Hoffman lleu bilateral aïllat en joves hiperrefléxics sense clínica.',
      es: 'Positivo real: flexión involuntaria del pulgar/índice (Hoffman bilateral o asimétrico claro), extensión del 1.er dedo del pie (Babinski), clonus sostenido > 3 sacudidas o descarga eléctrica descendente (Lhermitte). Falso positivo: Hoffman leve bilateral aislado en jóvenes hiperrefléxicos sin clínica.',
    },
    cutoffs: {
      ca: 'Qualsevol combinació de símptomes bilaterals + ≥ 1 signe de 1a motoneurona obliga a descartar compressió medul·lar amb RM. Descompensació aguda o esfínters = emergència.',
      es: 'Cualquier combinación de síntomas bilaterales + ≥ 1 signo de 1.ª motoneurona obliga a descartar compresión medular con RM. Descompensación aguda o esfínteres = emergencia.',
    },
    clinicalImpact: {
      ca: 'Aguda / esfínters → Urgències Hospitalàries. Subaguda / progressiva → COT / Cirurgia de Raquis Preferent (OC AD00001). Manipulació contraindicada.',
      es: 'Aguda / esfínteres → Urgencias Hospitalarias. Subaguda / progresiva → COT / Cirugía de Raquis Preferente (OC AD00001). Manipulación contraindicada.',
    },
    visual: {
      svg:
        SVG_OPEN('Mielopatía cervical y signos de vía larga') +
        SVG_BG +
        /* Médula y columna */
        `<rect x="44" y="20" width="38" height="156" rx="8" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.4"/>` +
        `<line x1="63" y1="26" x2="63" y2="170" stroke="#0284C7" stroke-width="4" stroke-dasharray="6 4" class="anim-flow"/>` +
        /* Compresión focal */
        `<path d="M44 76 L58 84 L44 92 Z" fill="#DC2626" class="anim-slide-x"/>` +
        `<path d="M82 76 L68 84 L82 92 Z" fill="#DC2626" opacity="0.25"/>` +
        `<circle cx="63" cy="84" r="9" fill="none" stroke="#DC2626" stroke-width="2" class="anim-pulse"/>` +
        `<text x="63" y="188" text-anchor="middle" fill="#003B5C" font-size="8.5" font-weight="700">1a motoneurona</text>` +
        /* Flecha señal */
        `<path d="M88 84 L122 84" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="4 3" class="anim-flow"/>` +
        /* 4 badges de signos */
        `<rect x="128" y="20" width="234" height="32" rx="6" fill="#F8FAFC" stroke="#CBDCEB" stroke-width="1.2"/>` +
        `<text x="140" y="40" fill="#003B5C" font-size="8.5" font-weight="700">Hoffman (+) · pinça 3r dit (polze)</text>` +
        `<rect x="128" y="59" width="234" height="32" rx="6" fill="#F8FAFC" stroke="#CBDCEB" stroke-width="1.2"/>` +
        `<text x="140" y="79" fill="#003B5C" font-size="9" font-weight="700">Babinski (+) · extensió 1r dit del peu</text>` +
        `<rect x="128" y="98" width="234" height="32" rx="6" fill="#F8FAFC" stroke="#CBDCEB" stroke-width="1.2"/>` +
        `<text x="140" y="118" fill="#003B5C" font-size="9" font-weight="700">Clonus aquíl·lic i marxa en tàndem</text>` +
        `<rect x="128" y="137" width="234" height="40" rx="6" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3"/>` +
        `<text x="140" y="153" fill="#991B1B" font-size="9" font-weight="700">Lhermitte · descàrrega en flexió coll</text>` +
        `<text x="140" y="168" fill="#7F1D1D" font-size="8.5">Aguda: Urgències · Subaguda: COT Pref.</text>` +
        `</svg>`,
      caption: {
        ca: 'Signes de via llarga (1a motoneurona): compressió medul·lar → Urgències o COT Preferent.',
        es: 'Signos de vía larga (1.ª motoneurona): compresión medular → Urgencias o COT Preferente.',
      },
    },
  },

  /* 3. Inestabilitat Cervical Alta C0-C2 */
  {
    id: 'cerv_upper_instab',
    category: { ca: 'Seguretat · Filtre 0', es: 'Seguridad · Filtro 0' },
    title: {
      ca: 'Inestabilitat Cervical Alta C0–C2 (Sharp-Purser / Transvers)',
      es: 'Inestabilidad Cervical Alta C0–C2 (Sharp-Purser / Transverso)',
    },
    howTo: {
      ca: 'Identificar factors de risc (AR, EA, Down, Marfan, trauma previ). Transverse Ligament Test (Anterior Shear): en supí, empènyer posterior C2/occípit mentre s’aplica cisalla anterior suau de C1. Sharp-Purser i Lateral Shear complementen en sedestació.',
      es: 'Identificar factores de riesgo (AR, EA, Down, Marfan, trauma previo). Transverse Ligament Test (Anterior Shear): en supino, sujetar occipucio/C2 aplicando cizalla anterior suave de C1. Sharp-Purser y Lateral Shear complementan en sedestación.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: sensació de nus a la gola, mareig sobtat, parestèsies bilaterals/medul·lars o clunk de reducció clar. Fals positiu: dolor muscular local sense clínica neurològica ni factor de risc.',
      es: 'Positivo real: sensación de nudo en la garganta, mareo súbito, parestesias bilaterales/medulares o clunk de reducción claro. Falso positivo: dolor muscular local sin clínica neurológica ni factor de riesgo.',
    },
    cutoffs: {
      ca: 'Prevalença ~0,6%. Anterior Shear (Lligament Transvers): Sn 65%, Sp 99%. Sharp-Purser i Lateral Shear tenen valor dèbil-moderat aïllats; interpretar sempre amb risc clínic.',
      es: 'Prevalencia ~0,6%. Anterior Shear (Ligamento Transverso): Sn 65%, Sp 99%. Sharp-Purser y Lateral Shear tienen valor débil-moderado aislados; interpretar siempre con riesgo clínico.',
    },
    clinicalImpact: {
      ca: 'Test positiu amb factor de risc o clínica aguda → Urgències + immobilització / imatge. Contraindicació absoluta de manipulació i exercici de final de rang.',
      es: 'Test positivo con factor de riesgo o clínica aguda → Urgencias + inmovilización / imagen. Contraindicación absoluta de manipulación y ejercicio de fin de rango.',
    },
    visual: {
      svg:
        SVG_OPEN('Inestabilidad cervical alta C0-C2') +
        SVG_BG +
        `<rect x="16" y="16" width="174" height="24" rx="5" fill="#003B5C"/>` +
        `<text x="103" y="31" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">C0–C2 · Prevalença ~0,6%</text>` +
        /* Diagrama C0-C1-C2 con cizalla */
        `<ellipse cx="96" cy="68" rx="38" ry="16" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.5"/>` +
        `<text x="96" y="71" text-anchor="middle" fill="#003B5C" font-size="9" font-weight="700">C0 (Occípit)</text>` +
        `<g class="anim-slide-x">` +
        `<rect x="64" y="92" width="64" height="20" rx="5" fill="#DBEAFE" stroke="#0284C7" stroke-width="1.6"/>` +
        `<text x="96" y="105" text-anchor="middle" fill="#003B5C" font-size="9" font-weight="700">C1 (Atlas)</text>` +
        `<path d="M36 102 L60 102" stroke="#DC2626" stroke-width="2.2"/>` +
        `<polygon points="60,102 53,98 53,106" fill="#DC2626"/>` +
        `</g>` +
        `<rect x="62" y="122" width="68" height="24" rx="5" fill="#F1F5F9" stroke="#334155" stroke-width="1.5"/>` +
        `<rect x="91" y="109" width="10" height="14" rx="2" fill="#94A3B8" opacity="0.55"/>` +
        `<text x="96" y="138" text-anchor="middle" fill="#0F172A" font-size="9" font-weight="700">C2 (Odont.)</text>` +
        `<line x1="78" y1="115" x2="114" y2="115" stroke="#DC2626" stroke-width="2.4" class="anim-pulse"/>` +
        `<text x="96" y="166" text-anchor="middle" fill="#991B1B" font-size="8.5" font-weight="700">Llig. transvers (Sp 99%)</text>` +
        /* Panel derecho */
        `<rect x="206" y="20" width="156" height="44" rx="7" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/>` +
        `<text x="216" y="36" fill="#92400E" font-size="9" font-weight="700">Factors de risc</text>` +
        `<text x="216" y="51" fill="#78350F" font-size="8.5">AR · EA · Down · Marfan</text>` +
        `<rect x="206" y="74" width="156" height="50" rx="7" fill="#F8FAFC" stroke="#CBDCEB" stroke-width="1.2"/>` +
        `<text x="216" y="90" fill="#003B5C" font-size="9" font-weight="700">Proves C0–C2</text>` +
        `<text x="216" y="103" fill="#334155" font-size="8.5">Anterior Shear (Sn 65%)</text>` +
        `<text x="216" y="115" fill="#334155" font-size="8.5">Sharp-Purser · Lat. Shear</text>` +
        `<rect x="206" y="134" width="156" height="46" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.2"/>` +
        `<text x="216" y="150" fill="#991B1B" font-size="9" font-weight="700">Alerta positiva</text>` +
        `<text x="216" y="164" fill="#7F1D1D" font-size="8.5">Nus gola / medul·lar → Urg.</text>` +
        `</svg>`,
      caption: {
        ca: 'Cisalla anterior C1–C2 (Anterior Shear Sp 99%). Interpretar juntament amb AR, EA, Down o Marfan.',
        es: 'Cizalla anterior C1–C2 (Anterior Shear Sp 99%). Interpretar junto a AR, EA, Down o Marfan.',
      },
    },
  },

  /* 4. Clúster de Wainner */
  {
    id: 'cerv_wainner',
    category: { ca: 'Diagnòstic · Clúster', es: 'Diagnóstico · Clúster' },
    title: {
      ca: 'Clúster de Wainner (Radiculopatia Cervical · 4 Tests)',
      es: 'Clúster de Wainner (Radiculopatía Cervical · 4 Tests)',
    },
    howTo: {
      ca: 'Combinar els 4 ítems: (1) ULTT1 nervi medià, (2) rotació cervical ipsilateral < 60°, (3) distracció cervical (alleuja dolor distal) i (4) Spurling escalonat. Realitzar primer les maniobres menys irritatives.',
      es: 'Combinar los 4 ítems: (1) ULTT1 nervio mediano, (2) rotación cervical ipsilateral < 60°, (3) distracción cervical (alivia dolor distal) y (4) Spurling escalonado. Realizar primero las maniobras menos irritativas.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: reproducció del dolor braquial familiar en ULTT1/Spurling o alleujament distal en distracció. Fals positiu: dolor axial cervical local sense irradiació ni dèficit neurològic.',
      es: 'Positivo real: reproducción del dolor braquial familiar en ULTT1/Spurling o alivio distal en distracción. Falso positivo: dolor axial cervical local sin irradiación ni déficit neurológico.',
    },
    cutoffs: {
      ca: '3/4 positius → LR+ 6.1 (sospita moderada-alta). 4/4 positius → LR+ 30.3 (alta probabilitat). Avís: IC ampli en 4/4 i estudi original en entorn hospitalari.',
      es: '3/4 positivos → LR+ 6.1 (sospecha moderada-alta). 4/4 positivos → LR+ 30.3 (alta probabilidad). Aviso: IC amplio en 4/4 y estudio original en entorno hospitalario.',
    },
    clinicalImpact: {
      ca: '≥ 3/4 activa sospita de radiculopatia (trenca baixa complexitat FisioAPiC → SR / submòdul Thoomes). Si dèficit motor MRC < 4 o progressiu → COT Preferent.',
      es: '≥ 3/4 activa sospecha de radiculopatía (rompe baja complejidad FisioAPiC → SR / submódulo Thoomes). Si déficit motor MRC < 4 o progresivo → COT Preferente.',
    },
    visual: {
      svg:
        SVG_OPEN('Clúster de Wainner 4 tests') +
        SVG_BG +
        `<rect x="16" y="16" width="348" height="24" rx="5" fill="#003B5C"/>` +
        `<text x="190" y="31" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">WAINNER (2003) · 4 PROVES PER A RADICULOPATIA</text>` +
        /* 4 cuadrantes */
        `<rect x="16" y="48" width="168" height="44" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="26" y="65" fill="#003B5C" font-size="9" font-weight="700">1. ULTT1 (medià)</text>` +
        `<text x="26" y="80" fill="#334155" font-size="8.5">Sn 97% · Sp 22% (descarta)</text>` +
        `<rect x="196" y="48" width="168" height="44" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="206" y="65" fill="#003B5C" font-size="9" font-weight="700">2. Rotació ipsi &lt; 60°</text>` +
        `<text x="206" y="80" fill="#334155" font-size="8.5">Sn 89% · Sp 49% (normal ~80°)</text>` +
        `<rect x="16" y="100" width="168" height="44" rx="7" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="26" y="117" fill="#0F766E" font-size="9" font-weight="700">3. Distracció cervical</text>` +
        `<text x="26" y="132" fill="#334155" font-size="8.5">Sn 44% · Sp 90–97% (alleuja)</text>` +
        `<rect x="196" y="100" width="168" height="44" rx="7" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="206" y="117" fill="#0F766E" font-size="9" font-weight="700">4. Spurling escalonat</text>` +
        `<text x="206" y="132" fill="#334155" font-size="8.5">Sn 30–50% · Sp 86–93%</text>` +
        /* Banda LR+ inferior */
        `<rect x="16" y="152" width="110" height="32" rx="6" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/>` +
        `<text x="71" y="172" text-anchor="middle" fill="#92400E" font-size="9" font-weight="700">3/4 → LR+ 6.1</text>` +
        `<rect x="134" y="152" width="116" height="32" rx="6" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3" class="anim-pulse"/>` +
        `<text x="192" y="172" text-anchor="middle" fill="#991B1B" font-size="9" font-weight="700">4/4 → LR+ 30.3</text>` +
        `<rect x="258" y="152" width="106" height="32" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-width="1"/>` +
        `<text x="311" y="166" text-anchor="middle" fill="#334155" font-size="8" font-weight="700">Avís: IC ampli</text>` +
        `<text x="311" y="177" text-anchor="middle" fill="#475569" font-size="7.5">entorn hospitalari</text>` +
        `</svg>`,
      caption: {
        ca: 'Clúster de Wainner (3/4 LR+ 6.1, 4/4 LR+ 30.3). Avís: IC ampli i entorn hospitalari.',
        es: 'Clúster de Wainner (3/4 LR+ 6.1, 4/4 LR+ 30.3). Aviso: IC amplio y entorno hospitalario.',
      },
    },
  },

  /* 5. Spurling escalonat */
  {
    id: 'cerv_spurling',
    category: { ca: 'Diagnòstic · Clúster', es: 'Diagnóstico · Clúster' },
    title: {
      ca: 'Test de Spurling Escalonat (Progressió Segura)',
      es: 'Test de Spurling Escalonado (Progresión Segura)',
    },
    howTo: {
      ca: 'Pas 1: inclinació ipsilateral + lleugera extensió activa. Pas 2 (només si el Pas 1 NO reprodueix dolor distal): afegir compressió axial suau i progressiva de pocs segons. Evitar en fase hiperaguda o alta irritabilitat.',
      es: 'Paso 1: inclinación ipsilateral + ligera extensión activa. Paso 2 (solo si el Paso 1 NO reproduce dolor distal): añadir compresión axial suave y progresiva de pocos segundos. Evitar en fase hiperaguda o alta irritabilidad.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: reprodueix dolor radicular o parestèsies distals per l’extremitat superior ipsilateral. Fals positiu: molèstia muscular/facetària estrictament local al costat del coll.',
      es: 'Positivo real: reproduce dolor radicular o parestesias distales por la extremidad superior ipsilateral. Falso positivo: molestia muscular/facetaria estrictamente local en el lado del cuello.',
    },
    cutoffs: {
      ca: 'Sn 30–50%, Sp 86–93%. Útil per confirmar (SpPin), poc útil per descartar si és negatiu.',
      es: 'Sn 30–50%, Sp 86–93%. Útil para confirmar (SpPin), poco útil para descartar si es negativo.',
    },
    clinicalImpact: {
      ca: 'Positiu → completa Wainner + obliga a explorar C5–T1 i orientar a via radicular (NO FisioAPiC simple si radiculopatia activa).',
      es: 'Positivo → completa Wainner + obliga a explorar C5–T1 y orientar a vía radicular (NO FisioAPiC simple si radiculopatía activa).',
    },
    visual: {
      svg:
        SVG_OPEN('Test de Spurling escalonado') +
        SVG_BG +
        /* Figura animada cabeza inclinando */
        `<rect x="16" y="16" width="160" height="22" rx="5" fill="#003B5C"/>` +
        `<text x="96" y="30" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700">SPURLING ESCALONAT</text>` +
        `<rect x="83" y="128" width="26" height="44" rx="6" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.4"/>` +
        `<g class="anim-tilt-r" style="transform-box:fill-box;transform-origin:50% 95%">` +
        `<circle cx="96" cy="90" r="22" fill="#DBEAFE" stroke="#0066A1" stroke-width="1.6"/>` +
        `<rect x="89" y="112" width="14" height="18" fill="#DBEAFE" stroke="#0066A1" stroke-width="1.3"/>` +
        `<path d="M96 52 L96 66" stroke="#DC2626" stroke-width="2.4" class="anim-slide-y"/>` +
        `<polygon points="96,68 91,61 101,61" fill="#DC2626" class="anim-slide-y"/>` +
        `</g>` +
        `<path d="M108 134 Q134 150 144 176" fill="none" stroke="#DC2626" stroke-width="2" stroke-dasharray="4 3" class="anim-flow"/>` +
        `<text x="96" y="186" text-anchor="middle" fill="#003B5C" font-size="8.5" font-weight="700">Irradiació distal = (+)</text>` +
        /* Pasos 1-2-stop */
        `<rect x="190" y="20" width="174" height="44" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="200" y="36" fill="#003B5C" font-size="9" font-weight="700">Pas 1 · Ext + inclinació ipsi</text>` +
        `<text x="200" y="51" fill="#334155" font-size="8.5">Aturar si ja irradia al braç</text>` +
        `<rect x="190" y="74" width="174" height="46" rx="7" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="200" y="90" fill="#0F766E" font-size="9" font-weight="700">Pas 2 · Compressió suau</text>` +
        `<text x="200" y="105" fill="#334155" font-size="8.5">Només si Pas 1 negatiu</text>` +
        `<rect x="190" y="130" width="174" height="48" rx="7" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/>` +
        `<text x="200" y="146" fill="#92400E" font-size="9" font-weight="700">Sn 30–50% · Sp 86–93%</text>` +
        `<text x="200" y="161" fill="#78350F" font-size="8.5">Evitar en alta irritabilitat</text>` +
        `</svg>`,
      caption: {
        ca: 'Aplicar extensió + inclinació ipsilateral i afegir compressió axial només si no irradia.',
        es: 'Aplicar extensión + inclinación ipsilateral y añadir compresión axial solo si no irradia.',
      },
    },
  },

  /* 6. ULTT1 */
  {
    id: 'cerv_ultt1',
    category: { ca: 'Diagnòstic · Neurodinàmia', es: 'Diagnóstico · Neurodinamia' },
    title: {
      ca: 'ULTT1 (Nervi Medià): Sliders vs. Tensioners',
      es: 'ULTT1 (Nervio Mediano): Sliders vs. Tensioners',
    },
    howTo: {
      ca: 'Seqüència progressiva: depressió escapular → ABD 110° → rotació externa → supinació + extensió canell/dits → extensió de colze. Diferenciació estructural: inclinació cervical contralateral (augmenta) vs. ipsilateral (alleuja).',
      es: 'Secuencia progresiva: depresión escapular → ABD 110° → rotación externa → supinación + extensión muñeca/dedos → extensión de codo. Diferenciación estructural: inclinación cervical contralateral (aumenta) vs. ipsilateral (alivia).',
    },
    positiveVsFalse: {
      ca: 'Positiu real: reprodueix el símptoma familiar + canvi clar en moure el coll o asimetria > 10° respecte al costat sa. Fals positiu: tirantor muscular inespecífica igual bilateral.',
      es: 'Positivo real: reproduce el síntoma familiar + cambio claro al mover el cuello o asimetría > 10° respecto al lado sano. Falso positivo: tirantez muscular inespecífica igual bilateral.',
    },
    cutoffs: {
      ca: 'Sn 97%, Sp 22% (SnNout): excel·lent per descartar radiculopatia/mecanosensibilitat del medià si és negatiu.',
      es: 'Sn 97%, Sp 22% (SnNout): excelente para descartar radiculopatía/mecanosensibilidad del mediano si es negativo.',
    },
    clinicalImpact: {
      ca: 'En fase aguda/radicular (Thoomes): utilitzar SLIDERS suaus (lliscar cap i canell alhora sense tensar ambdós extrems). MAI tensioners en alta irritabilitat.',
      es: 'En fase aguda/radicular (Thoomes): usar SLIDERS suaves (deslizar cabeza y muñeca sin tensar ambos extremos). NUNCA tensioners en alta irritabilidad.',
    },
    visual: {
      svg:
        SVG_OPEN('ULTT1 sliders versus tensioners') +
        SVG_BG +
        /* Tarjeta Slider */
        `<rect x="16" y="18" width="168" height="164" rx="8" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.4"/>` +
        `<text x="100" y="36" text-anchor="middle" fill="#0F766E" font-size="9.5" font-weight="700">SLIDER (Recomanat)</text>` +
        `<circle cx="52" cy="70" r="10" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.4"/>` +
        `<path d="M52 80 L52 114 M52 92 L126 92" stroke="#0F766E" stroke-width="2.2" stroke-linecap="round"/>` +
        `<path d="M58 76 Q88 92 146 92" fill="none" stroke="#0284C7" stroke-width="2.6" stroke-dasharray="6 3" class="anim-flow"/>` +
        `<rect x="128" y="84" width="14" height="16" rx="3" fill="#0D9488" class="anim-slide-x"/>` +
        `<text x="100" y="138" text-anchor="middle" fill="#0F766E" font-size="8.5" font-weight="700">Desplaça sense estirar</text>` +
        `<text x="100" y="153" text-anchor="middle" fill="#334155" font-size="8">Coll a un costat + canell</text>` +
        `<text x="100" y="166" text-anchor="middle" fill="#334155" font-size="8">Baixa tensió · Fase aguda</text>` +
        /* Tarjeta Tensioner */
        `<rect x="196" y="18" width="168" height="164" rx="8" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.4"/>` +
        `<text x="280" y="36" text-anchor="middle" fill="#991B1B" font-size="9.5" font-weight="700">TENSIONER (Evitar agut)</text>` +
        `<circle cx="232" cy="70" r="10" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.4"/>` +
        `<path d="M232 80 L232 114 M232 92 L322 92" stroke="#991B1B" stroke-width="2.2" stroke-linecap="round"/>` +
        `<line x1="238" y1="92" x2="320" y2="92" stroke="#DC2626" stroke-width="3" class="anim-squeeze"/>` +
        `<polygon points="222,70 214,66 214,74" fill="#DC2626" class="anim-pulse"/>` +
        `<polygon points="334,92 342,88 342,96" fill="#DC2626" class="anim-pulse"/>` +
        `<text x="280" y="138" text-anchor="middle" fill="#991B1B" font-size="8.5" font-weight="700">Tira dels 2 extrems</text>` +
        `<text x="280" y="153" text-anchor="middle" fill="#7F1D1D" font-size="8">Risc de brot / irritació</text>` +
        `<text x="280" y="166" text-anchor="middle" fill="#7F1D1D" font-size="8">ULTT1: Sn 97% · Sp 22%</text>` +
        `</svg>`,
      caption: {
        ca: 'ULTT1 (Sn 97% descarta). En radiculopatia aguda aplicar sliders suaus, mai tensioners.',
        es: 'ULTT1 (Sn 97% descarta). En radiculopatía aguda aplicar sliders suaves, nunca tensioners.',
      },
    },
  },

  /* 7. Arm Squeeze, Davidson y Valsalva */
  {
    id: 'cerv_arm_squeeze_davidson',
    category: { ca: 'Diagnòstic · Complementaris', es: 'Diagnóstico · Complementarios' },
    title: {
      ca: 'Arm Squeeze, Davidson (Alleujament ABD) i Valsalva',
      es: 'Arm Squeeze, Davidson (Alivio ABD) y Valsalva',
    },
    howTo: {
      ca: 'Arm Squeeze (Gumina 2013): comprimir amb el polze i els dits el terç mitjà del braç i comparar EVA vs. articulació AC i espai subacromial. Davidson: elevar mà del braç afecte sobre el cap. Valsalva: expiració forçada amb glotis tancada 2–3 s.',
      es: 'Arm Squeeze (Gumina 2013): comprimir con pulgar y dedos el tercio medio del brazo y comparar EVA vs. articulación AC y espacio subacromial. Davidson: colocar la mano del brazo afecto sobre la cabeza. Valsalva: espiración forzada con glotis cerrada 2–3 s.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: Arm Squeeze ≥ 3 pts més d’EVA al braç que a l’espatlla; Davidson redueix clarament el dolor braquial; Valsalva reprodueix irradiació. Fals positiu: al·lodínia difusa generalitzada.',
      es: 'Positivo real: Arm Squeeze ≥ 3 pts más de EVA en el brazo que en el hombro; Davidson reduce claramente el dolor braquial; Valsalva reproduce irradiación. Falso positivo: alodinia difusa generalizada.',
    },
    cutoffs: {
      ca: 'Arm Squeeze: Sn 96%, Sp 91–100%. Davidson (Shoulder Abduction Relief): Sn 17%, Sp 75–92%. Valsalva: Sn 22%, alta especificitat.',
      es: 'Arm Squeeze: Sn 96%, Sp 91–100%. Davidson (Shoulder Abduction Relief): Sn 17%, Sp 75–92%. Valsalva: Sn 22%, alta especificidad.',
    },
    clinicalImpact: {
      ca: 'Clau per discriminar arrel C5–T1 vs. patologia del maneguet rotador abans d’indicar tractament o derivació.',
      es: 'Clave para discriminar raíz C5–T1 vs. patología del manguito rotador antes de indicar tratamiento o derivación.',
    },
    visual: {
      svg:
        SVG_OPEN('Arm Squeeze, Davidson y Valsalva') +
        SVG_BG +
        /* Panel 1: Arm Squeeze */
        `<rect x="14" y="18" width="112" height="164" rx="8" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="70" y="34" text-anchor="middle" fill="#003B5C" font-size="8.8" font-weight="700">Arm Squeeze</text>` +
        `<rect x="57" y="48" width="26" height="68" rx="9" fill="#DBEAFE" stroke="#0066A1" stroke-width="1.5" class="anim-squeeze" style="transform-box:fill-box;transform-origin:center"/>` +
        `<circle cx="70" cy="82" r="8" fill="#DC2626" opacity="0.8" class="anim-pulse"/>` +
        `<text x="70" y="135" text-anchor="middle" fill="#003B5C" font-size="8.5" font-weight="700">Δ EVA ≥ 3 pts</text>` +
        `<text x="70" y="150" text-anchor="middle" fill="#334155" font-size="8">Sn 96%</text>` +
        `<text x="70" y="163" text-anchor="middle" fill="#334155" font-size="8">Sp 91–100%</text>` +
        /* Panel 2: Davidson */
        `<rect x="134" y="18" width="112" height="164" rx="8" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="190" y="34" text-anchor="middle" fill="#0F766E" font-size="8.8" font-weight="700">Davidson (SAR)</text>` +
        `<circle cx="190" cy="70" r="13" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.5"/>` +
        `<path d="M168 98 L166 70 Q176 52 190 56" fill="none" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round" class="anim-tilt-r" style="transform-box:fill-box;transform-origin:bottom center"/>` +
        `<rect x="176" y="86" width="28" height="32" rx="6" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.4"/>` +
        `<text x="190" y="135" text-anchor="middle" fill="#0F766E" font-size="8.5" font-weight="700">Mà al cap alleuja</text>` +
        `<text x="190" y="150" text-anchor="middle" fill="#334155" font-size="8">Sn 17%</text>` +
        `<text x="190" y="163" text-anchor="middle" fill="#334155" font-size="8">Sp 75–92%</text>` +
        /* Panel 3: Valsalva */
        `<rect x="254" y="18" width="112" height="164" rx="8" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/>` +
        `<text x="310" y="34" text-anchor="middle" fill="#92400E" font-size="8.8" font-weight="700">Valsalva</text>` +
        `<circle cx="310" cy="80" r="22" fill="#FEF3C7" stroke="#D97706" stroke-width="1.6" class="anim-pulse"/>` +
        `<text x="310" y="84" text-anchor="middle" fill="#92400E" font-size="9" font-weight="700">P↑</text>` +
        `<text x="310" y="135" text-anchor="middle" fill="#92400E" font-size="8.5" font-weight="700">Irradia si (+)</text>` +
        `<text x="310" y="150" text-anchor="middle" fill="#334155" font-size="8">Sn 22%</text>` +
        `<text x="310" y="163" text-anchor="middle" fill="#334155" font-size="8">Alta especificitat</text>` +
        `</svg>`,
      caption: {
        ca: 'Tres proves complementàries per diferenciar dolor radicular C5–T1 de patologia d’espatlla.',
        es: 'Tres pruebas complementarias para diferenciar dolor radicular C5–T1 de patología de hombro.',
      },
    },
  },

  /* 8. Mapa C5-T1 */
  {
    id: 'cerv_c5_t1',
    category: { ca: 'Exploració · Neurologia', es: 'Exploración · Neurología' },
    title: {
      ca: 'Mapa Ràpid C5–T1: Miotomes, ROT i Sensibilitat',
      es: 'Mapa Rápido C5–T1: Miotomas, ROT y Sensibilidad',
    },
    howTo: {
      ca: 'Explorar bilateralment força MRC (0–5), reflexos osteotendinosos (C5 bicipital, C6 braquiorradial, C7 tricipital) i tacte lleuger / discriminació 2 punts. Referència periescapular: supraescapular C5–C6, interescapular C7, infraescapular C8.',
      es: 'Explorar bilateralmente fuerza MRC (0–5), reflejos osteotendinosos (C5 bicipital, C6 braquiorradial, C7 tricipital) y tacto ligero / discriminación 2 puntos. Referencia periescapular: supraescapular C5–C6, interescapular C7, infraescapular C8.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: debilitat MRC ≤ 4/5 coherent amb hiporeflèxia i distribució irradiada. Fals positiu: inhibició per dolor (es supera amb empenta suau i comparació) o mapa sensitiu atípic.',
      es: 'Positivo real: debilidad MRC ≤ 4/5 coherente con hiporreflexia y distribución irradiada. Falso positivo: inhibición por dolor (se supera con empuje suave y comparación) o mapa sensitivo atípico.',
    },
    cutoffs: {
      ca: 'Avís obligatori: alta variabilitat interindividual en mapes dermatomèrics clàssics (només orienten de forma aproximada). Un MRC < 4 o progressiu activa COT Preferent.',
      es: 'Aviso obligatorio: alta variabilidad interindividual en mapas dermatoméricos clásicos (solo orientan de forma aproximada). Un MRC < 4 o progresivo activa COT Preferente.',
    },
    clinicalImpact: {
      ca: 'Dèficit motor progressiu o MRC < 4/5 → COT / Cirurgia de Raquis Preferent. Dèficit lleu estable → seguiment conservador 4–6 setm. (submòdul Thoomes).',
      es: 'Déficit motor progresivo o MRC < 4/5 → COT / Cirugía de Raquis Preferente. Déficit leve estable → seguimiento conservador 4–6 sem (submódulo Thoomes).',
    },
    visual: {
      svg:
        SVG_OPEN('Tabla rápida miotomas y ROT C5-T1') +
        SVG_BG +
        `<rect x="14" y="14" width="352" height="22" rx="4" fill="#003B5C"/>` +
        `<text x="36" y="29" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700">Arrel</text>` +
        `<text x="148" y="29" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700">Miotoma (MRC 0–5)</text>` +
        `<text x="272" y="29" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700">ROT</text>` +
        `<text x="334" y="29" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700">Escàpula</text>` +
        /* Filas */
        `<rect x="14" y="38" width="352" height="23" fill="#F8FBFE" stroke="#CBDCEB" stroke-width="0.6"/>` +
        `<text x="36" y="53" text-anchor="middle" fill="#0066A1" font-size="9" font-weight="700">C5</text>` +
        `<text x="148" y="53" text-anchor="middle" fill="#0F172A" font-size="8.5">Deltoide (ABD espatlla)</text>` +
        `<text x="272" y="53" text-anchor="middle" fill="#334155" font-size="8.5">Bicipital</text>` +
        `<text x="334" y="53" text-anchor="middle" fill="#475569" font-size="8">Supraesc.</text>` +
        `<rect x="14" y="61" width="352" height="23" fill="#FFFFFF" stroke="#CBDCEB" stroke-width="0.6"/>` +
        `<text x="36" y="76" text-anchor="middle" fill="#0066A1" font-size="9" font-weight="700">C6</text>` +
        `<text x="148" y="76" text-anchor="middle" fill="#0F172A" font-size="8.5">Bíceps / ext. canell</text>` +
        `<text x="272" y="76" text-anchor="middle" fill="#334155" font-size="8.5">Braquiorrad.</text>` +
        `<text x="334" y="76" text-anchor="middle" fill="#475569" font-size="8">Supraesc.</text>` +
        `<rect x="14" y="84" width="352" height="23" fill="#F8FBFE" stroke="#CBDCEB" stroke-width="0.6"/>` +
        `<text x="36" y="99" text-anchor="middle" fill="#0066A1" font-size="9" font-weight="700">C7</text>` +
        `<text x="148" y="99" text-anchor="middle" fill="#0F172A" font-size="8.5">Tríceps / flex. canell</text>` +
        `<text x="272" y="99" text-anchor="middle" fill="#334155" font-size="8.5">Tricipital</text>` +
        `<text x="334" y="99" text-anchor="middle" fill="#475569" font-size="8">Interesc.</text>` +
        `<rect x="14" y="107" width="352" height="23" fill="#FFFFFF" stroke="#CBDCEB" stroke-width="0.6"/>` +
        `<text x="36" y="122" text-anchor="middle" fill="#0066A1" font-size="9" font-weight="700">C8</text>` +
        `<text x="148" y="122" text-anchor="middle" fill="#0F172A" font-size="8.5">Abd. curt polze / flex. dits</text>` +
        `<text x="272" y="122" text-anchor="middle" fill="#94A3B8" font-size="8.5">—</text>` +
        `<text x="334" y="122" text-anchor="middle" fill="#475569" font-size="8">Infraesc.</text>` +
        `<rect x="14" y="130" width="352" height="23" fill="#F8FBFE" stroke="#CBDCEB" stroke-width="0.6"/>` +
        `<text x="36" y="145" text-anchor="middle" fill="#0066A1" font-size="9" font-weight="700">T1</text>` +
        `<text x="148" y="145" text-anchor="middle" fill="#0F172A" font-size="8.5">1r interossi dorsal</text>` +
        `<text x="272" y="145" text-anchor="middle" fill="#94A3B8" font-size="8.5">—</text>` +
        `<text x="334" y="145" text-anchor="middle" fill="#475569" font-size="8">Med. braç</text>` +
        /* Aviso dermatomes */
        `<rect x="14" y="160" width="352" height="26" rx="5" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2" class="anim-pulse"/>` +
        `<text x="190" y="176" text-anchor="middle" fill="#92400E" font-size="8.5" font-weight="700">Avís: alta variabilitat dermatomètrica · prioritzar MRC i ROT</text>` +
        `</svg>`,
      caption: {
        ca: 'Miotomes MRC, ROT i referència escapular C5–T1. Els dermatomes tenen gran variabilitat.',
        es: 'Miotomas MRC, ROT y referencia escapular C5–T1. Los dermatomas tienen gran variabilidad.',
      },
    },
  },

  /* 9. DDx Braquial Perifèric */
  {
    id: 'cerv_ddx_peripheral',
    category: { ca: 'Diagnòstic Diferencial', es: 'Diagnóstico Diferencial' },
    title: {
      ca: 'DDx Braquial: SDT, Túnel Carpià, Maneguet, NIP i Cubital',
      es: 'DDx Braquial: SDT, Túnel Carpiano, Manguito, NIP y Cubital',
    },
    howTo: {
      ca: 'Contrastar cada sospita radicular amb el seu imitador perifèric: maneguet vs. C5 (mobilitat passiva GH + Arm Squeeze), túnel carpià vs. C6 (Tinel/Phalen/Durkan, possible double crush), nervi interossi posterior vs. C7 (purament motor), cubital vs. C8–T1 (adductor del polze), SDT (Roos/Wright/Eden) i Parsonage-Turner (amiotròfia inflamatòria).',
      es: 'Contrastar cada sospecha radicular con su imitador periférico: manguito vs. C5 (movilidad pasiva GH + Arm Squeeze), túnel carpiano vs. C6 (Tinel/Phalen/Durkan, posible double crush), nervio interóseo posterior vs. C7 (puramente motor), cubital vs. C8–T1 (aductor del pulgar), SDT (Roos/Wright/Eden) y Parsonage-Turner (amiotrofia inflamatoria).',
    },
    positiveVsFalse: {
      ca: 'Positiu real perifèric: clínica distal estricta sense modificació per Spurling/distracció. Atenció al Double Crush: coexistència real de radiculopatia C6 + túnel carpià.',
      es: 'Positivo real periférico: clínica distal estricta sin modificación por Spurling/distracción. Atención al Double Crush: coexistencia real de radiculopatía C6 + túnel carpiano.',
    },
    cutoffs: {
      ca: 'SDT: 90–95% neurogènic (C7–T1), 3–5% vascular. EMG només si discordança clínica-imatge o sospita de double crush (falsos negatius les primeres 3 setmanes).',
      es: 'SDT: 90–95% neurogénico (C7–T1), 3–5% vascular. EMG solo si discordancia clínica-imagen o sospecha de double crush (falsos negativos las primeras 3 semanas).',
    },
    clinicalImpact: {
      ca: 'Evita tractar el coll davant atrapaments perifèrics o passar per alt dolor visceral cardiopulmonar / vascular referit.',
      es: 'Evita tratar el cuello ante atrapamientos periféricos o pasar por alto dolor visceral cardiopulmonar / vascular referido.',
    },
    visual: {
      svg:
        SVG_OPEN('Diagnóstico diferencial braquial C5-T1') +
        SVG_BG +
        `<rect x="14" y="14" width="352" height="22" rx="4" fill="#003B5C"/>` +
        `<text x="190" y="29" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">MATRIU DDx BRAQUIAL (ARREL VS. PERIFÈRIC)</text>` +
        /* 6 tarjetas 2x3 */
        `<rect x="14" y="44" width="170" height="42" rx="6" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.1"/>` +
        `<text x="24" y="60" fill="#003B5C" font-size="8.8" font-weight="700">Maneguet vs. C5</text>` +
        `<text x="24" y="75" fill="#334155" font-size="8">GH passiu indol. · Squeeze (+)</text>` +
        `<rect x="196" y="44" width="170" height="42" rx="6" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.1"/>` +
        `<text x="206" y="60" fill="#003B5C" font-size="8.8" font-weight="700">Túnel carpià vs. C6</text>` +
        `<text x="206" y="75" fill="#334155" font-size="8">Tinel/Phalen · Double Crush</text>` +
        `<rect x="14" y="94" width="170" height="42" rx="6" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.1"/>` +
        `<text x="24" y="110" fill="#0F766E" font-size="8.8" font-weight="700">NIP vs. C7</text>` +
        `<text x="24" y="125" fill="#334155" font-size="8">NIP: motor pur, tríceps intacte</text>` +
        `<rect x="196" y="94" width="170" height="42" rx="6" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.1"/>` +
        `<text x="206" y="110" fill="#0F766E" font-size="8.8" font-weight="700">Cubital vs. C8–T1</text>` +
        `<text x="206" y="125" fill="#334155" font-size="8">Adductor polze afectat cubital</text>` +
        `<rect x="14" y="144" width="170" height="42" rx="6" fill="#FFFBEB" stroke="#D97706" stroke-width="1.1"/>` +
        `<text x="24" y="160" fill="#92400E" font-size="8.8" font-weight="700">SDT (Opercle toràcic)</text>` +
        `<text x="24" y="175" fill="#78350F" font-size="8">Roos · Wright · Eden (C7–T1)</text>` +
        `<rect x="196" y="144" width="170" height="42" rx="6" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.1"/>` +
        `<text x="206" y="160" fill="#991B1B" font-size="8.8" font-weight="700">Parsonage-Turner</text>` +
        `<text x="206" y="175" fill="#7F1D1D" font-size="8">Neuràlgia sense compressió</text>` +
        `</svg>`,
      caption: {
        ca: 'Descartar imitadors perifèrics i recordar possible coexistència Double Crush (C6 + túnel carpià).',
        es: 'Descartar imitadores periféricos y recordar posible coexistencia Double Crush (C6 + túnel carpiano).',
      },
    },
  },

  /* 10. NPQ + painDETECT + CAL-CP */
  {
    id: 'cerv_npq_calcp',
    category: { ca: 'Escales · PROMs i CIE-11', es: 'Escalas · PROMs y CIE-11' },
    title: {
      ca: 'Barem NPQ (/36 vs /32), painDETECT i CAL-CP CIE-11',
      es: 'Baremo NPQ (/36 vs /32), painDETECT y CAL-CP CIE-11',
    },
    howTo: {
      ca: 'NPQ: 9 ítems (0–4). Si condueix dividir per 36; si NO condueix excloure ítem 9 i dividir per 32. painDETECT (Freynhagen 2006): 7 ítems sensorials + evolució (-1/0/+1) + irradiació (0/+2). CAL-CP (Korwisi 2021): aplicar només si > 3 mesos i NO és cefalea/orofacial primari.',
      es: 'NPQ: 9 ítems (0–4). Si conduce dividir entre 36; si NO conduce excluir ítem 9 y dividir entre 32. painDETECT (Freynhagen 2006): 7 ítems sensoriales + evolución (-1/0/+1) + irradiación (0/+2). CAL-CP (Korwisi 2021): aplicar solo si > 3 meses y NO es cefalea/orofacial primario.',
    },
    positiveVsFalse: {
      ca: 'Error freqüent: dividir NPQ per 36 en pacients que no condueixen (infraestima la discapacitat real!) o sumar els ítems 1–3 d’intensitat a painDETECT.',
      es: 'Error frecuente: dividir NPQ entre 36 en pacientes que no conducen (¡infraestima la discapacidad real!) o sumar los ítems 1–3 de intensidad en painDETECT.',
    },
    cutoffs: {
      ca: 'NPQ: 0–24% (.1), 25–39% (.2 baix), 40–49% (.2 alt frontera), ≥ 50% (.3 SR directe). painDETECT (-1..38): ≤ 12 (< 15%), 13–18 (ambigu), ≥ 19 (> 90%). CAL-CP MG30.02 exigeix distress ≥ 3 o interferència ≥ 3.',
      es: 'NPQ: 0–24% (.1), 25–39% (.2 bajo), 40–49% (.2 alto frontera), ≥ 50% (.3 SR directo). painDETECT (-1..38): ≤ 12 (< 15%), 13–18 (ambiguo), ≥ 19 (> 90%). CAL-CP MG30.02 exige distress ≥ 3 o interferencia ≥ 3.',
    },
    clinicalImpact: {
      ca: 'NPQ ≥ 40% frontera o ≥ 50% deriva a SR (OC AD00001). CIE-11 documenta MG30.02 (2014134682), MG30.31 espondilosi (1138151236) o MG30.50 (869493945) / MG30.51.',
      es: 'NPQ ≥ 40% frontera o ≥ 50% deriva a SR (OC AD00001). CIE-11 documenta MG30.02 (2014134682), MG30.31 espondilosis (1138151236) o MG30.50 (869493945) / MG30.51.',
    },
    visual: {
      svg: SVG_OPEN('Baremos NPQ, painDETECT y CAL-CP CIE-11') +
        SVG_BG +
        /* NPQ barra */
        `<text x="16" y="28" fill="#003B5C" font-size="9" font-weight="700">NPQ (Condueix: /36 · No: /32)</text>` +
        `<rect x="16" y="36" width="87" height="22" rx="4" fill="#16A34A"/>` +
        `<rect x="105" y="36" width="87" height="22" rx="4" fill="#0D9488"/>` +
        `<rect x="194" y="36" width="84" height="22" rx="4" fill="#D97706"/>` +
        `<rect x="280" y="36" width="84" height="22" rx="4" fill="#DC2626"/>` +
        `<text x="59" y="50" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">0–24% APiC</text>` +
        `<text x="148" y="50" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">25–39% APiC</text>` +
        `<text x="236" y="50" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">40–49% *</text>` +
        `<text x="322" y="50" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">≥50% SR</text>` +
        `<text x="190" y="70" text-anchor="middle" fill="#64748B" font-size="7.8">* Frontera: valorar IT / ànim descompensat → SR</text>` +
        /* painDETECT barra */
        `<text x="16" y="92" fill="#003B5C" font-size="9" font-weight="700">painDETECT (-1 a 38 · Sn 85% / Sp 80%)</text>` +
        `<rect x="16" y="100" width="128" height="22" rx="4" fill="#16A34A"/>` +
        `<rect x="146" y="100" width="92" height="22" rx="4" fill="#D97706"/>` +
        `<rect x="240" y="100" width="124" height="22" rx="4" fill="#DC2626" class="anim-pulse"/>` +
        `<text x="80" y="114" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">-1 a 12 (&lt;15%)</text>` +
        `<text x="192" y="114" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">13–18 Ambigu</text>` +
        `<text x="302" y="114" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">19–38 (&gt;90%)</text>` +
        /* CAL-CP caja */
        `<rect x="16" y="136" width="348" height="48" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="26" y="153" fill="#003B5C" font-size="9" font-weight="700">CAL-CP CIE-11 (&gt; 3 mesos · excl. cefalea)</text>` +
        `<text x="26" y="167" fill="#334155" font-size="8">MG30.02 Primari (distress/interf. ≥3) · MG30.31 Espond.</text>` +
        `<text x="26" y="178" fill="#334155" font-size="8">MG30.50 Medul·lar · MG30.51 Radic. · MG30.20 S13.4</text>` +
        `</svg>`,
      svgEs: SVG_OPEN('Baremos NPQ, painDETECT y CAL-CP CIE-11') +
        SVG_BG +
        /* NPQ barra */
        `<text x="16" y="28" fill="#003B5C" font-size="9" font-weight="700">NPQ (Conduce: /36 · No: /32)</text>` +
        `<rect x="16" y="36" width="87" height="22" rx="4" fill="#16A34A"/>` +
        `<rect x="105" y="36" width="87" height="22" rx="4" fill="#0D9488"/>` +
        `<rect x="194" y="36" width="84" height="22" rx="4" fill="#D97706"/>` +
        `<rect x="280" y="36" width="84" height="22" rx="4" fill="#DC2626"/>` +
        `<text x="59" y="50" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">0–24% APiC</text>` +
        `<text x="148" y="50" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">25–39% APiC</text>` +
        `<text x="236" y="50" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">40–49% *</text>` +
        `<text x="322" y="50" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">≥50% SR</text>` +
        `<text x="190" y="70" text-anchor="middle" fill="#64748B" font-size="7.8">* Frontera: valorar IT / ánimo descompensado → SR</text>` +
        /* painDETECT barra */
        `<text x="16" y="92" fill="#003B5C" font-size="9" font-weight="700">painDETECT (-1 a 38 · Sn 85% / Sp 80%)</text>` +
        `<rect x="16" y="100" width="128" height="22" rx="4" fill="#16A34A"/>` +
        `<rect x="146" y="100" width="92" height="22" rx="4" fill="#D97706"/>` +
        `<rect x="240" y="100" width="124" height="22" rx="4" fill="#DC2626" class="anim-pulse"/>` +
        `<text x="80" y="114" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">-1 a 12 (&lt;15%)</text>` +
        `<text x="192" y="114" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">13–18 Ambiguo</text>` +
        `<text x="302" y="114" text-anchor="middle" fill="#FFFFFF" font-size="8" font-weight="700">19–38 (&gt;90%)</text>` +
        /* CAL-CP caja */
        `<rect x="16" y="136" width="348" height="48" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="26" y="153" fill="#003B5C" font-size="9" font-weight="700">CAL-CP CIE-11 (&gt; 3 meses · excl. cefalea)</text>` +
        `<text x="26" y="167" fill="#334155" font-size="8">MG30.02 Primario (distress/interf. ≥3) · MG30.31 Espond.</text>` +
        `<text x="26" y="178" fill="#334155" font-size="8">MG30.50 Medular · MG30.51 Radic. · MG30.20 S13.4</text>` +
        `</svg>`,
      caption: {
        ca: 'Punts de tall oficials de NPQ (/36 vs /32), painDETECT (-1..38) i CAL-CP CIE-11.',
        es: 'Puntos de corte oficiales de NPQ (/36 vs /32), painDETECT (-1..38) y CAL-CP CIE-11.',
      },
    },
  },

  /* 11. Model Híbrid 3 Pilars + Botó de Volum */
  {
    id: 'cerv_three_pillars',
    category: { ca: 'Tractament · Exercici', es: 'Tratamiento · Ejercicio' },
    title: {
      ca: 'Model Híbrid 3 Pilars i Pauta de Crisi («Botó de Volum»)',
      es: 'Modelo Híbrido 3 Pilares y Pauta de Crisis («Botón de Volumen»)',
    },
    howTo: {
      ca: 'Pilar 1: ROM suau (flex-ext, rotacions, chin tuck; testar preferència direccional). Pilar 2: flexors profunds DNF (supí 22–26 → 26–30 mmHg, 10×10 s → sedestació). Pilar 3: estabilitat escapular (autocorrecció 3×20 s + força 3–4 d/setm. serrat / trapezi mitjà-inferior). Crisi: 10 retraccions + 10 chin tucks + 3×20 s escàpula.',
      es: 'Pilar 1: ROM suave (flex-ext, rotaciones, chin tuck; testar preferencia direccional). Pilar 2: flexores profundos DNF (supino 22–26 → 26–30 mmHg, 10×10 s → sedestación). Pilar 3: estabilidad escapular (autocorrección 3×20 s + fuerza 3–4 d/sem serrato / trapecio medio-inferior). Crisis: 10 retracciones + 10 chin tucks + 3×20 s escápula.',
    },
    positiveVsFalse: {
      ca: 'Resposta positiva: centralització o reducció de símptomes i retorn al basal en ≤ 24 h (EVA ≤ 3–4/10). Si apareix dolor distal nou o mareig atípic, rebaixar dosi o aturar.',
      es: 'Respuesta positiva: centralización o reducción de síntomas y retorno al basal en ≤ 24 h (EVA ≤ 3–4/10). Si aparece dolor distal nuevo o mareo atípico, bajar dosis o detener.',
    },
    cutoffs: {
      ca: 'Aeròbic ICS: progressar de 15–20 min RPE 2–3/10 (5–7 d/setm.) cap a ≥ 150 min/setm. Micropauses actives: 2–3 min cada 30–45 min de pantalla o conducció.',
      es: 'Aeróbico ICS: progresar de 15–20 min RPE 2–3/10 (5–7 d/sem) hacia ≥ 150 min/sem. Micropausas activas: 2–3 min cada 30–45 min de pantalla o conducción.',
    },
    clinicalImpact: {
      ca: 'Connectat al catàleg Canal Salut S02–S07 (RPE 3–4 fins 7–8/10). Alta funcional SEFID amb DNF consolidat ≥ 6–8 setm. i manteniment 2 d/setm.',
      es: 'Conectado al catálogo Canal Salut S02–S07 (RPE 3–4 hasta 7–8/10). Alta funcional SEFID con DNF consolidado ≥ 6–8 sem y mantenimiento 2 d/sem.',
    },
    visual: {
      svg:
        SVG_OPEN('Modelo híbrido de 3 pilares y botón de volumen') +
        SVG_BG +
        /* 3 pilares */
        `<rect x="16" y="20" width="108" height="106" rx="8" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.3"/>` +
        `<text x="70" y="38" text-anchor="middle" fill="#003B5C" font-size="9" font-weight="700">PILAR 1 · ROM</text>` +
        `<circle cx="70" cy="64" r="12" fill="#FFFFFF" stroke="#0066A1" stroke-width="1.4" class="anim-tilt-l" style="transform-box:fill-box;transform-origin:center bottom"/>` +
        `<text x="70" y="96" text-anchor="middle" fill="#334155" font-size="8.2">Chin tuck suau</text>` +
        `<text x="70" y="110" text-anchor="middle" fill="#475569" font-size="7.8">10–15 reps / 2–3 h</text>` +
        `<rect x="136" y="20" width="108" height="106" rx="8" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.3"/>` +
        `<text x="190" y="38" text-anchor="middle" fill="#0F766E" font-size="9" font-weight="700">PILAR 2 · DNF</text>` +
        `<rect x="168" y="54" width="44" height="22" rx="6" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.4" class="anim-pulse"/>` +
        `<text x="190" y="68" text-anchor="middle" fill="#0F766E" font-size="8" font-weight="700">10×10 s</text>` +
        `<text x="190" y="96" text-anchor="middle" fill="#334155" font-size="8.2">Flexors profunds</text>` +
        `<text x="190" y="110" text-anchor="middle" fill="#475569" font-size="7.8">22–30 mmHg</text>` +
        `<rect x="256" y="20" width="108" height="106" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.3"/>` +
        `<text x="310" y="38" text-anchor="middle" fill="#1E40AF" font-size="9" font-weight="700">PILAR 3 · ESC.</text>` +
        `<path d="M294 64 L326 64" stroke="#2563EB" stroke-width="2.4" class="anim-squeeze" style="transform-box:fill-box;transform-origin:center"/>` +
        `<circle cx="290" cy="64" r="6" fill="#93C5FD" stroke="#1E40AF" stroke-width="1.2"/>` +
        `<circle cx="330" cy="64" r="6" fill="#93C5FD" stroke="#1E40AF" stroke-width="1.2"/>` +
        `<text x="310" y="96" text-anchor="middle" fill="#334155" font-size="8.2">Serrat / Trapezi</text>` +
        `<text x="310" y="110" text-anchor="middle" fill="#475569" font-size="7.8">3×20 s · 3–4 d/setm.</text>` +
        /* Banda inferior Botón de volumen */
        `<rect x="16" y="138" width="348" height="46" rx="8" fill="#003B5C"/>` +
        `<text x="190" y="156" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">PAUTA DE CRISI («BOTÓ DE VOLUM»)</text>` +
        `<text x="190" y="173" text-anchor="middle" fill="#BAE6FD" font-size="8.4">10 retraccions assegut + 10 chin tucks + 3×20 s escàpula</text>` +
        `</svg>`,
      caption: {
        ca: 'Tres pilars progressius i pauta de crisi immediata. Micropauses 2–3 min cada 30–45 min.',
        es: 'Tres pilares progresivos y pauta de crisis inmediata. Micropausas 2–3 min cada 30–45 min.',
      },
    },
  },

  /* 12. Mareig Cervicogènic VOR */
  {
    id: 'cerv_vor_dizziness',
    category: { ca: 'Submòdul · Vertigen', es: 'Submódulo · Vértigo' },
    title: {
      ca: 'Mareig Cervicogènic: Oculomotors → VOR x1 → VOR x2',
      es: 'Mareo Cervicogénico: Oculomotores → VOR x1 → VOR x2',
    },
    howTo: {
      ca: 'Només després de descartar 5D-3N / VBI. Fase 1: seguiment oculomotor amb cap fix (20 reps lentes). Fase 2: VOR x1 (fixar lletra a 1–2 m movent cap «no-no»/«sí-sí» 1–2 min per pla, 2–3/dia; assegut → bipedestació → fons complex). Fase 3: VOR x2, ulls tancats / plataformes baixes i punter làser (JPE).',
      es: 'Solo tras descartar 5D-3N / VBI. Fase 1: seguimiento oculomotor con cabeza fija (20 reps lentas). Fase 2: VOR x1 (fijar letra a 1–2 m moviendo cabeza «no-no»/«sí-sí» 1–2 min por plano, 2–3/día; sentado → bipedestación → fondo complejo). Fase 3: VOR x2, ojos cerrados / plataformas bajas y puntero láser (JPE).',
    },
    positiveVsFalse: {
      ca: 'Resposta esperada: mareig lleu que cedeix en pocs minuts sense visió borrosa persistent. NO avançar a VOR x2 fins a tolerar VOR x1 estable.',
      es: 'Respuesta esperada: mareo leve que cede en pocos minutos sin visión borrosa persistente. NO avanzar a VOR x2 hasta tolerar VOR x1 estable.',
    },
    cutoffs: {
      ca: 'Alerta de parada obligatòria: aturar i consultar si apareix debilitat, adormiment, diplopia, disàrtria o canvis visuals diferents del mareig habitual.',
      es: 'Alerta de parada obligatoria: detener y consultar si aparece debilidad, adormecimiento, diplopia, disartria o cambios visuales distintos al mareo habitual.',
    },
    clinicalImpact: {
      ca: 'Submòdul complementari en dolor cervical amb mareig no vascular (incl. S13.4 estabilitzat en SR).',
      es: 'Submódulo complementario en dolor cervical con mareo no vascular (incl. S13.4 estabilizado en SR).',
    },
    visual: {
      svg:
        SVG_OPEN('Progresión mareo cervicogénico VOR x1 y x2') +
        SVG_BG +
        /* Fase 1 */
        `<rect x="14" y="20" width="108" height="106" rx="8" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="68" y="36" text-anchor="middle" fill="#003B5C" font-size="8.8" font-weight="700">1. Oculomotors</text>` +
        `<circle cx="68" cy="68" r="14" fill="#FFFFFF" stroke="#0066A1" stroke-width="1.4"/>` +
        `<circle cx="68" cy="68" r="4" fill="#0066A1" class="anim-slide-x"/>` +
        `<text x="68" y="100" text-anchor="middle" fill="#334155" font-size="8">Cap fix · 20 reps</text>` +
        `<text x="68" y="114" text-anchor="middle" fill="#475569" font-size="7.8">Lentes</text>` +
        /* Flecha 1->2 */
        `<polygon points="131,73 124,68 124,78" fill="#0066A1"/>` +
        /* Fase 2 */
        `<rect x="136" y="20" width="108" height="106" rx="8" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.3"/>` +
        `<text x="190" y="36" text-anchor="middle" fill="#0F766E" font-size="8.8" font-weight="700">2. VOR x1</text>` +
        `<rect x="156" y="54" width="22" height="24" rx="4" fill="#FFFFFF" stroke="#0D9488" stroke-width="1.4"/>` +
        `<text x="167" y="70" text-anchor="middle" fill="#0F766E" font-size="11" font-weight="700">A</text>` +
        `<circle cx="212" cy="66" r="12" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.4" class="anim-rotate-cw" style="transform-box:fill-box;transform-origin:center"/>` +
        `<text x="212" y="69" text-anchor="middle" fill="#0F766E" font-size="7" font-weight="700">CAP</text>` +
        `<text x="190" y="100" text-anchor="middle" fill="#334155" font-size="8">Lletra a 1–2 m</text>` +
        `<text x="190" y="114" text-anchor="middle" fill="#475569" font-size="7.8">1–2 min · 2–3/dia</text>` +
        /* Flecha 2->3 */
        `<polygon points="253,73 246,68 246,78" fill="#0D9488"/>` +
        /* Fase 3 */
        `<rect x="258" y="20" width="108" height="106" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.2"/>` +
        `<text x="312" y="36" text-anchor="middle" fill="#1E40AF" font-size="8.8" font-weight="700">3. VOR x2 + JPE</text>` +
        `<rect x="274" y="54" width="22" height="24" rx="4" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.4" class="anim-slide-y"/>` +
        `<text x="285" y="70" text-anchor="middle" fill="#1E40AF" font-size="11" font-weight="700">A</text>` +
        `<circle cx="332" cy="66" r="12" fill="#DBEAFE" stroke="#1E40AF" stroke-width="1.4" class="anim-rotate-ccw" style="transform-box:fill-box;transform-origin:center"/>` +
        `<text x="332" y="69" text-anchor="middle" fill="#1E40AF" font-size="7" font-weight="700">CAP</text>` +
        `<text x="312" y="100" text-anchor="middle" fill="#334155" font-size="8">Fons complex / làser</text>` +
        `<text x="312" y="114" text-anchor="middle" fill="#475569" font-size="7.8">Si VOR x1 estable</text>` +
        /* Alerta parada */
        `<rect x="14" y="138" width="352" height="46" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.4" class="anim-pulse"/>` +
        `<text x="190" y="156" text-anchor="middle" fill="#991B1B" font-size="9" font-weight="700">ALERTA DE PARADA OBLIGATÒRIA</text>` +
        `<text x="190" y="172" text-anchor="middle" fill="#7F1D1D" font-size="8.3">Aturar si debilitat, adormiment o visió diferent al mareig habitual</text>` +
        `</svg>`,
      caption: {
        ca: 'Progressió segura: Oculomotors → VOR x1 → VOR x2 / JPE. Només amb 5D-3N negatiu.',
        es: 'Progresión segura: Oculomotores → VOR x1 → VOR x2 / JPE. Solo con 5D-3N negativo.',
      },
    },
  },
];

export default CERVICAL_GUIDES;
