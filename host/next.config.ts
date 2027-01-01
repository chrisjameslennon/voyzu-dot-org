import { resolveProjectRoot } from "../libraries/runtime/src/project/root";
import { createNextConfig } from "../libraries/runtime/src/host/next";

import { loadProjectEnvironment } from "../libraries/runtime/src/project/environment";

loadProjectEnvironment(resolveProjectRoot());

export default createNextConfig({
  agentRules: false,
  experimental: { agentUpgrade: false, authInterrupts: true },
  outputFileTracingIncludes: {
    '/*': ['../voyzu.project.json', '../package.json', '../libraries/docs/content/**/*.md'],
  },
  transpilePackages: ['@voyzu/simple-cdl-parser'],
  projectRoot: resolveProjectRoot(),
  workspaceRoot: resolveProjectRoot(),
});
