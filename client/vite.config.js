/* eslint-env node */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const require = createRequire(import.meta.url);
const configDir = path.dirname(fileURLToPath(import.meta.url));
const catalogOut = path.resolve(configDir, 'src/songs/staticCatalog.json');

// Refresh the bundled song library from the backend catalog when this checkout
// includes it (local builds and GitHub Actions). The Docker client image does
// not contain the backend, so it keeps the committed JSON.
function refreshStaticCatalog() {
    const candidates = [
        path.resolve(configDir, '../backend/src/services/songCatalog.js'),
        path.resolve(process.cwd(), '../backend/src/services/songCatalog.js'),
    ];
    for (const candidate of candidates) {
        if (!fs.existsSync(candidate)) continue;
        try {
            const { listSongs, getSong } = require(candidate);
            // privateDemo songs (the copyrighted Game of Thrones theme) stay
            // on the full studio. Pages and the committed static catalog
            // only receive the public list.
            const songs = listSongs()
                .map((song) => getSong(song.id))
                .filter((song) => song && !song.privateDemo);
            if (!songs.some((song) => song.id === 'four')) continue;
            fs.writeFileSync(catalogOut, `${JSON.stringify(songs)}\n`);
            return;
        } catch {
            // Keep the committed catalog if the backend module cannot load.
        }
    }
}

refreshStaticCatalog();

function resolveBase() {
    const raw = process.env.VITE_BASE_PATH || '/';
    if (raw === '/' || raw === '') return '/';
    const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
    return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function pagesFallbackPlugin() {
    return {
        name: 'github-pages-spa-fallback',
        apply: 'build',
        closeBundle() {
            const dist = path.resolve(process.cwd(), 'dist');
            const indexPath = path.join(dist, 'index.html');
            if (fs.existsSync(indexPath)) {
                fs.copyFileSync(indexPath, path.join(dist, '404.html'));
            }
        },
    };
}

export default defineConfig({
    base: resolveBase(),
    plugins: [react(), pagesFallbackPlugin()],
    server: {
        host: '0.0.0.0',
        port: 3000,
        strictPort: true,
        proxy: {
            '/api': {
                target: process.env.API_PROXY_TARGET || 'http://backend:3000',
                changeOrigin: true,
                timeout: 30000,
                proxyTimeout: 30000,
            },
        },
        watch: {
            usePolling: true,
        },
    },
});
