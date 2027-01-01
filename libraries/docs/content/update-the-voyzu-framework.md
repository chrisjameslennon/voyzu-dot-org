# Update the Voyzu Framework

The Voyzu Framework consists of the Next.js Host, the core Voyzu libraries and supporting project configuration files. You can update the framework to the latest version without replacing your applications or application data.

Voyzu is distributed as source code, and you are free to modify the framework itself, however if you do this, you risk having your changes overwritten by framework updates. For this reason, we recommend avoiding direct modifications to framework files and using the Voyzu platform's many customization points to deliver the functionality you need.

## Updating the framework

From your project folder, run:

```bash
voyzu update-framework
```

The command downloads the latest Voyzu Framework from GitHub and:

1. Replaces the framework-owned files.
2. Updates framework dependency requirements, npm scripts and TypeScript import aliases.
3. Runs `npm install`.
4. Refreshes application public assets.
5. Composes your project.

If you use project profiles, you only need to run this command once, as all profiles share the same framework.

## What gets updated

| File or directory | Behaviour |
|---|---|
| `host/` | Replaced, preserving existing public assets; assets of enabled applications are refreshed. |
| `libraries/runtime/` | Replaced. |
| `libraries/toolkit/` | Replaced. |
| `libraries/components/` | Replaced. |
| `libraries/style/` | Replaced. |
| `libraries/layout/` | Replaced. |
| `libraries/ui-surface/` | Replaced. |
| `package.json` | Framework dependencies and scripts updated, retaining developer additions. |
| `voyzu.project.json` | The `voyzu.frameworkLibraries` list is updated; other project configuration is preserved. |
| `package-lock.json` | Updated by npm. |
| `tsconfig.json` | Framework import aliases updated, retaining developer additions. |
| `.generated/` | Regenerated through composition. |

Framework directories are replaced rather than simply overwritten to ensure obsolete framework files are removed.

## What does not get updated

| File or directory | Contents |
|---|---|
| `applications/` | Installed applications and their source code. |
| Non-framework libraries | Developer-owned and shared application libraries. |
| `profiles/` | Project profiles, if present. |
| `theme.css` | Project styling overrides. Created with default content if missing. |
| `.env` | Environment variables. |
| `app-data/` | Application-managed files. |

The update process does not run application install hooks, perform database migrations or modify database content.

## Source control

It is strongly recommended that you commit your project to Git before updating the Voyzu Framework.

If the project root does not contain `.git`, you will be prompted to confirm the update before proceeding.

After updating, use your source control tools to review the changes, restore any intentional framework customizations if necessary, and test your project before committing.

The update command does not commit any changes to Git.

## More information

- [Voyzu Framework source code](https://github.com/chrisjameslennon/voyzu-applications)
- [Project File Structure](/guides/project-file-structure)
- [Styling](/guides/developing-an-application/styling)
- [Commands](/guides/developing-an-application/commands)
