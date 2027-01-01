import { resolveProjectRoot } from '@voyzu/runtime/project/root';
import 'server-only';
import path from 'node:path';
import { existsSync } from 'node:fs';
export function generatedFilesRoot(): string {
  const root = path.join(resolveProjectRoot(), '.generated', 'http-api-reference');
  if (!existsSync(root)) throw new Error('API documentation is missing. Run voyzu compose from my-project.');
  return root;
}
