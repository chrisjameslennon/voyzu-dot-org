# Page routing

The page routing contract defines all the web pages your application has. At a minimum, you specify a page identifier, the path of your page (e.g. `/widgets/gadgets`), a browser page title and a function that returns the React content the page displays.

The shared Runtime router matches the page and enforces its access policy before validating parameters and loading the component. UI Surface is responsible for rendering the resolved page.

## Example

The following example is based on the Widgets application, with additional properties and an illustrative application-defined access function to demonstrate the full contract.

```ts
// application.ts
import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { authorizeWidgetAccess } from './modules/widgets/authorize-widget-access';

export default {
  pageRouting: {
    // Application level properties
    access: 'authenticated',
    unframed: false,
    help: {
      baseUrl: 'https://docs.example.com/',
      defaultCaption: 'Widgets help',
      defaultPath: 'widgets/overview',
    },

    roots: {
      '/widgets': {
        // Root level properties
        access: ['widgets.read'],

        routes: {
          'widgets.list': {
            // Route level properties
            path: '/widgets',
            pageTitle: 'Widgets',
            access: 'authenticated',
            loadPage: () =>
              import('./modules/widgets/server/pages/WidgetsListPage')
                .then(m => m.WidgetsListPage),
          },
          'widgets.detail': {
            path: '/widgets/[code]',
            pageTitle: 'Widget',
            access: authorizeWidgetAccess,
            pathParams: {
              code: { type: 'string', minLength: 1 },
            },
            queryParams: {
              tab: {
                type: 'string',
                enum: ['details', 'history'],
                default: 'details',
              },
            },
            help: {
              caption: 'Widget help',
              path: 'widgets/details',
            },
            loadPage: () =>
              import('./modules/widgets/server/pages/WidgetDetailPage')
                .then(m => m.WidgetDetailPage),
          },
          'widgets.printable': {
            path: '/widgets/reports/all/printable',
            pageTitle: 'All Widgets',
            unframed: true,
            loadPage: () =>
              import('./modules/reports/server/pages/AllWidgetsReportPage')
                .then(m => m.AllWidgetsReportPage),
          },
        },
      },
    },
  },
} satisfies VoyzuApplicationDefinition;
```

The `pageRouting` property of the object exported from `application.ts` is the page routing contract. For larger applications, you can define this object in `contracts/page-routing.ts` and import it into `application.ts`.

## Structure

Routes are organised into one or more roots. Application-level and root-level properties allow you to specify defaults for groups of pages rather than repeating them on each route.

```ts
pageRouting: {
  // Application level properties

  roots: {
    '/widgets': {
      // Root level properties

      routes: {
        'widgets.list': {
          // Route level properties
        },
        'widgets.detail': {
          // Route level properties
        },
      },
    },
    '/settings/widgets': {
      // Root level properties

      routes: {
        'widgets.settings': {
          // Route level properties
        },
      },
    },
  },
},
```

### Root identifier

The root identifier is the key in the `roots` object, such as `/widgets` or `/settings/widgets`. It is a static URL prefix. Every route under that root must have a path equal to the root or beneath it. For example, `/widgets/[code]` belongs under `/widgets`, but `/other/widgets` does not. Composition reports an error identifying the route, its path and its declared root if a path is outside its root.

Different applications cannot claim overlapping page roots, except for the shared `/settings` root.

### Route identifier

The identifier is the key of the route in the `routes` object, for example `widgets.detail`. It must be unique across the project. Prefix identifiers with the application name to avoid collisions. UI Surface uses these identifiers to associate navigation items with pages.

```ts
routes: {
  'widgets.detail': {
    // Route properties
  },
},
```

## Properties

### `access` <span data-doc-scope>Application</span> <span data-doc-scope>Root</span> <span data-doc-scope>Route</span>

Controls who can access a page. Specify a default for all application pages, override that default at root level, or override it for an individual route. The most specific declaration wins. If none is supplied, the default is `authenticated`.

| Value | Access |
| --- | --- |
| `'public'` | Anyone |
| `'authenticated'` | Any authenticated user |
| `['widgets.read']` | Users with the specified permission |
| `['widgets.read', 'widgets.manage']` | Users with all the specified permissions |
| Function | Custom authorization logic |

Page access also determines whether associated navigation items are visible. See [Authentication and Authorization](/guides/authentication).

#### Custom authorization

Use a function as the `access` value at application, root or route level when access depends on application-specific rules.

```ts
access: authorizeWidgetAccess,
```

The function receives the authenticated user (or `null`), raw path parameters and request information. Return a `RouteAuthorizationResult` with an allow or deny decision. The function replaces any inherited access policy and can itself be overridden at a more specific level.

See [Authentication and Authorization](/guides/authentication).

### `help` <span data-doc-scope>Application</span> <span data-doc-scope>Route</span>

Configure Help menu defaults at application level:

```ts
help: {
  baseUrl: 'https://docs.example.com/',
  defaultCaption: 'Widgets help',
  defaultPath: 'widgets/overview',
},
```

Override the caption or destination for an individual route:

