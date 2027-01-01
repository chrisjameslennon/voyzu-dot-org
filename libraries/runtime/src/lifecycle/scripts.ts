import { existsSync, readdirSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { tsImport } from 'tsx/esm/api';
import { inside } from '../project/applications';
import { loadApplication } from '../composition/load-application';
import { context, target } from './context';
import { withSystemMutationContext } from './mutation-context';
import { loadProjectEnvironment } from '../project/environment';
/** Lists .ts script stems without importing or executing their modules. */
export async function listApplicationScripts(projectRoot: string, name: string) {
  const ctx = context(projectRoot), app = target(ctx, name);
  if (!app.entry) throw new Error(name + ' has no application entry point.');
  const definition = await loadApplication({ ...app, entry: path.resolve(ctx.root, app.entry!) });
  if (!definition.scripts) throw new Error(name + ' does not declare scripts.');
  const root = realpathSync(app.directory);
  const folder = inside(root, realpathSync(path.resolve(root, definition.scripts)));
  return readdirSync(folder, { withFileTypes: true })
    .filter(item => item.isFile() && /^[A-Za-z0-9][A-Za-z0-9._-]*\.ts$/.test(item.name))
    .map(item => item.name.slice(0, -3)).sort();
}
/** Loads one trusted script and awaits its single run export. */
export async function runApplicationScript(projectRoot: string, name: string, scriptName: string, args: string[] = []) {
  if (typeof scriptName !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(scriptName) || scriptName === '..') throw new Error('Invalid script name.');
  const ctx = context(projectRoot), app = target(ctx, name);
  if (!(await listApplicationScripts(projectRoot, name)).includes(scriptName)) throw new Error(name + ': unknown script ' + scriptName);
  const definition = await loadApplication({ ...app, entry: path.resolve(ctx.root, app.entry!) });
  const appRoot = realpathSync(app.directory);
  const folder = inside(appRoot, realpathSync(path.resolve(appRoot, definition.scripts!)));
  const filename = inside(folder, path.resolve(folder, scriptName + '.ts'));
  const previous = process.cwd();
  try {
    loadProjectEnvironment(ctx.root);
    process.chdir(appRoot);
    const tsconfig = path.join(ctx.root, 'tsconfig.json');
    await withSystemMutationContext(app.name, async () => {
      const mod = await tsImport(pathToFileURL(filename).href, { parentURL: import.meta.url, tsconfig: existsSync(tsconfig) ? tsconfig : false });
      if (Object.keys(mod).length !== 1 || typeof mod.run !== 'function') throw new Error(filename + ': exactly one runtime export named run is required.');
      await mod.run({ projectRoot: ctx.root, applicationRoot: appRoot, name: app.name, scriptName, args });
    });
  } finally {
    process.chdir(previous);
  }
}

