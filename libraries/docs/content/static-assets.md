# Static assets

Applications can provide static assets such as images, fonts and downloadable documents.

Voyzu leverages the [Next.js public folder](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder) to serve these files. Within a Voyzu project, this directory is located at `host/public`. Files within this directory are accessible relative to the website's root URL.

## Application contract

The optional `publicAssets` property is a string specifying the location of your public assets, relative to the application root.

```typescript
export default {
  publicAssets: './public-assets',
} satisfies VoyzuApplicationDefinition;
```

By convention, public assets are stored in a top-level `public-assets` directory within the application.

## Installation

During application installation, Voyzu copies the contents of the declared directory into the Next.js public folder, using the application's package name as the destination directory.

```text
host/public/<package-name>/
```

Any subdirectories are preserved.

An application does not need to declare an `install` function to publish static assets. This is handled automatically by the Voyzu installation framework.

## Example

The Voyzu Logo application (`@voyzu/voyzu-logo`) is a simple example of an application that provides only static assets.

Its source file is located at:

```text
applications/voyzu-logo/public-assets/voyzu_logo.svg
```

When the application is installed, the file is copied to:

```text
host/public/@voyzu/voyzu-logo/voyzu_logo.svg
```

The image is now publicly available at the following URL path:

```text
/@voyzu/voyzu-logo/voyzu_logo.svg
```

For example, when running your project locally:

```text
http://localhost:3000/@voyzu/voyzu-logo/voyzu_logo.svg
```

## Changing static assets

After adding, changing or removing static assets, reinstall the application:

```bash
npx voyzu install @voyzu/voyzu-logo
```

Reinstallation replaces the application's entire published asset directory, ensuring that removed source files do not remain publicly available.

Running `voyzu compose` does not publish static assets.

## Uninstallation

When an application is uninstalled, Voyzu removes its published assets from the Next.js public folder, regardless of whether the `--purge` option is specified.

The original files within the application's source directory are preserved.

## Public access

Static assets are publicly accessible without authentication.

**Do not place sensitive information, credentials or private documents in your application's public assets directory.**

## More information

- [Application contract — `publicAssets` property](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/application.ts)
- [Voyzu Logo application — GitHub](https://github.com/chrisjameslennon/voyzu-applications/tree/main/applications/voyzu-logo)
- [Next.js public folder](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder)
