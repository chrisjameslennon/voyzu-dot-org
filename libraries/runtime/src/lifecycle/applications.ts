import path from 'node:path';
import { existsSync, readdirSync } from 'node:fs';
import { readJson, type ProjectConfig } from '../project/applications';
import { context, applications } from './context';
export function listApplications(projectRoot = process.cwd()) {
  const ctx = context(projectRoot);
  const profilesDirectory = path.join(ctx.root, 'profiles');
  const profiles = existsSync(profilesDirectory)
    ? readdirSync(profilesDirectory, { withFileTypes: true })
      .filter(file => file.isFile() && file.name.endsWith('.json'))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(file => ({
        name: path.basename(file.name, '.json'),
        applications: new Set(readJson<ProjectConfig>(path.join(profilesDirectory, file.name)).applications
          .filter(application => application.omit !== true)
          .map(application => path.dirname(path.resolve(ctx.root, application.entry)))),
      }))
    : [];
  return [...applications(ctx).values()].map(app => ({
    name: app.name,
    source: path.relative(ctx.root, app.directory).replaceAll('\\', '/'),
    'voyzu.project': !app.registration ? 'no' : app.registration.omit === true ? 'omitted' : 'yes',
    'No. profiles': profiles.filter(profile => profile.applications.has(app.directory)).length,
  }));
}



