# Commands

## Project commands

Run these npm scripts from your project folder.

### Development and production

<table>
<thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead>
<tbody>
<tr><th scope="row"><div><code>npm run dev</code><code>npm run dev -- --port 3001</code></div></th><td><ul><li>--port &lt;number&gt; (optional)</li></ul></td><td>Compose the project and start the development server.</td></tr>
<tr><th scope="row"><div><code>npm run build</code></div></th><td>—</td><td>Compose the project and create a production build. <a href="/guides/run-in-production">Run in production</a>.</td></tr>
<tr><th scope="row"><div><code>npm start</code></div></th><td>—</td><td>Run the latest production build. <a href="/guides/run-in-production">Run in production</a>.</td></tr>
<tr><th scope="row"><div><code>npm run typecheck</code></div></th><td>—</td><td>Check project TypeScript code for errors.</td></tr>
</tbody>
</table>

## Voyzu CLI commands

Install the Voyzu CLI using npm:

```bash
npm install -g @voyzu/cli
```

### Project

<table>
<thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead>
<tbody>
<tr><th scope="row"><div><code>voyzu create-project get-started --name my-project</code><code>voyzu create-project https://github.com/example/my-project --name my-project</code><code>voyzu create-project https://github.com/example/my-project:website --name my-project</code></div></th><td><ul><li>Profile or repository URL (required)</li><li>--name &lt;project-name&gt; (required)</li><li>--local-dir (optional, use local Voyzu packages)</li><li>--verbose (optional)</li><li>--log (optional)</li></ul></td><td>Create and initialise a new Voyzu project from a repository or profile. <a href="/guides/getting-started/create-a-project">Create a project</a>.</td></tr>
<tr><th scope="row"><div><code>voyzu update-framework</code><code>voyzu update-framework --project ./my-project</code><code>voyzu update-framework --local-dir</code></div></th><td><ul><li>--project &lt;folder&gt; (optional)</li><li>--local-dir (optional, use a sibling voyzu-applications directory)</li><li>--verbose (optional)</li><li>--log (optional)</li></ul></td><td>Update the Voyzu Framework, preserving applications, configuration and data. Overwrites framework customizations. <a href="/guides/managing-a-project/update-the-voyzu-framework">Update the Voyzu Framework</a>.</td></tr>
</tbody>
</table>

### Composition

<table>
<thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead>
<tbody>
<tr><th scope="row"><div><code>voyzu compose</code><code>voyzu compose cms</code><code>voyzu compose --profile profiles/website.json</code><code>voyzu compose website --project ./my-project</code></div></th><td><ul><li>Profile name (optional)</li><li>--profile profiles/&lt;name&gt;.json (alternative to profile name)</li><li>--project &lt;folder&gt; (optional)</li></ul></td><td>Compose enabled applications. Specifying a profile replaces the active profile-specific configuration, preserving the project’s <code>voyzu</code> section. <a href="/guides/project-profiles">Project profiles</a>.</td></tr>
</tbody>
</table>

### Applications

<table>
<thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead>
<tbody>
<tr><th scope="row"><div><code>voyzu create-app my-app</code><code>voyzu create-app @example/my-app</code><code>voyzu create-app my-app --from-remote</code></div></th><td><ul><li>Package name (required)</li><li>--from-remote (optional, fetch latest template)</li><li>--verbose (optional)</li><li>--log (optional)</li></ul></td><td>Create and install a new application from the application template. <a href="/guides/getting-started/create-an-application">Create an application</a>.</td></tr>
<tr><th scope="row"><div><code>voyzu fetch-app audit</code><code>voyzu fetch-app https://github.com/example/my-project:gadgets</code></div></th><td><ul><li>Application identifier (required)</li><li>Repository URL prefix (optional)</li></ul></td><td>Fetch an application and its shared libraries without installing it. <a href="/guides/managing-a-project/installing-applications">Install an application</a>.</td></tr>
<tr><th scope="row"><div><code>voyzu add-app audit</code><code>voyzu add-app widgets --local-dir</code><code>voyzu add-app https://github.com/example/my-project:gadgets</code></div></th><td><ul><li>Application identifier (required)</li><li>Repository URL prefix (optional)</li><li>--local-dir (optional, use a sibling voyzu-applications directory)</li><li>--verbose (optional)</li><li>--log (optional)</li></ul></td><td>Fetch and install an application and its declared shared libraries. If it already exists, confirm before overwriting its folder and reinstalling. <a href="/guides/managing-a-project/installing-applications">Install an application</a>.</td></tr>
<tr><th scope="row"><div><code>voyzu update-app widgets</code><code>voyzu update-app https://github.com/example/my-project:gadgets</code><code>voyzu update-app widgets --local-dir</code></div></th><td><ul><li>Application identifier (required)</li><li>Repository URL prefix (optional)</li><li>--local-dir (optional, use a sibling voyzu-applications directory)</li><li>--verbose (optional)</li><li>--log (optional)</li></ul></td><td>Replace application source without confirmation, copy missing declared libraries, run npm install, compile models, refresh public assets for an enabled application and recompose. Does not run application installation or uninstallation processes.</td></tr>
<tr><th scope="row"><div><code>voyzu install</code><code>voyzu install audit</code><code>voyzu install @voyzu/audit</code></div></th><td><ul><li>Application identifier (optional)</li><li>--verbose (optional)</li><li>--log (optional)</li></ul></td><td>Install the specified local application, or all enabled applications. <a href="/guides/managing-a-project/installing-applications">Install an application</a>.</td></tr>
<tr><th scope="row"><div><code>voyzu replace-assets</code><code>voyzu replace-assets voyzu-logo</code><code>voyzu replace-assets @voyzu/voyzu-logo</code></div></th><td><ul><li>Application identifier (optional)</li></ul></td><td>Replace published public assets for the specified application, or all enabled applications, without reinstalling. <a href="/guides/static-assets">Static assets</a>.</td></tr>
<tr><th scope="row"><div><code>voyzu uninstall @example/my-app</code><code>voyzu uninstall @example/my-app --purge</code></div></th><td><ul><li>Application identifier (required)</li><li>--purge (optional)</li></ul></td><td>Uninstall an application. Preserve source and data by default; use <code>--purge</code> to remove the application folder and request data removal. <a href="/guides/developing-an-application/uninstall">Uninstall</a>.</td></tr>
<tr><th scope="row"><div><code>voyzu list-apps</code><code>voyzu list-apps --project ./my-project</code></div></th><td><ul><li>--project &lt;folder&gt; (optional)</li></ul></td><td>List local applications and their project and profile registration status.</td></tr>
</tbody>
</table>

