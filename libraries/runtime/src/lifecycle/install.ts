import path from 'node:path';
import { descriptors } from '../project/applications';
import { compose } from '../composition/compose';
import { loadApplication } from '../composition/load-application';
import { declaredDataModelsDirectory } from '../composition/data-model-directory.ts';
import { validateInstallation } from './preflight';
import { replacePublicAssets } from './public-assets';
import { context, target, writeJson } from './context';
import { withSystemMutationContext } from './mutation-context';
type Composer = (projectRoot: string) => Promise<unknown>;
import { compileApplicationModel } from './compile-models';
export interface NpmOptions { cwd: string; capture?: boolean; env?: Record<string, string> }
export type NpmRunner = (args: string[], options: NpmOptions) => Promise<unknown>;
// The CLI supplies npm execution, keeping argument parsing/process presentation out of Runtime.
export async function installApplication(projectRoot: string, name: string, { runNpm, composeProject = compose, installDependencies = true }: { runNpm: NpmRunner; composeProject?: Composer; installDependencies?: boolean }) {
  if (typeof runNpm !== 'function') throw new Error('An npm runner is required.');
  const ctx = context(projectRoot);
  const app = target(ctx, name);
  validateInstallation(ctx.root, [app.directory]);
  if (!app.entry) throw new Error(`${name} must provide application.ts, application.mjs or application.js.`);
  const updated = structuredClone(ctx.config);
  const registration = updated.applications.find(item => item.entry === app.registration?.entry);
  if (registration) delete registration.omit;
  else updated.applications.push({ entry: app.entry });
  // Check registration before npm dependencies or application data are touched.
  descriptors(ctx.root, updated);
  writeJson(ctx.configFile, updated);
  try {
    // npm installs dependencies; only this explicit Voyzu operation invokes application setup.
    if (installDependencies) await runNpm(['install', '--foreground-scripts'], { cwd: ctx.root });
    // A newly fetched application's API contracts may import generated schemas.
    const source = { ...app, entry: path.resolve(ctx.root, app.entry!) };
    if (installDependencies) {
      await compileApplicationModel(ctx.root, app, { dataModelsDirectory: declaredDataModelsDirectory(source) });
    }
    const definition = await loadApplication(source);
    // Validate and compile before touching installed public files or application data.
    const dataModelsDirectory = await compileApplicationModel(ctx.root, app, definition);
    replacePublicAssets(ctx.root, app, definition);
    await withSystemMutationContext(app.name, () => definition.install?.({ projectRoot: ctx.root, applicationRoot: app.directory, name: app.name, ...(dataModelsDirectory ? { dataModelsDirectory } : {}) }));
    await composeProject(ctx.root);
    ctx.state[name] = { status: 'installed', installedAt: new Date().toISOString() };
    writeJson(ctx.stateFile, ctx.state);
  } catch (error) {
    // No automatic rollback; recover by rerunning idempotent application installation.
    ctx.state[name] = { status: 'installation failed', attemptedAt: new Date().toISOString() };
    writeJson(ctx.stateFile, ctx.state);
    throw error;
  }
}

/** Install all enabled applications, or selected names, after workspace dependencies are installed. */
export async function installApplications(projectRoot: string, { runNpm, names }: { runNpm: NpmRunner; names?: string[] }) {
  const apps = descriptors(projectRoot);
  validateInstallation(projectRoot, apps.filter(app => !names || names.includes(app.name)).map(app => app.directory));
  // API contracts can import generated TypeBox schemas while application.ts loads.
  // Discover declared folders without importing application contracts.
  for (const app of apps) {
    await compileApplicationModel(projectRoot, app, { dataModelsDirectory: declaredDataModelsDirectory(app) });
  }
  for (const app of apps) {
    if (names && !names.includes(app.name)) continue;
    await installApplication(projectRoot, app.name, {
      runNpm, installDependencies: false, composeProject: async () => {},
    });
    console.log(`Installed ${app.name}`);
  }
  await compose(projectRoot);
}


