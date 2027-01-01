import { existsSync, lstatSync, realpathSync, rmSync, cpSync, statSync } from 'node:fs';
import path from 'node:path';

function confined(root: string, file: string) {
  const relative = path.relative(root, file);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
    throw new Error('Path escapes ' + root + ': ' + file);
  }
  return file;
}

/** Package names are exclusive public-asset ownership boundaries. */
export function packageAssetDirectory(projectRoot: string, name: string) {
  if (typeof name !== 'string' || !/^(?:@[A-Za-z0-9._-]+\/)?[A-Za-z0-9._-]+$/.test(name) ||
      name.split('/').some(segment => segment === '.' || segment === '..')) {
    throw new Error('Unsafe public asset package name: ' + name);
  }
  const root = realpathSync(projectRoot);
  const base = path.join(root, 'host', 'public');
  const destination = confined(base, path.resolve(base, name));
  if (destination === base) throw new Error('Refusing to delete the public root.');
  // An existing symlink anywhere in the destination path must not redirect deletion.
  for (const part of [path.join(root, 'host'), base]) {
    if (existsSync(part) && lstatSync(part).isSymbolicLink()) throw new Error('Symlink in Host public root: ' + part);
  }
  let current = base;
  for (const segment of path.relative(base, destination).split(path.sep)) {
    current = path.join(current, segment);
    if (existsSync(current) && lstatSync(current).isSymbolicLink()) {
      throw new Error('Symlink in public destination: ' + current);
    }
  }
  return destination;
}

/** Reinstall replaces exactly one package directory; uninstall invokes this with no declaration. */
export function replacePublicAssets(projectRoot: string, app: { name: string; directory: string }, definition: { publicAssets?: string }) {
  const destination = packageAssetDirectory(projectRoot, app.name);
  let source;
  if (definition.publicAssets !== undefined) {
    if (typeof definition.publicAssets !== 'string' || !definition.publicAssets.startsWith('./')) {
      throw new Error('publicAssets must be a directory relative to applicationRoot.');
    }
    const appRoot = realpathSync(app.directory);
    source = confined(appRoot, realpathSync(path.resolve(appRoot, definition.publicAssets)));
    if (!statSync(source).isDirectory()) throw new Error('publicAssets must be a directory.');
  }
  rmSync(destination, { recursive: true, force: true });
  if (!source) return;
  cpSync(source, destination, {
    recursive: true, force: true,
    filter(file) {
      if (lstatSync(file).isSymbolicLink()) throw new Error('Symlink in public assets: ' + file);
      return true;
    },
  });
}
