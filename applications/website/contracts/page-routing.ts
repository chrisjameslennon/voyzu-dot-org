import type { PageRouting } from '@voyzu/runtime/contracts/page-routing';
import { guideRouting } from './guide-routing';
import { referenceRouting } from './reference-routing';

const routes: PageRouting = { roots: { '/': { routes: {
    'website.home': { path: '/', pageTitle: "Voyzu — The web development framework for developers who don't like frameworks",
      loadPage: () => import('../modules/site/Home').then(module => module.default) },
   } }, '/getting-started': { routes: {
 'website.start': { path: '/getting-started', pageTitle: 'Quick start', loadPage: () => import('../modules/site/GettingStarted').then(m => m.default) },
} }, '/libraries': { routes: {
    'website.libraries': { path: '/libraries', pageTitle: 'Voyzu libraries',
      loadPage: () => import('../modules/website/Libraries').then(module => module.default) },
  } }, '/toolkit': { routes: {
    'website.toolkit': { path: '/toolkit', pageTitle: 'Toolkit',
      loadPage: () => import('../modules/website/Toolkit').then(module => module.default) },
  } }, '/applications': { routes: {
    'website.applications.data-model-visualizer': { path: '/applications/data-model-visualizer', pageTitle: 'Data Model Visualizer',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.DataModelVisualizer) },
    'website.applications.api-explorer': { path: '/applications/api-explorer', pageTitle: 'API Explorer',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.ApiExplorer) },
    'website.applications.ui-reference': { path: '/applications/ui-reference', pageTitle: 'UI Reference',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.UiReference) },
    'website.applications.developer-guide': { path: '/applications/developer-guide', pageTitle: 'Developer Guide',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.DeveloperGuide) },
    'website.applications.system-info': { path: '/applications/system-info', pageTitle: 'System Information',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.SystemInfo) },
    'website.applications.auth-dev': { path: '/applications/auth-dev', pageTitle: 'Development Authentication',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.DevelopmentAuthentication) },
    'website.applications.get-started': { path: '/applications/get-started', pageTitle: 'Get Started',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.GetStarted) },
    'website.applications.application-template': { path: '/applications/application-template', pageTitle: 'Application Template',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.ApplicationTemplate) },
    'website.applications.widgets': { path: '/applications/widgets', pageTitle: 'Widgets',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.Widgets) },
    'website.applications.ugly-package': { path: '/applications/ugly-package', pageTitle: 'Ugly Package',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.UglyPackage) },
    'website.applications.audit': { path: '/applications/audit', pageTitle: 'Audit',
      loadPage: () => import('../modules/website/ApplicationDetails').then(module => module.Audit) },
    'website.applications': { path: '/applications', pageTitle: 'Applications',
      loadPage: () => import('../modules/site/Applications').then(module => module.default) },
 'website.applications.hello-world': { path: '/applications/hello-world', pageTitle: 'Hello World', loadPage: () => import('../modules/site/OtherDetails').then(m => m.HelloWorld) },
 'website.applications.website': { path: '/applications/website', pageTitle: 'Voyzu Website', loadPage: () => import('../modules/website/ApplicationDetails').then(m => m.Website) },
 } } } } as const satisfies PageRouting;

// Website owns its presentation when rendered without the platform frame.
export const pageRouting: PageRouting = {
 access: 'public',
 unframed: true,
 roots: { ...guideRouting.roots, ...referenceRouting.roots, ...Object.fromEntries(Object.entries(routes.roots).map(([root, definition]) => [root, {
  routes: Object.fromEntries(Object.entries(definition.routes).map(([id, route]) => [id, {
   ...route,
   loadPage: async () => {
    const Page = await route.loadPage();
    const { websitePage } = await import('../modules/site/website-page');
    return websitePage(Page, route.path);
   },
  }])),
 }])) },
};
