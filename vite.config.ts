import { defineConfig } from 'vite';

// Local dev and Netlify serve from "/". The GitHub Pages workflow sets VITE_BASE=/halvard-studio/.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  build: { target: 'es2022', cssMinify: true },
});
