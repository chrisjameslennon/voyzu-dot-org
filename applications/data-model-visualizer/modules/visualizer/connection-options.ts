import path from 'node:path';

export const projectModelFolder = '.generated';
export interface ConnectionOption { label: string; folder: string }
export interface ApplicationModelMetadata { name: string; entry: string; dataModelsDirectory?: string }

export function modelConnectionOptions(applications: ApplicationModelMetadata[]): ConnectionOption[] {
  return [
    { label: '.generated (all applications)', folder: projectModelFolder },
    ...applications.flatMap(application => typeof application.dataModelsDirectory === 'string' ? [{
      label: application.name,
      folder: path.posix.join(path.posix.dirname(application.entry.replaceAll('\\', '/')), application.dataModelsDirectory).replace(/\/$/, ''),
    }] : []),
  ];
}
