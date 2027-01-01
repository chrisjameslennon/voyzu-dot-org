import { existsSync, realpathSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import semver from 'semver';
import { descriptors, packageManifest, readJson, type ApplicationDescriptor } from './applications';
import { resolveProjectRoot } from './root';
/** Validate enabled application manifests without importing applications or writing outputs. */
export function validateProjectDependencies(projectRoot = process.cwd()) {
  const root = resolveProjectRoot(projectRoot);
  const apps = descriptors(root);
  validateDependencies(root, apps);
  return { applications: apps.length };
}

export function validateDependencies(root: string, apps: ApplicationDescriptor[]) {
  const coreDependencies = readJson(path.join(root, 'package.json')).dependencies ?? {};
  for (const app of apps) {
    const declared = new Map();
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'] as const) {
      for (const [name, range] of Object.entries(app.manifest[field] ?? {})) {
        if (declared.has(name)) throw new Error(app.name + ': ' + name + ' is declared in both ' + declared.get(name) + ' and ' + field);
        declared.set(name, field);
        if (typeof range !== 'string' || /^(file:|link:|workspace:|\.\.?[\\/])/.test(range)) throw new Error(app.name + ': local dependency references are not supported: ' + name);
        if ((field === 'dependencies' || field === 'optionalDependencies') && Object.hasOwn(coreDependencies, name)) throw new Error(app.name + ': ' + name + ' is a core dependency and must be declared as a peerDependency');
      }
    }
    for (const [name, range] of Object.entries(app.manifest.peerDependencies ?? {})) {
      const optional = app.manifest.peerDependenciesMeta?.[name]?.optional === true;
      if (!optional && !Object.hasOwn(coreDependencies, name)) throw new Error(app.name + ': required peer ' + name + ' must be explicitly listed in the project root package.json dependencies');
      const host = packageManifest(root, name);
      if (!host && optional && !packageManifest(app.directory, name)) continue;
      if (!host) throw new Error(app.name + ': peer dependency ' + name + '@' + range + ' is not installed in the project. Run npm install from the project root.');
      if (!semver.satisfies(host.manifest.version, range)) throw new Error(app.name + ': incompatible peer dependency ' + name + '. Application specifies ' + range + ', but the project requires ' + (coreDependencies[name] ?? host.manifest.version) + ' (installed: ' + host.manifest.version + ').');
      const resolved = packageManifest(app.directory, name);
      // Matching versions alone are insufficient: peers must resolve to the same
      // physical installation, including when npm uses workspace symlinks.
      if (!resolved || realpathSync(resolved.file) !== realpathSync(host.file)) throw new Error(app.name + ': competing local copy of host peer ' + name);
    }
    for (const [name, range] of Object.entries({ ...app.manifest.dependencies, ...app.manifest.optionalDependencies })) {
      const installed = packageManifest(app.directory, name);
      if (!installed && Object.hasOwn(app.manifest.optionalDependencies ?? {}, name)) continue;
      if (!installed || (semver.validRange(range) && !semver.satisfies(installed.manifest.version, range))) throw new Error(app.name + ': install dependency ' + name + '@' + range + ' with npm install from the project root');
      createRequire(app.manifestFile).resolve(name);
    }
    // Prevent undeclared competing copies of core host libraries as well.
    for (const name of Object.keys(coreDependencies)) {
      const local = path.join(app.directory, 'node_modules', name, 'package.json');
      const host = packageManifest(root, name);
      if (existsSync(local) && (!host || realpathSync(local) !== realpathSync(host.file))) throw new Error(app.name + ': remove competing local copy of core dependency ' + name);
    }
  }
}


function workspaceManifests(root: string) {
  const applications = path.join(root, 'applications');
  const folders = ['host'];
  if (existsSync(applications)) {
    for (const entry of readdirSync(applications, { withFileTypes: true })) {
      if (entry.isDirectory()) folders.push('applications/' + entry.name);
    }
  }
  return folders.sort().flatMap(folder => {
    const file = path.join(root, folder, 'package.json');
    return existsSync(file) ? [{ folder, manifest: readJson(file) }] : [];
  });
}

