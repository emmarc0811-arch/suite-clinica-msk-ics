/* Banner discreto de actualización PWA (registerType: 'prompt') bilingüe CA/ES. Nunca recarga sin confirmación del clínico. */
import * as React from 'react';
import { RefreshCw, X } from 'lucide-react';
import { E as useLang } from '../../engine/i18n';
import { registerSuitePwa } from '../../pwa/pwaBridge';

interface LangContextValue {
  tr: (ca: string, es: string) => string;
}

export const PwaUpdateBanner: React.FC = () => {
  const { tr } = useLang() as LangContextValue;
  const [applyUpdate, setApplyUpdate] = React.useState<(() => Promise<void>) | null>(null);
  const [dismissed, setDismissed] = React.useState(false);
  const [updating, setUpdating] = React.useState(false);

  React.useEffect(() => {
    return registerSuitePwa({
      onNeedRefresh(updateFn) {
        setApplyUpdate(() => updateFn);
        setDismissed(false);
      },
    });
  }, []);

  if (!applyUpdate || dismissed) {
    return null;
  }

  const handleUpdate = async (): Promise<void> => {
    setUpdating(true);
    try {
      await applyUpdate();
    } catch {
      setUpdating(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="pwa-update-banner"
      className="no-print fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-md flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#0066A1]/30 bg-white px-4 py-3 text-xs text-slate-800 shadow-xl ring-1 ring-[#003B5C]/10 sm:left-auto"
    >
      <div className="flex min-w-0 items-center gap-2 font-bold text-[#003B5C]">
        <RefreshCw className={`h-4 w-4 shrink-0 text-[#0066A1] ${updating ? 'animate-spin' : ''}`} />
        <span>{tr('Nova versió disponible', 'Nueva versión disponible')}</span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => void handleUpdate()}
          disabled={updating}
          className="inline-flex items-center rounded-xl bg-[#0066A1] px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-[#003B5C] disabled:opacity-60"
        >
          {updating ? tr('Actualitzant…', 'Actualizando…') : tr('Actualitzar', 'Actualizar')}
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          disabled={updating}
          className="inline-flex items-center gap-1 rounded-xl border border-[#CBDCEB] bg-[#F8FBFE] px-2.5 py-1.5 text-[11px] font-bold text-slate-600 transition hover:bg-slate-100 hover:text-[#003B5C]"
        >
          <X className="h-3.5 w-3.5" />
          <span>{tr('Més tard', 'Más tarde')}</span>
        </button>
      </div>
    </div>
  );
};
