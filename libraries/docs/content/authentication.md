# Authentication and Authorization

## Scope

Every Voyzu project must have one and only one authenticating application. The `authenticate` contract only needs to be provided by this authenticating application. All other applications should omit this contract property.

## Process flow

![Authentication flow: Next.js catch-all entry points, shared Runtime router, authenticating application and route access decision](./public-assets/docs/authentication-flow.webp)

## Runtime router

The Next.js page and API catch-all entry points use the same Voyzu Runtime router. It matches the requested route, calls the authenticating application and evaluates the route's access policy before loading the page or API handler.

The Next.js proxy performs only early transport checks, such as rejecting malformed paths and cross-origin page mutations. It does not establish identity or grant route access. The API dispatcher independently checks cross-origin session mutations.

## Authenticating application

The authenticating application is responsible for authenticating (not authorizing) every request received and is specified in `voyzu.project.json` using the application's package name.

```json
{
  "authenticatingApplication": "@voyzu/auth-dev"
}
```

The authenticating application must provide an `authenticate` function in its `application.ts` file conforming to the authentication contract.

```ts
export default {
  authenticate,
} satisfies VoyzuApplicationDefinition;
```

### authenticate

The `authenticate` function has the following signature:

```ts
authenticate(
  request: AuthenticationRequest,
  mode: AuthenticationMode
): Promise<AuthenticatedUser | null>;
```

The `AuthenticationRequest` interface supplies the same information to both entry points:

| Property | Description |
| --- | --- |
| `url` | Request path and query string, without the origin. |
| `method` | HTTP method for APIs; `GET` for page rendering. |
| `headers` | Incoming request headers. |
| `cookies` | Read a cookie using `request.cookies.get(name)?.value`. |

The authentication mode passed to the function depends on the type of request:

| Request type | Authentication mode |
| --- | --- |
| Web page | `session` |
| Internal API | `session` |
| External API | `basic` |

The function returns either an authenticated user or `null` if no user has been authenticated.

The `authenticate` function is called for each request handled by the authentication process. Page metadata and rendering share the same request-scoped decision. Static assets and missing public pages do not require authentication. Make sure you optimise this function so it does not become a performance bottleneck.

An example authenticated user:

```ts
{
  id: '123',
  code: 'jsmith',
  displayName: 'John Smith',
  email: 'john@example.com',
  permissions: ['admin', 'implementer']
}
```

The authenticating application is responsible for credential verification, session management, user persistence and determining the user's permissions. Voyzu does not prescribe a particular authentication mechanism or database structure.

For example, the `@voyzu/auth-dev` application provides a local developer identity when running in development mode.

UI Surface uses the authenticated user directly to display user information, such as the user's name in the top navigation bar.

## Route access

Whilst the authentication contract determines **who the user is**, the routing contracts determine **what the user can access**.

For web pages, access requirements are defined in the [page routing guide](/guides/developing-an-application/page-routing).

An application can declare a default access policy for all its web pages. This can be overridden at route root level or by individual routes. If no access policy is specified, the default is `authenticated`.

```ts
pageRouting: {
  access: 'authenticated',
  roots: {
    '/widgets': {
      routes: {
        'widgets.home': {
          access: 'public',
          // Other route properties
        },
        'widgets.list': {
          // Inherits application default
        },
        'widgets.admin': {
          access: ['admin'],
          // Other route properties
        },
      },
    },
  },
}
```

Internal and external API routes declare their access requirements in their respective API contracts using the same access policies.

| Access policy | Allows |
| --- | --- |
| `public` | Any user, including anonymous users |
| `authenticated` | Any authenticated user |
| `['admin']` | Users with the `admin` permission |
| `['admin', 'implementer']` | Users with both permissions |
| Function | Custom authorization logic |

### Custom authorization

A custom function can be assigned to the `access` property at application, root or route level to implement more complex authorization rules, such as determining whether a user has access to a particular record.

```ts
access: authorizeWidgetAccess,
```

The function is defined by the application. It receives the authenticated user (or `null` if there is no authenticated user), the matched route's raw path parameters and HTTP request information. It returns a `RouteAuthorizationResult` or `Promise<RouteAuthorizationResult>`.

The result has the following shape:

```ts
type RouteAuthorizationResult =
  | { decision: 'allow' }
  | {
      decision: 'unauthenticated' | 'forbidden';
      redirectTo?: string;
    };
```

For example, check for a permission specific to the widget being viewed:

```ts
import type { RouteAuthorizationContext, RouteAuthorizationResult } from '@voyzu/runtime/contracts/access';

export function authorizeWidgetAccess(context: RouteAuthorizationContext): RouteAuthorizationResult {
  // user: authenticated user or null
  // pathParams: raw URL path parameters for the matched route
  // request: request path and query, method, headers and cookies
  const { user, pathParams } = context;
  if (!user) return { decision: 'unauthenticated', redirectTo: '/login' };
  if (!pathParams.code || !user.permissions.includes(`widgets.read.${pathParams.code}`)) {
    return { decision: 'forbidden' };
  }
  return { decision: 'allow' };
}
```

