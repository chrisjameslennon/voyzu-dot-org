import path from 'node:path';
import { rmSync, lstatSync } from 'node:fs';
import { descriptors } from '../project/applications';
import { compose } from '../composition/compose';
import { loadApplication } from '../composition/load-application';
import { loadProjectEnvironment } from '../project/environment';
import { replacePublicAssets } from './public-assets';
import { context, target, writeJson } from './context';
import { withSystemMutationContext } from './mutation-context';
type Composer = (projectRoot: string) => Promise<unknown>;
export async function uninstallApplication(projectRoot: string, name: string, { purge = false, composeProject = compose }: { purge?: boolean; composeProject?: Composer } = {}) {
  const ctx = context(projectRoot);
  loadProjectEnvironment(ctx.root);
  const app = target(ctx, name);
  if (ctx.config.authenticatingApplication === name) throw new Error(`Cannot uninstall the selected authentication application ${name}.`);
  if (ctx.config.uiSurfaceProvider === name) throw new Error(`Cannot uninstall the selected UI Surface provider ${name}.`);
  const updated = { ...ctx.config, applications: ctx.config.applications.filter(item => item.entry !== app.registration?.entry) };
  descriptors(ctx.root, updated);
  if (!app.entry) throw new Error(`${name} has no application entry point.`);
  const definition = await loadApplication({ ...app, entry: path.resolve(ctx.root, app.entry!) });
  if (purge && !definition.uninstall) throw new Error(`${name} does not declare an uninstall function.`);
  await withSystemMutationContext(app.name, () => definition.uninstall?.({ projectRoot: ctx.root, applicationRoot: app.directory, name: app.name, purge }));
  writeJson(ctx.configFile, updated);
  replacePublicAssets(ctx.root, app, {});
  await composeProject(ctx.root);
  if (purge) {
    // The target was resolved to a direct application folder. Do not follow a replaced parent symlink.
    const base = path.join(ctx.root, 'applications');
    if (path.dirname(app.directory) !== base || !lstatSync(base).isDirectory()) throw new Error('Refusing to remove a folder outside applications/.');
    rmSync(app.directory, { recursive: true, force: true });
  }
  ctx.state[name] = { status: purge ? 'uninstalled; data purged' : 'uninstalled; data retained', uninstalledAt: new Date().toISOString() };
  writeJson(ctx.stateFile, ctx.state);
}


