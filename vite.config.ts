import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Serves /ru/ from the build: otherwise preview returns the English page. */
function ruPreviewFallback(): Plugin {
  return {
    name: 'ru-preview-fallback',
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = request.url ?? '/';
        const path = url.split('?')[0];
        if (path === '/ru' || path === '/ru/') {
          request.url = '/ru/index.html' + url.slice(path.length);
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), ruPreviewFallback()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4321,
    strictPort: true,
  },
  build: {
    target: 'es2022',
  },
});
