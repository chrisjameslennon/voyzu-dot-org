/** Defaults: HTTPS-only, inaccessible to JavaScript, SameSite=Lax, site-wide.
 * Callers supply the cookie name, optional lifetime and a compatible cookie writer.
 * These helpers write/delete cookies only; they do not manage authentication or sessions.
 */
export const httpCookiePolicy = {
  secure: true,
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
};

type CookieDefinition = { readonly name: string; readonly maxAgeSeconds?: number };
type CookieWriter = { set(name: string, value: string, options: typeof httpCookiePolicy & { maxAge?: number }): unknown };

export function setHttpCookie(store: CookieWriter, definition: CookieDefinition, value: string): void {
  store.set(definition.name, value, { ...httpCookiePolicy, ...(definition.maxAgeSeconds === undefined ? {} : { maxAge: definition.maxAgeSeconds }) });
}

export function clearHttpCookie(store: CookieWriter, definition: CookieDefinition): void {
  store.set(definition.name, "", { ...httpCookiePolicy, maxAge: 0 });
}
