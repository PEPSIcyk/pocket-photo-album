import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const PUBLIC_URL = 'https://pepsicyk.github.io/pocket-photo-album/';
const MAX_PUBLISH_BODY_BYTES = 50 * 1024 * 1024;
const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PRESET_FILE_PATH = path.join(ROOT_DIR, 'public', 'default-album.json');
const PUBLISH_SCRIPT_PATH = path.join(ROOT_DIR, 'scripts', 'publish-to-github.ps1');

let isPublishing = false;

function localPublishPlugin(): Plugin {
  return {
    name: 'pocket-album-local-publish',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__local_api/status', (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.end();
          return;
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.statusCode = 200;
        res.end(JSON.stringify({ ok: true, publicUrl: PUBLIC_URL }));
      });

      server.middlewares.use('/__local_api/publish', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: '请求方式不正确' }));
          return;
        }

        if (isPublishing) {
          res.statusCode = 409;
          res.end(JSON.stringify({ ok: false, error: '正在发布中，请稍等片刻…' }));
          return;
        }

        const chunks: Buffer[] = [];
        let totalBytes = 0;
        let aborted = false;

        req.on('data', (chunk: Buffer) => {
          if (aborted) return;
          totalBytes += chunk.length;
          if (totalBytes > MAX_PUBLISH_BODY_BYTES) {
            aborted = true;
            res.statusCode = 413;
            res.end(JSON.stringify({ ok: false, error: '照片总体积太大，请减少几张再试' }));
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });

        req.on('end', async () => {
          if (aborted) return;
          isPublishing = true;
          try {
            const rawText = Buffer.concat(chunks).toString('utf8');
            const parsed = JSON.parse(rawText) as { album?: unknown; pages?: unknown };
            const albumData =
              parsed && typeof parsed === 'object' && parsed.album
                ? parsed.album
                : parsed;
            if (!albumData || typeof albumData !== 'object') {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: '相册数据不完整，无法发布' }));
              return;
            }

            const envelope = {
              format: 'pocket-photo-album',
              schemaVersion: 1,
              exportedAt: Date.now(),
              album: albumData,
            };
            await fs.writeFile(PRESET_FILE_PATH, JSON.stringify(envelope, null, 2), 'utf8');

            await new Promise<void>((resolve, reject) => {
              const child = spawn(
                'powershell',
                [
                  '-NoProfile',
                  '-ExecutionPolicy',
                  'Bypass',
                  '-File',
                  PUBLISH_SCRIPT_PATH,
                  '-NoBrowser',
                ],
                { cwd: ROOT_DIR, windowsHide: true },
              );
              let stderrTail = '';
              child.stderr?.on('data', (d: Buffer) => {
                stderrTail = (stderrTail + d.toString('utf8')).slice(-600);
              });
              child.on('error', (err) => reject(err));
              child.on('close', (code) => {
                if (code === 0) {
                  resolve();
                } else {
                  reject(new Error(stderrTail || `发布脚本退出码 ${code}`));
                }
              });
            });

            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, publicUrl: PUBLIC_URL }));
          } catch {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: '发布没成功，请检查网络后再点一次' }));
          } finally {
            isPublishing = false;
          }
        });

        req.on('error', () => {
          if (!res.headersSent) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: '读取相册失败，请重试' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), localPublishPlugin()],
  server: {
    host: true,
    port: 5173,
    strictPort: false,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
