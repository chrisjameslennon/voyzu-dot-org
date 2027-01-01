import type { PageHelpContext, RegisteredPageRoute } from './page-types';
import type { UiSurfaceHelpProps } from './ui-surface';

// A synthetic origin is used only for URL parsing, never as a rendered destination.
const projectOrigin = 'https://voyzu.invalid';
const scheme = /^[a-z][a-z\d+.-]*:/i;

function reference(value: unknown): value is string {
  return typeof value === 'string' && !!value && value === value.trim() &&
    !/[\u0000-\u001f\u007f\\]/.test(value) && !value.startsWith('//');
}

/** Resolver results must be fully qualified HTTP(S) URLs. */
export function resolveFullHelpUrl(value: unknown): string | undefined {
  if (!reference(value) || !/^https?:\/\//i.test(value)) return undefined;
  try {
    const url = new URL(value);
    return url.hostname ? url.href : undefined;
  } catch { return undefined; }
}

/** Static help references can be absolute or relative to the configured help directory. */
export function resolveHelpPath(value: unknown, helpBaseUrl?: string): string | undefined {
  if (!reference(value)) return undefined;
  if (scheme.test(value)) return resolveFullHelpUrl(value);
  let externalBase = false;
  try {
    const base = new URL(projectOrigin);
    let directory = base;
    if (helpBaseUrl !== undefined) {
      if (!reference(helpBaseUrl)) return undefined;
      externalBase = scheme.test(helpBaseUrl);
      if (externalBase && !resolveFullHelpUrl(helpBaseUrl)) return undefined;
      directory = new URL(helpBaseUrl, base);
      if (!directory.pathname.endsWith('/')) directory.pathname += '/';
      directory.search = '';
      directory.hash = '';
    }
    const result = new URL(value, directory);
    if (externalBase) return result.href;
    // An internal path must not turn into a protocol-relative external link.
    if (result.origin !== projectOrigin || result.pathname.startsWith('//')) return undefined;
    return result.pathname + result.search + result.hash;
  } catch { return undefined; }
}

function helpObject(value: unknown, keys: string[], context: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(context + ': help must be an object.');
  for (const key of Object.keys(value)) if (!keys.includes(key)) throw new Error(context + ': unsupported help property ' + key + '.');
  return value as Record<string, unknown>;
}

function caption(value: unknown): boolean {
  return typeof value === 'string' && !!value.trim();
}

export function validateApplicationHelp(value: unknown, context: string): void {
  if (value === undefined) return;
  const help = helpObject(value, ['baseUrl', 'defaultCaption', 'defaultPath'], context);
  if (!caption(help.defaultCaption)) throw new Error(context + ': help.defaultCaption is required.');
  if (help.baseUrl !== undefined && !resolveHelpPath(help.baseUrl)) throw new Error(context + ': invalid help.baseUrl.');
  if (help.defaultPath !== undefined && !resolveHelpPath(help.defaultPath, help.baseUrl as string | undefined)) throw new Error(context + ': invalid help.defaultPath.');
}

export function validatePageHelp(value: unknown, context: string): void {
  if (value === undefined) return;
  const help = helpObject(value, ['caption', 'path', 'pathResolver'], context);
  if (help.caption !== undefined && !caption(help.caption)) throw new Error(context + ': invalid help.caption.');
  if (help.path !== undefined && help.pathResolver !== undefined) throw new Error(context + ': use help.path or help.pathResolver, not both.');
  if (help.pathResolver !== undefined && typeof help.pathResolver !== 'function') throw new Error(context + ': invalid help.pathResolver.');
  if (help.path !== undefined && !resolveHelpPath(help.path)) throw new Error(context + ': invalid help.path.');
}

/** Resolve only the active route's help after authorization and parameter parsing. */
export function resolvePageHelp(route: RegisteredPageRoute, context: PageHelpContext): UiSurfaceHelpProps {
  const defaults = route.applicationHelp;
  const override = route.help;
  const props: UiSurfaceHelpProps = {
    applicationName: route.packageName,
    routeId: route.id,
    pageTitle: route.pageTitle,
    path: context.path,
  };
  if (!defaults) return props;
  return {
    ...props,
    caption: override?.caption ?? defaults.defaultCaption,
    url: override?.pathResolver
      ? resolveFullHelpUrl(override.pathResolver(context))
      : resolveHelpPath(override?.path ?? defaults.defaultPath, defaults.baseUrl),
  };
}
