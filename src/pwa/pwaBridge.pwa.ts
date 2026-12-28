/// <reference types="vite-plugin-pwa/client" />
/* Implementación real de registro PWA con virtual:pwa-register (cargada únicamente en vite.pwa.config.ts). */
import { registerSW } from 'virtual:pwa-register';
import type { PwaRegistrationHandlers } from './pwaBridge';

export type { PwaRegistrationHandlers };

export function registerSuitePwa(handlers: PwaRegistrationHandlers): () => void {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      handlers.onNeedRefresh(() => updateSW(true));
    },
  });

  return () => {};
}
