# Publish a project

You can publish an entire Voyzu project, including its framework, applications, styling and project configuration, by committing it to a Git repository and giving other developers access.

No additional publishing steps are required.

## Examples

Let's say you have a Voyzu project in your GitHub repository at `https://github.com/example/my-project`.

Another developer with read access to your repository (or any developer if your repository is public) can create their own project from yours by running:

```bash
voyzu create-project https://github.com/example/my-project --name my-project
```

If your repository is hosted on a self-hosted Forgejo instance at `https://forgejo.example.org/example/my-project`, they can run:

```bash
voyzu create-project https://forgejo.example.org/example/my-project --name my-project
```

The new project is independent of the source repository and has its own application source code, framework and project configuration. See [Create a project](/guides/getting-started/create-a-project) for the standard project creation instructions.

Voyzu uses the source repository's `voyzu.project.json` to determine which applications are included and reads the core library folder names from `voyzu.frameworkLibraries`. Additional libraries declared by the selected applications are also copied.

## Project profiles

You can use project profiles to publish different combinations of applications from the same repository.

If your repository contains project profiles, the developer creating a project from your repository must specify which profile to use. For example:

```bash
voyzu create-project https://forgejo.example.org/example/my-project:website --name my-project
```

See [Project profiles](/guides/project-profiles).

## Repository access

Projects can be distributed through GitHub, Forgejo (an open source Git hosting platform) or any compatible Git repository accessible over HTTP or HTTPS.

The repository does not need to be public, provided the developer creating the project has access to it.

As with any source code repository, ensure you do not commit sensitive information such as database credentials or API keys.

## More information

- [Create a project](/guides/getting-started/create-a-project)
- [Publish an application](/guides/managing-a-project/publish-an-application)
- [Commands](/guides/developing-an-application/commands)
