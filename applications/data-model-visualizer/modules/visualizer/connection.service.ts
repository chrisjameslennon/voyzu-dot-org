import { resolveProjectRoot } from '@voyzu/runtime/project/root';
import 'server-only';
import { lstat, mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

import { modelConnectionOptions, projectModelFolder, type ConnectionOption, type ApplicationModelMetadata } from './connection-options';

const settingsFile = () => path.join(resolveProjectRoot(), 'app-data', 'data-model-visualizer', 'connection.json');
export { projectModelFolder, type ConnectionOption } from './connection-options';
export interface ModelConnection { folder: string; directory: string; packageName: string }

function relativeFolder(value: string): string {
  const folder = value.replaceAll('\\', '/').replace(/\/$/, '');
  if (folder === '.') return folder;
  if (!folder || path.isAbsolute(folder) || folder.split('/').some(part => !part || part === '.' || part === '..' || /[<>:"|?*\x00-\x1f]/.test(part))) {
    throw new Error('Choose a folder relative to the project root.');
  }
  return folder;
}

async function projectFolder(option: ConnectionOption): Promise<ModelConnection> {
  const folder = relativeFolder(option.folder);
  const project = await realpath(resolveProjectRoot());
  let directory = project;
  for (const part of folder === '.' ? [] : folder.split('/')) {
    directory = path.join(directory, part);
    const stat = await lstat(directory);
    if (stat.isSymbolicLink()) throw new Error('Choose a project folder, not a symbolic link.');
    if (!stat.isDirectory()) throw new Error('Choose a directory.');
  }
  const resolved = await realpath(directory);
  const relative = path.relative(project, resolved);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) throw new Error('The folder must be inside the project.');
  return { folder, directory: resolved, packageName: folder === projectModelFolder ? 'project' : option.label };
}

export async function connectionOptions(): Promise<ConnectionOption[]> {
  const applications: ApplicationModelMetadata[] = JSON.parse(
    await readFile(path.join(resolveProjectRoot(), '.generated', 'applications.json'), 'utf8'),
  );
  return modelConnectionOptions(applications);
}

export async function connectionFolder(): Promise<string> {
  try {
    const setting = JSON.parse(await readFile(settingsFile(), 'utf8'));
    // A profile change or the old folder browser can leave an unavailable selection.
    return (await connectionOptions()).some(option => option.folder === setting.folder)
      ? setting.folder : projectModelFolder;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return projectModelFolder;
    throw error;
  }
}

export async function activeConnection(expectedFolder?: string): Promise<ModelConnection> {
  const folder = await connectionFolder();
  if (expectedFolder !== undefined && expectedFolder !== folder) throw new Error('The connected folder changed. Reload this page before continuing.');
  const option = (await connectionOptions()).find(option => option.folder === folder);
  if (!option) throw new Error('The connected model is no longer available. Reload this page before continuing.');
  return projectFolder(option);
}

export async function connectFolder(value: string) {
  const option = (await connectionOptions()).find(option => option.folder === value);
  if (!option) {
    throw new Error('Select the combined model or an active application.');
  }
  const connection = await projectFolder(option);
  const file = settingsFile();
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = file + '.' + randomUUID() + '.tmp';
  await writeFile(temporary, JSON.stringify({ folder: connection.folder }, null, 2) + '\n', { flag: 'wx' });
  await rename(temporary, file);
  return { folder: connection.folder };
}

