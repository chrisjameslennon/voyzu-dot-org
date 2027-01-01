import 'server-only';
import {lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {activeConnection,type ModelConnection} from './connection.service';
export async function modelPath(relative: string, missing = false, connection?: ModelConnection): Promise<string> {
  if (!relative || relative.includes('\\') || relative.split('/').some(part => !part || (part.startsWith('.') && part !== '.generated') || !/^[\w.-]+$/.test(part))) throw new Error('Invalid model file path.');
  const base = await realpath((connection ?? await activeConnection()).directory);
  let current = base;
  const parts = relative.split('/');
  for (let i = 0; i < parts.length; i++) {
    current = path.join(current, parts[i]);
    try {
      const stat = await lstat(current);
      if (stat.isSymbolicLink()) throw new Error('Symbolic links are not supported in the connected folder.');
      if (i < parts.length - 1 && !stat.isDirectory()) throw new Error('Expected a model directory.');
    } catch (error) {
      if (!missing || (error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }
  return current;
}
