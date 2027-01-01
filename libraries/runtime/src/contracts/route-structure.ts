export function pagePattern(path: string): string {
  return path.replace(/\[[^/\]]+\]/g, "[]");
}

/** Static segments win at the first differing position, independently of declaration order. */
export function comparePageRoutes(left: { path: string }, right: { path: string }): number {
  const a = left.path.split("/");
  const b = right.path.split("/");
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const dynamicA = a[i].startsWith("[");
    const dynamicB = b[i].startsWith("[");
    if (dynamicA !== dynamicB) return dynamicA ? 1 : -1;
    if (a[i] !== b[i] && !dynamicA) return a[i].localeCompare(b[i]);
  }
  return b.length - a.length;
}

export function validateRouteRoot(packageName: string, root: string): void {
  if (typeof root !== "string" || (root !== "/" && !/^\/(?:[^/?#\[\]\\]+\/)*[^/?#\[\]\\]+$/.test(root)) || root.split("/").some(segment => segment === "." || segment === "..")) throw new Error(`${packageName}: invalid route root ${root}.`);
}
export function validateRoutePath(id: string, root: string, path: string, parameters: Readonly<Record<string, unknown>> = {}, property = "pathParams"): void {
  if (typeof path !== "string" || !path.startsWith("/") || /[?#\\]/.test(path) || (path !== "/" && path.endsWith("/"))) throw new Error(`${id}: invalid route path.`);
  if (path !== root && root !== "/" && !path.startsWith(root + "/")) throw new Error(`${id}: path ${path} is outside its declared root ${root}.`);
  const names: string[] = [];
  for (const segment of (path === "/" ? [] : path.split("/").slice(1))) {
    if (!segment || segment === "." || segment === "..") throw new Error(`${id}: invalid path segment.`);
    if (/[\[\]]/.test(segment)) {
      const match = /^\[([A-Za-z_][A-Za-z0-9_]*)\]$/.exec(segment);
      if (!match || names.includes(match[1])) throw new Error(`${id}: use distinct single-segment path placeholders.`);
      names.push(match[1]);
    }
  }
  if (names.length !== Object.keys(parameters).length || names.some(name => !Object.hasOwn(parameters, name))) throw new Error(`${id}: ${property} must match path placeholders exactly.`);
}
export function matchRoutePath(pattern: string, path: string, decode = false): Record<string, string> | null {
  const expected = pattern.split("/").filter(Boolean), actual = path.split("/").filter(Boolean);
  if (expected.length !== actual.length) return null;
  const params: [string, string][] = [];
  for (let i = 0; i < expected.length; i++) {
    if (expected[i].startsWith("[")) params.push([expected[i].slice(1, -1), decode ? decodeURIComponent(actual[i]) : actual[i]]);
    else if (expected[i] !== actual[i]) return null;
  }
  return Object.fromEntries(params);
}
