import { existsSync, readdirSync, lstatSync } from 'node:fs';
import path from 'node:path';
import { loadProjectEnvironment } from '../project/environment.ts';

function containsSql(directory: string): boolean {
  if (!existsSync(directory)) return false;
  if (!lstatSync(directory).isDirectory()) return false;
  return readdirSync(directory, { withFileTypes: true }).some(entry =>
    entry.isDirectory() ? containsSql(path.join(directory, entry.name)) :
      entry.isFile() && /\.sql$/i.test(entry.name));
}

/** Validate selected application sources without importing application code or npm dependencies. */
export function validateInstallation(projectRoot: string, applicationDirectories: string[]) {
  loadProjectEnvironment(projectRoot);
  if (applicationDirectories.some(directory => containsSql(path.join(directory, 'install'))) &&
      !process.env.VOYZU_DATABASE_URL?.trim()) {
    throw new Error('This application requires PostgreSQL. Set VOYZU_DATABASE_URL in your project\'s .env file and rerun the installation.');
  }
}
