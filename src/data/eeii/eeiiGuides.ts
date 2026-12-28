/* 12 guías clínicas bilingües (CA/ES) con esquemas SVG animados 100 % offline para Extremidad Inferior (EEII v1.0.0).
 * Usa exclusivamente las clases globales de animación de src/index.css (sin @keyframes en JS).
 * Todos los SVG emplean viewBox="0 0 380 200", márgenes amplios y etiquetas cortas para evitar desbordamientos.
 */
import type { ClinicalGuideItem } from '../../ui/shared/GuideDrawer.tsx';

const SVG_OPEN = (ariaLabel: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 200" class="cl-anim-svg" role="img" aria-label="${ariaLabel}" font-family="system-ui, -apple-system, sans-serif">`;

const SVG_BG =
  `<rect x="0" y="0" width="380" height="200" rx="10" fill="#F8FBFE"/>` +
  `<rect x="6" y="6" width="368" height="188" rx="8" fill="#FFFFFF" stroke="#CBDCEB" stroke-width="1.2"/>`;

export const EEII_GUIDES: ClinicalGuideItem[] = [
  /* 1. Porta de Seguretat EEII */
  {
    id: 'eeii_red_flags_ottawa_wells',
    category: { ca: 'Seguretat · Filtre 0', es: 'Seguridad · Filtro 0' },
    title: {
      ca: 'Porta de Seguretat EEII (Sèptica, Ottawa, Wells i SONK)',
      es: 'Puerta de Seguridad EEII (Séptica, Ottawa, Wells y SONK)',
    },
    howTo: {
      ca: 'Comprovar abans de puntuar WOMAC o prescriure exercici: artritis sèptica (calor, eritema, febre > 38 °C, vessament tens), Ottawa Knee Rules post-trauma (≥ 55a, ròtula, cap peroné, flexió < 90°, < 4 passos), Wells TVP (edema > 3 cm, calor, immobilització, absència polsos) i SONK/SIFK.',
      es: 'Comprobar antes de puntuar WOMAC o prescribir ejercicio: artritis séptica (calor, eritema, fiebre > 38 °C, derrame tenso), Ottawa Knee Rules post-trauma (≥ 55a, rótula, cabeza peroné, flexión < 90°, < 4 pasos), Wells TVP (edema > 3 cm, calor, inmovilización, ausencia pulsos) y SONK/SIFK.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: febre + vessament agut tens, incapacitat de fer 4 passos post-trauma o edema unilateral > 3 cm. Fals positiu: dolor mecànic crònic amb rigidesa breu ≤ 30 min sense calor ni trauma.',
      es: 'Positivo real: fiebre + derrame agudo tenso, incapacidad de dar 4 pasos post-trauma o edema unilateral > 3 cm. Falso positivo: dolor mecánico crónico con rigidez breve ≤ 30 min sin calor ni trauma.',
    },
    cutoffs: {
      ca: 'Ottawa Knee Rules: Sn ~98–100%. Qualsevol criteri positiu post-trauma indica RX urgent. Wells + fredor distal o artritis sèptica = Urgències IMMEDIATA.',
      es: 'Ottawa Knee Rules: Sn ~98–100%. Cualquier criterio positivo post-trauma indica RX urgente. Wells + frialdad distal o artritis séptica = Urgencias INMEDIATA.',
    },
    clinicalImpact: {
      ca: 'Sèptica / Ottawa+ / Wells+ / cauda equina → Urgències Hospitalàries. SONK / SIFK / neoplàsia → COT Preferent (RM + descàrrega protegida).',
      es: 'Séptica / Ottawa+ / Wells+ / cauda equina → Urgencias Hospitalarias. SONK / SIFK / neoplasia → COT Preferente (RM + descarga protegida).',
    },
    visual: {
      svg:
        SVG_OPEN('Puerta de seguridad EEII Ottawa Wells y séptica') +
        SVG_BG +
        `<rect x="14" y="14" width="352" height="22" rx="4" fill="#003B5C"/>` +
        `<text x="190" y="29" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">FILTRE 0 EEII · BLOQUEIG IMMEDIAT</text>` +
        /* 4 cuadrantes seguros */
        `<rect x="14" y="44" width="170" height="62" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3" class="anim-pulse"/>` +
        `<text x="24" y="61" fill="#991B1B" font-size="9" font-weight="700">1. Artritis sèptica</text>` +
        `<text x="24" y="75" fill="#7F1D1D" font-size="8">Calor · Febre &gt;38 °C · Tens</text>` +
        `<text x="24" y="92" fill="#991B1B" font-size="8" font-weight="700">→ Urgències IMMEDIATA</text>` +
        `<rect x="196" y="44" width="170" height="62" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3"/>` +
        `<text x="206" y="61" fill="#991B1B" font-size="9" font-weight="700">2. Ottawa Knee Rules</text>` +
        `<text x="206" y="75" fill="#7F1D1D" font-size="8">≥55a · Ròtula · Peroné · &lt;90°</text>` +
        `<text x="206" y="92" fill="#991B1B" font-size="8" font-weight="700">&lt;4 passos · Sn ~98–100%</text>` +
        `<rect x="14" y="114" width="170" height="66" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3"/>` +
        `<text x="24" y="131" fill="#991B1B" font-size="9" font-weight="700">3. Wells TVP / Isquèmia</text>` +
        `<text x="24" y="146" fill="#7F1D1D" font-size="8">Edema &gt;3 cm · Calor · Polsos</text>` +
        `<text x="24" y="163" fill="#991B1B" font-size="8" font-weight="700">→ Urgències vascular</text>` +
        `<rect x="196" y="114" width="170" height="66" rx="7" fill="#FFFBEB" stroke="#D97706" stroke-width="1.3"/>` +
        `<text x="206" y="131" fill="#92400E" font-size="9" font-weight="700">4. SONK / SIFK / Estrès</text>` +
        `<text x="206" y="146" fill="#78350F" font-size="8">Dolor sobtat &gt;55a / nocturn</text>` +
        `<text x="206" y="163" fill="#92400E" font-size="8" font-weight="700">→ COT Pref. (RM + descàrr.)</text>` +
        `</svg>`,
      caption: {
        ca: 'Bloqueig Filtre 0 davant infecció, fractura (Ottawa), TVP (Wells) o necrosi / estrès (SONK/SIFK).',
        es: 'Bloqueo Filtro 0 ante infección, fractura (Ottawa), TVP (Wells) o necrosis / estrés (SONK/SIFK).',
      },
    },
  },

  /* 2. Exploració per Capes */
  {
    id: 'eeii_layering_concept',
    category: { ca: 'Exploració · Estratègia', es: 'Exploración · Estrategia' },
    title: {
      ca: 'Exploració per Capes (Layering Concept 1–4) i Cribratge Creuat',
      es: 'Exploración por Capas (Layering Concept 1–4) y Cribado Cruzado',
    },
    howTo: {
      ca: 'Seguir ordre obligatori de menor a major provocació: Capa 1 (dinàmica, marxa, squat, lumbar/Laslett), Capa 2 (tendó, palpació, MRC/LSI, WBLT), Capa 3 (sweep test, goniometria 0°/90° genoll, ≥95°/RI maluc), Capa 4 (alta provocació meniscal/lligamentosa al final).',
      es: 'Seguir orden obligatorio de menor a mayor provocación: Capa 1 (dinámica, marcha, squat, lumbar/Laslett), Capa 2 (tendón, palpación, MRC/LSI, WBLT), Capa 3 (sweep test, goniometría 0°/90° rodilla, ≥95°/RI cadera), Capa 4 (alta provocación meniscal/ligamentosa al final).',
    },
    positiveVsFalse: {
      ca: 'Error freqüent: començar per estrés lligamentós/meniscal en fase irritable contamina la resta de l’exploració. Sempre descartar maluc en dolor anterior de genoll i lumbar/Laslett en maluc posterior.',
      es: 'Error frecuente: empezar por estrés ligamentoso/meniscal en fase irritable contamina el resto de la exploración. Siempre descartar cadera en dolor anterior de rodilla y lumbar/Laslett en cadera posterior.',
    },
    cutoffs: {
      ca: 'Llindars funcionals FisioAPiC: flexió genoll ≥ 90°, flexió maluc ≥ 95°, MRC 5/5 i absència de Trendelenburg franc.',
      es: 'Umbrales funcionales FisioAPiC: flexión rodilla ≥ 90°, flexión cadera ≥ 95°, MRC 5/5 y ausencia de Trendelenburg franco.',
    },
    clinicalImpact: {
      ca: 'En mode concomitant (Genoll + Maluc), s’activen automàticament ambdós cribratges creuats.',
      es: 'En modo concomitante (Rodilla + Cadera), se activan automáticamente ambos cribados cruzados.',
    },
    visual: {
      svg:
        SVG_OPEN('Exploración por capas Layering Concept') +
        SVG_BG +
        `<rect x="14" y="16" width="224" height="32" rx="6" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="24" y="36" fill="#003B5C" font-size="8.6" font-weight="700">Capa 1 · Marxa, Squat, Lumbar/Laslett</text>` +
        `<rect x="14" y="56" width="224" height="32" rx="6" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="24" y="76" fill="#0F766E" font-size="8.6" font-weight="700">Capa 2 · Tendó, MRC/HHD, WBLT</text>` +
        `<rect x="14" y="96" width="224" height="32" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.2"/>` +
        `<text x="24" y="116" fill="#1E40AF" font-size="8.6" font-weight="700">Capa 3 · Sweep test, ROM (90° / 95°)</text>` +
        `<rect x="14" y="136" width="224" height="32" rx="6" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/>` +
        `<text x="24" y="156" fill="#92400E" font-size="8.6" font-weight="700">Capa 4 · Estrès al final (no si agut)</text>` +
        /* Flecha progresión y caja cribado cruzado */
        `<path d="M242 32 L254 32 L254 152 L242 152" fill="none" stroke="#0066A1" stroke-width="1.6" stroke-dasharray="4 3" class="anim-flow"/>` +
        `<rect x="260" y="36" width="106" height="58" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.2" class="anim-pulse"/>` +
        `<text x="313" y="56" text-anchor="middle" fill="#991B1B" font-size="8.3" font-weight="700">Genoll anterior</text>` +
        `<text x="313" y="72" text-anchor="middle" fill="#7F1D1D" font-size="7.8">Cribrar MALUC</text>` +
        `<text x="313" y="84" text-anchor="middle" fill="#7F1D1D" font-size="7.6">(FADIR / FABER)</text>` +
        `<rect x="260" y="106" width="106" height="58" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.2"/>` +
        `<text x="313" y="126" text-anchor="middle" fill="#991B1B" font-size="8.3" font-weight="700">Maluc posterior</text>` +
        `<text x="313" y="142" text-anchor="middle" fill="#7F1D1D" font-size="7.8">Cribrar LUMBAR</text>` +
        `<text x="313" y="154" text-anchor="middle" fill="#7F1D1D" font-size="7.6">(L4–S1 / Laslett)</text>` +
        `<text x="190" y="185" text-anchor="middle" fill="#475569" font-size="8">Ordre creixent de provocació per evitar falsos positius</text>` +
        `</svg>`,
      caption: {
        ca: 'De la Capa 1 (dinàmica) a la 4 (provocació) + cribratge creuat maluc/lumbar.',
        es: 'De la Capa 1 (dinámica) a la 4 (provocación) + cribado cruzado cadera/lumbar.',
      },
    },
  },

  /* 3. Artrosi de Genoll: NICE i Décary */
  {
    id: 'eeii_knee_oa_clusters',
    category: { ca: 'Genoll · Clústers OA', es: 'Rodilla · Clústeres OA' },
    title: {
      ca: 'OA Genoll (M17): NICE NG226, Modificat i Clúster de Décary',
      es: 'OA Rodilla (M17): NICE NG226, Modificado y Clúster de Décary',
    },
    howTo: {
      ca: 'NICE NG226: ≥ 45 anys + dolor relacionat amb activitat + rigidesa matinal ≤ 30 min (o absència). Modificat afegeix crepitació/engrossiment ossi. Décary combina edat, IMC, malalineació, crepitació i falta d’extensió passiva.',
      es: 'NICE NG226: ≥ 45 años + dolor relacionado con actividad + rigidez matinal ≤ 30 min (o ausencia). Modificado añade crepitación/engrosamiento óseo. Décary combina edad, IMC, malalineación, crepitación y falta de extensión pasiva.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: diagnòstic clínic directe sense necessitat de RX rutinària. Fals positiu / alarma: rigidesa > 45–60 min o vessament calent → sospitar artropatia inflamatòria.',
      es: 'Positivo real: diagnóstico clínico directo sin necesidad de RX rutinaria. Falso positivo / alarma: rigidez > 45–60 min o derrame caliente → sospechar artropatía inflamatoria.',
    },
    cutoffs: {
      ca: 'NICE NG226: Sn 0.84, Sp 0.85, LR+ 5.60, LR- 0.19. Modificat: Sn 0.89, Sp 0.85, LR+ 5.93, LR- 0.13. Décary: LR+ 13.6 (confirma), LR- 0.11 (exclou).',
      es: 'NICE NG226: Sn 0.84, Sp 0.85, LR+ 5.60, LR- 0.19. Modificado: Sn 0.89, Sp 0.85, LR+ 5.93, LR- 0.13. Décary: LR+ 13.6 (confirma), LR- 0.11 (excluye).',
    },
    clinicalImpact: {
      ca: 'Estratègia GLA:D / OARSI / PEAK (bandes vermell→verd→blau→negre, força 2–3 d/setm. RPE 7–8/10 + aeròbic 150 min/setm.). NO artroscòpia de neteja.',
      es: 'Estrategia GLA:D / OARSI / PEAK (bandas rojo→verde→azul→negro, fuerza 2–3 d/sem RPE 7–8/10 + aeróbico 150 min/sem). NO artroscopia de limpieza.',
    },
    visual: {
      svg:
        SVG_OPEN('OA rodilla NICE NG226 y Décary') +
        SVG_BG +
        `<rect x="14" y="14" width="352" height="22" rx="4" fill="#003B5C"/>` +
        `<text x="190" y="29" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">DIAGNÒSTIC CLÍNIC OA GENOLL (SENSE RX)</text>` +
        /* NICE */
        `<rect x="14" y="44" width="170" height="82" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.3"/>` +
        `<text x="24" y="61" fill="#003B5C" font-size="9" font-weight="700">NICE NG226 / Modificat</text>` +
        `<text x="24" y="76" fill="#334155" font-size="8">≥45a + Activitat + ≤30 min</text>` +
        `<text x="24" y="92" fill="#0066A1" font-size="8.2" font-weight="700">NICE: LR+ 5.60 · LR- 0.19</text>` +
        `<text x="24" y="106" fill="#0F766E" font-size="8.2" font-weight="700">Mod: LR+ 5.93 · LR- 0.13</text>` +
        `<text x="24" y="119" fill="#475569" font-size="7.6">Badge: Evidència ALTA</text>` +
        /* Décary */
        `<rect x="196" y="44" width="170" height="82" rx="7" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.3" class="anim-pulse"/>` +
        `<text x="206" y="61" fill="#0F766E" font-size="9" font-weight="700">Clúster de Décary</text>` +
        `<text x="206" y="76" fill="#334155" font-size="8">Edat+IMC+Eix+Crep.+Ext.</text>` +
        `<text x="206" y="94" fill="#0F766E" font-size="8.6" font-weight="700">LR+ 13.6 (Confirma)</text>` +
        `<text x="206" y="109" fill="#0066A1" font-size="8.2" font-weight="700">LR- 0.11 (Exclou)</text>` +
        `<text x="206" y="121" fill="#475569" font-size="7.6">Badge: Referència ALTA</text>` +
        /* Progresión bandas OA */
        `<rect x="14" y="138" width="352" height="44" rx="7" fill="#F8FAFC" stroke="#CBDCEB" stroke-width="1.2"/>` +
        `<text x="24" y="154" fill="#003B5C" font-size="8.3" font-weight="700">GLA:D / PEAK · Bandes progressives (NO artroscòpia):</text>` +
        `<rect x="24" y="161" width="60" height="12" rx="3" fill="#DC2626"/>` +
        `<rect x="92" y="161" width="60" height="12" rx="3" fill="#16A34A"/>` +
        `<rect x="160" y="161" width="60" height="12" rx="3" fill="#0284C7"/>` +
        `<rect x="228" y="161" width="60" height="12" rx="3" fill="#1E293B"/>` +
        `<circle cx="316" cy="167" r="6" fill="#0D9488" class="anim-slide-x"/>` +
        `</svg>`,
      caption: {
        ca: 'Diagnòstic clínic d’alta fiabilitat (NICE NG226, Décary) sense RX rutinària.',
        es: 'Diagnóstico clínico de alta fiabilidad (NICE NG226, Décary) sin RX rutinaria.',
      },
    },
  },

  /* 4. DFP: Squat, Herrington, AKPP i alerta Clarke */
  {
    id: 'eeii_dfp_squat_herrington',
    category: { ca: 'Genoll · Femoropatel·lar', es: 'Rodilla · Femoropatelar' },
    title: {
      ca: 'DFP (M22): Squat, Herrington, AKPP i Alerta Vermella Clarke',
      es: 'DFP (M22): Squat, Herrington, AKPP y Aviso Rojo Clarke',
    },
    howTo: {
      ca: 'Avaluar amb Test de Sentadilla (Squat), Step-down unipodal + checklist de qualitat de moviment Herrington (0–10, valc dinàmic) i Anterior Knee Pain Provocation Test (unipodal 60°, 45 s; tall ≥ 1.25/10). Descartar origen a maluc.',
      es: 'Evaluar con Test de Sentadilla (Squat), Step-down unipodal + checklist de calidad de movimiento Herrington (0–10, valgo dinámico) y Anterior Knee Pain Provocation Test (unipodal 60°, 45 s; corte ≥ 1.25/10). Descartar origen en cadera.',
    },
    positiveVsFalse: {
      ca: 'Positiu real: dolor anterior reproduït en càrrega (Squat/AKPP). ALERTA CLARKE: compressió retropatel·lar produeix moltíssims falsos positius en gent sana — NO utilitzar-lo aïllat.',
      es: 'Positivo real: dolor anterior reproducido en carga (Squat/AKPP). ALERTA CLARKE: compresión retropatelar produce muchísimos falsos positivos en sanos — NO usarlo aislado.',
    },
    cutoffs: {
      ca: 'Squat: Sn 91–94%, Sp 46–50%, LR- ~0.15–0.20 (alta Sn). AKPP: Sn 82%, Sp 89%, LR+ 7.6 (monitor funcional). Clarke: Sn 28–48%, Sp 67–75%, LR+ ~1.5.',
      es: 'Squat: Sn 91–94%, Sp 46–50%, LR- ~0.15–0.20 (alta Sn). AKPP: Sn 82%, Sp 89%, LR+ 7.6 (monitor funcional). Clarke: Sn 28–48%, Sp 67–75%, LR+ ~1.5.',
    },
    clinicalImpact: {
      ca: 'Tractament JOSPT: força combinada maluc + genoll 3 d/setm. (RPE 7–8/10), trencar signe del cinema cada 45–60 min i revisar WBLT de turmell.',
      es: 'Tratamiento JOSPT: fuerza combinada cadera + rodilla 3 d/sem (RPE 7–8/10), romper signo del cine cada 45–60 min y revisar WBLT de tobillo.',
    },
    visual: {
      svg:
        SVG_OPEN('DFP Squat Herrington AKPP y aviso Clarke') +
        SVG_BG +
        /* Rodilla en squat animada */
        `<rect x="14" y="18" width="110" height="164" rx="8" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="69" y="35" text-anchor="middle" fill="#0F766E" font-size="8.8" font-weight="700">Squat / Step-down</text>` +
        `<g class="anim-tilt-l" style="transform-box:fill-box;transform-origin:center bottom">` +
        `<line x1="69" y1="54" x2="60" y2="96" stroke="#0F766E" stroke-width="5" stroke-linecap="round"/>` +
        `</g>` +
        `<line x1="60" y1="96" x2="69" y2="140" stroke="#0066A1" stroke-width="5" stroke-linecap="round"/>` +
        `<circle cx="60" cy="96" r="5" fill="#D97706" class="anim-pulse"/>` +
        `<text x="69" y="160" text-anchor="middle" fill="#0F766E" font-size="8" font-weight="700">Sn 91–94%</text>` +
        `<text x="69" y="172" text-anchor="middle" fill="#334155" font-size="7.7">LR- ~0.15–0.20</text>` +
        /* Derecha 3 tarjetas */
        `<rect x="134" y="18" width="232" height="46" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="144" y="36" fill="#003B5C" font-size="8.8" font-weight="700">Herrington (0–10)</text>` +
        `<text x="144" y="51" fill="#334155" font-size="8">Qualitat control pelvià i valc dinàmic</text>` +
        `<rect x="134" y="72" width="232" height="48" rx="7" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="144" y="90" fill="#0F766E" font-size="8.8" font-weight="700">AKPP (60°, 45 s · ≥1.25/10)</text>` +
        `<text x="144" y="105" fill="#334155" font-size="8">Sn 82% · Sp 89% · LR+ 7.6 (monitor)</text>` +
        `<rect x="134" y="128" width="232" height="54" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.4" class="anim-pulse"/>` +
        `<text x="144" y="146" fill="#991B1B" font-size="9" font-weight="700">⚠ CLARKE DESACONSELLAT</text>` +
        `<text x="144" y="161" fill="#7F1D1D" font-size="8">Sn 28–48% · Sp 67–75% · LR+ ~1.5</text>` +
        `<text x="144" y="173" fill="#7F1D1D" font-size="7.6">NO usar aïllat (falsos positius)</text>` +
        `</svg>`,
      caption: {
        ca: 'Squat + Herrington + AKPP guien DFP; evitar Clarke aïllat per baixa especificitat.',
        es: 'Squat + Herrington + AKPP guían DFP; evitar Clarke aislado por baja especificidad.',
      },
    },
  },

  /* 5. Tendó Rotulià vs Menisc */
  {
    id: 'eeii_tr_meniscus',
    category: { ca: 'Genoll · Tendó i Menisc', es: 'Rodilla · Tendón y Menisco' },
    title: {
      ca: 'Tendó Rotulià (Royal London/SLDS) vs. Menisc (Lowery/Thessaly)',
      es: 'Tendón Rotuliano (Royal London/SLDS) vs. Menisco (Lowery/Thessaly)',
    },
    howTo: {
      ca: 'Tendó rotulià (M76.5): palpació pol inferior + Royal London (dolor disminueix en flexionar 90°) + SLDS 25° + Hoefus (Hoffa dol més en extensió). Menisc (M23.2): palpació interlínia + clúster Lowery (McMurray + Thessaly + interlínia + hiperflexió).',
      es: 'Tendón rotuliano (M76.5): palpación polo inferior + Royal London (dolor disminuye al flexionar 90°) + SLDS 25° + Hoefus (Hoffa duele más en extensión). Menisco (M23.2): palpación interlínea + clúster Lowery (McMurray + Thessaly + interlínea + hiperflexión).',
    },
    positiveVsFalse: {
      ca: 'Finochietto/Jump: sense validació formal. Thessaly 20° aïllat té baixa precisió (Sn 64%, Sp 53%) — preferir sempre clúster combinat Lowery.',
      es: 'Finochietto/Jump: sin validación formal. Thessaly 20° aislado tiene baja precisión (Sn 64%, Sp 53%) — preferir siempre clúster combinado Lowery.',
    },
    cutoffs: {
      ca: 'Royal London: Sn 88%, Sp 98% (n=30, moderat). Interlínia (Smith 2015): Sn 83%, Sp 83%. Lowery (≥3+): Sn 70–85%, Sp 75–90%, LR+ > 3–5.',
      es: 'Royal London: Sn 88%, Sp 98% (n=30, moderado). Interlínea (Smith 2015): Sn 83%, Sp 83%. Lowery (≥3+): Sn 70–85%, Sp 75–90%, LR+ > 3–5.',
    },
    clinicalImpact: {
      ca: 'TR: protocol PTLE 4 etapes (iso 70% MVC → HSR 48 h → energia → retorn). LMD sense bloqueig: ESSKA 2024/2025 conservador 8–12 setm. (fora cartera bàsica APiC → SR/COT).',
      es: 'TR: protocolo PTLE 4 etapas (iso 70% MVC → HSR 48 h → energía → retorno). LMD sin bloqueo: ESSKA 2024/2025 conservador 8–12 sem (fuera cartera básica APiC → SR/COT).',
    },
    visual: {
      svg:
        SVG_OPEN('Tendón rotuliano versus menisco Lowery') +
        SVG_BG +
        /* Izq: TR */
        `<rect x="14" y="18" width="170" height="164" rx="8" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.3"/>` +
        `<text x="99" y="36" text-anchor="middle" fill="#003B5C" font-size="9" font-weight="700">TENDÓ ROTULIÀ (M76.5)</text>` +
        `<rect x="74" y="46" width="50" height="24" rx="5" fill="#FFFFFF" stroke="#0066A1" stroke-width="1.3"/>` +
        `<text x="99" y="61" text-anchor="middle" fill="#003B5C" font-size="7.8" font-weight="700">Ròtula</text>` +
        `<line x1="99" y1="70" x2="99" y2="106" stroke="#DC2626" stroke-width="4" class="anim-squeeze" style="transform-box:fill-box;transform-origin:center"/>` +
        `<circle cx="99" cy="74" r="5" fill="#DC2626" class="anim-pulse"/>` +
        `<text x="99" y="124" text-anchor="middle" fill="#003B5C" font-size="8.2" font-weight="700">Royal London (n=30)</text>` +
        `<text x="99" y="138" text-anchor="middle" fill="#334155" font-size="7.9">Sn 88% · Sp 98% (Mod.)</text>` +
        `<text x="99" y="154" text-anchor="middle" fill="#0F766E" font-size="7.8" font-weight="700">SLDS 25° + Hoefus</text>` +
        `<text x="99" y="168" text-anchor="middle" fill="#475569" font-size="7.6">PTLE 4 etapes</text>` +
        /* Der: Menisco */
        `<rect x="196" y="18" width="170" height="164" rx="8" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.3"/>` +
        `<text x="281" y="36" text-anchor="middle" fill="#0F766E" font-size="9" font-weight="700">MENISC (M23.2)</text>` +
        `<ellipse cx="281" cy="76" rx="34" ry="12" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.6" class="anim-rotate-cw" style="transform-box:fill-box;transform-origin:center"/>` +
        `<text x="281" y="79" text-anchor="middle" fill="#0F766E" font-size="7.6" font-weight="700">Interlínia</text>` +
        `<text x="281" y="110" text-anchor="middle" fill="#0F766E" font-size="8.2" font-weight="700">Interlínia: Sn/Sp 83%</text>` +
        `<text x="281" y="125" text-anchor="middle" fill="#92400E" font-size="7.8">Thessaly aïllat: 64%/53%</text>` +
        `<text x="281" y="142" text-anchor="middle" fill="#003B5C" font-size="8.1" font-weight="700">Clúster Lowery (≥3+)</text>` +
        `<text x="281" y="156" text-anchor="middle" fill="#334155" font-size="7.8">LR+ &gt;3–5 · Sp 75–90%</text>` +
        `<text x="281" y="170" text-anchor="middle" fill="#475569" font-size="7.5">ESSKA 2024/2025</text>` +
        `</svg>`,
      caption: {
        ca: 'Royal London (n=30) en tendó rotulià vs. Clúster Lowery en menisc (Thessaly limitat aïllat).',
        es: 'Royal London (n=30) en tendón rotuliano vs. Clúster Lowery en menisco (Thessaly limitado aislado).',
      },
    },
  },

  /* 6. Lligaments i SBIT */
  {
    id: 'eeii_knee_ligaments',
    category: { ca: 'Genoll · Lligaments / SBIT', es: 'Rodilla · Ligamentos / SBIT' },
    title: {
      ca: 'Lligaments (LCM/LCL/LCA/LCP) i Compresió de Noble (SBIT)',
      es: 'Ligamentos (LCM/LCL/LCA/LCP) y Compresión de Noble (SBIT)',
    },
    howTo: {
      ca: 'Realitzar al final (Capa 4), mai en fase hiperaguda o bloqueig. LCM: Kastelein 2008 (valg 30° dolor/laxitud). LCL: estrès var. LCA: Pivot-Shift (Benjaminse 2006) i referència crítica de Lever Sign. LCP: Quadriceps Active / Reverse Pivot. SBIT: Noble (~30°).',
      es: 'Realizar al final (Capa 4), nunca en fase hiperaguda o bloqueo. LCM: Kastelein 2008 (valgo 30° dolor/laxitud). LCL: estrés varo. LCA: Pivot-Shift (Benjaminse 2006) y referencia crítica de Lever Sign. LCP: Quadriceps Active / Reverse Pivot. SBIT: Noble (~30°).',
    },
    positiveVsFalse: {
      ca: 'Avís de biaix: Lever Sign (Lelli) reporta 94%/98% però amb estudi fundador sesgat. Dial Test té validesa desconeguda. Estrès en var (LCL) és dèbil (Sn 25%).',
      es: 'Aviso de sesgo: Lever Sign (Lelli) reporta 94%/98% pero con estudio fundador sesgado. Dial Test tiene validez desconocida. Estrés en varo (LCL) es débil (Sn 25%).',
    },
    cutoffs: {
      ca: 'Kastelein LCM: dolor LR+ 4.8, + laxitud LR+ 6.4. Pivot-Shift: Sn 24%, Sp 98%. Quad Active (LCP): Sn 53%, Sp 98%. Rev. Pivot: Sn 26%, Sp 95%.',
      es: 'Kastelein LCM: dolor LR+ 4.8, + laxitud LR+ 6.4. Pivot-Shift: Sn 24%, Sp 98%. Quad Active (LCP): Sn 53%, Sp 98%. Rev. Pivot: Sn 26%, Sp 95%.',
    },
    clinicalImpact: {
      ca: 'Inestabilitat o fallades articulars trenquen baixa complexitat (→ SR / COT). SBIT (M76.3): força gluti mitjà/major + cadència +5–10% (evitar estirament agressiu BIT).',
      es: 'Inestabilidad o fallos articulares rompen baja complejidad (→ SR / COT). SBIT (M76.3): fuerza glúteo medio/mayor + cadencia +5–10% (evitar estiramiento agresivo BIT).',
    },
    visual: {
      svg:
        SVG_OPEN('Ligamentos rodilla Kastelein Pivot Shift LCP y Noble') +
        SVG_BG +
        `<rect x="14" y="14" width="352" height="22" rx="4" fill="#003B5C"/>` +
        `<text x="190" y="29" text-anchor="middle" fill="#FFFFFF" font-size="8.8" font-weight="700">CAPA 4 · LLIGAMENTS I SBIT (BADGES D’EVIDÈNCIA)</text>` +
        `<rect x="14" y="44" width="170" height="44" rx="6" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="24" y="60" fill="#003B5C" font-size="8.6" font-weight="700">LCM · Kastelein 2008</text>` +
        `<text x="24" y="75" fill="#334155" font-size="7.8">Dolor LR+ 4.8 · +Lax. LR+ 6.4</text>` +
        `<rect x="196" y="44" width="170" height="44" rx="6" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/>` +
        `<text x="206" y="60" fill="#92400E" font-size="8.6" font-weight="700">LCL · Estrès en var</text>` +
        `<text x="206" y="75" fill="#78350F" font-size="7.8">Sn 25% · Evidència DÈBIL</text>` +
        `<rect x="14" y="96" width="170" height="44" rx="6" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="24" y="112" fill="#0F766E" font-size="8.6" font-weight="700">LCA · Pivot-Shift</text>` +
        `<text x="24" y="127" fill="#334155" font-size="7.8">Sn 24% · Sp 98% (confirma)</text>` +
        `<rect x="196" y="96" width="170" height="44" rx="6" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.2" class="anim-pulse"/>` +
        `<text x="206" y="112" fill="#991B1B" font-size="8.6" font-weight="700">Lever Sign / Dial Test</text>` +
        `<text x="206" y="127" fill="#7F1D1D" font-size="7.8">Lever sesgat · Dial desc.</text>` +
        `<rect x="14" y="148" width="170" height="36" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.2"/>` +
        `<text x="24" y="164" fill="#1E40AF" font-size="8.4" font-weight="700">LCP · Quad Active</text>` +
        `<text x="24" y="176" fill="#334155" font-size="7.6">Sn 53% · Sp 98%</text>` +
        `<rect x="196" y="148" width="170" height="36" rx="6" fill="#F8FAFC" stroke="#64748B" stroke-width="1.2"/>` +
        `<text x="206" y="164" fill="#003B5C" font-size="8.4" font-weight="700">SBIT · Noble (~30°)</text>` +
        `<text x="206" y="176" fill="#475569" font-size="7.6">2–3 cm epicòndil lat.</text>` +
        `</svg>`,
      caption: {
        ca: 'Resum d’evidència ligamentosa i SBIT. Omitir en fase aguda o bloqueig mecànic.',
        es: 'Resumen de evidencia ligamentosa y SBIT. Omitir en fase aguda o bloqueo mecánico.',
      },
    },
  },

  /* 7. FAI Warwick + FADDIR + FPAW + AB-HEER */
  {
    id: 'eeii_hip_fai_warwick',
    category: { ca: 'Maluc · FAI i Microinest.', es: 'Cadera · FAI y Microinest.' },
    title: {
      ca: 'Pinçament Femoroacetabular (Warwick 2016): FADDIR, FPAW i AB-HEER',
      es: 'Pinzamiento Femoroacetabular (Warwick 2016): FADDIR, FPAW y AB-HEER',
    },
    howTo: {
      ca: 'Diagnòstic FAI segons tríada Warwick 2016: símptomes (signe en C inguinal) + signes clínics + imatge (cam/pincer/mixt). Explorar FADDIR, FPAW, Beighton i HEER / AB-HEER per descartar displàsia/microinestabilitat en dones joves.',
      es: 'Diagnóstico FAI según tríada Warwick 2016: síntomas (signo en C inguinal) + signos clínicos + imagen (cam/pincer/mixto). Explorar FADDIR, FPAW, Beighton y HEER / AB-HEER para descartar displasia/microinestabilidad en mujeres jóvenes.',
    },
    positiveVsFalse: {
      ca: 'FADDIR positiu NO confirma FAI (Sp 5%): molts sans o amb altres patologies donen positiu. McCarthy no té validació formal.',
      es: 'FADDIR positivo NO confirma FAI (Sp 5%): muchos sanos o con otras patologías dan positivo. McCarthy no tiene validación formal.',
    },
    cutoffs: {
      ca: 'FADDIR: Sn 99%, Sp 5% (NOMÉS descarta). FPAW: FAI Sn 61%/Sp 56%; inestabilitat Sn 67%/Sp 70%. HEER: 71%/85.1%. AB-HEER: 80.6%/89.4% (estudis únics).',
      es: 'FADDIR: Sn 99%, Sp 5% (SOLO descarta). FPAW: FAI Sn 61%/Sp 56%; inestabilidad Sn 67%/Sp 70%. HEER: 71%/85.1%. AB-HEER: 80.6%/89.4% (estudios únicos).',
    },
    clinicalImpact: {
      ca: 'Conservador / EPIC + core. Decisions compartides (metaanàlisi M. Reiman, ~35 estudis): ~74% torna a l’esport post-cirurgia, però ~57% al mateix nivell i ~17% satisfet al mateix nivell.',
      es: 'Conservador / EPIC + core. Decisiones compartidas (metaanálisis M. Reiman, ~35 estudios): ~74% vuelve al deporte post-cirugía, pero ~57% al mismo nivel y ~17% satisfecho al mismo nivel.',
    },
    visual: {
      svg:
        SVG_OPEN('FAI Warwick 2016 FADDIR solo descarta y AB-HEER') +
        SVG_BG +
        /* Tríada Warwick */
        `<rect x="14" y="16" width="352" height="52" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.3"/>` +
        `<text x="190" y="32" text-anchor="middle" fill="#003B5C" font-size="8.8" font-weight="700">TRÍADA WARWICK 2016 (CALEN TOTS 3)</text>` +
        `<rect x="24" y="40" width="104" height="20" rx="4" fill="#FFFFFF" stroke="#0066A1" stroke-width="1"/>` +
        `<text x="76" y="53" text-anchor="middle" fill="#003B5C" font-size="7.8" font-weight="700">1. Signe en C</text>` +
        `<rect x="138" y="40" width="104" height="20" rx="4" fill="#FFFFFF" stroke="#0066A1" stroke-width="1"/>` +
        `<text x="190" y="53" text-anchor="middle" fill="#003B5C" font-size="7.8" font-weight="700">2. Signes clínics</text>` +
        `<rect x="252" y="40" width="104" height="20" rx="4" fill="#FFFFFF" stroke="#0066A1" stroke-width="1"/>` +
        `<text x="304" y="53" text-anchor="middle" fill="#003B5C" font-size="7.8" font-weight="700">3. Imatge cam/pincer</text>` +
        /* FADDIR alerta Sp 5% */
        `<rect x="14" y="76" width="170" height="58" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3" class="anim-pulse"/>` +
        `<text x="99" y="94" text-anchor="middle" fill="#991B1B" font-size="9" font-weight="700">FADDIR (Reiman 2015)</text>` +
        `<text x="99" y="109" text-anchor="middle" fill="#7F1D1D" font-size="8.2">Sn 99% · Sp 5%</text>` +
        `<text x="99" y="123" text-anchor="middle" fill="#991B1B" font-size="7.8" font-weight="700">NOMÉS DESCARTA</text>` +
        /* AB-HEER / FPAW */
        `<rect x="196" y="76" width="170" height="58" rx="7" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.3"/>` +
        `<text x="281" y="94" text-anchor="middle" fill="#0F766E" font-size="8.8" font-weight="700">Displàsia / Microinest.</text>` +
        `<text x="281" y="109" text-anchor="middle" fill="#334155" font-size="8">AB-HEER: 80.6% / 89.4%</text>` +
        `<text x="281" y="123" text-anchor="middle" fill="#334155" font-size="7.8">HEER: 71% / 85.1%</text>` +
        /* Datos SDM cirugía */
        `<rect x="14" y="142" width="352" height="42" rx="7" fill="#F8FAFC" stroke="#CBDCEB" stroke-width="1.2"/>` +
        `<text x="190" y="158" text-anchor="middle" fill="#003B5C" font-size="8.2" font-weight="700">SDM cirurgia (M. Reiman, ~35 estudis):</text>` +
        `<text x="190" y="173" text-anchor="middle" fill="#334155" font-size="8">~74% esport · ~57% mateix nivell · ~17% satisfet</text>` +
        `</svg>`,
      caption: {
        ca: 'Tríada Warwick, FADDIR (Sp 5%: només descarta) i expectatives reals post-cirurgia.',
        es: 'Tríada Warwick, FADDIR (Sp 5%: solo descarta) y expectativas reales post-cirugía.',
      },
    },
  },

  /* 8. GTPS / Reloj Falvey */
  {
    id: 'eeii_gtps_falvey',
    category: { ca: 'Maluc · GTPS (M70.6)', es: 'Cadera · GTPS (M70.6)' },
    title: {
      ca: 'Síndrome Trocantèria (GTPS): Rellotge Falvey, SLS 30 s i ADD-R',
      es: 'Síndrome Trocantéreo (GTPS): Reloj Falvey, SLS 30 s y ADD-R',
    },
    howTo: {
      ca: 'Palpació selectiva del trocànter major (rellotge Falvey: gluti mitjà a les 12 h, mínim a la 1 h) + suport monopodal SLS 30 s (positiu ≥ 2/10) + test de desrotació passiva ADD i resistida ADD-R (Grimaldi 2016).',
      es: 'Palpación selectiva del trocánter mayor (reloj Falvey: glúteo medio a las 12 h, mínimo a la 1 h) + apoyo monopodal SLS 30 s (positivo ≥ 2/10) + test de desrotación pasiva ADD y resistida ADD-R (Grimaldi 2016).',
    },
    positiveVsFalse: {
      ca: 'Diagnòstic clínic: palpació positiva + ≥ 1 provocatiu. En GTPS calçar-se no sol fer mal (a diferència del patró capsular de coxartrosi M16).',
      es: 'Diagnóstico clínico: palpación positiva + ≥ 1 provocativo. En GTPS calzarse no suele doler (a diferencia del patrón capsular de coxartrosis M16).',
    },
    cutoffs: {
      ca: 'Palpació: Sn 80%, Sp 46.7%, LR- 0.43. ADD: Sn 20%, Sp 68.7%. ADD-R: Sn 38%, Sp 93.3% (alta especificitat). SLS 30 s ≥ 2/10 útil per confirmar.',
      es: 'Palpación: Sn 80%, Sp 46.7%, LR- 0.43. ADD: Sn 20%, Sp 68.7%. ADD-R: Sn 38%, Sp 93.3% (alta especificidad). SLS 30 s ≥ 2/10 útil para confirmar.',
    },
    clinicalImpact: {
      ca: 'Evitar compressió/adducció (no creuar cames, no carregar sobre un maluc, coixí entre genolls) + càrrega glútia progressiva. M70.6 és compatible amb FisioAPiC.',
      es: 'Evitar compresión/aducción (no cruzar piernas, no apoyarse en una cadera, almohada entre rodillas) + carga glútea progresiva. M70.6 es compatible con FisioAPiC.',
    },
    visual: {
      svg:
        SVG_OPEN('GTPS reloj Falvey SLS 30s y ADD-R') +
        SVG_BG +
        /* Reloj Falvey */
        `<circle cx="96" cy="96" r="54" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.8"/>` +
        `<circle cx="96" cy="96" r="14" fill="#CCFBF1" stroke="#0D9488" stroke-width="1.4"/>` +
        `<text x="96" y="99" text-anchor="middle" fill="#0F766E" font-size="7.5" font-weight="700">TM</text>` +
        `<line x1="96" y1="82" x2="96" y2="52" stroke="#DC2626" stroke-width="2.5" class="anim-pulse"/>` +
        `<line x1="103" y1="84" x2="122" y2="58" stroke="#D97706" stroke-width="2.5" class="anim-pulse"/>` +
        `<text x="96" y="40" text-anchor="middle" fill="#991B1B" font-size="8.2" font-weight="700">12h G.Mitjà</text>` +
        `<text x="148" y="64" fill="#92400E" font-size="7.8" font-weight="700">1h Mín.</text>` +
        `<text x="96" y="170" text-anchor="middle" fill="#003B5C" font-size="8" font-weight="700">Falvey · Sn 80%</text>` +
        /* 3 cajas derechas */
        `<rect x="192" y="24" width="172" height="44" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="202" y="41" fill="#003B5C" font-size="8.8" font-weight="700">SLS 30 s (≥ 2/10)</text>` +
        `<text x="202" y="56" fill="#334155" font-size="8">Útil per confirmar GTPS</text>` +
        `<rect x="192" y="76" width="172" height="46" rx="7" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.3" class="anim-pulse"/>` +
        `<text x="202" y="93" fill="#0F766E" font-size="8.8" font-weight="700">ADD-R (Grimaldi 2016)</text>` +
        `<text x="202" y="109" fill="#0F766E" font-size="8.2" font-weight="700">Sn 38% · Sp 93.3%</text>` +
        `<rect x="192" y="130" width="172" height="48" rx="7" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/>` +
        `<text x="202" y="147" fill="#92400E" font-size="8.6" font-weight="700">Evitar compressió</text>` +
        `<text x="202" y="162" fill="#78350F" font-size="7.9">No creuar cames · coixí</text>` +
        `</svg>`,
      caption: {
        ca: 'Rellotge Falvey (12 h gluti mitjà, 1 h mínim), SLS 30 s i ADD-R (Sp 93.3%).',
        es: 'Reloj Falvey (12 h glúteo medio, 1 h mínimo), SLS 30 s y ADD-R (Sp 93.3%).',
      },
    },
  },

  /* 9. Engonal Doha + Copenhagen Squeeze */
  {
    id: 'eeii_groin_copenhagen',
    category: { ca: 'Maluc · Engonal / Aductors', es: 'Cadera · Ingle / Aductores' },
    title: {
      ca: 'Engonal / Aductors (Doha) i Copenhagen Squeeze Test',
      es: 'Ingle / Aductores (Doha) y Copenhagen Squeeze Test',
    },
    howTo: {
      ca: 'Classificació de Doha (dolor relacionat amb aductors, iliopsoas, inguinal o púbic) + Copenhagen Squeeze Test (Thorborg): compressió isomètrica bilateral registrant EVA 0–10.',
      es: 'Clasificación de Doha (dolor relacionado con aductores, iliopsoas, inguinal o púbico) + Copenhagen Squeeze Test (Thorborg): compresión isométrica bilateral registrando EVA 0–10.',
    },
    positiveVsFalse: {
      ca: 'Dolor focal a inserció + dolor contra resistència + estirament confirmen entitat aductora. Descartar sempre patologia intraarticular (FAI) o fractura d’estrès de branca púbica.',
      es: 'Dolor focal en inserción + dolor contra resistencia + estiramiento confirman entidad aductora. Descartar siempre patología intraarticular (FAI) o fractura de estrés de rama púbica.',
    },
    cutoffs: {
      ca: 'Semàfor Copenhagen Squeeze: 0–2 Verd (mantenir/progressar), 3–5 Àmbar (modular càrrega i vigilar 24 h), > 6 Vermell (reduir càrrega / revaluar).',
      es: 'Semáforo Copenhagen Squeeze: 0–2 Verde (mantener/progresar), 3–5 Ámbar (modular carga y vigilar 24 h), > 6 Rojo (reducir carga / reevaluar).',
    },
    clinicalImpact: {
      ca: 'Eina ràpida de monitorització setmanal en esportistes i dolor inguinal mecànic.',
      es: 'Herramienta rápida de monitorización semanal en deportistas y dolor inguinal mecánico.',
    },
    visual: {
      svg:
        SVG_OPEN('Copenhagen Squeeze Test semáforo 0-2 3-5 mayor 6') +
        SVG_BG +
        `<rect x="14" y="14" width="352" height="22" rx="4" fill="#003B5C"/>` +
        `<text x="190" y="29" text-anchor="middle" fill="#FFFFFF" font-size="8.8" font-weight="700">DOHA · COPENHAGEN SQUEEZE TEST (THORBORG)</text>` +
        /* Squeeze animación */
        `<rect x="44" y="54" width="24" height="52" rx="8" fill="#DBEAFE" stroke="#0066A1" stroke-width="1.5" class="anim-slide-x"/>` +
        `<circle cx="96" cy="80" r="16" fill="#0D9488" opacity="0.2" stroke="#0D9488" stroke-width="1.5" class="anim-squeeze" style="transform-box:fill-box;transform-origin:center"/>` +
        `<text x="96" y="83" text-anchor="middle" fill="#0F766E" font-size="7.5" font-weight="700">EVA</text>` +
        `<rect x="124" y="54" width="24" height="52" rx="8" fill="#DBEAFE" stroke="#0066A1" stroke-width="1.5"/>` +
        /* Semáforo 3 bandas */
        `<rect x="176" y="48" width="188" height="36" rx="6" fill="#ECFDF5" stroke="#16A34A" stroke-width="1.3"/>` +
        `<text x="188" y="64" fill="#15803D" font-size="8.8" font-weight="700">0–2 · VERD</text>` +
        `<text x="188" y="77" fill="#166534" font-size="7.8">Tolerància òptima · progressar</text>` +
        `<rect x="176" y="92" width="188" height="36" rx="6" fill="#FFFBEB" stroke="#D97706" stroke-width="1.3"/>` +
        `<text x="188" y="108" fill="#B45309" font-size="8.8" font-weight="700">3–5 · ÀMBAR</text>` +
        `<text x="188" y="121" fill="#92400E" font-size="7.8">Modular càrrega · control 24 h</text>` +
        `<rect x="176" y="136" width="188" height="36" rx="6" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3" class="anim-pulse"/>` +
        `<text x="188" y="152" fill="#991B1B" font-size="8.8" font-weight="700">&gt; 6 · VERMELL</text>` +
        `<text x="188" y="165" fill="#7F1D1D" font-size="7.8">Baixar càrrega / revaluar</text>` +
        `<text x="96" y="132" text-anchor="middle" fill="#334155" font-size="7.8" font-weight="700">Compressió isom.</text>` +
        `<text x="96" y="145" text-anchor="middle" fill="#475569" font-size="7.5">Doha: aductor,</text>` +
        `<text x="96" y="156" text-anchor="middle" fill="#475569" font-size="7.5">psoas, púbic</text>` +
        `</svg>`,
      caption: {
        ca: 'Semàfor del Copenhagen Squeeze Test (0–2 / 3–5 / > 6) dins el marc Doha.',
        es: 'Semáforo del Copenhagen Squeeze Test (0–2 / 3–5 / > 6) dentro del marco Doha.',
      },
    },
  },

  /* 10. Isquiosural proximal, HCLK i Fulcrum */
  {
    id: 'eeii_hamstring_dgp_fulcrum',
    category: { ca: 'Maluc · Posterior / Fèmur', es: 'Cadera · Posterior / Fémur' },
    title: {
      ca: 'Isquiosural Proximal, Alerta HCLK i Fulcrum Test (Estrès Fèmur)',
      es: 'Isquiosural Proximal, Aviso HCLK y Fulcrum Test (Estrés Fémur)',
    },
    howTo: {
      ca: 'Tendinopatia proximal isquiosural: dolor a tuberositat isquiàtica (sprint/sedestació/estirament), progressió pont bipodal → unipodal → palanca llarga → pes mort (RDL). Fulcrum Test (Reiman 2015) sospita fractura d’estrès de fèmur. HCLK només després d’excloure lumbar/Laslett.',
      es: 'Tendinopatía proximal isquiosural: dolor en tuberosidad isquiática (sprint/sedestación/estiramiento), progresión puente bipodal → unipodal → palanca larga → peso muerto (RDL). Fulcrum Test (Reiman 2015) sospecha fractura de estrés de fémur. HCLK solo tras excluir lumbar/Laslett.',
    },
    positiveVsFalse: {
      ca: 'AVÍS HCLK: síndrome glútea profunda és diagnòstic d’exclusió; HCLK té gold standard poc clar (evidència qüestionable). En isquiosural descartar avulsió aguda (pop), apofisitis o fractura de branca.',
      es: 'AVISO HCLK: síndrome glúteo profundo es diagnóstico de exclusión; HCLK tiene gold standard poco claro (evidencia cuestionable). En isquiosural descartar avulsión aguda (pop), apofisitis o fractura de rama.',
    },
    cutoffs: {
      ca: 'HCLK: Sn 100%, Sp 60% (qüestionable). Fulcrum Test: Sn 88–93%, Sp 13–75% (moderat per excloure; la imatge confirma fractura d’estrès).',
      es: 'HCLK: Sn 100%, Sp 60% (cuestionable). Fulcrum Test: Sn 88–93%, Sp 13–75% (moderado para excluir; la imagen confirma fractura de estrés).',
    },
    clinicalImpact: {
      ca: 'Fulcrum positiu + risc metabòlic/corredor → COT Preferent / RM + descàrrega protegida.',
      es: 'Fulcrum positivo + riesgo metabólico/corredor → COT Preferente / RM + descarga protegida.',
    },
    visual: {
      svg:
        SVG_OPEN('Tendinopatía isquiosural HCLK y Fulcrum test') +
        SVG_BG +
        /* Progresión isquiosural */
        `<rect x="14" y="16" width="352" height="58" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="190" y="33" text-anchor="middle" fill="#003B5C" font-size="8.8" font-weight="700">ISQUIOSURAL PROXIMAL · PROGRESSIÓ</text>` +
        `<text x="190" y="50" text-anchor="middle" fill="#0066A1" font-size="8.4" font-weight="700">Pont bip. → Unip. → Palanca llarga → RDL</text>` +
        `<text x="190" y="64" text-anchor="middle" fill="#475569" font-size="7.6">DDx: avulsió (pop), branca isquiàtica, apofisitis</text>` +
        /* HCLK aviso */
        `<rect x="14" y="84" width="170" height="94" rx="7" fill="#FFFBEB" stroke="#D97706" stroke-width="1.3"/>` +
        `<text x="99" y="102" text-anchor="middle" fill="#92400E" font-size="9" font-weight="700">HCLK (Glútea prof.)</text>` +
        `<text x="99" y="119" text-anchor="middle" fill="#78350F" font-size="8">Sn 100% · Sp 60%</text>` +
        `<text x="99" y="137" text-anchor="middle" fill="#B45309" font-size="8" font-weight="700">QÜESTIONABLE</text>` +
        `<text x="99" y="153" text-anchor="middle" fill="#78350F" font-size="7.6">Excloure L4–S1/Laslett</text>` +
        `<text x="99" y="165" text-anchor="middle" fill="#78350F" font-size="7.6">Combinar amb Slump</text>` +
        /* Fulcrum */
        `<rect x="196" y="84" width="170" height="94" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.3" class="anim-pulse"/>` +
        `<text x="281" y="102" text-anchor="middle" fill="#991B1B" font-size="9" font-weight="700">Fulcrum Test (Fèmur)</text>` +
        `<text x="281" y="119" text-anchor="middle" fill="#7F1D1D" font-size="8">Sn 88–93% · Sp 13–75%</text>` +
        `<text x="281" y="137" text-anchor="middle" fill="#991B1B" font-size="8" font-weight="700">Fractura estrès</text>` +
        `<text x="281" y="153" text-anchor="middle" fill="#7F1D1D" font-size="7.6">Moderat per excloure</text>` +
        `<text x="281" y="165" text-anchor="middle" fill="#7F1D1D" font-size="7.6">RM confirma + descàrr.</text>` +
        `</svg>`,
      caption: {
        ca: 'Progressió proximal isquiosural, limitació de HCLK i cribatge Fulcrum de fractura d’estrès.',
        es: 'Progresión proximal isquiosural, limitación de HCLK y cribado Fulcrum de fractura de estrés.',
      },
    },
  },

  /* 11. WOMAC + OARSI + CAL-CP */
  {
    id: 'eeii_womac_oarsi_calcp',
    category: { ca: 'Escales · PROMs i CIE-11', es: 'Escalas · PROMs y CIE-11' },
    title: {
      ca: 'Barem WOMAC (0–96), Core Set OARSI i CAL-CP CIE-11',
      es: 'Baremo WOMAC (0–96), Core Set OARSI y CAL-CP CIE-11',
    },
    howTo: {
      ca: 'WOMAC oficial FisioAPiC (24 ítems, 0–4): Dolor (5: 0–20) + Rigidesa (2: 0–8) + Funció (17: 0–68). Complementar opcionalment amb Core Set OARSI (30s-CST, 40m-FPWT, SCT). CAL-CP CIE-11 s’activa només si > 12 setm.',
      es: 'WOMAC oficial FisioAPiC (24 ítems, 0–4): Dolor (5: 0–20) + Rigidez (2: 0–8) + Función (17: 0–68). Complementar opcionalmente con Core Set OARSI (30s-CST, 40m-FPWT, SCT). CAL-CP CIE-11 se activa solo si > 12 sem.',
    },
    positiveVsFalse: {
      ca: 'No confondre WOMAC brut (/96) amb percentatge (/100): 36/96 equival a 37.5% (ja trenca baixa complexitat!) i 48/96 equival a 50% (exclusió directa APiC).',
      es: 'No confundir WOMAC bruto (/96) con porcentaje (/100): 36/96 equivale a 37.5% (¡ya rompe baja complejidad!) y 48/96 equivale a 50% (exclusión directa APiC).',
    },
    cutoffs: {
      ca: '≤ 23 (.1 FisioAPiC), 24–35 (.2 baix FisioAPiC), 36–47 (.2 alt zona tall SR), ≥ 48 (.3 exclusió directa APiC → SR / valorar COT).',
      es: '≤ 23 (.1 FisioAPiC), 24–35 (.2 bajo FisioAPiC), 36–47 (.2 alto zona corte SR), ≥ 48 (.3 exclusión directa APiC → SR / valorar COT).',
    },
    clinicalImpact: {
      ca: 'CIE-11: MG30.31 artrosi (1613844891), MG30.02 primari (413174579), MG30.30 inflamatori, MG30.20/21 i SDCR 8D8A.0 (Budapest).',
      es: 'CIE-11: MG30.31 artrosis (1613844891), MG30.02 primario (413174579), MG30.30 inflamatorio, MG30.20/21 y SDCR 8D8A.0 (Budapest).',
    },
    visual: {
      svg:
        SVG_OPEN('WOMAC 0-96 Core Set OARSI y CAL-CP CIE-11') +
        SVG_BG +
        `<text x="16" y="28" fill="#003B5C" font-size="9" font-weight="700">WOMAC BRUT (/96) · Dolor 5 + Rig. 2 + Func. 17</text>` +
        `<rect x="16" y="36" width="84" height="24" rx="4" fill="#16A34A"/>` +
        `<rect x="102" y="36" width="84" height="24" rx="4" fill="#0D9488"/>` +
        `<rect x="188" y="36" width="86" height="24" rx="4" fill="#D97706"/>` +
        `<rect x="276" y="36" width="88" height="24" rx="4" fill="#DC2626" class="anim-pulse"/>` +
        `<text x="58" y="51" text-anchor="middle" fill="#FFFFFF" font-size="7.9" font-weight="700">0–23 (.1 APiC)</text>` +
        `<text x="144" y="51" text-anchor="middle" fill="#FFFFFF" font-size="7.9" font-weight="700">24–35 (.2 APiC)</text>` +
        `<text x="231" y="51" text-anchor="middle" fill="#FFFFFF" font-size="7.9" font-weight="700">36–47 (SR)</text>` +
        `<text x="320" y="51" text-anchor="middle" fill="#FFFFFF" font-size="7.9" font-weight="700">≥48 (Excl.)</text>` +
        /* Core Set OARSI */
        `<rect x="16" y="74" width="348" height="42" rx="7" fill="#F0FDFA" stroke="#0D9488" stroke-width="1.2"/>` +
        `<text x="26" y="90" fill="#0F766E" font-size="8.6" font-weight="700">Core Set OARSI (Opcional funcional):</text>` +
        `<text x="26" y="105" fill="#334155" font-size="8">30s-CST (cadira) · 40m-FPWT (marxa) · SCT (escales)</text>` +
        /* CAL-CP */
        `<rect x="16" y="126" width="348" height="56" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.2"/>` +
        `<text x="26" y="143" fill="#003B5C" font-size="8.8" font-weight="700">CAL-CP CIE-11 (&gt; 3 mesos · EEII)</text>` +
        `<text x="26" y="158" fill="#334155" font-size="7.9">MG30.31 Artrosi (1613844891) · MG30.02 (413174579)</text>` +
        `<text x="26" y="172" fill="#334155" font-size="7.9">MG30.30 Inflam. · MG30.20/21 · 8D8A.0 (Budapest)</text>` +
        `</svg>`,
      caption: {
        ca: 'Llindars oficials WOMAC (/96), Core Set OARSI i suggeriments CIE-11 CAL-CP.',
        es: 'Umbrales oficiales WOMAC (/96), Core Set OARSI y sugerencias CIE-11 CAL-CP.',
      },
    },
  },

  /* 12. Choosing Wisely 3 danys + BSA 2026 + Semàfor 24–48 h */
  {
    id: 'eeii_bsa_choosing_wisely',
    category: { ca: 'Imatge · BSA 2026 i Càrrega', es: 'Imagen · BSA 2026 y Carga' },
    title: {
      ca: 'Choosing Wisely (3 Danys), BSA 2026 (Maluc) i Semàfor 24–48 h',
      es: 'Choosing Wisely (3 Daños), BSA 2026 (Cadera) y Semáforo 24–48 h',
    },
    howTo: {
      ca: 'Evitar RX/RM rutinària en OA típica (NICE), DFP i dolor atraumàtic sense red flags. Abans de derivar maluc a COT (OC AD00001), completar BSA 2026: RX pelvis en càrrega + RX axial de maluc + maneig conservador previ.',
      es: 'Evitar RX/RM rutinaria en OA típica (NICE), DFP y dolor atraumático sin red flags. Antes de derivar cadera a COT (OC AD00001), completar BSA 2026: RX pelvis en carga + RX axial de cadera + manejo conservador previo.',
    },
    positiveVsFalse: {
      ca: 'Els 3 danys de la imatge precoç innecessària: (1) medicalització/nocebo per troballes incidentals, (2) cascada diagnòstica i artroscòpies innecessàries, (3) costos i retard del tractament actiu.',
      es: 'Los 3 daños de la imagen precoz innecesaria: (1) medicalización/nocebo por hallazgos incidentales, (2) cascada diagnóstica y artroscopias innecesarias, (3) costes y retraso del tratamiento activo.',
    },
    cutoffs: {
      ca: 'Semàfor 24–48 h: Verd (≤ 3–4/10 i retorna ≤ 24 h), Àmbar (recuperació lenta), Vermell (brot > 24 h, vessament o rigidesa matinal extra).',
      es: 'Semáforo 24–48 h: Verde (≤ 3–4/10 y retorna ≤ 24 h), Ámbar (recuperación lenta), Rojo (brote > 24 h, derrame o rigidez matinal extra).',
    },
    clinicalImpact: {
      ca: 'Evita derivacions retornades a AP per faltar RX/conservador (BSA 2026) i protegeix el pacient de sobretractament.',
      es: 'Evita derivaciones devueltas a AP por faltar RX/conservador (BSA 2026) y protege al paciente de sobretratamiento.',
    },
    visual: {
      svg:
        SVG_OPEN('Choosing Wisely 3 daños BSA 2026 y Semáforo 24-48h') +
        SVG_BG +
        /* 3 daños */
        `<rect x="14" y="16" width="172" height="106" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.2"/>` +
        `<text x="100" y="33" text-anchor="middle" fill="#991B1B" font-size="8.6" font-weight="700">CHOOSING WISELY · 3 DANYS</text>` +
        `<text x="24" y="54" fill="#7F1D1D" font-size="8">1. Nocebo / incidental</text>` +
        `<text x="24" y="75" fill="#7F1D1D" font-size="8">2. Cascada / artroscòpia</text>` +
        `<text x="24" y="96" fill="#7F1D1D" font-size="8">3. Cost i retard actiu</text>` +
        /* BSA 2026 */
        `<rect x="196" y="16" width="170" height="106" rx="7" fill="#E6F2FA" stroke="#0066A1" stroke-width="1.3"/>` +
        `<text x="281" y="33" text-anchor="middle" fill="#003B5C" font-size="8.6" font-weight="700">BSA 2026 · COT MALUC</text>` +
        `<text x="206" y="54" fill="#003B5C" font-size="8">☐ RX pelvis en càrrega</text>` +
        `<text x="206" y="75" fill="#003B5C" font-size="8">☐ RX axial de maluc</text>` +
        `<text x="206" y="96" fill="#003B5C" font-size="8">☐ Conservador previ</text>` +
        /* Semáforo inferior */
        `<rect x="14" y="132" width="112" height="50" rx="6" fill="#ECFDF5" stroke="#16A34A" stroke-width="1.2"/>` +
        `<text x="70" y="152" text-anchor="middle" fill="#15803D" font-size="8.6" font-weight="700">VERD · ≤24 h</text>` +
        `<text x="70" y="168" text-anchor="middle" fill="#166534" font-size="7.7">EVA ≤3–4 · Seguir</text>` +
        `<rect x="134" y="132" width="112" height="50" rx="6" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/>` +
        `<text x="190" y="152" text-anchor="middle" fill="#B45309" font-size="8.6" font-weight="700">ÀMBAR</text>` +
        `<text x="190" y="168" text-anchor="middle" fill="#92400E" font-size="7.7">Ajustar volum</text>` +
        `<rect x="254" y="132" width="112" height="50" rx="6" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.2" class="anim-pulse"/>` +
        `<text x="310" y="152" text-anchor="middle" fill="#991B1B" font-size="8.6" font-weight="700">VERMELL · &gt;24 h</text>` +
        `<text x="310" y="168" text-anchor="middle" fill="#7F1D1D" font-size="7.7">Brot / vessament</text>` +
        `</svg>`,
      caption: {
        ca: 'Els 3 danys de la imatge inapropiada, requisits BSA 2026 i Semàfor 24–48 h.',
        es: 'Los 3 daños de la imagen inapropiada, requisitos BSA 2026 y Semáforo 24–48 h.',
      },
    },
  },
];

export default EEII_GUIDES;
