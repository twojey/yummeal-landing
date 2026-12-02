import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { read, exists } from './lib/sources.mjs';

const SANS_MCP_BUILD = exists('dist/mcp-open.html')
  ? false
  : 'dist/mcp-open.html absent — lancer `npm run build:only`';

function redirections() {
  return [...read('netlify.toml').matchAll(
    /\[\[redirects\]\]\s*\n\s*from\s*=\s*"([^"]+)"\s*\n\s*to\s*=\s*"([^"]+)"\s*\n\s*status\s*=\s*(\d+)/g
  )].map((m) => ({ from: m[1], to: m[2], status: Number(m[3]) }));
}

describe('fiche publique MCP et reprise vers l’app', () => {
  test('la fiche utilise une entrée autonome et reste exclue de l’indexation', () => {
    assert.match(read('vite.config.ts'), /mcpOpen:\s*resolve\(__dirname, 'mcp-open\.html'\)/);
    assert.match(read('mcp-open.html'), /name="robots" content="noindex, nofollow"/);
    const html = read('mcp-open.html');
    assert.match(html, /class="mcp-boot" role="status" aria-live="polite" aria-busy="true"/);
    assert.match(html, /class="mcp-spinner" aria-hidden="true"/);
    assert.match(html, /class="mcp-sr-only" lang="en">Loading…/);
    assert.doesNotMatch(html, /class="mcp-sr-only" lang="(fr|pl|zh)"/);
    assert.match(html, /<head>[\s\S]*?<noscript>\s*<style>[\s\S]*?\.mcp-boot, \.mcp-no-script \{ display: none !important; \}/);
    assert.match(html, /<body>[\s\S]*?<noscript>\s*<p class="mcp-no-script">JavaScript est nécessaire pour afficher cette recette\./);
    assert.match(read('mcp-open.html'), /src="\.\/src\/mcp-open\/main\.tsx"/);
    assert.match(read('src/mcp-open/main.tsx'), /RepriseRecetteMcp/);
  });

  test('la route de fiche précède le proxy MCP générique', () => {
    const redirs = redirections();
    const page = redirs.findIndex((r) => r.from === '/mcp/open/*');
    const proxy = redirs.findIndex((r) => r.from === '/mcp/*');
    assert.ok(page >= 0, 'règle de page /mcp/open/* absente');
    assert.ok(proxy > page, 'le proxy MCP passerait avant la fiche publique');
    assert.equal(redirs[page].to, '/mcp-open.html');
    assert.equal(redirs[page].status, 200);
    assert.ok(redirs.some((r) => r.from === '/mcp' && r.to.endsWith('/mcp') && r.status === 200));
    assert.ok(redirs.some((r) => r.from === '/mcp/*' && r.to.endsWith('/mcp/:splat') && r.status === 200));
  });

  test('la fiche valide l’identifiant et ne demande pas de compte', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.match(page, /new URLSearchParams\(window\.location\.search\)\.get\('lang'\)/);
    assert.match(page, /decodeURIComponent\(window\.location\.pathname\.split\('\/'\)\[3\]/);
    assert.match(page, /\^\[A-Za-z0-9_-\]\{1,64\}\$/);
    assert.match(page, /fetch\(`\/mcp\/recipe\/\$\{encodeURIComponent\(id\)\}\?lang=\$\{lang\}`/);
    assert.doesNotMatch(page, /supabase|Authorization|signIn|login/i);
  });

  test('le contenu et les médias restent affichés comme données, avec une source vidéo limitée', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.match(page, /recipe\.ingredients\.map/);
    assert.match(page, /recipe\?\.instructions\?\.map\(stepText\)/);
    assert.match(page, /<img src=\{image\} alt=\{recipe\.title\}/);
    assert.match(page, /protocol === 'https:'/);
    assert.match(page, /youtube-nocookie\.com\/embed/);
    assert.match(page, /<iframe[^>]+referrerPolicy="origin"/);
    assert.doesNotMatch(page, /dangerouslySetInnerHTML/);
  });

  test('la source de miniature YouTube est indiquée seulement pour i.ytimg.com dans chaque langue', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.match(page, /url\.hostname\.toLowerCase\(\) === 'i\.ytimg\.com'/);
    assert.match(page, /isYouTubeThumbnail\(image\) && <p/);
    assert.match(page, /onLoad=\{\(\) => setImageLoaded\(true\)\}/);
    assert.match(page, /onError=\{\(\) => setImageLoaded\(false\)\}/);
    assert.match(page, /visibility: imageLoaded \? 'visible' : 'hidden'/);
    for (const label of [
      'Image source : YouTube',
      'Image source: YouTube',
      'Źródło obrazu: YouTube',
      '图片来源：YouTube',
    ]) assert.ok(page.includes(label), `libellé absent: ${label}`);
  });

  test('le CTA ne vise que la même recette et ne redirige pas vers une offre en boutique', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.match(page, /yummeal:\/\/recipe\/\$\{encodeURIComponent\(id\)\}/);
    assert.match(page, /ctaTitle: 'Continuer avec cette recette'/);
    assert.match(page, /ctaTitle: 'Continue with this recipe'/);
    assert.match(page, /ctaTitle: 'Kontynuuj z tym przepisem'/);
    assert.match(page, /ifInstalled: 'si l’app est installée'/);
    assert.match(page, /ifInstalled: 'if installed'/);
    assert.match(page, /ifInstalled: 'jeśli aplikacja jest zainstalowana'/);
    assert.match(page, /需已安装应用/);
    assert.match(page, /navigator\.languages/);
    assert.match(page, /if it is installed/);
    assert.doesNotMatch(page, /apps\.apple\.com|play\.google\.com|STORE_URLS|abonnement|subscription|upgrade/i);
  });

  test('aucun tracking n’est déclenché depuis cette page sans consentement vérifié', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.doesNotMatch(page, /mcp\/track\/open|trackEvent|trackConversion/);
  });

  test('le build sort une entrée autonome dont les assets restent absolus', { skip: SANS_MCP_BUILD }, () => {
    const html = read('dist/mcp-open.html');
    assert.match(html, /<script[^>]+src="\/assets\//);
    assert.match(html, /<link[^>]+href="\/assets\//);
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(assets.some((asset) => asset.endsWith('.js')), 'bundle JS absent de l’HTML généré');
    assert.ok(assets.some((asset) => asset.endsWith('.css')), 'CSS absent de l’HTML généré');
    for (const asset of assets) assert.ok(exists(`dist/${asset.slice(1)}`), `asset généré absent: ${asset}`);
  });
});
