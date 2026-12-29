import { ChevronDown } from 'lucide-react';
import {
  Activity,
  ArrowRight,
  Download,
  Dumbbell,
  Footprints,
  Stethoscope,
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

  const cards: Array<{
    id: HomeModuleTarget;
    titleCa: string;
    titleEs: string;
    subtitleCa: string;
    subtitleEs: string;
    Icon: typeof Activity;
  }> = [
    {
      id: 'lumbar',
      titleCa: 'Columna Lumbar',
      titleEs: 'Columna Lumbar',
      subtitleCa: 'Columna Lumbar · v9.2.0',
      subtitleEs: 'Columna Lumbar · v9.2.0',
      Icon: Activity,
    },
    {
      id: 'shoulder',
      titleCa: 'Espatlla',
      titleEs: 'Hombro',
      subtitleCa: 'Espatlla · SDRMR · v1.2.0',
      subtitleEs: 'Hombro · RCRSP · v1.2.0',
      Icon: Dumbbell,
    },
    {
      id: 'cervical',
      titleCa: 'Columna Cervical',
      titleEs: 'Columna Cervical',
      subtitleCa: 'Columna Cervical · v1.0.0',
      subtitleEs: 'Columna Cervical · v1.0.0',
      Icon: Stethoscope,
    },
    {
      id: 'eeii',
      titleCa: 'Extremitat Inferior',
      titleEs: 'Extremidad Inferior',
      subtitleCa: 'Extremitat Inferior · EEII · v1.0.0',
      subtitleEs: 'Extremidad Inferior · EEII · v1.0.0',
      Icon: Footprints,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-slate-900">
      <header className="border-b border-[#CBDCEB] bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:flex-nowrap sm:gap-3 sm:px-6">
          <IcsLogo />
          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-2.5">
            <LanguageToggle />
            {isHttp && (
              <a
                href="./Suite_Clinica_MSK_ICS.html"
                download="Suite_Clinica_MSK_ICS.html"
                title={tr(
                  'Descarregar còpia portable unificada en un sol fitxer HTML',
                  'Descargar copia portable unificada en un solo archivo HTML'
                )}
                className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-[#0D9488]/35 bg-[#F0FDFA] px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] transition hover:border-[#0D9488] hover:bg-[#CCFBF1] sm:px-3 sm:text-xs sm:whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span className="leading-tight">{tr('Descarregar HTML Portable', 'Descargar HTML Portable')}</span>
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-4 sm:px-6">
        <div className="mb-4 rounded-2xl bg-gradient-to-br from-[#003B5C] via-[#005587] to-[#0066A1] px-6 py-4 text-white shadow-md">
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            {tr(
              'Suite Clínica de Cribratge Musculoesquelètic',
              'Suite Clínica de Cribado Musculoesquelético'
            )}
          </h1>
          <p className="mt-1 text-xs text-sky-100 sm:text-sm">
            {tr(
              'ICS · APiC / CatSalut — Seleccioneu la regió anatòmica per iniciar la valoració.',
              'ICS · APiC / CatSalut — Seleccione la región anatómica para iniciar la valoración.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-3.5 sm:grid-cols-2">
          {cards.map(({ id, titleCa, titleEs, subtitleCa, subtitleEs, Icon }) => {
            const promText =
              id === 'lumbar'
                ? 'RMDQ ≤ 13/24'
                : id === 'shoulder'
                  ? 'SPADI < 40%'
                  : id === 'cervical'
                    ? 'NPQ < 40% (/36 o /32)'
                    : 'WOMAC ≤ 35/96';
            const gestureText =
              id === 'shoulder'
                ? tr('Apley + flexió ≥ 100° autònom', 'Apley + flexión ≥ 100° autónomo')
                : tr('Prova del terra autònoma', 'Prueba del suelo autónoma');
            return (
              <div
                key={id}
                data-testid={`home-card-${id}`}
                className="flex flex-col rounded-2xl border border-[#CBDCEB] bg-white p-4 shadow-sm transition-all hover:border-[#0066A1] hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelect(id)}
                  className="group flex w-full flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E6F2FA] text-[#0066A1] transition group-hover:bg-[#0066A1] group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-extrabold leading-snug tracking-tight text-[#003B5C] group-hover:text-[#0066A1]">
                        {tr(titleCa, titleEs)}
                      </h2>
                      <p className="whitespace-normal break-words font-mono text-xs font-semibold leading-snug text-slate-500">
                        {tr(subtitleCa, subtitleEs)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex w-full items-center justify-between rounded-xl bg-[#0066A1] px-4 py-2.5 text-sm font-extrabold text-white transition group-hover:bg-[#003B5C]">
                    <span>{tr('Obrir', 'Abrir')}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>

                <details
                  data-testid={`home-criteria-${id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="group/det mt-3 rounded-xl border border-[#CBDCEB]/80 bg-[#F4F8FB]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-[11px] font-bold text-[#003B5C] hover:text-[#0066A1] [&::-webkit-details-marker]:hidden">
                    <span>
                      {tr('Criteris FisioAPiC i mínims eCAP', 'Criterios FisioAPiC y mínimos eCAP')}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#0066A1] transition-transform group-open/det:rotate-180" />
                  </summary>
                  <div className="space-y-2 border-t border-[#CBDCEB]/80 bg-white p-3 text-[11px] leading-relaxed text-slate-700">
                    <div>
                      <div className="font-extrabold text-[#15803D]">
                        {tr('1. Inclusió FisioAPiC (9E CONS)', '1. Inclusión FisioAPiC (9E CONS)')}
                      </div>
                      <p className="mt-0.5">
                        {tr(
                          `CIM-10 de cartera, >6 setm. (o ≥3 ep./any), EVA ≤6, ${promText} (ref.: RMDQ ≤13, SPADI <40%, NPQ <40%, WOMAC ≤35/96), ${gestureText}, Barthel ≥80, EQ-5D 1–2 (VAS ≥60) i compromís actiu.`,
                          `CIM-10 de cartera, >6 sem (o ≥3 ep./año), EVA ≤6, ${promText} (ref.: RMDQ ≤13, SPADI <40%, NPQ <40%, WOMAC ≤35/96), ${gestureText}, Barthel ≥80, EQ-5D 1–2 (VAS ≥60) y compromiso activo.`
                        )}
                      </p>
                    </div>
                    <div>
                      <div className="font-extrabold text-[#DC2626]">
                        {tr('2. Exclusions directes de cartera', '2. Exclusiones directas de cartera')}
                      </div>
                      <p className="mt-0.5">
                        {tr(
                          'Traumatisme directe/indirecte agut o amb seqüela/inestabilitat (S13.4, etc.), vessament actiu/calor, bloqueig meniscal veritable, bursitis prerrotuliana aguda, pròtesi recent (Z96.64/65), lesió RMN quirúrgica/edema ossi/condropatia IV, artropatia inflamatòria (>45–60 min), dèficit motor MRC ≤4/5, grup FisioAPiC <12 m.',
                          'Traumatismo directo/indirecto agudo o con secuela/inestabilidad (S13.4, etc.), derrame activo/calor, bloqueo meniscal verdadero, bursitis prerrotuliana aguda, prótesis reciente (Z96.64/65), lesión RMN quirúrgica/edema óseo/condropatía IV, artropatía inflamatoria (>45–60 min), déficit motor MRC ≤4/5, grupo FisioAPiC <12 m.'
                        )}
                      </p>
                    </div>
                    <div>
                      <div className="font-extrabold text-[#003B5C]">
                        {tr('3. Mínim indispensable per derivar a eCAP', '3. Mínimo indispensable para derivar a eCAP')}
                      </div>
                      <p className="mt-0.5">
                        {tr(
                          'CIM-10 + absència de banderes vermelles, evolució + EVA, PROM regional + EQ-5D, prova del terra/Apley + anotació MEA[P] (9E CONS / FIS01 sense imatge prèvia) o volant OC AD00001 (SR/AE).',
                          'CIM-10 + ausencia de banderas rojas, evolución + EVA, PROM regional + EQ-5D, prueba del suelo/Apley + anotación MEA[P] (9E CONS / FIS01 sin imagen previa) o volante OC AD00001 (SR/AE).'
                        )}
                      </p>
                    </div>
                  </div>
                </details>
              </div>
            );
          })}
        </div>

        <footer className="mt-6 border-t border-[#CBDCEB] pt-4 text-center text-[11px] text-slate-500">
          Institut Català de la Salut (ICS) · Atenció Primària i Comunitària (APiC) · CatSalut
        </footer>
      </main>
    </div>
  );
};

export default tn;
