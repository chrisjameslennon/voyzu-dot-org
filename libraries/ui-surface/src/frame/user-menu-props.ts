import type { AuthenticatedUser } from '@voyzu/runtime/contracts/authentication';
import type { UiSurfaceUserMenuProps } from '@voyzu/runtime/contracts/ui-surface';

/** Do not serialize internal identity fields or application-specific data into client components. */
export function userMenuProps(user: AuthenticatedUser): UiSurfaceUserMenuProps {
  return {
    code: user.code,
    displayName: user.displayName,
    email: user.email,
    permissions: [...user.permissions],
  };
}
