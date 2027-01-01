# Managing dependencies

A Voyzu project is an npm workspace. The root `package.json` defines two workspace entries, `host/` and `applications/*`. The project shares a single root `package-lock.json`.

Applications are independent of one another. Use project profiles to combine applications, and shared libraries for reusable code.

## Core dependencies

Dependencies declared in the root `package.json` are known as **core dependencies**. These are shared across the project and provide the libraries used by the Voyzu Framework.

If your application uses a core dependency, it should declare it as a peer dependency (`peerDependencies`). If your application requires a library that is not a core dependency, declare it as a regular dependency (`dependencies`) in your application's `package.json`.

### Examples

The PostgreSQL library `pg` is a core dependency used by the Widgets application.

**Project — `package.json`**

```json
{
  "dependencies": {
    "pg": "^8"
  }
}
```

**Widgets — `applications/widgets/package.json`**

```json
{
  "peerDependencies": {
    "pg": "^8"
  }
}
```

This ensures that the Widgets application uses the PostgreSQL library supplied by the project.

In contrast, the [Ugly Package](https://voyzu.org/applications/ugly-package) application uses the `cat-names` library. As this is not a core dependency, it is declared as a regular application dependency.

**Ugly Package — `applications/ugly-package/package.json`**

```json
{
  "dependencies": {
    "cat-names": "^4"
  }
}
```

## Dependency management

Voyzu is a standard Node.js and Next.js project. Dependency installation and resolution have not been customised and follow standard npm workspace behaviour. You are free to use your own dependency management tools and strategy.

However, there are some subtleties to keeping dependencies consistent and up to date across an npm workspace. Voyzu includes several helpful commands to simplify dependency management.

Run these commands from your project folder.

<table><thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead><tbody>
<tr><th scope="row"><div><code>npm run deps:list</code></div></th><td>—</td><td>List core dependencies, their versions and update status. Report only, no dependency changes are made.</td></tr>
<tr><th scope="row"><div><code>npm run deps:outdated</code></div></th><td>—</td><td>Report available dependency updates, grouped by version change. Report only, no dependency changes are made.</td></tr>
<tr><th scope="row"><div><code>npm run deps:update</code></div></th><td>—</td><td>Preview and apply updates within declared version ranges.</td></tr>
<tr><th scope="row"><div><code>npm run deps:validate</code></div></th><td>—</td><td>Check for missing, unused and incorrectly declared dependencies. Report only, no dependency changes are made.</td></tr>
</tbody></table>

## More information

- [Voyzu core dependencies — package.json (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/package.json)
- [npm workspaces](https://docs.npmjs.com/cli/using-npm/workspaces)
