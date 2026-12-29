import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function disableViteClientWsPlugin(): Plugin {
  let hmrDisabled = false;
  return {
    name: 'disable-vite-client-ws',
    apply: 'serve',
    enforce: 'post',
    configResolved(config) {
      hmrDisabled = config.server.hmr === false || config.server.ws === false;
    },
    transform(code, id) {
      if (!hmrDisabled) return null;
      const cleanId = id.split('?')[0].replace(/\\/g, '/');
      if (!cleanId.endsWith('/vite/dist/client/client.mjs')) return null;
      const patched = code.replace(
        /createConnection:\s*\(\)\s*=>\s*new WebSocket\([^;\n]+?\)(?=,|\s*\})/g,
        'createConnection: () => ({ readyState: 1, OPEN: 1, addEventListener() {}, removeEventListener() {}, send() {}, close() {} })'
      );
      return patched === code ? null : {code: patched, map: null};
    },
  };
}

export default defineConfig(({command}) => {
  const appBuildId =
    command === 'build'
      ? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
      : process.env.ARBISH_SERVER_BOOT_ID || 'dev';

  return {
    define: {
      __APP_BUILD_ID__: JSON.stringify(appBuildId),
    },
    plugins: [
      disableViteClientWsPlugin(),
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.png',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'mac-dock-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'My Shift at Arbish Bites',
          short_name: 'My Shift at Arbish Bites',
          description:
            'Run a 3D Makkah smash burger restaurant shift — grill patties, fry crispy bites, pour drinks, and serve guests.',
          lang: 'en',
          dir: 'ltr',
          theme_color: '#090B1C',
          background_color: '#090B1C',
          display: 'standalone',
          display_override: ['standalone', 'fullscreen'],
          orientation: 'any',
          start_url: '/',
          scope: '/',
          prefer_related_applications: false,
          categories: ['games', 'simulation'],
          shortcuts: [
            {
              name: 'Start Restaurant Shift',
              short_name: 'Play Shift',
              description: 'Jump straight into Arbish Bites Makkah 3D',
              url: '/',
              icons: [{ src: '/pwa-192x192.png?v=3.4', sizes: '192x192', type: 'image/png' }],
            },
          ],
          icons: [
            {
              src: '/pwa-192x192.png?v=3.4',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png?v=3.4',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png?v=3.4',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          screenshots: [
            {
              src: '/assets/aistudio/Screenshot_1448-06-28_at_3.13.19_PM_ac9a1d73.png',
              sizes: '866x546',
              type: 'image/png',
              form_factor: 'wide',
              label: 'My Shift at Arbish Bites',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          ignoreURLParametersMatching: [/^utm_/, /^fbclid$/],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,ico,png,svg,woff,woff2}'],
          globIgnores: ['**/version.json', 'assets/aistudio/**', '**/index.html'],
          navigateFallback: null,
          navigateFallbackDenylist: [/^\/api\//, /^\/ws/, /\/version\.json$/],
          runtimeCaching: [
            {
              urlPattern: ({ request }) => request.mode === 'navigate',
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/assets\/aistudio\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'arbish-aistudio-assets',
                expiration: {
                  maxEntries: 90,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds, and stamps dist/version.json for auto-updates.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(
              path.join(distDir, 'version.json'),
              JSON.stringify(
                {
                  buildId: appBuildId,
                  webVersion: '3.7',
                  builtAt: new Date().toISOString(),
                },
                null,
                2
              ),
              'utf8'
            );
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio to avoid proxy WebSocket upgrade errors.
      hmr: false as const,
      ws: false as const,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {
              ignored: [
                '**/public/assets/**',
                '**/dev-dist/**',
                '**/.arbish-*.json',
              ],
            },
    },
  };
});
