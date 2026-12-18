import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// L'app est servie par GitHub Pages sous https://mart123z.github.io/Foatch/
const base = process.env.BASE_PATH || '/Foatch/';

export default defineConfig({
  base,
  plugins: [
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
