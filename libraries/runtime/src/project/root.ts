import { existsSync, realpathSync } from 'node:fs';
import path from 'node:path';

/** Find the Voyzu project containing the calling directory, including host/. */
export function resolveProjectRoot(from = process.cwd()) {
  let directory = path.resolve(from);
  while (true) {
    if (existsSync(path.join(directory, 'voyzu.project.json'))) return realpathSync(directory);
    const parent = path.dirname(directory);
    if (parent === directory) throw new Error(`No voyzu.project.json found above ${from}`);
    directory = parent;
  }
}
