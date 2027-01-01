import path from 'node:path';
import { resolveDataModelsDirectory } from '../composition/data-model-directory.ts';
import type { LocalApplication } from './context';
import type { VoyzuApplicationDefinition } from '../contracts/application';
export async function compileApplicationModel(_root: string, app: LocalApplication, definition: VoyzuApplicationDefinition) {
  if (definition.dataModelsDirectory === undefined) return undefined;
  const sourcePath = resolveDataModelsDirectory(app, definition.dataModelsDirectory);
  const { compile } = await import('@voyzu/simple-cdl-parser');
  compile(sourcePath, { output: 'disk' });
  return { sourcePath, generatedPath: path.join(sourcePath, '.generated') };
}


