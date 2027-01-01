# Publish an application

Because a Voyzu application is a self-contained folder running on the Voyzu Framework, there is no special publishing process needed. Simply commit your Voyzu project to a Git repository and give other developers access, or make your repository public.

There is no need to package your application, publish it to npm or register it with a central application registry.

If your application is open source and you feel it may benefit others, raise an issue in the [voyzu-applications repository](https://github.com/chrisjameslennon/voyzu-applications/issues) describing what it does and how to use it.

## Publishing an application

Your application must follow the [Voyzu Application Contract](/guides/developing-an-application/application-contract).

Ensure that all source files required by your application are committed to the repository.

### Examples

Let's say you have a Gadgets application in your GitHub repository at `https://github.com/example/my-project`.

Another developer with read access to your repository (or any developer if your repository is public) can install your application in their own Voyzu project by running:

```bash
voyzu add-app https://github.com/example/my-project:gadgets
```

If your repository is hosted on a self-hosted Forgejo instance at `https://forgejo.example.org/example/my-project`, they can run:

```bash
voyzu add-app https://forgejo.example.org/example/my-project:gadgets
```

See [Install an application](/guides/managing-a-project/installing-applications) for the standard installation instructions.

## Dependencies

### npm dependencies

Core npm dependencies are supplied by the project's root `package.json`. Declare any core dependencies your application uses as `peerDependencies`, and any other npm dependencies as regular `dependencies` in your application's `package.json`. See [Managing dependencies](/guides/developing-an-application/dependencies).

### Voyzu library dependencies

The core Voyzu Framework libraries are available to all applications and do not need to be declared.

If your application uses additional shared source libraries, declare their folder names in `voyzu.libraries` in your application's `package.json`. For example, an application using a custom library in `libraries/report-formatting/` would declare:

```json
{
  "voyzu": {
    "libraries": ["report-formatting"]
  }
}
```

Commit the library folder in your project's `libraries/` directory. Voyzu copies it into the receiving project's `libraries/` directory if it does not already exist there.

## Repository access

Applications can be distributed through GitHub, Forgejo (an open source Git hosting platform) or any compatible Git repository accessible over HTTP or HTTPS.

The repository does not need to be public, provided the developer installing the application has access to it.

As with any source code repository, ensure you do not commit sensitive information such as database credentials or API keys.

## More information

- [Install an application](/guides/managing-a-project/installing-applications)
- [Publish a project](/guides/managing-a-project/publish-a-project)
- [Commands](/guides/developing-an-application/commands)
