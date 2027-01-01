import { existsSync, readdirSync, realpathSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { inside, readJson } from '../project/applications';
import type { PackageManifest, ProjectConfig, ApplicationConfig } from '../project/applications';
import { resolveProjectRoot } from '../project/root';
export interface LocalApplication { name: string; directory: string; manifest: PackageManifest; registration?: ApplicationConfig; entry?: string }
type ApplicationState = Record<string, { status: string; installedAt?: string; attemptedAt?: string; uninstalledAt?: string }>;

export function writeJson(file: string, value: unknown) {
  mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${randomUUID()}.tmp`;
  writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n');
  renameSync(temporary, file);
}
export function context(projectRoot: string) {
  const root = resolveProjectRoot(projectRoot);
  const configFile = path.join(root, 'voyzu.project.json');
  const config = readJson<ProjectConfig>(configFile);
  const manifest = readJson(path.join(root, 'package.json'));
  const workspaces = Array.isArray(manifest.workspaces) ? manifest.workspaces : manifest.workspaces?.packages;
  if (!workspaces?.includes('applications/*')) throw new Error('Configure applications/* as an npm workspace in the project package.json.');
  const stateFile = path.join(root, 'app-data', 'runtime', 'applications.json');
  const state = existsSync(stateFile) ? readJson<ApplicationState>(stateFile) : {};
  return { root, configFile, config, stateFile, state };
}
export function applications({ root, config }: ReturnType<typeof context>) {
  const base = path.join(root, 'applications');
  const found = new Map<string, LocalApplication>();
  for (const item of readdirSync(base, { withFileTypes: true })) {
    if (!item.isDirectory() || item.isSymbolicLink()) continue;
    const directory = inside(base, realpathSync(path.join(base, item.name)));
    const manifestFile = path.join(directory, 'package.json');
    if (!existsSync(manifestFile)) continue;
    const manifest = readJson(manifestFile);
    if (typeof manifest.name !== 'string' || !manifest.name) throw new Error(`Missing application name in ${manifestFile}`);
    if (found.has(manifest.name)) throw new Error(`Duplicate application ${manifest.name}`);
    const registration = config.applications.find(entry => path.dirname(path.resolve(root, entry.entry)) === directory);
    const entry = registration?.entry ?? ['./application.ts', './application.mjs', './application.js'].find(file => existsSync(path.join(directory, file)));
    found.set(manifest.name, { name: manifest.name, directory, manifest, registration, entry: registration?.entry ?? (entry && './' + path.relative(root, path.join(directory, entry)).replaceAll('\\', '/')) });
  }
  return found;
}
export function target(ctx: ReturnType<typeof context>, name: string) {
  const app = applications(ctx).get(name);
  if (!app) throw new Error(`Application ${name} was not found under applications/.`);
  return app;
}


