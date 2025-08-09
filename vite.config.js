// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // '@' 를 프로젝트의 src 디렉토리로 매핑
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
