import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { isBuiltin } from 'node:module';
import { ESLint } from 'eslint';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const rule = 'voyzu/dependency-usage';

export async function checkSourceDependencies(root) {
  const eslint = new ESLint({ cwd: root, overrideConfigFile: path.join(root, 'eslint.deps.config.mjs') });
  const aliases = Object.keys(read(path.join(root, 'tsconfig.json')).compilerOptions?.paths ?? {});
  const packageName = spec => {
    if (/^(\.|\/|#|[a-z]+:)/i.test(spec) || isBuiltin(spec)) return;
    if (aliases.some(alias => alias.endsWith('*') ? spec.startsWith(alias.slice(0, -1)) : spec === alias)) return;
    return spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/');
  };
  const folders = ['host', ...readdirSync(path.join(root, 'applications'), { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => 'applications/' + entry.name)];
  const missing = [], unused = [], warnings = [];
  const record = (map, name, location) => {
    if (!map.has(name)) map.set(name, new Set());
    map.get(name).add(location);
  };
  for (const folder of folders.sort()) {
    const manifestFile = path.join(root, folder, 'package.json');
    if (!existsSync(manifestFile)) continue;
    const manifest = read(manifestFile);
    const declared = new Set(['dependencies', 'peerDependencies', 'devDependencies', 'optionalDependencies'].flatMap(field => Object.keys(manifest[field] ?? {})));
    const selfImports = new Map();
    const used = new Map(), allowUnused = new Set(), allowUndeclared = new Set();
    const results = await eslint.lintFiles([folder + '/**/*.{ts,tsx,js,jsx,mjs,cjs,mts,cts}']);
    for (const result of results) {
      const file = path.relative(root, result.filePath).split(path.sep).join('/');
      const config = await eslint.calculateConfigForFile(result.filePath);
      const options = config?.rules?.[rule]?.[1] ?? {};
      for (const name of options.implicitDependencies ?? []) record(used, name, file + ' (implicit)');
      for (const name of options.allowUnused ?? []) allowUnused.add(name);
      for (const name of options.allowUndeclared ?? []) allowUndeclared.add(name);
      for (const message of result.messages) {
        if (message.ruleId !== rule) throw new Error(file + ': ' + message.message);
        const name = packageName(message.message);
        if (name) record(name === manifest.name ? selfImports : used, name, file + ':' + message.line + ':' + message.column);
      }
    }
    for (const [name, locations] of used) if (!declared.has(name) && !allowUndeclared.has(name)) missing.push({ name, locations: [...locations], workspace: folder });
    for (const [name, locations] of selfImports) warnings.push({ name, locations: [...locations], workspace: folder });
    for (const name of declared) if (!used.has(name) && !allowUnused.has(name)) unused.push({ name, locations: [folder + '/package.json'], workspace: folder });
  }
  return { missing, unused, warnings };
}
