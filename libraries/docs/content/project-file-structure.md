# Project File Structure

When you first create a Voyzu project, your project folder will look like the structure below. This example uses the `get-started` profile with the Widgets application subsequently installed.

For applications you create, you are free to choose the file structure, provided the [Voyzu Application Contract](/guides/developing-an-application/application-contract) is fulfilled. The structure shown for Widgets is recommended as best practice.

```text
voyzu-project/
├── package.json                                # Project dependencies and npm scripts
├── package-lock.json                           # Dependency lockfile
├── tsconfig.json                               # Shared TypeScript import aliases
├── theme.css                                   # Project-wide styling overrides
├── node_modules/                               # Installed npm dependencies
├── voyzu.project.json                          # Active project configuration
├── .env                                        # Environment variables
├── .gitignore
├── README.md
│
├── host/                                       # Next.js hosting application
│   ├── package.json                            # Host dependencies and commands
│   ├── next.config.ts                          # Next.js configuration
│   ├── tsconfig.json                           # Host and application typechecking
│   ├── next-env.d.ts                           # Next.js TypeScript declarations
│   ├── proxy.ts                                # Request transport checks
│   ├── instrumentation.ts                      # Server error handling
│   ├── app/
│   │   ├── (web)/
│   │   │   ├── layout.tsx                      # Root layout
│   │   │   ├── forbidden.tsx                   # HTTP 403 page
│   │   │   ├── unauthorized.tsx                # HTTP 401 page
│   │   │   └── [[...path]]/page.tsx            # Catch-all page router
│   │   └── api/
│   │       ├── http-api.config.ts              # API route configuration
│   │       └── [...path]/route.ts              # Catch-all HTTP API router
│   └── public/                                 # Publicly accessible static assets
│       └── <package-name>/                     # Published application assets
│
├── applications/
│   ├── voyzu-logo/
│   ├── auth-dev/
│   ├── get-started/
│   ├── system-info/
│   ├── ui-reference/
│   ├── api-explorer/
│   ├── data-model-visualizer/
│   ├── developer-guide/
│   └── widgets/
│       ├── package.json                        # Application identity and dependencies
│       ├── application.ts                      # Application contract
│       ├── README.md
│       ├── contracts/
│       │   ├── page-routing.ts                 # Page routing contract
│       │   ├── ui-surface.ts                   # UI Surface contract
│       │   ├── internal-api.ts                 # Internal API contract
│       │   └── external-api.ts                 # External API contract
│       ├── data-models/
│       │   ├── widgets.cds                     # CDL data model
│       │   └── .generated/                     # Simple CDL compiler output
│       │       ├── widgets/                    # Compiled Widgets model
│       │       └── merged/                     # Combined application data model
│       ├── install/
│       │   ├── database.ts                     # Shared database setup
│       │   ├── install.ts                      # Installation logic
│       │   ├── uninstall.ts                    # Uninstallation logic
│       │   └── seed-widgets.sql                # Sample data
│       ├── scripts/
│       │   └── createWidgets.ts                # Sample data creation script
│       ├── tests/                              # Application tests
│       └── modules/
│           ├── reports/
│           └── widgets/
│               ├── widget.data-contracts.ts    # API schemas and DTO types
│               ├── client/
│               │   ├── WidgetsList.tsx
│               │   ├── WidgetDetail.tsx
│               │   ├── widget-colours.ts
│               │   └── widgets.module.css
│               ├── domain/
│               │   └── operation-policy.ts     # Business operation rules
│               └── server/
│                   ├── api/
│                   │   └── widget.http.handlers.ts
│                   ├── db/
│                   │   ├── widget.repo.ts
│                   │   └── widget.row.types.ts
│                   ├── lib/
│                   │   ├── widget.mapper.ts
│                   │   ├── widget.service.ts
│                   │   └── widget.validator.ts
│                   └── pages/
│                       ├── WidgetsListPage.tsx
│                       └── WidgetDetailPage.tsx
│
├── libraries/                                  # Voyzu platform and shared libraries
│
├── app-data/                                   # Persistent application-managed files
│   └── runtime/
│       └── applications.json                   # Application installation state
│
└── .generated/                                 # Runtime composition output
    ├── data-model.csn.json                     # Combined project data model
    ├── data-model.flow.json                    # Combined data model diagram
    ├── applications.json                       # Enabled application metadata
    ├── runtime.ts                              # Combined Runtime exports
    ├── composition-files.json                  # Manifest of generated files
    ├── auth/
    │   └── index.ts                            # Authentication provider registration
    ├── page-routes/
    │   ├── index.ts                            # Page route registry
    │   ├── access-roots.json                   # Root-level page access metadata
    │   └── package-roots.json                  # Page roots by application
    ├── http-api-routes/
    │   ├── index.ts                            # HTTP API route registry
    │   └── package-roots.json                  # API roots by application
    ├── navigation/
    │   ├── index.ts                            # Composed navigation exports
    │   ├── headers.tsx                         # UI Surface component registrations
    │   └── metadata.json                       # Menus and UI Surface metadata
    └── http-api-reference/
        ├── openapi.json                        # OpenAPI specification
        ├── navigation.json                     # API Explorer navigation
        ├── tags.json                           # OpenAPI operation groupings
        └── <application>/
            ├── package-doc.json                # Application API documentation
            └── <root>/
                ├── root-doc.json               # API root documentation
                └── *.operation-doc.json        # Individual API operation documentation
```
