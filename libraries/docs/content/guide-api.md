# API

The application contract supports two API contracts:

- **Internal:** `internalApi` — APIs used by the application's user interface.
- **External:** `externalApi` — APIs exposed to external consumers and integrations.

```ts
// application.ts
export default {
  internalApi: myInternalApi,
  externalApi: myExternalApi,
} satisfies VoyzuApplicationDefinition;
```

They differ in their authentication mechanism, URL namespace and published API documentation, but they both conform to the same contract.

## Example

```ts
import type { HttpApiRouting } from '@voyzu/runtime/contracts/http-api';
import { WidgetSchema, UpdateWidgetSchema } from './schemas';
import { authorizeWidgetAccess } from './modules/widgets/authorize-widget-access';

export const httpApiRouting = {
  // Application level properties
  description: 'Manage widgets.',
  access: 'authenticated',

  roots: {
    '/widgets': {
      // Root level properties
      description: 'Widget management.',
      access: ['widgets.read'],

      routes: {
        'widgets.get': {
          // Route level properties
          caption: 'Get widget',
          description: 'Get a widget by code.',
          method: 'GET',
          path: '/widgets/[code]',
          access: authorizeWidgetAccess,

          request: {
            path: {
              code: { type: 'string', minLength: 1 },
            },
            query: {
              includeHistory: {
                type: 'boolean',
                default: false,
              },
            },
          },

          responses: {
            '200': {
              description: 'Widget',
              body: WidgetSchema,
            },
            '404': {
              description: 'Widget not found',
            },
          },

          loadHandler: () =>
            import('./modules/widgets/server/api/handlers')
              .then(m => m.get),
        },

        'widgets.update': {
          caption: 'Update widget',
          description: 'Update a widget.',
          method: 'PATCH',
          path: '/widgets/[code]',
          access: ['widgets.manage'],

          request: {
            path: {
              code: { type: 'string', minLength: 1 },
            },
            contentType: 'application/json',
            body: UpdateWidgetSchema,
          },

          responses: {
            '200': {
              description: 'Updated widget',
              body: WidgetSchema,
            },
          },

          loadHandler: () =>
            import('./modules/widgets/server/api/handlers')
              .then(m => m.update),
        },
      },
    },
  },
} satisfies HttpApiRouting;
```

## Structure

Routes are organised into one or more roots. Application-level and root-level properties allow you to specify defaults for groups of routes rather than repeating them on each route.

```ts
httpApiRouting: {
  // Application level properties

  roots: {
    '/widgets': {
      // Root level properties

      routes: {
        'widgets.list': {
          // Route level properties
        },
        'widgets.get': {
          // Route level properties
        },
      },
    },
    '/widget-reports': {
      // Root level properties

      routes: {
        'widgets.reports.all': {
          // Route level properties
        },
      },
    },
  },
},
```

### Root identifier

The root identifier is the key in the `roots` object, such as `/widgets` or `/widget-reports`. It is a static URL prefix. Every route under that root must have a path equal to the root or beneath it.

For example, `/widgets/[code]` belongs under `/widgets`, but `/other/widgets` does not. Composition reports an error identifying the route, its path and its declared root if a path is outside its root.

Different applications cannot claim overlapping API roots.

### Route identifier

The identifier is the key of the route in the `routes` object, for example `widgets.get`. It must be unique across the project. Prefix identifiers with the application name to avoid collisions.

The identifier is also used as the operation ID and the documentation anchor for external routes.

```ts
routes: {
  'widgets.get': {
    // Route properties
  },
},
```

## Properties

### `access` <span data-doc-scope>Application</span> <span data-doc-scope>Root</span> <span data-doc-scope>Route</span>

Controls who can access an API route. Specify a default for all routes, override that default at root level, or override it for an individual route. The most specific declaration wins. If none is supplied, the default is `authenticated`.

| Value | Access |
| --- | --- |
| `'public'` | Anyone |
| `'authenticated'` | Any authenticated user |
| `['widgets.read']` | Users with the specified permission |
| `['widgets.read', 'widgets.manage']` | Users with all the specified permissions |
| Function | Custom authorization logic |

#### Custom authorization

Use a function as the `access` value at application, root or route level when access depends on application-specific rules.

```ts
access: authorizeWidgetAccess,
```

The function receives the authenticated user (or `null`), raw path parameters and request information. Return a `RouteAuthorizationResult` with an allow or deny decision.

See [Authentication and Authorization](/guides/authentication).

### `caption` <span data-doc-scope>Route</span>

Optional short, human-readable name for the operation, such as `Create widget`. API Explorer uses the caption for the navigation label and operation heading, with the HTTP method and full path displayed beneath the heading. If no caption is supplied, it uses the method and path instead.

The generated OpenAPI document uses the caption as its standard `summary` property.

### `description` <span data-doc-scope>Application</span> <span data-doc-scope>Root</span> <span data-doc-scope>Route</span>

Optional human-readable description of the API, root or individual operation.

External API documentation is generated automatically from the routing contract. API Explorer groups operations by application and declared root, displaying the operation caption in navigation (or the HTTP method and path when omitted). Each root has its own page. The root description is displayed at the top of that page, falling back to the application description if absent. Route descriptions appear alongside their operations. Root and operation descriptions are also included in the generated OpenAPI document.

