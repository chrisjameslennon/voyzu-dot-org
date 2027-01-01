import type { Instrumentation } from 'next';
import { UnhandledServerError } from '@voyzu/toolkit/errors';

// Preserve every hook argument, including the original error and its stack/digest.
export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  throw new UnhandledServerError(error, request, context);
};
