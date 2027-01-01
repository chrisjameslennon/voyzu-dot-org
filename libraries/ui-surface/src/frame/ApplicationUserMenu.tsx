'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {UserMenu} from '@voyzu/components';
import type {UiSurfaceUserMenuProps} from '@voyzu/runtime/contracts/ui-surface';

// Default application routes; a user slot override owns its own actions.
const PROFILE = '/profile';
const PREFERENCES = '/preferences';
const SESSION = '/api/app/auth/session';
const LOGIN = '/login';

export function ApplicationUserMenu(user: UiSurfaceUserMenuProps) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  return <>
    <UserMenu {...user} onProfile={() => router.push(PROFILE)} onPreferences={() => router.push(PREFERENCES)} onLogout={async () => {
      setError(undefined);
      try {
        const response = await fetch(SESSION, {method: 'DELETE'});
        if (!response.ok) throw new Error('Logout failed');
        router.push(LOGIN);
        router.refresh();
      } catch {
        setError('Unable to log out. Please try again.');
      }
    }} />
    {error && <span role="alert">{error}</span>}
  </>;
}
