/* Vista principal (hub de selección de las 4 regiones MSK + descarga portable HTML). */
import {
  Activity,
  ArrowRight,
  CircleCheck,
  Download,
  FileText,
  Layers,
  Route,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { E as useLang } from '../../engine/i18n';
import { $t as IcsLogo, en as LanguageToggle } from './BrandAndHeader';

export type HomeModuleTarget = 'lumbar' | 'shoulder' | 'cervical' | 'eeii';

export interface HomeViewProps {
  onSelect: (target: HomeModuleTarget) => void;
}

export const tn = ({ onSelect }: HomeViewProps) => {
  const { tr } = useLang() as { tr: (ca: string, es: string) => string };
  const isHttp =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:');

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-slate-900">
      <header className="border-b border-[#CBDCEB] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <IcsLogo />
          <div className="flex flex-wrap items-center gap-2.5">
            <LanguageToggle />
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3 py-1.5 text-xs font-bold text-[#003B5C]">
              <ShieldCheck className="h-4 w-4 text-[#0066A1]" />
              {tr(
                'Sense emmagatzematge de dades identificatives (RGPD)',
                'Sin almacenamiento de datos identificativos (RGPD)'
              )}
            </span>
            {isHttp && (
              <a
                href="./Suite_Clinica_MSK_ICS.html"
                download="Suite_Clinica_MSK_ICS.html"
                title={tr(
                  'Descarregar còpia portable unificada en un sol fitxer HTML',
                  'Descargar copia portable unificada en un solo archivo HTML'
                )}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D9488]/35 bg-[#F0FDFA] px-3.5 py-1.5 text-xs font-bold text-[#0F766E] transition hover:border-[#0D9488] hover:bg-[#CCFBF1]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{tr('Descarregar HTML Portable', 'Descargar HTML Portable (Suite MSK)')}</span>
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-10 rounded-3xl bg-gradient-to-br from-[#003B5C] via-[#005587] to-[#0066A1] p-7 text-white shadow-lg sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-100">
            <Sparkles className="h-3.5 w-3.5" />
            Atenció Primària i Comunitària (APiC) · Servei Català de la Salut
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {tr(
              'Suite Clínica de Cribratge Musculoesquelètic (ICS · APiC / CatSalut)',
              'Suite Clínica de Cribado Musculoesquelético (ICS · APiC / CatSalut)'
            )}
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-sky-100">
            {tr(
              'Ecosistema unificat per a 4 regions anatòmiques (Columna Lumbar, Espatlla, Columna Cervical i Extremitat Inferior · EEII) amb cribratge de seguretat, estratificació de complexitat (CatSalut 2022), perfil CIF decodificat, CIE-11 CAL-CP, prescripció oficial Canal Salut (24 PDFs) i exportació directa a eCAP.',
              'Ecosistema unificado para 4 regiones anatómicas (Columna Lumbar, Hombro, Columna Cervical y Extremidad Inferior · EEII) con cribado de seguridad, estratificación de complejidad (CatSalut 2022), perfil CIF decodificado, CIE-11 CAL-CP, prescripción oficial Canal Salut (24 PDFs) y exportación directa a eCAP.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* 1. Columna Lumbar */}
          <button
            type="button"
            onClick={() => onSelect('lumbar')}
            className="group flex h-full flex-col justify-between rounded-2xl border border-[#CBDCEB] bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0066A1] hover:shadow-lg sm:p-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F2FA] text-[#0066A1] transition group-hover:bg-[#0066A1] group-hover:text-white">
                  <Activity className="h-6 w-6" />
                </div>
                <span className="rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3 py-1 font-mono text-[11px] font-extrabold text-[#003B5C]">
                  v9.2.0 · Canal Salut · 6 PDFs
                </span>
              </div>
              <h2 className="mt-5 text-xl font-extrabold tracking-tight text-[#003B5C] group-hover:text-[#0066A1]">
                Columna Lumbar
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {tr(
                  'Flux estratificat en 4 nivells, lumbàlgia i radiculopatia (Hancock / Smart / MRC L2–S1), estenosi (Cook), finestra EVA 7 i Grup Fragilitat ≥65a.',
                  'Flujo estratificado en 4 niveles, lumbalgia y radiculopatía (Hancock / Smart / MRC L2–S1), estenosis (Cook), ventana EVA 7 y Grupo Fragilidad ≥65a.'
                )}
              </p>
              <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      '4 Nivells estratificats + 27 guies SVG animades + 12 casos demo clínics',
                      '4 Niveles estratificados + 27 guías SVG animadas + 12 casos demo clínicos'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      'Body Chart lumbar + Mode Pacient imprimible (STarT Back, RMDQ, EQ-5D) + 8 barems CatSalut',
                      'Body Chart lumbar + Modo Paciente imprimible (STarT Back, RMDQ, EQ-5D) + 8 baremos CatSalut'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      'Constructor MEAP/eCAP en viu (Resum, Complet i Volant 7 Dades) + fusió 6 PDFs Canal Salut',
                      'Constructor MEAP/eCAP en vivo (Resumen, Completo y Volante 7 Datos) + fusión 6 PDFs Canal Salut'
                    )}
                  </span>
                </li>
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-between rounded-xl bg-[#0066A1] px-4 py-3 text-sm font-extrabold text-white transition group-hover:bg-[#003B5C]">
              <span>{tr('Obrir Columna Lumbar', 'Abrir Columna Lumbar')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* 2. Espatlla / Hombro */}
          <button
            type="button"
            onClick={() => onSelect('shoulder')}
            className="group flex h-full flex-col justify-between rounded-2xl border border-[#CBDCEB] bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0066A1] hover:shadow-lg sm:p-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F2FA] text-[#0066A1] transition group-hover:bg-[#0066A1] group-hover:text-white">
                  <FileText className="h-6 w-6" />
                </div>
                <span className="rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3 py-1 font-mono text-[11px] font-extrabold text-[#003B5C]">
                  v1.2.0 · JOSPT 2025 · BESS/BOA · STAR-Shoulder
                </span>
              </div>
              <h2 className="mt-5 text-xl font-extrabold tracking-tight text-[#003B5C] group-hover:text-[#0066A1]">
                {tr(
                  'Espatlla · Maneguet dels Rotadors (SDRMR / RCRSP)',
                  'Hombro · Manguito Rotador (RCRSP)'
                )}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {tr(
                  'Cribratge estratificat cervical, RE Passiva i antepulsió <100°, finestra CS AP (EVA ≥7), clústers Michener/Park/PMR, Choosing Wisely i SOAP/MEAP.',
                  'Cribado estratificado cervical, RE Pasiva y antepulsión <100°, ventana CS AP (EVA ≥7), clústers Michener/Park/PMR, Choosing Wisely y SOAP/MEAP.'
                )}
              </p>
              <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      '4 Nivells estratificats + 11 guies SVG animades + 6 casos demo + Semàfor STAR 24–48h',
                      '4 Niveles estratificados + 11 guías SVG animadas + 6 casos demo + Semáforo STAR 24–48h'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      'Body Chart EESS + Mode Pacient 6 escales imprimibles (SPADI, TSK-11, PSEQ, PCS, PainDETECT, EQ-5D)',
                      'Body Chart EESS + Modo Paciente 6 escalas imprimibles (SPADI, TSK-11, PSEQ, PCS, PainDETECT, EQ-5D)'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      'Constructor SOAP/Volant 7 Dades en viu + Prescriptor STAR PDF (pdf-lib) + consells de tendó',
                      'Constructor SOAP/Volante 7 Datos en vivo + Prescriptor STAR PDF (pdf-lib) + consejos de tendón'
                    )}
                  </span>
                </li>
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-between rounded-xl bg-[#0066A1] px-4 py-3 text-sm font-extrabold text-white transition group-hover:bg-[#003B5C]">
              <span>{tr('Obrir Espatlla · SDRMR', 'Abrir Hombro · RCRSP')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* 3. Columna Cervical */}
          <button
            type="button"
            onClick={() => onSelect('cervical')}
            className="group flex h-full flex-col justify-between rounded-2xl border border-[#CBDCEB] bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0066A1] hover:shadow-lg sm:p-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F2FA] text-[#0066A1] transition group-hover:bg-[#0066A1] group-hover:text-white">
                  <Route className="h-6 w-6" />
                </div>
                <span className="rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3 py-1 font-mono text-[11px] font-extrabold text-[#003B5C]">
                  v1.0.0 · Canal Salut · S02–S07 (6 PDFs)
                </span>
              </div>
              <h2 className="mt-5 text-xl font-extrabold tracking-tight text-[#003B5C] group-hover:text-[#0066A1]">
                Columna Cervical
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {tr(
                  'Seguretat IFOMPT (5D-3N VBI, mielopatia, inestabilitat alta), ASAS/Braun, NPTF I–IV, clúster Wainner, Arm Squeeze, DDx C5–T1 i CIE-11 CAL-CP.',
                  'Seguridad IFOMPT (5D-3N VBI, mielopatía, inestabilidad alta), ASAS/Braun, NPTF I–IV, clúster Wainner, Arm Squeeze, DDx C5–T1 y CIE-11 CAL-CP.'
                )}
              </p>
              <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      '5 acordions col·lapsats + Mode Pacient NPQ (/36 vs /32) + painDETECT (-1..38)',
                      '5 acordeones colapsados + Modo Paciente NPQ (/36 vs /32) + painDETECT (-1..38)'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      'Submòduls Radiculopatia (Thoomes · bloqueig «No Fer») i Mareig Cervicogènic (VOR x1/x2)',
                      'Submódulos Radiculopatía (Thoomes · bloqueo «No Hacer») y Mareo Cervicogénico (VOR x1/x2)'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      'Taula 3 CatSalut (6–19) + PDF Canal Salut S02–S07 (pdf-lib + QR) + exportació eCAP/SOAP',
                      'Taula 3 CatSalut (6–19) + PDF Canal Salut S02–S07 (pdf-lib + QR) + exportación eCAP/SOAP'
                    )}
                  </span>
                </li>
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-between rounded-xl bg-[#0066A1] px-4 py-3 text-sm font-extrabold text-white transition group-hover:bg-[#003B5C]">
              <span>{tr('Obrir Columna Cervical', 'Abrir Columna Cervical')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* 4. Extremitat Inferior (EEII) */}
          <button
            type="button"
            onClick={() => onSelect('eeii')}
            className="group flex h-full flex-col justify-between rounded-2xl border border-[#CBDCEB] bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0066A1] hover:shadow-lg sm:p-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F2FA] text-[#0066A1] transition group-hover:bg-[#0066A1] group-hover:text-white">
                  <Layers className="h-6 w-6" />
                </div>
                <span className="rounded-xl border border-[#CBDCEB] bg-[#E6F2FA] px-3 py-1 font-mono text-[11px] font-extrabold text-[#003B5C]">
                  v1.0.0 · Canal Salut · S02–S07 (6 PDFs)
                </span>
              </div>
              <h2 className="mt-5 text-xl font-extrabold tracking-tight text-[#003B5C] group-hover:text-[#0066A1]">
                {tr(
                  'Extremitat Inferior · Genoll i Maluc (EEII)',
                  'Extremidad Inferior · Rodilla y Cadera (EEII)'
                )}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {tr(
                  'Selector intern Genoll | Maluc | Mixt (cribratge creuat), Ottawa/Wells/SONK, Capes 1–4, NICE NG226, Décary, Warwick FAI, GTPS i BSA 2026.',
                  'Selector interno Rodilla | Cadera | Mixto (cribado cruzado), Ottawa/Wells/SONK, Capas 1–4, NICE NG226, Décary, Warwick FAI, GTPS y BSA 2026.'
                )}
              </p>
              <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      '5 acordions col·lapsats + Mode Pacient WOMAC (0–96) + badges d’evidència/limitació',
                      '5 acordeones colapsados + Modo Paciente WOMAC (0–96) + badges de evidencia/limitación'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      'Choosing Wisely (3 danys) + alerta BSA 2026 COT maluc + CIE-11 CAL-CP / Budapest',
                      'Choosing Wisely (3 daños) + alerta BSA 2026 COT cadera + CIE-11 CAL-CP / Budapest'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>
                    {tr(
                      'Taula 3 CatSalut (6–19) + PDF Canal Salut S02–S07 (prefix singular + QR) + eCAP/SOAP',
                      'Taula 3 CatSalut (6–19) + PDF Canal Salut S02–S07 (prefijo singular + QR) + eCAP/SOAP'
                    )}
                  </span>
                </li>
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-between rounded-xl bg-[#0066A1] px-4 py-3 text-sm font-extrabold text-white transition group-hover:bg-[#003B5C]">
              <span>{tr('Obrir Extremitat Inferior · EEII', 'Abrir Extremidad Inferior · EEII')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>

        <footer className="mt-10 border-t border-[#CBDCEB] pt-5 text-center text-xs text-slate-500">
          Institut Català de la Salut (ICS) · Atenció Primària i Comunitària (APiC) · Pla de Rehabilitació de Catalunya 2022 · JOSPT 2025 · AAOS 2025 · BESS/BOA · KNGF 2024 · NICE NG226 · Warwick 2016 · CIE-11 CAL-CP
        </footer>
      </main>
    </div>
  );
};

export default tn;
