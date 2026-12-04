import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingleFile = process.env.SINGLEFILE === '1';

export default defineConfig({
  assetsInclude: ['**/*.glb'],
  plugins: [react(), ...(isSingleFile ? [viteSingleFile()] : [])],
  build: {
    target: 'es2020',
    // Fonts must ship as files: CSP font-src 'self' blocks data: URIs (T-028 #47).
    // Other small assets keep Vite's default 4 KB inlining.
    assetsInlineLimit: (filePath: string) => (/\.(woff2?|ttf|otf)$/i.test(filePath) ? false : undefined),
    rollupOptions: isSingleFile
      ? undefined
      : {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom'],
              three: ['three'],
              'r3f-drei': ['@react-three/fiber', '@react-three/drei'],
              postprocessing: ['@react-three/postprocessing', 'postprocessing'],
            },
          },
        },
  },
});
