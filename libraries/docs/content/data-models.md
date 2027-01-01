# Data models

Voyzu recommends defining application data structures using data models. The [Simple CDL Parser](https://github.com/chrisjameslennon/voyzu-simple-cdl-parser) is Voyzu's own open-source data modelling tool and comes pre-installed with every standard Voyzu project. It generates TypeScript types, TypeBox validation schemas and database creation SQL from data model definitions.

Defining data models in code provides a version-controlled single source of truth for an application's data structures. Unlike a database schema, a data model can describe both how data is stored and how it is exchanged between systems.

## Application contract

The optional `dataModelsDirectory` property is a string specifying the location of your data models, relative to the application root. It must be declared as a string literal.

```typescript
export default {
  dataModelsDirectory: './data-models',
} satisfies VoyzuApplicationDefinition;
```

By convention, data models are stored in a top-level `data-models` directory within the application.

## Simple CDL

The Simple CDL Parser (`@voyzu/simple-cdl-parser`) is a standalone, open-source library developed by Voyzu and included by default as a dependency of every Voyzu project.

See the [Simple CDL Parser homepage](https://github.com/chrisjameslennon/voyzu-simple-cdl-parser) for information on defining and compiling data models.

## Data Model Visualizer

Data Model Visualizer comes pre-installed with a standard Voyzu project and is available from the developer menu (`<>`).

It allows you to explore individual application data models or the combined project data model, including entities, relationships, field definitions and generated SQL, TypeScript and TypeBox schemas.

See the [Data Model Visualizer application guide](https://voyzu.org/applications/data-model-visualizer).

## Using alternative data access approaches

Like other optional application subcontracts, you are not required to use Simple CDL. You may prefer to interact directly with the database, use stored procedures or use an alternative data modelling library.

Voyzu provides data modelling tools but does not prescribe how applications manage their data. The Runtime is independent of your chosen data access approach.

Simply omit the `dataModelsDirectory` property from your application contract. See also [Data operations](/guides/data-operations).

## Getting started

### 1. Define your data model

The following is a simplified data model based on the Widgets example application.

`applications/widgets/data-models/widgets.cds`

```cds
/** A small widget catalogue. */
entity Widgets {
  /** Unique system-generated widget identifier. */
  @simplecdl.persistence.identity
  key id : Integer not null;

  /** Display name of the widget. */
  @simplecdl.transport.mandatory.onCreateAndUpdate
  @simplecdl.transport.deny.delete
  name : LargeString not null;

  /** Additional information about the widget. */
  description : LargeString;

  /** Unit price of the widget. */
  price : Double;
}
```

### 2. Compile your data model

From your project folder, run:

```bash
npx voyzu compile-model ./applications/widgets/data-models
```

### 3. Review the generated files

The generated files are placed in a `.generated` folder alongside your CDL source files.

```text
data-models/
  widgets.cds
  .generated/
    widgets/
      widgets.sql
      widgets.ts
      widgets.typebox.ts
      widgets.read.ts
      widgets.read.typebox.ts
      widgets.create.ts
      widgets.create.typebox.ts
      widgets.update.ts
      widgets.update.typebox.ts
      widgets.csn.json
      widgets.flow.json
    merged/
      merged.sql
      merged.csn.json
      merged.flow.json
```

| Output | Purpose |
| --- | --- |
| SQL | PostgreSQL tables, views and constraints. |
| TypeScript | Statically typed application data. |
| TypeBox | Runtime validation schemas, including read, create and update contracts. |
| CSN | A structured representation of the data model. |
| Flow JSON | Entities and relationships for visualising the data model. |

The `merged` directory contains the combined SQL, CSN and Flow outputs for all CDL files within the application. TypeScript and TypeBox are generated per source file.

### 4. Use the generated files

Import the generated TypeScript types and TypeBox schemas directly into your application code.

For example, compiling the Widgets data model produces the following TypeBox create schema.

`widgets.create.typebox.ts`

```typescript
import Type from "typebox";

export const ModelSchemas = Type.Module({
  "Widgets": Type.Object({
    "id": Type.Readonly(Type.Integer({
      minimum: -2147483648,
      maximum: 2147483647
    })),
    "name": Type.String({
      minLength: 1,
      pattern: "\\S"
    }),
    "description": Type.Optional(
      Type.Union([Type.String(), Type.Null()])
    ),
    "price": Type.Optional(
      Type.Union([Type.Number(), Type.Null()])
    )
  }, { additionalProperties: false })
});

export const WidgetsSchema = ModelSchemas["Widgets"];
export type Widgets = Type.Static<typeof WidgetsSchema>;
```

*Generated schema shown with descriptions and some constraints omitted for readability.*

To validate an incoming API request to create a widget, import the generated schema:

```typescript
import Type from 'typebox';
import {
  WidgetsSchema
} from '../data-models/.generated/widgets/widgets.create.typebox';

const createSchema = Type.Omit(WidgetsSchema, ['id']);
```

The `id` field is omitted because it is assigned by the database.

Use this schema in your API route definition:

```typescript
request: {
  body: createSchema
}
```

The Runtime automatically validates the incoming request body against this schema before invoking your handler.

Generated TypeBox schemas are used extensively throughout Voyzu applications for data validation. See [Data validation](/guides/data-validation) and the [API contract](/guides/developing-an-application/api).

### 5. Changing a data model

When you change a data model, edit the CDL source file rather than the generated files.

There are two steps to refresh your project:

**Regenerate the artifacts**

```bash
npx voyzu compile-model ./applications/widgets/data-models
```

This regenerates the SQL, TypeScript, TypeBox, CSN and Flow files.

**Recompose the project**

```bash
npx voyzu compose
```

This refreshes the combined project data model, including the project-wide diagram in Data Model Visualizer.

Alternatively, running `npm run dev` composes the project before starting the development server.

Neither command modifies your database. Database schema changes must be applied separately.

## Database installation

When you run `voyzu install`, Voyzu automatically compiles the application's declared data models before calling its `install` method.

The installation context provides access to both the model source directory and the generated output directory.

For example, you can locate the generated SQL using:

```typescript
if (!context.dataModelsDirectory) {
  throw new Error('Compile the data model before installation.');
}

const sqlFile = path.join(
  context.dataModelsDirectory.generatedPath,
  'merged',
  'merged.sql'
);
```

It is up to your application to execute this SQL, manage database migrations and populate any initial data.

Remember that generated SQL is creation SQL, not migration SQL. Installing an application again should preserve existing data.

See [Install](/guides/patterns/install-and-uninstall).

## More information

- [Application contract — `dataModelsDirectory` interface](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/application.ts#L34-L37)
- [Simple CDL Parser — GitHub](https://github.com/chrisjameslennon/voyzu-simple-cdl-parser)
- [Widgets example data model — GitHub](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/data-models/widgets.cds)
