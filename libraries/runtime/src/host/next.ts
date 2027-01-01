import type { NextConfig } from 'next';
import path from 'node:path';
import { resolveProjectRoot } from '../project/root.ts';

// Standard Next.js project; no .run installation or legacy platform-root discovery.
export function createNextConfig({ projectRoot = resolveProjectRoot(), workspaceRoot = projectRoot, transpilePackages = [], ...options }: NextConfig & { projectRoot?: string; workspaceRoot?: string } = {}): NextConfig {
  const config = {
    outputFileTracingRoot: path.resolve(projectRoot),
    ...options,
    turbopack: { ...options.turbopack, root: path.resolve(workspaceRoot) },
    transpilePackages: [...new Set([...transpilePackages])],
  };
  return config;
}
