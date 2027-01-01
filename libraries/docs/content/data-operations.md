# Data Operations

Voyzu provides a set of PostgreSQL utilities through `@voyzu/toolkit/db`. These are used extensively throughout Voyzu's applications and are recommended for use in your own applications.

You are not required to use these utilities. You are free to choose your own approach to database access.

## Recommended patterns

Voyzu recommends separating business logic from database access within each application module:

- **Service (`.service.ts`)** — business logic, validation, operation policies and transaction management.
- **Repository (`.repo.ts`)** — database access, including all SQL statements.
- **Mapper (`.mapper.ts`)** — conversion between database records and application DTOs.

API handlers and server-rendered pages should call service functions rather than access the database directly. This allows the same business logic to be reused by internal APIs, external APIs, pages and scripts.

See the [Widgets application](https://github.com/chrisjameslennon/voyzu-applications/tree/main/applications/widgets) for a working example, and the [Data validation](/guides/data-validation) guide for recommended validation patterns.

## Database access

The Voyzu Toolkit uses the `pg` PostgreSQL library and manages connection pooling and database error handling.

The connection string is obtained from the `VOYZU_DATABASE_URL` environment variable, typically defined in your project's `.env` file.

To obtain a database executor:

```typescript
import { getDb } from '@voyzu/toolkit/db';

const db = getDb();
```

The database executor provides three methods:

| Method | Purpose |
|---|---|
| `query(sql, params)` | Execute a read operation. |
| `mutate(sql, params)` | Execute an insert, update or delete within a transaction. |
| `transaction(callback)` | Execute multiple database operations within a single transaction. |

### Reading and writing data

The following simplified example is based on the Widgets repository.

`widget.repo.ts`

```typescript
import type { DbExecutor } from '@voyzu/toolkit/db';

export class WidgetRepo {
  constructor(private readonly db: DbExecutor) {}

  // Create a widget
  async insert(code: string, name: string, price: number) {
    const { rows } = await this.db.mutate(
      `INSERT INTO "Widgets" (code, name, price)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [code, name, price],
    );

    return rows[0];
  }

  // Read a widget
  async get(code: string) {
    const { rows } = await this.db.query(
      'SELECT * FROM "Widgets" WHERE code = $1',
      [code],
    );

    return rows[0] ?? null;
  }

  // Patch a widget's name
  async patch(code: string, name: string) {
    const { rows } = await this.db.mutate(
      `UPDATE "Widgets"
       SET name = $2
       WHERE code = $1
       RETURNING *`,
      [code, name],
    );

    return rows[0] ?? null;
  }

  // Delete one or more widgets
  async delete(codes: string[]) {
    await this.db.mutate(
      'DELETE FROM "Widgets" WHERE code = ANY($1::text[])',
      [codes],
    );
  }
}
```

Always use parameterized SQL rather than inserting user-supplied values directly into SQL statements.

## Transactions

Use `transaction()` when multiple database operations must succeed or fail together. The Toolkit automatically commits the transaction on success and rolls it back if an error is thrown.

Transactions should generally be managed by the service, not the repository.

For example, the Widgets application uses a transaction when deleting multiple widgets:

`widget.service.ts`

```typescript
import { getDb } from '@voyzu/toolkit/db';

export async function batchDeleteWidgets(
  codes: string[],
): Promise<void> {
  const normalized = validateCodes(codes);

  await getDb().transaction(async (client) => {
    const repo = new WidgetRepo(client);

    // Retrieve and lock the records.
    const rows = await requireRows(repo, normalized);

    // Check that each widget can be deleted.
    rows.forEach(row => throwIfBlocked(Delete(row)));

    // Delete the records.
    await repo.delete(normalized);
  });
}
```

All operations use the same database connection and transaction. If any widget cannot be deleted, none are deleted.

A call to `mutate()` outside an existing transaction automatically creates a transaction. Within an existing transaction, it participates in that transaction. Nested calls to `transaction()` also participate in the existing transaction.

## Audit

If you have the [Audit application](https://voyzu.org/applications/audit) installed, database changes to tables with audit triggers are automatically recorded.

The Voyzu Runtime automatically populates the application name, actor type and authenticated user details. No additional code is required when using the Toolkit's `mutate()` and `transaction()` methods within Runtime-managed operations.

The actor type is determined by how the operation was initiated:

| Operation | Actor type |
|---|---|
| Internal API | `APP` |
| External API | `API` |
| Application script | `SYSTEM` |
| Application installation | `SYSTEM` |
| Application uninstallation | `SYSTEM` |

All audit records created within the same context-enabled transaction share a system-generated mutation ID.

Mutation context is populated regardless of whether the Audit application is installed. The Toolkit uses PostgreSQL's `set_config()` function to set transaction-local variables containing the application name, actor type, user details and mutation ID. If the Audit application is not installed, these variables are simply unused.

### Advanced

Use `withMutationContext()` from `@voyzu/toolkit/db` to override individual mutation context values or suppress the population of PostgreSQL transaction-local variables entirely.

Context overrides must be made before starting a transaction. Suppressing context population does not disable installed audit triggers.

If your application uses its own PostgreSQL connections rather than the Toolkit, it is responsible for populating its own mutation context.

## More information

- [Data validation](/guides/data-validation)
- [Voyzu Toolkit database source code](https://github.com/chrisjameslennon/voyzu-applications/tree/main/libraries/toolkit/src/db)
- [Widgets service](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/modules/widgets/server/lib/widget.service.ts)
- [Widgets repository](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/modules/widgets/server/db/widget.repo.ts)
- [Audit application](https://voyzu.org/applications/audit)
