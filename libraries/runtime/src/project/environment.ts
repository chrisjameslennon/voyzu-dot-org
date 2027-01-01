import { existsSync } from 'node:fs';
import path from 'node:path';

/** Load project environment files in Next.js precedence order. Inherited values win. */
export function loadProjectEnvironment(projectRoot: string, mode = process.env.NODE_ENV || 'development') {
  for (const name of [
    `.env.${mode}.local`,
    ...(mode === 'test' ? [] : ['.env.local']),
    `.env.${mode}`,
    '.env',
  ]) {
    const file = path.join(projectRoot, name);
    if (existsSync(file)) process.loadEnvFile(file);
  }
}
