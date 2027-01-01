import { developerApplications } from './developer-applications';
import { applicationTemplate, getStartedApplication, widgetsApplication, uglyPackageApplication } from './example-applications';
import { auditApplication, websiteApplication } from './other-applications';

type ApplicationListing = {
  id: string;
  name: string;
  packageName: string;
  description: string;
  kind: 'dev' | 'example' | 'application';
  icon: string;
  details?: string;
};

// The complete source catalogue, independent of which applications the current profile enables.
export const applicationCatalogue: ApplicationListing[] = [
  ...developerApplications.map(app => ({
    id: app.id, name: app.name, packageName: app.packageName, description: app.description,
    kind: 'dev' as const, icon: { 'data-model-visualizer': 'schema', 'api-explorer': 'api', 'ui-reference': 'widgets', 'developer-guide': 'menu_book', 'system-info': 'info', 'auth-dev': 'person' }[app.id],
    details: `/applications/${app.id}`,
  })),
  { id: getStartedApplication.id, name: getStartedApplication.name, packageName: getStartedApplication.packageName, kind: 'example', icon: 'rocket_launch',
    description: getStartedApplication.description, details: `/applications/${getStartedApplication.id}` },
  { id: applicationTemplate.id, name: applicationTemplate.name, packageName: applicationTemplate.packageName, kind: 'example', icon: 'note_add',
    description: applicationTemplate.description, details: `/applications/${applicationTemplate.id}` },
  { id: widgetsApplication.id, name: widgetsApplication.name, packageName: widgetsApplication.packageName, kind: 'example', icon: 'inventory_2',
    description: widgetsApplication.description, details: `/applications/${widgetsApplication.id}` },
  { id: uglyPackageApplication.id, name: uglyPackageApplication.name, packageName: uglyPackageApplication.packageName, kind: 'example', icon: 'palette',
    description: uglyPackageApplication.description, details: `/applications/${uglyPackageApplication.id}` },
  { id: auditApplication.id, name: auditApplication.name, packageName: auditApplication.packageName, kind: 'application', icon: 'history',
    description: auditApplication.description, details: `/applications/${auditApplication.id}` },
  { id: websiteApplication.id, name: websiteApplication.name, packageName: websiteApplication.packageName, kind: 'application', icon: 'language',
    description: websiteApplication.description, details: `/applications/${websiteApplication.id}` },
];

export const applicationSource = (folder: string) => `https://github.com/chrisjameslennon/voyzu-applications/tree/main/applications/${folder}`;