### Scripts

<table>
<thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead>
<tbody>
<tr><th scope="row"><div><code>voyzu run-script @example/my-app seed-products</code><code>voyzu run-script @example/my-app seed-products -- --force</code></div></th><td><ul><li>Application identifier (required)</li><li>Script name (required)</li><li>-- &lt;args...&gt; (optional)</li></ul></td><td>Run an application TypeScript script with optional arguments. <a href="/guides/developing-an-application/scripts">Scripts</a>.</td></tr>
<tr><th scope="row"><div><code>voyzu list-scripts @example/my-app</code></div></th><td><ul><li>Application identifier (required)</li></ul></td><td>List available application scripts. <a href="/guides/developing-an-application/scripts">Scripts</a>.</td></tr>
</tbody>
</table>

### Data modelling

<table>
<thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead>
<tbody>
<tr><th scope="row"><div><code>voyzu compile-model ./applications/my-app/data-models</code><code>voyzu compile-model ./applications/my-app/data-models/product.cds</code></div></th><td><ul><li>File or folder (required)</li><li>One of --csnOnly, --sqlOnly, --tsOnly, --typeboxOnly, --flowOnly (optional)</li><li>--sap-compatible (optional)</li></ul></td><td>Generate CSN, SQL, TypeScript, TypeBox and Flow files from Simple CDL models. Does not apply SQL to the database. <a href="/guides/data-models">Data models</a>.</td></tr>
</tbody>
</table>

## Dependency management

See [Managing dependencies](/guides/developing-an-application/dependencies) for dependency management commands.

## Other commands

<table>
<thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead>
<tbody>
<tr><th scope="row"><div><code>voyzu --version</code><code>voyzu -v</code></div></th><td>—</td><td>Display the installed Voyzu CLI version.</td></tr>
</tbody>
</table>

## Local Voyzu development

These commands will not be needed by almost all Voyzu developers. They are intended for developers working on the Voyzu Framework or its two standalone npm packages.

The use case is that both package source repositories exist locally as peer folders to your Voyzu project:

```text
development/
├── voyzu-applications/
├── voyzu-cli/
├── voyzu-simple-cdl-parser/
└── my-project/
```

The other Voyzu Framework libraries can be edited directly in the project's `libraries/` directory.

### Commands

Run these commands from your Voyzu project folder.

<table>
<thead><tr><th scope="col">Example commands</th><th scope="col">Parameters</th><th scope="col">Description</th></tr></thead>
<tbody>
<tr><th scope="row"><div><code>voyzu copy-local-deps</code><code>voyzu copy-local-deps --source ../local-libraries</code></div></th><td><ul><li>--source &lt;folder&gt; (optional)</li></ul></td><td>Build and copy the local packages into the project's existing <code>node_modules</code> without reinstalling dependencies.</td></tr>
<tr><th scope="row"><div><code>voyzu install-local-deps</code><code>voyzu install-local-deps --source ../local-libraries</code></div></th><td><ul><li>--source &lt;folder&gt; (optional)</li></ul></td><td>Build and install the local packages using npm. Use for initial setup or when the packages' dependencies change.</td></tr>
</tbody>
</table>

By default, both commands look for the package folders alongside your Voyzu project. Use `--source` to specify a different parent folder.

### Create a project with the `--local-dir` option

To create a new project using your local Voyzu packages, run:

```bash
voyzu create-project get-started --name my-project --local-dir
```

Both package source folders must already exist alongside the destination project folder. The command installs the local packages instead of their published npm versions. All other dependencies are installed from npm, and the remaining project creation process is unchanged.

### Update the framework with the `--local-dir` option

From your project folder, run:

```bash
voyzu update-framework --local-dir
```

The command uses the sibling `voyzu-applications/` directory instead of downloading the framework from GitHub. The rest of the framework update process is unchanged.

### Add or update an application with the `--local-dir` option

```bash
voyzu add-app widgets --local-dir
voyzu update-app widgets --local-dir
```

Both commands use the sibling `voyzu-applications/` directory instead of downloading application source from GitHub.
