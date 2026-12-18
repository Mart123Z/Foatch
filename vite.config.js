import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';

// DEMO=1 : prototype sans compte ni clé, avec données d'exemple et IA simulée (dossier src/demo).
const demo = process.env.DEMO === '1';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const DEMO_SWAP = {
  'firebase/app': here('./src/demo/app.js'),
  'firebase/auth': here('./src/demo/auth.js'),
  'firebase/firestore': here('./src/demo/firestore.js')
};
const demoPlugin = {
  name: 'foatch-demo',
  enforce: 'pre',
  async resolveId(source, importer, opts) {
    if (DEMO_SWAP[source]) return DEMO_SWAP[source];
    if (!importer || importer.includes('/src/demo/')) return null;
    const r = await this.resolve(source, importer, { ...opts, skipSelf: true });
    if (r?.id.endsWith('/src/ai/keys.js')) return here('./src/demo/keys.js');
    if (r?.id.endsWith('/src/InstallPrompt.jsx')) return here('./src/demo/DemoBar.jsx');
    return null;
  }
};

// L'app est servie par GitHub Pages sous https://mart123z.github.io/Foatch/
const base = demo ? './' : process.env.BASE_PATH || '/Foatch/';

export default defineConfig({
  base,
  plugins: demo ? [demoPlugin, react()] : [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Foatch',
        short_name: 'Foatch',
        description: 'Suivi nutritionnel par photo, analysé par IA',
        lang: 'fr',
        theme_color: '#0F3D2E',
        background_color: '#1D3C2F',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        navigateFallback: 'index.html',
        // Le raccourci Santé se télécharge : ne pas le remplacer par la page de l'app
        navigateFallbackDenylist: [/\.shortcut$/],
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Les écrans de démarrage iPhone ne servent qu'à l'iPhone : inutile de tous les garder hors ligne
        globIgnores: ['splash/**']
      }
    })
  ]
});
