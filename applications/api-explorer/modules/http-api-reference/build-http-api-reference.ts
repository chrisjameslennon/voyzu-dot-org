import { compose } from '@voyzu/runtime/composition';
import { resolveProjectRoot } from '@voyzu/runtime/project/root';

/** Regenerate API documentation through the project's composition pipeline. */
export async function buildHttpApiReference(): Promise<void> {
  await compose(resolveProjectRoot());
}
