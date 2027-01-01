# Project Profiles

Project profiles provide a way to work with multiple Voyzu projects, each with its own set of applications, within the one project folder.

Profiles are an advanced feature. Most developers will not need to use them and can manage their project directly through `voyzu.project.json`.

## Creating profiles

1. Create a `profiles` directory in your project root.
2. Copy `voyzu.project.json` into this directory, give it a meaningful name and remove the `voyzu` property from the profile.
3. Modify each profile to include the applications and project configuration you require.

For example:

```text
my-project/
├── applications/
├── profiles/
│   ├── cms.json
│   └── website.json
└── voyzu.project.json
```

## Selecting a profile

To select a profile and compose your project, run:

```bash
voyzu compose cms
```

Voyzu replaces the active project configuration with the selected profile, preserving the `voyzu` section of `voyzu.project.json`, and composes the project. The active project configuration must already exist.

Subsequent calls to `voyzu compose`, `npm run dev` and `npm run build` use the active project configuration.

## Managing applications and configuration

When using profiles, your profile files are the source of truth for profile-specific project configuration. The `voyzu` section, including `frameworkLibraries`, is shared by all profiles and remains in `voyzu.project.json`.

Changes to profile-specific configuration made directly to `voyzu.project.json` will be lost the next time you compose a named profile.

For example, when adding an application:

1. Compose the profile to which you want to add the application.
2. Run `voyzu add-app` as you normally would.
3. Copy the new application entry from `voyzu.project.json` into the profile.

Similarly, when changing project configuration, such as the logo, make the change in the profile and compose it again.

## What profiles do not do

Profiles allow you to work with different application configurations, but they do not provide separate or isolated project environments.

All profiles share:

- The Voyzu framework.
- Application source code.
- npm dependencies.
- Styling overrides in `theme.css`.
- Environment variables and database connections.
- Application-managed file storage in `app-data/`.

Switching profiles does not install or uninstall applications, modify database schemas or remove application data.

If you require different themes, databases or independently maintained application source code, you will need to create a separate Voyzu project.

## More information

- [Create a project](/guides/getting-started/create-a-project)
- [Commands](/guides/developing-an-application/commands)
