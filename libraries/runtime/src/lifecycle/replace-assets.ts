import path from 'node:path';
import { descriptors } from '../project/applications';
import { resolveProjectRoot } from '../project/root';
import { loadProjectEnvironment } from '../project/environment';
import { loadApplication } from '../composition/load-application';
import { context, target } from './context';
import { replacePublicAssets } from './public-assets';

function selectedApplication(root: string, name: string) {
  const app = target(context(root), name);
  if (!app.entry) throw new Error(name + ' has no application entry point.');
  return { ...app, entry: path.resolve(root, app.entry) };
}

/** Publish public assets without installing, registering or composing applications. */
export async function replaceApplicationAssets(projectRoot: string, name?: string) {
  const root = resolveProjectRoot(projectRoot);
  const apps = name === undefined ? descriptors(root) : [selectedApplication(root, name)];
  loadProjectEnvironment(root);
  // Load declarations before replacing any published files.
  const definitions: Awaited<ReturnType<typeof loadApplication>>[] = [];
  for (const app of apps) definitions.push(await loadApplication(app));
  apps.forEach((app, index) => replacePublicAssets(root, app, definitions[index]));
}
