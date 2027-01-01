# Using Voyzu Toolkit

The Voyzu Toolkit (`@voyzu/toolkit`) is a collection of reusable TypeScript utilities that provide common functionality required by web applications. The Voyzu Runtime itself makes extensive use of the Toolkit.

The Toolkit resides in the `libraries/toolkit` directory of every Voyzu project and is available to all applications. There is no need to install it as a separate npm package.

## Toolkit functionality

| Import path | Functionality |
|---|---|
| `@voyzu/toolkit/db` | PostgreSQL database access, connection pooling, transactions and mutation context. |
| `@voyzu/toolkit/validation` | TypeBox schema validation and common validators for dates, email addresses and UUIDs. |
| `@voyzu/toolkit/errors` | Standard application error classes for validation, business rules, database errors and authorization. |
| `@voyzu/toolkit/http` | HTTP request body parsing and standardized success and error responses. |
| `@voyzu/toolkit/http-api` | HTTP API definitions, schema types and cookie utilities. |
| `@voyzu/toolkit/params` | Reusable types and schemas for filtering, sorting, pagination and export requests. |
| `@voyzu/toolkit/export` | CSV generation and export handling. |
| `@voyzu/toolkit/pdf` | Server-side PDF generation from HTML using Chromium. |
| `@voyzu/toolkit/environment` | Runtime environment information, including development, production and Vercel detection. |

## Examples

The Toolkit's import paths are defined in the project's `tsconfig.json`. Import the functions and types you need directly into your application code.

### Generating a PDF

Generate a PDF document from HTML. The Toolkit manages the browser lifecycle and PDF rendering.

```typescript
import { renderHtmlToPdf } from '@voyzu/toolkit/pdf';

const pdf = await renderHtmlToPdf({
  html: '<h1>Widgets Report</h1><p>Report content</p>',
  landscape: true,
});
```

The returned `Uint8Array` can be saved to a file or returned from an HTTP API. See [PDF generation](/guides/pdf-generation) for browser configuration.

### Generating CSV data

Convert an array of records into CSV format, specifying the columns and their headings.

```typescript
import { toCsv } from '@voyzu/toolkit/export';

const csv = toCsv(
  [
    { key: 'code', label: 'Widget Code' },
    { key: 'name', label: 'Widget Name' },
  ],
  [
    { code: 'W001', name: 'Blue Widget' },
    { code: 'W002', name: 'Red Widget' },
  ],
);
```

### Validating data

Use a built-in validator together with a standard application error.

```typescript
import { isEmail } from '@voyzu/toolkit/validation';
import { InputValidationError } from '@voyzu/toolkit/errors';

function validateEmail(email: string) {
  if (!isEmail(email)) {
    throw new InputValidationError('Invalid email address');
  }
}
```

## More information

- [Voyzu Toolkit source code (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/tree/main/libraries/toolkit)
- [Data operations](/guides/data-operations)
- [Data validation](/guides/data-validation)
