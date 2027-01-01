import { realpathSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { tsImport } from 'tsx/esm/api';
import { resolveProjectRoot } from '../project/root.ts';
import { inside } from '../project/applications.ts';

import { resolveDataModelsDirectory, validateDataModelsDeclaration } from './data-model-directory.ts';
import type { VoyzuApplicationDefinition } from '../contracts/application';

export async function loadApplication(app: { name: string; entry: string; directory: string }): Promise<VoyzuApplicationDefinition> {
  const tsconfig = path.join(resolveProjectRoot(app.directory), 'tsconfig.json');
  const definition = (await tsImport(pathToFileURL(app.entry).href, { parentURL: import.meta.url, tsconfig: existsSync(tsconfig) ? tsconfig : false })).default;
  if (!definition || typeof definition !== 'object' || Array.isArray(definition)) throw new Error(`${app.name}: export an application definition object.`);
  for (const obsolete of ['contracts', 'currentUser']) {
    if (obsolete in definition) throw new Error(`${app.name}: ${obsolete} is no longer supported in application.ts.`);
  }
  if ('authentication' in definition) throw new Error(`${app.name}: authentication is no longer supported; export the authenticate function directly in application.ts.`);
  for (const method of ['authenticate', 'install', 'uninstall'] as const) {
    if (definition[method] !== undefined && typeof definition[method] !== 'function') throw new Error(`${app.name}: ${method} must be a function.`);
  }
  validateDataModelsDeclaration(app, definition.dataModelsDirectory);
  if (definition.dataModelsDirectory !== undefined) resolveDataModelsDirectory(app, definition.dataModelsDirectory);
  for (const property of ['scripts', 'publicAssets'] as const) {
    const folder = definition[property];
    if (folder === undefined) continue;
    if (typeof folder !== 'string' || !folder.startsWith('./')) throw new Error(`${app.name}: ${property} must be an application-relative folder starting with ./`);
    const root = realpathSync(app.directory);
    const directory = inside(root, realpathSync(path.resolve(root, folder)));
    if (!statSync(directory).isDirectory()) throw new Error(`${app.name}: ${property} must refer to a folder.`);
  }
  return definition;
}
