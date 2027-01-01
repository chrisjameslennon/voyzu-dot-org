export const pageRoutes = {
  "voyzu.http-api-reference.page.getting-started": {
    path: "/implementer-tools/http-api-reference",
    pageTitle: "API Explorer",
    loadPage: () =>
      import("./server/pages/GettingStartedPage")
        .then((module) => module.GettingStartedPage),
  },
  "voyzu.http-api-reference.page.authentication": {
    path: "/implementer-tools/http-api-reference/authentication",
    pageTitle: "HTTP API Authentication",
    loadPage: () =>
      import("./server/pages/AuthenticationPage")
        .then((module) => module.AuthenticationPage),
  },
  "voyzu.http-api-reference.page.openapi": {
    path: "/implementer-tools/http-api-reference/openapi",
    pageTitle: "OpenAPI Definition",
    loadPage: () =>
      import("./server/pages/OpenApiDefinitionPage")
        .then((module) => module.OpenApiDefinitionPage),
  },
  "voyzu.http-api-reference.page.generated": {
    pathParams: { packageFolder: { type: "string" }, rootFolder: { type: "string" } },
    path: "/implementer-tools/http-api-reference/[packageFolder]/[rootFolder]",
    pageTitle: "HTTP API Reference",
    loadPage: () =>
      import("./server/pages/GeneratedHttpApiReferencePage")
        .then((module) => module.GeneratedHttpApiReferencePage),
  },
} as const;
