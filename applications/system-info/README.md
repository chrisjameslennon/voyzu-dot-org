# System Information

Independent application at /settings/system-information. Ports the 0.1 information cards and peer UI styling: Install, Process, Database and O/S, with a database summary banner.

Installation information shows the Voyzu Applications version from the root package.json, the host directory and installed Node.js, Next.js and React versions. All information is read on the server. No tables, seed data or HTTP endpoint are needed.

The application declares an admin-only page route. The host authorizes it through the currentUser hook of the configured authentication application; this application does not import Commerce. Diagnostic contracts are standalone TypeBox DTOs under modules/system-info/dto because these observations are not persisted records. Database reads use Toolkit's existing connection pool through the module repository.

## Navigation

System Information owns the `/settings/system-information` page root and contributes a Developer Tools menu entry through the `developerNav` slot, without a left navigation menu. It does not claim `/settings`, allowing other applications to own sibling roots such as `/settings/audit`.

Removing this application from `voyzu.project.json` and recomposing removes its page and menu contribution.

Below the database banner, the peer UI TabGroup separates System info and Config. Config reads the current host voyzu.project.json and renders formatted JSON on the server using Shiki, following the 0.1 code-block pattern.
