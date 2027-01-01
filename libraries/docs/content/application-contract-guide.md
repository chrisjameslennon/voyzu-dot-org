# The Voyzu Application Contract

The Voyzu runtime system enables multiple independent applications to work together to provide a coherent user experience. For this to be possible, there must be various agreements between applications and the Voyzu platform. These agreements are in the form of the application contract.

All Voyzu applications must conform to the contract, but not all sections of the contract need to be provided. For example, an API-only application may have an `externalApi` contract but no `uiSurface` contract.

An application declares its contract by exporting an object conforming to `VoyzuApplicationDefinition` from its top-level `application.ts` file. This exported object is the application contract and consists of various sub-contracts, such as the page routing contract, the API contracts and so on. These sub-contracts work together to provide the user experience; for example, the page routing contract works with the UI Surface contract to provide the navigation experience.

## Example

```ts
import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { pageRouting } from './contracts/page-routing';
import { internalApi } from './contracts/internal-api';
import { externalApi } from './contracts/external-api';

export default {
  // Authentication Contract. Only required in the authenticating application.
  authenticate: async () => null,

  // Page Routing Contract. Defines the application's web pages and their routes.
  pageRouting: {
    access: 'authenticated',
    help: {
      defaultCaption: 'Widgets help',
      defaultPath: '/widgets/help',
    },
    roots: {
      '/widgets': {
        routes: pageRouting.roots['/widgets'].routes,
      },
    },
  },

  // UI Surface Contract. Defines the application's navigation and other UI contributions.
  uiSurface: {
    navigation: {
      widgets: {
        label: 'Widgets',
        slot: 'topNav',
        routeId: 'voyzu.widgets.page.list',
        items: [
          {
            items: {
              'widgets.list': {
                label: 'Widgets',
                icon: 'widget_menu',
                routeId: 'voyzu.widgets.page.list',
              },
            },
          },
          {
            label: 'Reports',
            items: {
              'widgets.report': {
                label: 'All Widgets',
                icon: 'summarize',
                routeId: 'voyzu.widgets.reports.page.all',
              },
            },
          },
        ],
      },
    },
  },

  // Internal API Contract. Defines HTTP endpoints used by the application's user interface.
  internalApi,

  // External API Contract. Defines HTTP endpoints and generates documentation for external integrations.
  externalApi,

  // Data models. Identifies the application's CDL data model directory.
  dataModelsDirectory: './data-models',

  // Install Contract. Performs application-specific installation and setup.
  install: context =>
    import('./install/install').then(module => module.install(context)),

  // Uninstall Contract. Performs application-specific cleanup.
  uninstall: context =>
    import('./install/install').then(module => module.uninstall(context)),

  // Scripts Contract. Identifies the application's executable scripts directory.
  scripts: './scripts',

  // Public Assets Contract. Identifies files to be published for public access.
  publicAssets: './public-assets',
} satisfies VoyzuApplicationDefinition;
```

## More information

- [Application contract interface (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/application.ts)
