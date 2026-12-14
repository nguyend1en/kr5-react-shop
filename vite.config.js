import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// При сборке для GitHub Pages сайт лежит по адресу /kr5-react-shop/,
// при разработке (npm run dev) — в корне http://localhost:5173/,
// проверка сборки: npm run preview → http://localhost:4173/kr5-react-shop/
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/kr5-react-shop/' : '/',
  plugins: [react()],
}));
