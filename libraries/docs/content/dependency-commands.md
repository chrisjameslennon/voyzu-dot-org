# Dependency management commands

Run these commands from the project root. For dependency declarations, see [Dependency management](/guides/developing-an-application/dependencies).

## Project commands

These npm scripts are defined in the project root's `package.json`.

### Dependency maintenance

<table><thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead><tbody><tr><th scope="row"><div><code>npm run deps:validate</code></div></th><td>—</td><td>Report missing and unused dependencies and validate enabled application dependency policy. Exit with failure if any check fails.</td></tr><tr><th scope="row"><div><code>npm run deps:outdated</code></div></th><td>—</td><td>Report grouped major, potentially breaking pre-1.0, minor and patch updates across the project root and all workspaces.</td></tr><tr><th scope="row"><div><code>npm run deps:update</code></div></th><td>—</td><td>Preview and confirm updates within declared dependency ranges without rewriting manifests.</td></tr></tbody></table>

## Understanding check results

| Output | Meaning |
|---|---|
| Missing or extraneous dependency | A source import is not declared in the workspace manifest. |
| Unused dependency | The checker found no recognized usage. Review type-only and implicit usage before removing the declaration. |
| Dependency validation failure | An enabled application violates the project's dependency policy or installed peer requirements. |
| Dependency issues detected | One or more checks failed; review the individual results above. |
| Installed / wanted / latest | The installed version, newest version allowed by the declared range, and latest published version reported by npm outdated. |

## Standard npm commands

`npm install` is built into npm; it is not a project script or a Voyzu CLI command.

### Dependency installation

<table><thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead><tbody><tr><th scope="row"><div><code>npm install</code></div></th><td>—</td><td>Run a standard npm workspace install from the project root. host/ and applications/* are configured as workspaces, sharing the project lockfile. Installs dependencies; application setup and seeding run only through voyzu install. The Voyzu omit setting does not exclude a workspace from npm installation.</td></tr></tbody></table>

## Voyzu CLI

`voyzu deps validate` runs the same checks. Use `voyzu deps validate --project ./my-project` to select a project.

`voyzu deps outdated` reports available updates without modifying the project. It also accepts `--project`.

`voyzu deps update` previews and confirms managed updates. It also accepts `--project`.
