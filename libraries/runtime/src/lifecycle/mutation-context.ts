import { withMutationContext } from '@voyzu/toolkit/db';

/** Lifecycle operations are system-initiated, not attributed to a previously active user. */
export function withSystemMutationContext<T>(name: string, fn: () => T): T {
  return withMutationContext({
    appName: name,
    actorType: 'SYSTEM',
    userId: undefined,
    userCode: undefined,
    userName: undefined,
  }, fn);
}