```ts
help: {
  caption: 'Widget help',
  path: 'widgets/details',
},
```

Paths can be full HTTP(S) URLs or relative paths resolved against the application's help base URL (or the project root if omitted). The standard Help menu is hidden if no application-level help is defined.

For a dynamic destination, use a `pathResolver` function instead of `path`:

```ts
help: {
  pathResolver: ({ queryParams }) =>
    `https://docs.example.com/widgets/${queryParams.tab ?? 'details'}`,
},
```

Called when the page is rendered, the function receives the current path and parsed path and query parameters. It must return a full HTTP(S) URL; return `undefined` to disable the Help menu item.

See the [UI Surface guide](/guides/developing-an-application/ui-surface) for information on replacing the Help control.

### `loadPage` <span data-doc-scope>Route</span> <span data-doc-scope="required">Required</span>

A required function that loads and returns the React page component. Use a dynamic import so the component is loaded when required, rather than during project composition.

```ts
loadPage: () =>
  import('./modules/widgets/server/pages/WidgetDetailPage')
    .then(m => m.WidgetDetailPage),
```

The page component receives a `context` containing the requested path, path parameters, query parameters and route definition. You can use the `PageProps` type when declaring a page component.

### `pageTitle` <span data-doc-scope>Route</span> <span data-doc-scope="required">Required</span>

The required title displayed in the browser tab. This does not set the heading rendered within your page; your React component is responsible for that.

### `path` <span data-doc-scope>Route</span> <span data-doc-scope="required">Required</span>

The URL path of the page. Required, starting with a forward slash. Declare the full path, including the root, rather than a path relative to the root.

Use square brackets for dynamic URL segments, for example `/widgets/[code]`. A static route such as `/widgets/reports` takes precedence over a dynamic route such as `/widgets/[code]` when both match.

### `pathParams` <span data-doc-scope>Route</span>

Declare the parameters used in a dynamic path. Each placeholder must have a corresponding declaration with the same name, and each declared path parameter must appear in the path. If these declarations do not match, composition will fail.

```ts
path: '/widgets/[code]',
pathParams: {
  code: { type: 'string', minLength: 1 },
},
```

#### Validation

Path parameters can be strings, numbers, integers or booleans. Use standard JSON Schema constraint keywords such as `minLength`, `pattern` or `minimum` where appropriate.

Alternatively, supply a primitive TypeBox schema using the `schema` property. This is useful for more complex validation scenarios and reusing schemas defined elsewhere in the application.

```ts
import Type from 'typebox';

pathParams: {
  code: {
    schema: Type.String({ minLength: 1, pattern: '^W[0-9]+$' }),
  },
},
```

Path parameters are required and do not support default values.

If validation fails, the runtime throws an error in development. In production, it logs the error and passes the supplied raw path parameters to the page.

#### Accessing path parameters

The page component returned by `loadPage` receives a context object containing the parsed path parameters.

For example, requesting `/widgets/W001` makes the widget code available through `context.pathParams.code`.

```tsx
import type { PageProps } from '@voyzu/runtime/contracts/page-routing';

export function WidgetDetailPage({ context }: PageProps) {
  const code = context.pathParams.code;

  return <h1>Widget {code}</h1>;
}
```

### `queryParams` <span data-doc-scope>Route</span>

Declare optional URL query parameters, for example `/widgets?search=blue&page=2`.

```ts
queryParams: {
  search: { type: 'string' },
  page: { type: 'integer', minimum: 1, default: 1 },
},
```

#### Validation

As with path parameters, you can validate query parameters using standard JSON Schema constraint keywords or a primitive TypeBox schema.

A query parameter can specify a `default` value, which is used when the parameter is absent.

If validation fails, the runtime throws an error in development. In production, it logs the error and passes the supplied raw query parameters to the page.

#### Accessing query parameters

The page component returned by `loadPage` receives parsed query parameters through `context.queryParams`. Undeclared query parameters are not included.

For example, requesting `/widgets?search=blue&page=2` makes the string `blue` and the integer `2` available to the page.

```tsx
import type { PageProps } from '@voyzu/runtime/contracts/page-routing';

export function WidgetsListPage({ context }: PageProps) {
  const { search, page } = context.queryParams;

  return <p>Search: {search}, page: {page}</p>;
}
```

### `unframed` <span data-doc-scope>Application</span> <span data-doc-scope>Route</span>

By default, pages are rendered inside the standard Voyzu frame, which provides the application's navigation and other shared UI elements.

Set `unframed: true` for a page that needs to control its own presentation, such as a printable report or a standalone landing page. Set it at application level if most or all of your pages should be unframed. An individual route can override the application default with either `true` or `false`.

Unframed pages still use the same authentication, authorization and page routing mechanisms, but the application is responsible for its own navigation and layout.

## Applying changes

When you change the page routing contract, the project needs to be composed so the runtime knows about the updated routes. Composition runs automatically when you start the project with `npm run dev`. If the development server is already running, run `voyzu compose` from the project root.

## More information

- [Page routing interface (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/page-types.ts)
- [Authentication and Authorization](/guides/authentication)
