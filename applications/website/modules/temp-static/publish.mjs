// Publish the static prototypes with CSS from the project Style source library.
// Run from any directory: node applications/website/modules/temp-static/publish.mjs
import { cpSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const source = path.dirname(fileURLToPath(import.meta.url));
const application = path.resolve(source, '../..');
const project = path.resolve(application, '../..');
const assets = path.join(application, 'public-assets/temp-static');

for (const entry of readdirSync(source, { withFileTypes: true })) {
  if (entry.isDirectory()) cpSync(path.join(source, entry.name), path.join(assets, entry.name), { recursive: true });
}
const css = path.join(assets, 'css');
mkdirSync(css, { recursive: true });
cpSync(path.join(application, 'css'), css, { recursive: true });
copyFileSync(path.join(project, 'libraries/style/src/tokens.css'), path.join(css, 'voyzu-tokens.css'));
// Served directly as CSS: class names remain unchanged for the static HTML.
copyFileSync(path.join(project, 'libraries/style/src/typography.module.css'), path.join(css, 'voyzu-typography.css'));
cpSync(assets, path.join(project, 'host/public/@voyzu/website/temp-static'), { recursive: true });
console.log('Published static Website pages and @voyzu/style CSS.');