A function inherited by multiple routes must allow for different path parameters. An explicit policy at a more specific level overrides an inherited function. Custom access functions are only called for matched routes.

- `allow`: Continue processing the request.
- `unauthenticated`: Authentication is required (401).
- `forbidden`: Access is denied (403).

For web pages, an optional `redirectTo` on a denial redirects to a project-relative URL (for example, `/login`). APIs ignore the redirect and return the corresponding HTTP status. Invalid results and unexpected errors fail closed.

A custom access function replaces any inherited access policy and is therefore responsible for checking authentication as well as any additional authorization requirements. The Runtime enforces this function before loading the requested page or API handler.

### Permissions

Permissions are strings defined by the application developers. Voyzu does not prescribe a set of permissions or a role-based security model.

If the authenticating application uses roles, it is responsible for resolving those roles into a list of effective permissions before returning the authenticated user.

## Menu visibility

UI Surface determines which menu items to display based on the access policy of the associated page route and the authenticated user's permissions. Public pages are visible to everyone; protected pages are visible only to users meeting the route's access requirements.

For routes with a custom access function, menu items are visible to authenticated users. The custom function is not called when determining menu visibility; it is called when the route is requested.

Menu visibility does not grant access to a route.

## Response

### Success

If the route access requirements are satisfied, the Runtime validates the declared parameters and loads the page or API handler. UI Surface receives the authenticated user for navigation and the user menu. API handlers receive the authenticated user as `context.user`; the identity is supplied directly by the Runtime, not via a request header.

### Failure

If access is denied, the Runtime stops processing before invoking the requested page or API handler.

| HTTP status | Meaning |
| --- | --- |
| `401 Unauthorized` | Authentication is required |
| `403 Forbidden` | The authenticated user does not have sufficient permissions |
| `500 Internal Server Error` | An unexpected error occurred |

The response format depends on the type of request:

- **Web page:** A custom denial's `redirectTo`, if provided; otherwise a Next.js unauthorized or forbidden page, or a redirect to `/login/no-session` for an unauthenticated user if the project provides that public route. The host enables Next.js experimental `authInterrupts`; if streaming has already started, the error UI can be rendered with an HTTP 200 status.
- **Internal API:** A JSON error response.
- **External API:** A JSON error response, with a `WWW-Authenticate` header included on `401` responses.

An example API error response:

```json
{
  "code": "FORBIDDEN",
  "message": "Insufficient permissions."
}
```

## Examples

### Public website

A public website does not need to authenticate its visitors. The authenticating application always returns `null`, and pages declare public access.

```jsonc
// voyzu.project.json
{
  "authenticatingApplication": "@voyzu/website"
}
```

```ts
// application.ts

export default {
  authenticate: async () => null,

  pageRouting: {
    access: 'public',
    roots: {
      '/': {
        routes: {
          'website.home': {
            // Page properties
          },
        },
      },
    },
  },
} satisfies VoyzuApplicationDefinition;
```

### Database-backed authentication

The authenticating application verifies the user's credentials against a database and returns an `AuthenticatedUser` containing their identity and effective permissions.

In this example, application-defined functions handle session verification and HTTP Basic authentication.

```jsonc
// voyzu.project.json
{
  "authenticatingApplication": "@example/auth"
}
```

```ts
// application.ts

export default {
  authenticate: async (request, mode) => {
    return mode === 'session'
      ? verifySession(request)
      : verifyBasicCredentials(request);
  },
} satisfies VoyzuApplicationDefinition;
```

For example, an Orders application could require users to have the `orders.read` permission.

```ts
// application.ts

export default {
  pageRouting: {
    roots: {
      '/orders': {
        routes: {
          'orders.list': {
            access: ['orders.read'],
            // Other page properties
          },
        },
      },
    },
  },
} satisfies VoyzuApplicationDefinition;
```

### Development authentication

The `@voyzu/auth-dev` application provides a predefined user identity without requiring a database or login process. This identity is only returned when running in development mode.

```jsonc
// voyzu.project.json
{
  "authenticatingApplication": "@voyzu/auth-dev"
}
```

```ts
// application.ts

export default {
  authenticate: async () =>
    process.env.NODE_ENV === 'development' ? {
      id: 'voyzu-development',
      code: 'developer',
      displayName: 'Local developer',
      permissions: ['admin', 'implementer'],
    } : null,
} satisfies VoyzuApplicationDefinition;
```

## More information

- [Shared Runtime router (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/routing/router.ts)
- [Authentication interface (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/authentication.ts)
- [Page routing guide](/guides/developing-an-application/page-routing)
