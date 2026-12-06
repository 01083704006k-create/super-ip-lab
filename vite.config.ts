import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

export default defineConfig({
  optimizeDeps: { entries: ['index.html'] },
  server: { watch: { ignored: ['**/.qa/**', '**/out/**', '**/.cache/**'] } },
  plugins: [
    react(),
    {
      name: 'publish-validated-registry',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'registry/registry.json',
          source: readFileSync(new URL('./registry/registry.json', import.meta.url)),
        });
        this.emitFile({
          type: 'asset',
          fileName: 'THIRD_PARTY_NOTICES.md',
          source: readFileSync(new URL('./THIRD_PARTY_NOTICES.md', import.meta.url)),
        });
      },
    },
  ],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: { manualChunks: { 'remotion-player': ['remotion', '@remotion/player'] } },
    },
  },
});