/** Check shared root/peer declarations independently of installed packages. */
export function dependencyRangeConflicts(projectRoot = process.cwd(), targets: { name: string; wanted: string[] }[] = []) {
  const root = resolveProjectRoot(projectRoot);
  const manifest = readJson(path.join(root, 'package.json'));
  const ranges = { ...manifest.devDependencies, ...manifest.optionalDependencies, ...manifest.dependencies };
  const workspaces = workspaceManifests(root);
  const conflicts: { name: string; message: string }[] = [];
  for (const [name, range] of Object.entries(ranges)) {
    if (typeof range !== 'string' || !semver.validRange(range)) continue;
    const peers = workspaces.flatMap(({ folder, manifest }) => {
      const peer = manifest.peerDependencies?.[name];
      return typeof peer === 'string' && semver.validRange(peer) ? [{ folder, range: peer }] : [];
    });
    if (!peers.length) continue;
    // Expand OR alternatives before testing the intersection of all declarations.
    let combinations = new semver.Range(range).set.map(set => set.map(c => c.value).join(' '));
    for (const peer of peers) {
      combinations = combinations.flatMap(a => new semver.Range(peer.range).set.map(set => (a + ' ' + set.map(c => c.value).join(' ')).trim()))
        .filter(value => semver.intersects(value, value));
    }
    const wanted = targets.find(target => target.name === name)?.wanted ?? [];
    const incompatible = wanted.filter(version => !semver.satisfies(version, range) || peers.some(peer => !semver.satisfies(version, peer.range)));
    if (!combinations.length || incompatible.length) {
      conflicts.push({ name, message: name + ': ' + (!combinations.length ? 'incompatible declared ranges' : 'Wanted ' + incompatible.join(', ') + ' violates declared ranges') + ' (project root: ' + range + '; ' + peers.map(peer => peer.folder + ': ' + peer.range).join('; ') + ')' });
    }
  }
  return conflicts.sort((a, b) => a.name.localeCompare(b.name));
}

