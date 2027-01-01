import type { Authenticate } from '@voyzu/runtime/contracts/authentication';

// The public website does not authenticate visitors.
export const authenticate: Authenticate = async () => null;
