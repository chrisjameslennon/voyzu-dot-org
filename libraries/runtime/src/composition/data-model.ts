import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { mergeCsn, toFlow, type FlowDocument } from '@voyzu/simple-cdl-parser';
import { inside, type LoadedApplication } from '../project/applications.ts';

/** Composition consumes generated application CSN; it never compiles source CDL. */
export function projectDataModel(apps: Pick<LoadedApplication, 'name' | 'directory' | 'definition'>[]) {
  const sources = new Map<string, { cdl: string; sourceFile?: string }>();
  const inputs = apps.flatMap(app => {
    if (!app.definition.dataModelsDirectory) return [];
    const root = realpathSync(app.directory);
    const file = inside(root, path.resolve(root, app.definition.dataModelsDirectory, '.generated/merged/merged.csn.json'));
    let csn: unknown;
    try {
      inside(root, realpathSync(file));
      csn = JSON.parse(readFileSync(file, 'utf8'));
    } catch (error) {
      throw new Error(`${app.name}: cannot read generated data model at ${file}. Compile the application's data models first.`, { cause: error });
    }
    // CDL is retained by application compilation in Flow, not in CSN.
    // Older or CSN-only outputs may not have a Flow file yet.
    const flowFile = path.join(path.dirname(file), 'merged.flow.json');
    try {
      inside(root, realpathSync(flowFile));
      const applicationFlow = JSON.parse(readFileSync(flowFile, 'utf8')) as FlowDocument;
      if (!Array.isArray(applicationFlow.nodes)) throw new Error('Expected Flow nodes.');
      for (const node of applicationFlow.nodes) {
        if (typeof node.id !== 'string' || typeof node.data?.cdl !== 'string' || sources.has(node.id)) continue;
        sources.set(node.id, {
          cdl: node.data.cdl,
          ...(typeof node.data.sourceFile === 'string' ? { sourceFile: node.data.sourceFile } : {}),
        });
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw new Error(`${app.name}: cannot read generated Flow at ${flowFile}.`, { cause: error });
      }
    }
    return [{ name: app.name, csn }];
  });
  const csn = mergeCsn(inputs);
  // Resolve relationships and generate embedded previews only after merging,
  // so references between applications can resolve against the complete model.
  const flow = toFlow(csn);
  for (const node of flow.nodes) {
    const source = sources.get(node.id);
    if (source) Object.assign(node.data, source);
  }
  return { csn, flow };
}
