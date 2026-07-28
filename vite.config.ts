import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Deux cibles de build :
 *  - par défaut : bundle classique (JS/CSS séparés) dans `dist/` ;
 *  - `SINGLE_FILE=1` : tout est inliné dans un unique `index.html`, à ouvrir
 *    depuis un téléphone ou n'importe quel hébergement statique, sans réseau.
 */
const singleFile = process.env.SINGLE_FILE === '1';

export default defineConfig({
  plugins: [react(), tailwindcss(), ...(singleFile ? [viteSingleFile()] : [])],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: singleFile ? 'dist-single' : 'dist',
  },
  server: {
    host: true,
    port: 5173,
  },
});
