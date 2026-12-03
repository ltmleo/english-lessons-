import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves project sites under /<repo>/. Override with BASE_PATH if
// the repo is renamed or a custom domain is used (BASE_PATH=/).
const base = process.env.BASE_PATH ?? '/omelette-daily-english/';

export default defineConfig({
  base,
  build: { target: 'es2022' },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png', 'omelette.png'],
      manifest: {
        name: 'Omelette Au Fromage — Daily English',
        short_name: 'Daily English',
        description: 'Uma lição de inglês avançado por dia: aula curta, quiz e desafio de escrita ou conversa.',
        lang: 'pt-BR',
        theme_color: '#ffde59',
        background_color: '#ffde59',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Lessons are split into lazy chunks; precache all so the app works offline.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        // Cross-origin assets of the @ltmleo ecosystem: fonts and the shared <ltm-bar>.
        // Cached at runtime so the installed app keeps its look offline.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }, cacheableResponse: { statuses: [0, 200] } },
          },
          {
            urlPattern: ({ url }) => url.href.startsWith('https://ltmleo.github.io/shared/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'ltm-shared', cacheableResponse: { statuses: [0, 200] } },
          },
        ],
      },
    }),
  ],
});
