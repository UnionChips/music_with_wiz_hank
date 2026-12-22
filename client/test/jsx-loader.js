import fs from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { transformSync } from 'esbuild';

const DEFINES = {
    'import.meta.env.VITE_STATIC': 'false',
    'import.meta.env.DEV': 'false',
    'import.meta.env.PROD': 'true',
    'import.meta.env.BASE_URL': '"/"',
    'import.meta.env.VITE_API_URL': '"/api"',
    'import.meta.env.MODE': '"test"',
};

function isSrcFile(filePath) {
    const normalized = filePath.split(path.sep).join('/');
    return normalized.includes('/client/src/');
}

export async function resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') || specifier.startsWith('/')) {
        const parentPath = context.parentURL
            ? fileURLToPath(context.parentURL)
            : process.cwd();
        const base = path.resolve(path.dirname(parentPath), specifier);
        const candidates = [base, `${base}.js`, `${base}.jsx`, `${base}.json`];
        for (const candidate of candidates) {
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
                return {
                    url: pathToFileURL(candidate).href,
                    shortCircuit: true,
                };
            }
        }
    }
    try {
        return await nextResolve(specifier, context);
    } catch (error) {
        if (error.code !== 'ERR_UNSUPPORTED_DIR_IMPORT' || !error.url)
            throw error;
        const dir = fileURLToPath(error.url);
        const pkgPath = path.join(dir, 'package.json');
        if (!fs.existsSync(pkgPath)) throw error;
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        const target = pkg.module || pkg.main;
        if (!target) throw error;
        return {
            url: pathToFileURL(path.resolve(dir, target)).href,
            shortCircuit: true,
        };
    }
}

export async function load(url, context, nextLoad) {
    if (!url.startsWith('file:') || url.includes('?'))
        return nextLoad(url, context);
    let filePath;
    try {
        filePath = fileURLToPath(url);
    } catch {
        return nextLoad(url, context);
    }
    if (!isSrcFile(filePath)) return nextLoad(url, context);
    const jsx = filePath.endsWith('.jsx');
    const javascript = filePath.endsWith('.js') || !path.extname(filePath);
    if (!jsx && !javascript) return nextLoad(url, context);
    const source = await readFile(filePath, 'utf8');
    if (!jsx && !source.includes('import.meta.env'))
        return nextLoad(url, context);
    const transformed = transformSync(source, {
        loader: jsx ? 'jsx' : 'js',
        format: 'esm',
        sourcefile: filePath,
        jsx: 'automatic',
        define: DEFINES,
    });
    return {
        format: 'module',
        source: transformed.code,
        shortCircuit: true,
    };
}
