# Install

The `install` contract allows an application to perform application-specific setup when it is installed into a Voyzu project. Typically, this involves creating database tables, applying migrations and populating initial data.

The contract is optional. Applications that do not require any additional setup should omit it.

## Application contract

The `install` property is a function that receives an `ApplicationInstallContext` object.

```typescript
import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';

export default {
  install: context =>
    import('./install/install').then(module => module.install(context)),
} satisfies VoyzuApplicationDefinition;
```

By convention, installation code and associated files are stored in a top-level `install` directory within the application.

Use a lazy import so that installation code is not loaded during normal application composition.

## When installation is invoked

The application installation process is invoked by the following Voyzu commands:

| Command | When installation occurs |
| --- | --- |
| `voyzu add-app <application>` | When adding an application to an existing project. |
| `voyzu install <application>` | When installing or reinstalling a specific application. |
| `voyzu install` | When installing all enabled applications in a project. |
| `voyzu create-project` | For each application included in the selected project profile. |
| `voyzu create-app` | For the template application. |

Neither `npm install` nor `voyzu compose` invokes the application installation process.

## Installation process

When installing an application, Voyzu performs the following operations:

| Step | Operation |
| --- | --- |
| 1 | Register the application in the project configuration (`voyzu.project.json`). |
| 2 | Install npm dependencies. |
| 3 | Validate the application contract and compile any declared data models. |
| 4 | Publish the application's declared static assets. |
| 5 | Execute the application's `install` function, if declared. |
| 6 | Compose the project. |

The developer is responsible for implementing step 5 only.

See also [Data models](/guides/data-models) and [Static assets](/guides/static-assets).

## Installation context

The Runtime passes the following context to the installation function.

| Property | Type | Description |
| --- | --- | --- |
| `projectRoot` | `string` | Absolute path to the Voyzu project directory. |
| `applicationRoot` | `string` | Absolute path to the application directory. |
| `name` | `string` | Application package name, e.g. `@voyzu/widgets`. |
| `dataModelsDirectory` | `object` (optional) | Resolved paths to the application's data models. |
| `dataModelsDirectory.sourcePath` | `string` | Absolute path to the CDL source directory. |
| `dataModelsDirectory.generatedPath` | `string` | Absolute path to the generated model artifacts. |

`dataModelsDirectory` is supplied only if the application declares a data model directory.

## Database setup

If your application uses Simple CDL, the Voyzu runtime system ensures that the generated SQL is available before your installation function is called.

The following simplified example, based on the Widgets application, creates the database table if it does not already exist and then populates initial data.

`applications/widgets/install/install.ts`

```typescript
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import type {
  ApplicationInstallContext
} from '@voyzu/runtime/contracts/application';

export async function install(context: ApplicationInstallContext) {
  if (!context.dataModelsDirectory) {
    throw new Error('Widgets data model is required.');
  }

  // Read the table creation SQL generated from the application's CDL source.
  const sql = await readFile(
    path.join(
      context.dataModelsDirectory.generatedPath,
      'merged',
      'merged.sql'
    ),
    'utf8'
  );

  const client = new pg.Client({
    connectionString: process.env.VOYZU_DATABASE_URL
  });

  await client.connect();

  try {
    await client.query('BEGIN');

    // Check whether the Widgets table already exists.
    const { rows } = await client.query(
      'SELECT to_regclass($1) AS relation',
      ['"Widgets"']
    );

    // On first installation, execute the generated CDL SQL to create the table.
    // On reinstall, preserve the existing table and its data.
    if (!rows[0].relation) {
      await client.query(sql);
    }

    // Read the application-owned, idempotent seed SQL.
    const seedSql = await readFile(
      path.join(context.applicationRoot, 'install', 'seed-widgets.sql'),
      'utf8'
    );

    await client.query(seedSql);

    await client.query('COMMIT');
  } catch (error) {
    // Roll back database changes and let Voyzu report the installation failure.
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}
```

This example uses generated SQL to create the initial database structure. Subsequent changes to an existing database structure should be applied through migrations.

## Database connectivity

If Voyzu finds any `.sql` files within the application's `install` directory, including its subdirectories, it requires the `VOYZU_DATABASE_URL` environment variable to be configured.

Voyzu checks this before proceeding with installation.

## Idempotency

Your installation function must be **idempotent**. Developers and implementers should be able to install an application repeatedly without losing existing data or creating duplicate records.

For example, when populating initial data, use SQL such as:

```sql
INSERT INTO "Widgets" ("code", "name", "price")
VALUES ('W001', 'Standard widget', 19.95)
ON CONFLICT ("code") DO NOTHING;
```

The installation function should:

- Create database structures only when required.
- Apply outstanding database migrations.
- Populate required initial data without duplicating or overwriting existing records.
- Preserve existing application data and configuration.

Use database transactions where appropriate.

## Running and testing your installation

To install or reinstall your application, run the following from the project directory:

```bash
npx voyzu install @voyzu/widgets
```

To install all enabled applications:

```bash
npx voyzu install
```

During development, test your installation against both an empty database and an existing database containing application data.

Neither `npm install` nor `voyzu compose` invokes the application's installation function.

## Installation failures

If any stage of installation fails, Voyzu reports the error and stops. Project composition does not proceed.

Voyzu does not automatically roll back database or filesystem changes made during installation. Your installation function should propagate errors and manage database transactions where appropriate.

After correcting the cause of the failure, rerun the installation command.

## More information

- [Application contract — `install` interface](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/application.ts)
- [Widgets installation example — GitHub](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/install/install.ts)
