/**
 * Convertit le build « fichier unique » en page prête à publier comme Artifact.
 *
 * Un Artifact fournit lui-même le squelette `<!doctype html><head>…<body>` :
 * on ne garde donc que le contenu — titre, styles inlinés, point de montage et
 * script — sans balise `html`/`head`/`body` ni référence à un fichier externe.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'dist-single/index.html');
const target = resolve(root, 'dist-artifact/saveeats.html');

const html = await readFile(source, 'utf8');

const pick = (tag) =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'g'))].map(
    (m) => m[0],
  );

const title = pick('title')[0];
const styles = pick('style');
const scripts = pick('script');

if (!title || styles.length === 0 || scripts.length === 0) {
  throw new Error(
    'Build inattendu : titre, styles ou script introuvables dans dist-single/index.html',
  );
}

// Le bundle inliné ne doit plus dépendre d'aucune ressource distante.
const remote = /(?:src|href)\s*=\s*["'](?:https?:)?\/\//i.exec(html);
if (remote) {
  throw new Error(`Ressource externe détectée dans le bundle : ${remote[0]}`);
}

const page = [title, ...styles, '<div id="root"></div>', ...scripts].join('\n');

await mkdir(dirname(target), { recursive: true });
await writeFile(target, page + '\n', 'utf8');

console.log(`Artifact écrit : ${target} (${(page.length / 1024).toFixed(0)} Ko)`);
