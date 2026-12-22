// Bundles the site's JavaScript into two classic scripts: js/dist/site.js (the
// 3D letters and app icons) and js/dist/demos.js (the home page's project demos).
// A classic script is what lets index.html work when it's opened straight
// from the folder: browsers refuse to load ES modules from file:// pages.
// It also writes js/dist/app-textures.local.js, which only file:// pages load,
// because WebGL can't read image files from a file:// page.
// Run with: npm run bundle (from tools/), or npm run watch while editing.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));

const options = {
    entryPoints: { site: `${root}js/src/main.js`, demos: `${root}js/src/demos/main.js` },
    outdir: `${root}js/dist`,
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2020',
    nodePaths: [`${root}tools/node_modules`],
    legalComments: 'none',
    logLevel: 'info'
};

function writeLocalTextures() {
    const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
    const textures = {};
    for (const name of readdirSync(`${root}images/apps`)) {
        const type = mime[name.split('.').pop().toLowerCase()];
        if (!type) continue;
        const data = readFileSync(`${root}images/apps/${name}`).toString('base64');
        textures[`images/apps/${name}`] = `data:${type};base64,${data}`;
    }
    mkdirSync(`${root}js/dist`, { recursive: true });
    writeFileSync(`${root}js/dist/app-textures.local.js`, `window.__APP_TEXTURES=${JSON.stringify(textures)};\n`);
}

// The e-reader demo shows the site's own poems, so it takes them straight from
// the poetry page: every <article class="poem" data-own>.
function writePoems() {
    const html = readFileSync(`${root}poetry/index.html`, 'utf8');
    const text = markup => markup.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')
        .replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
    const poems = [...html.matchAll(/<article class="poem"[^>]*\sdata-own[\s\S]*?<\/article>/g)].map(([article]) => ({
        title: text(article.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)[1]),
        lines: article.match(/<div class="poem-text">([\s\S]*?)<\/div>/)[1].split(/<br\s*\/?>/).map(text)
    }));
    if (!poems.length) throw new Error('No poems marked data-own in poetry/index.html');
    writeFileSync(`${root}js/src/demos/poems.json`, `${JSON.stringify(poems, null, 1)}\n`);
}

writeLocalTextures();
writePoems();
if (process.argv.includes('--watch')) {
    const context = await esbuild.context(options);
    await context.watch();
    console.log('Watching js/src for changes');
} else {
    await esbuild.build(options);
}
