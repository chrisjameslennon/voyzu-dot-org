# Install an application

Applications can be added to a Voyzu project from any Git repository containing a Voyzu application.

## Adding an application

From your project folder, run:

```bash
voyzu add-app widgets
```

The Voyzu applications repository is the default repository used by the Voyzu CLI. The above command is shorthand for:

```bash
voyzu add-app https://github.com/chrisjameslennon/voyzu-applications:widgets
```

You can install applications from other repositories by specifying the repository URL followed by a colon and the application name.

The repository does not need to be hosted on GitHub. Any compatible Git repository accessible over HTTP or HTTPS can be used, including GitLab, Bitbucket and self-hosted Git services.

For example:

```bash
voyzu add-app https://github.com/example/my-applications:gadgets

voyzu add-app https://gitlab.com/example/my-applications:gadgets

voyzu add-app https://git.example.com/team/applications:gadgets
```

The application can be identified by its folder name or its package name.

## What happens when you add an application

| Step | Description |
|---|---|
| Fetch | Copy the application into your project's `applications/` directory, along with its declared shared libraries. |
| Register | Add the application to `voyzu.project.json`. |
| Dependencies | Install the required npm dependencies. |
| Data models | Compile any declared Simple CDL data models. |
| Public assets | Publish the application's public assets to `host/public/`. |
| Install | Execute the application's `install` method, if declared. |
| Compose | Integrate the application into your project, including its routes and navigation. |

If the application requires a database, ensure your database connection is configured before adding it.

## Fetching and installing separately

Adding an application can also be performed in two steps.

First, fetch the application:

```bash
voyzu fetch-app widgets
```

This copies the application and its declared shared libraries into your project, without registering or installing the application.

You can then review or modify the application source code before installing it:

```bash
voyzu install widgets
```

## Installing an existing application

If an application is already present in your project's `applications/` directory, there is no need to fetch it again. Simply run:

```bash
voyzu install widgets
```

To run the installation process for all enabled applications in your project:

```bash
voyzu install
```

Application installation processes should be safe to run multiple times.

## More information

- [Voyzu applications repository](https://github.com/chrisjameslennon/voyzu-applications)
- [Install contract](/guides/patterns/install-and-uninstall)
- [Project Profiles](/guides/project-profiles)
- [Commands](/guides/developing-an-application/commands)
