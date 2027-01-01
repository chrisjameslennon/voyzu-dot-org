import 'server-only';
// The Host's [...path] route delegates every supported method to one dispatcher.
export { createHttpRuntime } from './dispatch';
