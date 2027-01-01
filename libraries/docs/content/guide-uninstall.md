# Uninstall

The `uninstall` contract allows an application to perform application-specific cleanup when it is uninstalled from a Voyzu project. Typically, this involves removing database tables and application-owned data when explicitly requested.

The contract is optional. Applications that do not require any additional cleanup should omit it.

## Application contract

The `uninstall` property is a function that receives an `ApplicationUninstallContext` object.

```typescript
import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';

export default {
  uninstall: context =>
    import('./install/uninstall').then(module => module.uninstall(context)),
} satisfies VoyzuApplicationDefinition;
```

By convention, uninstallation code is stored in a separate `uninstall.ts` file alongside installation code in the application's top-level `install` directory.

Use a lazy import so that uninstallation code is not loaded during normal application composition.

## When uninstallation is invoked

The application uninstallation process is invoked by the following Voyzu commands:

| Command | When uninstallation occurs |
| --- | --- |
| `voyzu uninstall <application>` | When removing an application from a project while preserving its data. |
| `voyzu uninstall <application> --purge` | When removing an application from a project and removing its source folder and explicitly requesting removal of its data. |

Omitting an application from a project profile does not invoke the uninstallation process.

## Uninstallation process

When uninstalling an application, Voyzu performs the following operations:

| Step | Operation |
| --- | --- |
| 1 | Validate that the application can be uninstalled. |
| 2 | Execute the application's `uninstall` function, if declared. |
| 3 | Remove the application from the project configuration (`voyzu.project.json`). |
| 4 | Remove the application's published static assets. |
| 5 | Compose the project. |
| 6 | Remove the application folder if `--purge` is specified. |

The developer is responsible for implementing step 2 only.

Voyzu will prevent uninstallation if the application:

- Is the project's selected authenticating application.
- Is the project's selected UI Surface provider.

Standard uninstallation preserves the application folder and npm dependencies.

## Uninstallation context

The Runtime passes the following context to the uninstallation function.

| Property | Type | Description |
| --- | --- | --- |
| `projectRoot` | `string` | Absolute path to the Voyzu project directory. |
| `applicationRoot` | `string` | Absolute path to the application directory. |
| `name` | `string` | Application package name, e.g. `@voyzu/widgets`. |
| `purge` | `boolean` (optional) | Indicates whether the user has explicitly requested removal of application data. Defaults to `false`. |

## Purging application data

By default, uninstalling an application should preserve its data, allowing the application to be reinstalled at a later date.

The `purge` property distinguishes between the two types of uninstallation.

| Data or resource | Standard uninstall | Uninstall with `--purge` |
| --- | --- | --- |
| Project registration | Removed | Removed |
| Published static assets | Removed | Removed |
| Application database tables and data | Preserved | Removed by the application's uninstall function |
| Application folder | Preserved | Removed |

If `--purge` is specified and the application does not declare an `uninstall` function, Voyzu rejects the request.

## Database cleanup

The following simplified example, based on the Widgets application, removes the database table only when `purge` is `true`.

`applications/widgets/install/uninstall.ts`

```typescript
import pg from 'pg';
import type {
  ApplicationUninstallContext
} from '@voyzu/runtime/contracts/application';

export async function uninstall(context: ApplicationUninstallContext) {
  // Preserve application data during a normal uninstall.
  if (!context.purge) return;

  if (!process.env.VOYZU_DATABASE_URL) {
    throw new Error('VOYZU_DATABASE_URL is required.');
  }

  const client = new pg.Client({
    connectionString: process.env.VOYZU_DATABASE_URL
  });

  await client.connect();

  try {
    await client.query('BEGIN');

    // Remove the database table and all its data.
    // IF EXISTS makes repeated cleanup safe.
    await client.query('DROP TABLE IF EXISTS "Widgets"');

    await client.query('COMMIT');
  } catch (error) {
    // Roll back database changes and report the failure.
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}
```

Your application is responsible for removing its own database structures and data. Voyzu does not generate or execute database removal SQL from CDL data models.

Never remove database structures or data belonging to other applications.

## Idempotency

Like installation, your uninstallation function should be **idempotent**.

The application should be able to safely repeat cleanup operations, including when a previous uninstallation has partially completed.

For example, use `DROP TABLE IF EXISTS` rather than `DROP TABLE` when removing database tables.

Use database transactions where appropriate.

## Running and testing your uninstallation

To uninstall your application while preserving its data, run the following from the project directory:

```bash
npx voyzu uninstall @voyzu/widgets
```

To uninstall your application, remove its folder and explicitly request removal of its data:

```bash
npx voyzu uninstall @voyzu/widgets --purge
```

During development, test both types of uninstallation. In particular, verify that application data remains available after a standard uninstall followed by a reinstall.

## Uninstallation failures

If any stage of uninstallation fails, Voyzu reports the error and stops. If the failure occurs before composition, project composition does not proceed.

Voyzu does not automatically roll back database or filesystem changes made during uninstallation. Your uninstallation function should propagate errors and manage database transactions where appropriate.

After correcting the cause of the failure, rerun the uninstallation command.

## More information

- [Application contract — `uninstall` interface](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/application.ts)
- [Widgets uninstallation example — GitHub](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/install/uninstall.ts)
- [Install](/guides/patterns/install-and-uninstall)
