import { readFileSync, readdirSync, existsSync, realpathSync, lstatSync } from 'node:fs';
import path from 'node:path';
import semver from 'semver';

import type { VoyzuApplicationDefinition } from '../contracts/application';

export interface PackageManifest {
  name: string;
  version: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
  exports?: unknown;
  workspaces?: string[] | { packages: string[] };
  voyzu?: { libraries?: string[] };
}
export interface ApplicationConfig { entry: string; name?: string; omit?: boolean }
export interface ProjectConfig {
  applications: ApplicationConfig[];
  authenticatingApplication: string;
  voyzu?: { frameworkLibraries: string[]; [key: string]: unknown };
  uiSurfaceProvider?: string;
  logo?: string;
  composedFromProfile?: string;
  meta?: { sourceProfile: string; timeCreated: string };
}
const projectKeys = { voyzu: true, applications: true, authenticatingApplication: true, uiSurfaceProvider: true, logo: true, composedFromProfile: true, meta: true } satisfies Record<keyof ProjectConfig, true>;
const applicationKeys = { entry: true, name: true, omit: true } satisfies Record<keyof ApplicationConfig, true>;
function validateKeys(value: object, keys: object, label: string) {
  for (const key of Object.keys(value)) {
    if (!Object.hasOwn(keys, key)) throw new Error(label + ': unknown property ' + key);
  }
}
export interface ApplicationDescriptor {
  configurationOrder: number;
  name: string;
  version: string;
  directory: string;
  entry: string;
  manifestFile: string;
  manifest: PackageManifest;
}
export type LoadedApplication = ApplicationDescriptor & { definition: VoyzuApplicationDefinition };
// JSON is validated by each caller before use; the generic describes the expected document.
export const readJson = <T = PackageManifest>(file: string): T => JSON.parse(readFileSync(file, 'utf8'));
export function inside(root: string, file: string) {
  const relative = path.relative(root, file);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) throw new Error('Path escapes ' + root + ': ' + file);
  return file;
}
export function packageManifest(start: string, name: string) {
  let dir = start;
  for (;;) {
    const file = path.join(dir, 'node_modules', name, 'package.json');
    if (existsSync(file)) return { file, manifest: readJson(file) };
    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}
/** Project libraries are ordinary source folders, not applications or npm packages. */
function validateLibraries(root: string, libraries: unknown, label: string, required = false) {
  if (libraries === undefined && !required) return;
  if (!Array.isArray(libraries) || (required && !libraries.length) || libraries.some(name => typeof name !== 'string' || !/^[a-z0-9][a-z0-9._-]*$/.test(name))) {
    throw new Error(label + ': must be ' + (required ? 'a non-empty' : 'an') + ' array of library folder names');
  }
  if (new Set(libraries).size !== libraries.length) throw new Error(label + ': duplicate library dependency');
  for (const name of libraries) {
    const directory = path.join(root, 'libraries', name);
    const parent = path.dirname(directory);
    if (!existsSync(parent) || !lstatSync(parent).isDirectory() ||
        !existsSync(directory) || !lstatSync(directory).isDirectory()) {
      throw new Error(label + ': required project library libraries/' + name + ' must be a local directory');
    }
  }
}
export function descriptors(projectRoot: string, configuration?: ProjectConfig): ApplicationDescriptor[] {
  const root = realpathSync(projectRoot);
  const config = configuration ?? readJson<ProjectConfig>(path.join(root, 'voyzu.project.json'));
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Project configuration must be an object');
  validateKeys(config, projectKeys, 'Project configuration');
  validateLibraries(root, config.voyzu?.frameworkLibraries, 'voyzu.project.json: voyzu.frameworkLibraries', true);
  if (config.uiSurfaceProvider !== undefined && (typeof config.uiSurfaceProvider !== 'string' || !config.uiSurfaceProvider.trim())) throw new Error('uiSurfaceProvider must be an application name.');
  if (config.logo !== undefined && (typeof config.logo !== 'string' || !config.logo.startsWith('/') || config.logo.startsWith('//') ||
    /[?#\\\s]/.test(config.logo) || config.logo.split('/').some(segment => segment === '.' || segment === '..') || config.logo === '/')) {
    throw new Error('logo must be a site-relative public asset URL.');
  }
  if (!Array.isArray(config.applications)) throw new Error('applications must be an array');
  // Omitted applications are never resolved, imported or dependency-checked.
  const enabled = config.applications.filter(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Application configuration must be an object');
    if (item.omit !== undefined && typeof item.omit !== 'boolean') throw new Error('omit must be boolean');
    validateKeys(item, applicationKeys, 'Application configuration');
    return item.omit !== true;
  });
  const apps = enabled.map((item, configurationOrder) => {
    if (typeof item.entry !== 'string' || !item.entry.startsWith('./applications/')) throw new Error('Application entry must be under ./applications/');
    const entry = inside(path.join(root, 'applications'), realpathSync(path.resolve(root, item.entry)));
    const directory = path.dirname(entry);
    const manifestFile = path.join(directory, 'package.json');
    const manifest = readJson(manifestFile);
    if (!/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(manifest.name ?? '') || !semver.valid(manifest.version)) throw new Error('Invalid name/version in ' + manifestFile);
    if (item.name && item.name !== manifest.name) throw new Error('Configured name disagrees with ' + manifestFile);
    function checkExports(value: unknown) {
      if (typeof value === 'string') {
        if (!value.startsWith('./')) throw new Error('Export must be local: ' + value);
        const target = inside(directory, path.resolve(directory, value));
        if (!value.includes('*') && !existsSync(target)) throw new Error('Missing export target: ' + target);
      } else if (value && typeof value === 'object') Object.values(value).forEach(checkExports);
    }
    checkExports(manifest.exports);
    validateLibraries(root, manifest.voyzu?.libraries, manifest.name + ': voyzu.libraries');
    return { configurationOrder, name: manifest.name, version: manifest.version, directory, entry, manifestFile, manifest };
  });
  const map = new Map<string, ApplicationDescriptor>();
  for (const app of apps) { if (map.has(app.name)) throw new Error('Duplicate application ' + app.name); map.set(app.name, app); }
  if (config.uiSurfaceProvider && !map.has(config.uiSurfaceProvider)) throw new Error('UI Surface provider must be an enabled application: ' + config.uiSurfaceProvider);
  return apps;
}
export function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.isSymbolicLink()) throw new Error('Symlink not supported in application sources: ' + entry.name);
    if (entry.isDirectory()) return ['node_modules', '.git', 'public-assets'].includes(entry.name) ? [] : sourceFiles(path.join(directory, entry.name));
    return /\.tsx?$/.test(entry.name) ? [path.join(directory, entry.name)] : [];
  });
}
