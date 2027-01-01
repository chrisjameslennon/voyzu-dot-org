/** Only authenticated users with no visible authorised navigation get this landing fallback.
 * Anonymous visitors continue the existing login/public redirect flow.
 */
export function rootLandingDecision<TUser>(
  user: TUser | null,
  noAuthorisedNavigation?: (user: TUser) => boolean,
): 'no-authorised-pages' | 'redirect' {
  return user !== null && noAuthorisedNavigation?.(user)
    ? 'no-authorised-pages'
    : 'redirect';
}
