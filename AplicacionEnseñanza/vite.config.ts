// @ts-ignore
import { openPromptAnnotations } from "openprompt-lang/vite-plugin";
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

function localLoggerPlugin(): Plugin {
  return {
    name: 'local-logger',
    configureServer(server) {
      server.middlewares.use('/api/log', (req, res) => {
        if (req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk.toString(); });
          req.on('end', () => {
            try {
              const data = JSON.parse(body);
              const logLine = `[${new Date().toISOString()}] [${data.type}] ${data.message}\n`;
              const logPath = path.resolve(process.cwd(), 'docs/LOGS/user_activity.log');
              
              if (!fs.existsSync(path.dirname(logPath))) {
                fs.mkdirSync(path.dirname(logPath), { recursive: true });
              }
              
              fs.appendFileSync(logPath, logLine);
              
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true }));
            } catch (e) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: 'Failed to write log' }));
            }
          });
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    openPromptAnnotations(),
    tailwindcss(),
    react(),
    localLoggerPlugin()
  ],
  clearScreen: false,
  server: {
    port: 5174,
    strictPort: true,
    host: process.env.TAURI_DEV_HOST || false,
    hmr: process.env.TAURI_DEV_HOST
      ? {
          protocol: "ws",
          host: process.env.TAURI_DEV_HOST,
          port: 5175,
        }
      : undefined,
  },
  envPrefix: ['VITE_', 'TAURI_ENV_*'],
})
