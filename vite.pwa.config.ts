import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const pwaBridgeRealPath = fileURLToPath(new URL('./src/pwa/pwaBridge.pwa.ts', import.meta.url));

function injectAppleTouchIcon(): Plugin {
  return {
    name: 'inject-apple-touch-icon-pwa',
    transformIndexHtml() {
      return [
        {
          tag: 'link',
          attrs: {
            rel: 'apple-touch-icon',
            href: './icons/apple-touch-icon.png',
          },
          injectTo: 'head',
        },
      ];
    },
  };
}

export default defineConfig({
  base: '/suite-clinica-msk-ics/',
  publicDir: 'public-pwa',
  resolve: {
    alias: [
      {
        find: /^(?:.*\/)?pwa\/pwaBridge(?:\.ts)?$/,
        replacement: pwaBridgeRealPath,
      },
    ],
  },
  plugins: [
    react(),
    tailwindcss(),
    injectAppleTouchIcon(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Suite Clínica MSK (ICS · APiC)',
        short_name: 'Suite MSK',
        description: 'Cribratge musculoesquelètic ICS · APiC / CatSalut (Lumbar, Espatlla, Cervical, EEII)',
        lang: 'ca',
        start_url: '/suite-clinica-msk-ics/',
        scope: '/suite-clinica-msk-ics/',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#0066A1',
        background_color: '#F4F8FB',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,webmanifest}'],
        globIgnores: ['**/Suite_Clinica_MSK_ICS.html'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: '/suite-clinica-msk-ics/index.html',
        navigateFallbackDenylist: [/Suite_Clinica_MSK_ICS\.html$/],
        runtimeCaching: [
          {
            urlPattern:
              /^https:\/\/raw\.githubusercontent\.com\/emmarc0811-arch\/suite-clinica-msk-ics\/main\/archivos%20pdf\/.*\.pdf$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'canal-salut-pdfs',
              expiration: {
                maxEntries: 24,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    outDir: 'dist-pwa',
    emptyOutDir: true,
  },
});
