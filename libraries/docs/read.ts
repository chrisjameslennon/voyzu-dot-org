import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { guideIndex } from './index.ts';

export async function readDocument(projectRoot: string, name: string): Promise<string | null> {
  if (!/^[a-z0-9-]+$/.test(name) || !Object.hasOwn(guideIndex.pages, name)) {
    throw new Error('Invalid documentation page name: ' + name);
  }
  try {
    return await readFile(path.join(projectRoot, 'libraries', 'docs', 'content', name + '.md'), 'utf8');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return null;
    throw error;
  }
}