Internal API routes are not published in API Explorer or OpenAPI.

### `loadHandler` <span data-doc-scope>Route</span> <span data-doc-scope="required">Required</span>

A function that loads and returns the HTTP request handler. Use a dynamic import so the handler is loaded when required, rather than during project composition.

```ts
loadHandler: () =>
  import('./modules/widgets/server/api/handlers')
    .then(m => m.get),
```

The handler receives the original HTTP request and a context containing the parsed path and query parameters and the authenticated user (`context.user`, or `null` for an anonymous request). The shared Runtime router enforces access before loading the handler.

### `method` <span data-doc-scope>Route</span> <span data-doc-scope="required">Required</span>

The HTTP method of the route.

Supported values are `GET`, `POST`, `PUT`, `PATCH` and `DELETE`.

### `path` <span data-doc-scope>Route</span> <span data-doc-scope="required">Required</span>

The URL path of the API route. Required, starting with a forward slash. Declare the full path, including the root, rather than a path relative to the root.

The Runtime prepends `/api` to the declared path.

Use square brackets for dynamic URL segments, for example `/widgets/[code]`. A static route such as `/widgets/reports` takes precedence over a dynamic route such as `/widgets/[code]` when both match.

### `request` <span data-doc-scope>Route</span>

Defines the expected HTTP request.

| Property | Description |
| --- | --- |
| `path` | Dynamic path parameters. |
| `query` | URL query parameters. |
| `body` | Request body schema. |
| `contentType` | Expected request content type. |
| `cookies` | Required request cookies. |

#### `request.path`

Declare the parameters used in a dynamic path. Each placeholder must have a corresponding declaration with the same name, and each declared path parameter must appear in the path. If these declarations do not match, composition will fail.

```ts
path: '/widgets/[code]',
request: {
  path: {
    code: { type: 'string', minLength: 1 },
  },
},
```

Path parameters can be strings, numbers, integers or booleans. Use standard JSON Schema constraint keywords such as `minLength`, `pattern`, `minimum` or `format` where appropriate.

Alternatively, supply a primitive TypeBox schema using the `schema` property.

```ts
request: {
  path: {
    code: {
      schema: Type.String({ minLength: 1 }),
    },
  },
},
```

Path parameters are required and do not support default values. Validation and parsing follow the same rules as [Page Routing](/guides/developing-an-application/page-routing).

Parsed path parameters are available to the handler through `context.pathParams`.

#### `request.query`

Declare URL query parameters, for example `/api/widgets?search=blue&page=2`.

```ts
request: {
  query: {
    search: { type: 'string' },
    page: { type: 'integer', minimum: 1, default: 1 },
    active: { type: 'boolean', default: true },
  },
},
```

As with path parameters, you can validate query parameters using standard JSON Schema constraint keywords or a primitive TypeBox schema.

Additional functionality includes:

- `required` — specifies that the parameter must be supplied.
- `default` — supplies a value when an optional parameter is absent.
- Arrays — allow multiple values through repeated query parameters.

Validation and parsing follow the same rules as [Page Routing](/guides/developing-an-application/page-routing).

Parsed query parameters are available to the handler through `context.queryParams`. Undeclared query parameters are not included.

#### `request.body`

A TypeBox schema defining the expected request body.

```ts
request: {
  body: UpdateWidgetSchema,
},
```

#### `request.contentType`

The expected request content type. Defaults to `application/json` when a body schema is provided.

```ts
request: {
  contentType: 'application/json',
  body: UpdateWidgetSchema,
},
```

#### `request.cookies`

An array of cookie names that must be present in the request.

```ts
request: {
  cookies: ['session'],
},
```

#### Request validation

After authentication and authorization, the Runtime validates the request before invoking the handler. If validation fails, it returns an HTTP `400` response.

Valid path and query parameters are parsed into their declared types and passed to the handler. The handler does not need to repeat parameter parsing or validation.

### `responses` <span data-doc-scope>Route</span> <span data-doc-scope="required">Required</span>

Defines the expected HTTP responses, keyed by status code.

```ts
responses: {
  '200': {
    description: 'Widget',
    body: WidgetSchema,
  },
  '404': {
    description: 'Widget not found',
  },
},
```

Each response supports the following properties:

| Property | Required | Description |
| --- | --- | --- |
| `description` | Yes | Description of the response. |
| `body` | No | TypeBox schema defining the response body. |
| `contentType` | No | Response content type. |
| `cookies` | No | Array of cookie names that must be set. |

#### Response validation

The Runtime validates outgoing responses against their declared contract.

- **Development:** If a response does not conform to the contract, the Runtime throws an error.
- **Production:** If a response does not conform to the contract, the Runtime logs an error and returns the original response to the caller.

## Applying changes

When you change the API contract, the project needs to be composed so the Runtime knows about the updated routes. Composition runs automatically when you start the project with `npm run dev`.

If the development server is already running, run `voyzu compose` from the project root.

## More information

- [API routing interface (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/http-api.ts)
- [HTTP request and response interfaces (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/toolkit/src/http-api/route-definition.ts)
- [Authentication and Authorization](/guides/authentication)
- [Page Routing](/guides/developing-an-application/page-routing)
