import 'server-only';
import { readFile } from 'node:fs/promises';
import { modelPath } from './model-path.service';
import type { ModelConnection } from './connection.service';

export async function readModel(file: string, connection: ModelConnection) {
  return readFile(await modelPath(file, false, connection), 'utf8');
}
