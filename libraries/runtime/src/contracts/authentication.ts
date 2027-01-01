export interface AuthenticatedUser {
  id: string;
  code: string;
  displayName: string;
  email?: string | null;
  permissions: readonly string[];
}
export type AuthenticationMode = 'session' | 'basic';
/** Request information available in both server-rendered pages and API handlers.
 * URL is the request path and query (not an origin); pages use GET semantics.
 */
export interface AuthenticationRequest {
  url: string;
  method: string;
  headers: Headers;
  cookies: { get(name: string): { value: string } | undefined };
}
export type Authenticate<TUser extends AuthenticatedUser = AuthenticatedUser> =
  (request: AuthenticationRequest, mode: AuthenticationMode) => Promise<TUser | null>;
