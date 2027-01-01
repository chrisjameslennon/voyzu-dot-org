# API Explorer

Enabled in the developer menu at /http-api-reference. Existing reference pages and operation/schema views read generated data from my-project/.generated/http-api-reference. Composition appends the generated API groups to its sidebar.

GET /api/app/implementer-tools/http-api-reference/openapi.json serves the generated OpenAPI document through the composed HTTP dispatcher. Run voyzu compose in the project after changing application API contracts.

The shared UI, surface and foundation packages are host peers. Pages and API handlers are lazy; authentication is disabled in this development shell.
