import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Como seus arquivos estão na raiz e não em src/
  root: '.',
  build: {
    outDir: 'dist',
  }
});