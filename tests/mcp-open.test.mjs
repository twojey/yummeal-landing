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

describe('reprise HTTPS des recettes MCP', () => {
  test('la page de reprise a une entrée Vite autonome hors du site éditorial', () => {
    assert.match(read('vite.config.ts'), /mcpOpen:\s*resolve\(__dirname, 'mcp-open\.html'\)/);
    assert.match(read('mcp-open.html'), /name="robots" content="noindex, nofollow"/);
    assert.match(read('mcp-open.html'), /src="\.\/src\/mcp-open\/main\.tsx"/);
    assert.match(read('src/mcp-open/main.tsx'), /RepriseRecetteMcp/);
  });

  test('la page HTTPS précède le proxy générique et laisse /mcp/compte au backend', () => {
    const redirs = redirections();
    const page = redirs.findIndex((r) => r.from === '/mcp/open/*');
    const proxy = redirs.findIndex((r) => r.from === '/mcp/*');
    assert.ok(page >= 0, 'règle de page /mcp/open/* absente');
    assert.ok(proxy > page, 'le proxy MCP passerait avant la page de reprise');
    assert.equal(redirs[page].to, '/mcp-open.html');
    assert.equal(redirs[page].status, 200);
    assert.ok(redirs.some((r) => r.from === '/mcp' && r.to.endsWith('/mcp') && r.status === 200));
    assert.ok(redirs.some((r) => r.from === '/mcp/*' && r.to.endsWith('/mcp/:splat') && r.status === 200));
  });

  test('l’identifiant est borné, le lien HTTPS est copiable et garde le client', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.match(page, /\^\[A-Za-z0-9_-\]\{1,64\}\$/);
    assert.match(page, /segments\.length !== 3 \|\| segments\[0\] !== 'mcp' \|\| segments\[1\] !== 'open'/);
    assert.match(page, /idDepuisChemin\(window\.location\.pathname\)/);
    assert.match(page, /searchParams\.set\('client', client\)/);
    assert.match(page, /navigator\.clipboard\.writeText\(lienHttps\)/);
    assert.match(page, /type="url"[\s\S]*readOnly[\s\S]*value=\{lienHttps\}/);
    assert.match(page, /yummeal:\/\/recipe\/\$\{encodeURIComponent\(id\)\}/);
    assert.match(page, /Cette page ne vérifie pas si la fiche est encore disponible/);
    assert.doesNotMatch(page, /supabase|Authorization|recipe detail/i);
  });

  test('le titre transmis est optionnel, borné et rendu comme texte', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.match(page, /get\('title'\)/);
    assert.match(page, /slice\(0, 160\)/);
    assert.match(page, /if \(titre\) url\.searchParams\.set\('title', titre\)/);
    assert.match(page, /\[client, id, titre\]/);
    assert.match(page, /<p className="mt-1 font-semibold text-gray-900">\{titre\}<\/p>/);
    assert.match(page, /Référence/);
    assert.doesNotMatch(page, /dangerouslySetInnerHTML/);
  });

  test('la copie suit la langue du navigateur et ne promet pas que la fiche existe', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.match(page, /navigator\.languages/);
    assert.match(page, /document\.documentElement\.lang = langue/);
    for (const langue of ["fr: {", "en: {", "pl: {"]) {
      assert.ok(page.includes(langue), `textes ${langue.slice(0, 2)} absents`);
    }
    assert.match(page, /This page does not check whether the recipe is still available/);
    assert.doesNotMatch(page, /Cette recette vous attend dans Yummeal/);
  });

  test('le build sort une entrée autonome dont les assets restent absolus', { skip: SANS_MCP_BUILD }, () => {
    const html = read('dist/mcp-open.html');
    assert.match(html, /<script[^>]+src="\/assets\//);
    assert.match(html, /<link[^>]+href="\/assets\//);
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)].map((m) => m[1]);
    assert.ok(assets.some((asset) => asset.endsWith('.js')), 'bundle JS absent de l’HTML généré');
    assert.ok(assets.some((asset) => asset.endsWith('.css')), 'CSS absent de l’HTML généré');
    for (const asset of assets) {
      assert.ok(exists(`dist/${asset.slice(1)}`), `asset généré absent: ${asset}`);
    }
  });

  test('la mesure attend le clic explicite et ne bloque pas le lien app', () => {
    const page = read('src/mcp-open/RepriseRecetteMcp.tsx');
    assert.match(page, /onClick=\{ouvrirDansYummeal\}/);
    assert.match(page, /API_BASE_URL.*\/mcp\/track\/open/);
    assert.match(page, /method:\s*'POST',[\s\S]*?keepalive:\s*true/);
    assert.match(page, /\.catch\(\(\) => undefined\)/);
    assert.match(page, /href=\{lienApp\}/);
  });
});
