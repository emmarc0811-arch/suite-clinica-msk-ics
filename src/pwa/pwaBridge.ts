/* Puente PWA no-op para tsc y el build portable singlefile (vite.config.ts). En build:pwa se sustituye por pwaBridge.pwa.ts vía resolve.alias. */

export interface PwaRegistrationHandlers {
  onNeedRefresh: (applyUpdate: () => Promise<void>) => void;
}

export function registerSuitePwa(_handlers: PwaRegistrationHandlers): () => void {
  return () => {};
}