export function coreVersionWarnings(root: string) {
  const core = readJson(path.join(root, 'package.json')).dependencies ?? {};
  const groups = new Map<string, { name: string; rootRange: string; declarations: { workspace: string; range: string }[] }>();
  for (const { folder, manifest } of workspaceManifests(root)) {
    const peers = manifest.peerDependencies ?? {};
    for (const [name, range] of Object.entries(peers)) {
      if (!Object.hasOwn(core, name) || typeof range !== 'string' || range === core[name]) continue;
      const installed = packageManifest(root, name);
      if (!installed || !semver.satisfies(installed.manifest.version, range)) continue;
      let group = groups.get(name);
      if (!group) {
        group = { name, rootRange: core[name], declarations: [] };
        groups.set(name, group);
      }
      group.declarations.push({ workspace: folder, range });
    }
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function applicationNodeModulesWarnings(root: string) {
  const applications = path.join(root, 'applications');
  if (!existsSync(applications)) return [];
  const warnings: { workspace: string; packages: string[] }[] = [];
  for (const entry of readdirSync(applications, { withFileTypes: true })) {
    if (!entry.isDirectory() || !existsSync(path.join(applications, entry.name, 'package.json'))) continue;
    const directory = path.join(applications, entry.name, 'node_modules');
    if (!existsSync(directory)) continue;
    const packages: string[] = [];
    for (const name of readdirSync(directory)) {
      if (name.startsWith('.')) continue;
      if (name.startsWith('@')) {
        for (const scoped of readdirSync(path.join(directory, name))) {
          if (!scoped.startsWith('.')) packages.push(name + '/' + scoped);
        }
      } else packages.push(name);
    }
    if (packages.length) warnings.push({ workspace: 'applications/' + entry.name, packages: packages.sort() });
  }
  return warnings.sort((a, b) => a.workspace.localeCompare(b.workspace));
}

export async function validateProjectDependencyReport(projectRoot = process.cwd()) {
  const root = resolveProjectRoot(projectRoot);
  const { checkSourceDependencies } = await import('./dependency-check.mjs');
  const result = await checkSourceDependencies(root);
  let validationError: string | undefined;
  try { validateProjectDependencies(root); }
  catch (error) { validationError = error instanceof Error ? error.message : String(error); }
  return { ...result, validationError, rangeConflicts: dependencyRangeConflicts(root), versionWarnings: coreVersionWarnings(root), nodeModulesWarnings: applicationNodeModulesWarnings(root) };
}

function runNpm(root: string, args: string[], limits: { timeout?: number; maxBuffer?: number } = {}) {
  const options = { cwd: root, encoding: 'utf8' as const, maxBuffer: 16 * 1024 * 1024, ...limits };
  const npm = process.env.npm_execpath;
  const windows = process.platform === 'win32';
  return new Promise<{ status: number | null; stdout: string; stderr: string; error?: Error }>(resolve => {
    execFile(npm ? process.execPath : windows ? 'npm.cmd' : 'npm', npm ? [npm, ...args] : args,
      { ...options, shell: !npm && windows }, (error, stdout, stderr) => {
        const status = error ? typeof error.code === 'number' ? error.code : null : 0;
        resolve({ status, stdout, stderr, error: error && status === null ? error : undefined });
      });
  });
}

type OutdatedEntry = { current?: string; wanted?: string; latest?: string; location?: string; dependent?: string };

export function classifyOutdated(current: string, latest: string) {
  const a = semver.parse(current), b = semver.parse(latest);
  if (!a || !b || !semver.gt(b, a)) return 'Other';
  if (a.major !== b.major) return 'Major';
  if (a.minor !== b.minor) return a.major === 0 ? 'Pre-1.0' : 'Minor';
  return a.patch !== b.patch ? 'Patch' : 'Other';
}

export function groupOutdated(data: Record<string, OutdatedEntry | OutdatedEntry[]>) {
  const rows = new Map<string, { name: string; current: string; wanted: string[]; latest: string; location: string; category: string; declared?: string; installed?: string }>();
  for (const [name, entries] of Object.entries(data)) {
    for (const entry of Array.isArray(entries) ? entries : [entries]) {
      const current = entry.current ?? 'missing', latest = entry.latest ?? 'unknown';
      const location = entry.location ?? '';
      const key = JSON.stringify([name, location, current, latest]);
      let row = rows.get(key);
      if (!row) {
        row = { name, current, latest, location, wanted: [], category: classifyOutdated(current, latest) };
        rows.set(key, row);
      }
      if (entry.wanted && !row.wanted.includes(entry.wanted)) row.wanted.push(entry.wanted);
    }
  }
  return [...rows.values()].sort((a, b) => a.name.localeCompare(b.name) || a.location.localeCompare(b.location));
}

export async function outdatedProjectDependencies(projectRoot = process.cwd(), { includeCurrentCore = false } = {}) {
  const root = resolveProjectRoot(projectRoot);
  // npm outdated checks root and workspace dependencies by default.
  const args = ['outdated', '--json'];
  const result = await runNpm(root, args);
  if (result.error) throw result.error;
  if (result.status !== 0 && result.status !== 1) throw new Error(result.stderr || 'npm outdated failed');
  const data = JSON.parse(result.stdout);
  if (data.error || (result.status === 1 && !Object.keys(data).length)) throw new Error(result.stderr || JSON.stringify(data.error ?? 'npm outdated failed'));
  const manifest = readJson(path.join(root, 'package.json'));
  const coreRanges = manifest.dependencies ?? {};
  const rows = groupOutdated(data).filter(row => !includeCurrentCore || Object.hasOwn(coreRanges, row.name));
  const rootRanges = { ...manifest.devDependencies, ...manifest.optionalDependencies, ...manifest.dependencies };
  const workspaces = workspaceManifests(root);
  for (const row of rows) {
    const range = rootRanges[row.name];
    const isRootInstallation = path.resolve(root, row.location) === path.resolve(root, 'node_modules', row.name);
    if (typeof range === 'string' && isRootInstallation) {
      row.declared = range;
      // npm may omit the root record when its exact pin is already satisfied.
      row.wanted = semver.valid(range) ? [semver.valid(range)!] :
        row.wanted.filter(version => semver.valid(version) && semver.satisfies(version, range)).sort(semver.rcompare).slice(0, 1);
    }
    if (range !== undefined && isRootInstallation) {
      continue;
    }
    const entries = Array.isArray(data[row.name]) ? data[row.name] : [data[row.name]];
    const ranges = entries.filter((entry: OutdatedEntry) => (entry.location ?? '') === row.location && entry.current === row.current && entry.latest === row.latest)
      .map((entry: OutdatedEntry) => {
        const dependent = entry.dependent;
        if (!dependent) return undefined;
        const workspace = workspaces.find(({ folder, manifest }) =>
          path.basename(folder) === dependent || manifest.name === dependent);
        if (!workspace) return undefined;
        const m = workspace.manifest;
        return m.dependencies?.[row.name] ?? m.optionalDependencies?.[row.name] ?? m.devDependencies?.[row.name] ?? m.peerDependencies?.[row.name];
      });
    row.declared = [...new Set(ranges.filter((value: unknown): value is string => typeof value === 'string'))].join(', ') || '—';
  }
  if (includeCurrentCore) {
    // npm outdated omits current packages. Add the root installation for
    // every core dependency not already represented by a root row.
    for (const [name, range] of Object.entries(coreRanges)) {
      const location = path.join('node_modules', name);
      if (rows.some(row => row.name === name && path.resolve(root, row.location) === path.resolve(root, location))) continue;
      const file = path.join(root, location, 'package.json');
      const current = existsSync(file) ? readJson(file).version : 'missing';
      const latest = rows.find(row => row.name === name)?.latest ?? (current === 'missing' ? 'unknown' : current);
      const wanted = semver.valid(current) && semver.validRange(range) && semver.satisfies(current, range) ? [current] : [];
      rows.push({ name, current, latest, location, declared: range, wanted, category: classifyOutdated(current, latest) });
    }
  }
  const versionCache = new Map<string, string[] | null>();
  async function registryVersions(name: string) {
    if (!versionCache.has(name)) {
      try {
        const view = await runNpm(root, ['view', name, 'versions', '--json', '--fetch-retries=0', '--fetch-timeout=10000'], { timeout: 15000 });
        if (view.error || view.status !== 0) throw new Error('Registry lookup failed');
        const parsed = JSON.parse(view.stdout);
        const versions = typeof parsed === 'string' ? [parsed] : parsed;
        if (!Array.isArray(versions) || !versions.every(v => typeof v === 'string')) throw new Error('Invalid registry response');
        versionCache.set(name, versions);
      } catch {
        versionCache.set(name, null);
      }
    }
    return versionCache.get(name);
  }
  for (const row of rows) {
    const range = rootRanges[row.name];
    const isRootInstallation = path.resolve(root, row.location) === path.resolve(root, 'node_modules', row.name);
    if (isRootInstallation && typeof range === 'string' && semver.validRange(range) && !row.wanted.length) {
      // Workspace peer records can omit the root's newly declared range.
      const versions = await registryVersions(row.name);
      if (!versions) throw new Error('Cannot determine Wanted version of ' + row.name + ': registry lookup failed');
      const wanted = semver.maxSatisfying(versions.filter(v => semver.valid(v)), range);
      if (!wanted) throw new Error('No published version of ' + row.name + ' satisfies ' + range);
      row.wanted = [wanted];
    }
  }
  if (!rows.length) return rows;
  const treeArgs = ['ls', '--all', '--json', '--long', '--workspaces', '--include-workspace-root'];
  const treeResult = await runNpm(root, treeArgs, { maxBuffer: 64 * 1024 * 1024 });
  const installations = new Map<string, Map<string, string>>();
  try {
    if (treeResult.error) throw treeResult.error;
    const tree = JSON.parse(treeResult.stdout);
    // npm ls reports invalid or missing dependencies with ELSPROBLEMS,
    // but still returns the installed tree and physical package paths.
    if (treeResult.status !== 0 && !(treeResult.status === 1 && tree.error?.code === 'ELSPROBLEMS')) {
      throw new Error(treeResult.stderr || 'npm ls failed');
    }
    if ((!tree.dependencies && !includeCurrentCore) || (tree.dependencies && typeof tree.dependencies !== 'object')) throw new Error('Invalid installed dependency tree');
    const visit = (node: any) => {
      for (const [name, child] of Object.entries<any>(node.dependencies ?? {})) {
        if (typeof child.path === 'string' && typeof child.version === 'string' && existsSync(child.path)) {
          if (!installations.has(name)) installations.set(name, new Map());
          installations.get(name)!.set(realpathSync(child.path), child.version);
        }
        visit(child);
      }
    };
    visit(tree);
  } catch (error) {
    throw new Error('Cannot determine installed dependency versions: ' + (error instanceof Error ? error.message : String(error)));
  }
  const grouped = new Map<string, typeof rows>();
  for (const row of rows) {
    if (!grouped.has(row.name)) grouped.set(row.name, []);
    grouped.get(row.name)!.push(row);
  }
  const priority = ['Major', 'Pre-1.0', 'Minor', 'Patch', 'Other'];
  return [...grouped.values()].map(group => {
    const row = group.find(item => path.resolve(root, item.location) === path.resolve(root, 'node_modules', item.name)) ?? group[0];
    const installed = installations.get(row.name);
    const multiple = (installed?.size ?? 0) > 1 || new Set(group.filter(item => item.location).map(item => path.resolve(root, item.location))).size > 1;
    const installedVersion = multiple ? 'multiple' : installed?.size === 1 ? [...installed.values()][0] : undefined;
    if (!installedVersion && !includeCurrentCore) throw new Error('Cannot determine installed version of ' + row.name + '. Run npm ls to inspect the dependency tree.');
    return {
      ...row,
      declared: [...new Set(group.map(item => item.declared ?? '—'))].join(', '),
      installed: installedVersion ?? (row.current === 'missing' ? 'missing' : 'unknown'),
      wanted: Object.hasOwn(rootRanges, row.name) && path.resolve(root, row.location) === path.resolve(root, 'node_modules', row.name) ? row.wanted : [...new Set(group.flatMap(item => item.wanted))],
      category: group.map(item => item.category).sort((a, b) => priority.indexOf(a) - priority.indexOf(b))[0],
    };
  });
}

/** List the project's core dependencies, including those omitted by npm outdated. */
export async function listCoreProjectDependencies(projectRoot = process.cwd()) {
  const root = resolveProjectRoot(projectRoot);
  const rows = await outdatedProjectDependencies(root, { includeCurrentCore: true });
  return rows.map(row => {
    const installed = existsSync(path.join(root, 'node_modules', row.name, 'package.json')) ? row.installed : 'missing';
    const status = installed === 'missing' ? 'Not installed' :
      !semver.valid(installed) || !row.wanted.length || !semver.valid(row.latest) ? 'Unknown' :
      row.wanted.some(version => version !== installed) ? 'Out of date' :
      semver.gt(row.latest, installed) ? (semver.major(row.latest) > semver.major(installed) ? 'Later major version available' : 'Later version available') : 'Up to date';
    return { ...row, installed, status };
  }).sort((a, b) => a.name.localeCompare(b.name));
}
