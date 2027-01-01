# Scripts

The `scripts` contract allows developers to write TypeScript scripts and execute them from the command line using `voyzu run-script`.

Scripts are useful for generating sample data, performing data maintenance, running one-off migrations and other application-specific operational tasks.

The contract is optional.

## Application contract

The `scripts` property is a string specifying the location of your scripts, relative to the application root.

```typescript
import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';

export default {
  scripts: './scripts',
} satisfies VoyzuApplicationDefinition;
```

By convention, scripts are stored in a top-level `scripts` directory within the application.

## Writing a script

Each script is a TypeScript file that exports a single function named `run`, conforming to the `ApplicationScript` interface.

The function can be synchronous or asynchronous and receives an `ApplicationScriptContext` object.

The following script from the Widgets application generates sample widgets on demand. It accepts two optional parameters: `numberOfWidgets` (default: 100) and `colour` (default: blue).

`applications/widgets/scripts/createWidgets.ts`

```typescript
import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import type { ApplicationScript } from '@voyzu/runtime/contracts/scripts';
import { getPool, withMutationContext } from '@voyzu/toolkit/db';
import { InputValidationError } from '@voyzu/toolkit/errors';
import { batchCreateWidgets } from '../modules/widgets/server/lib/widget.service';

export const run: ApplicationScript['run'] = async (context) => {
  // Read parameters, defaulting to 100 blue widgets.
  const { values } = parseArgs({
    args: context.args,
    options: {
      numberOfWidgets: { type: 'string' },
      colour: { type: 'string' },
    },
  });

  const numberOfWidgets = Number(values.numberOfWidgets ?? '100');
  const colour = values.colour ?? 'blue';

  if (!Number.isSafeInteger(numberOfWidgets) || numberOfWidgets < 1) {
    throw new InputValidationError('numberOfWidgets must be a positive integer.');
  }
  if (!colour.trim() || colour.length > 255) {
    throw new InputValidationError('colour must contain between 1 and 255 characters.');
  }

  // Generate sample widgets with unique business codes.
  const widgets = Array.from({ length: numberOfWidgets }, (_, i) => ({
    code: `SAMPLE_${randomUUID().toUpperCase()}`,
    name: `Sample widget ${i + 1}`,
    colour,
    price: 10,
  }));

  try {
    // Reuse the application's existing business logic.
    await withMutationContext({
      appName: context.name,
      actorType: 'SYSTEM',
    }, () => batchCreateWidgets(widgets));

    console.log(`Created ${numberOfWidgets} ${colour} sample widgets.`);
  } finally {
    await getPool().end();
  }
};
```

Scripts can import and reuse existing application services, database repositories and validation functions in the same way as other application code.

## Executing a script

From the project directory, run:

```bash
npx voyzu run-script @voyzu/widgets createWidgets
```

This creates 100 blue sample widgets. The script name is the filename without the `.ts` extension.

To list the available scripts for an application:

```bash
npx voyzu list-scripts @voyzu/widgets
```

## Passing parameters

Parameters are passed to a script after the double-hyphen separator (`--`).

```bash
voyzu run-script @voyzu/widgets createWidgets -- --numberOfWidgets 20 --colour red
```

When using npm to execute Voyzu, use two separate `--` separators: one to stop npm from parsing the remaining arguments and one to separate the script parameters from the Voyzu command.

```bash
npm exec -- voyzu run-script @voyzu/widgets createWidgets -- --numberOfWidgets 20 --colour red
```

The equivalent explicit `npx` form is:

```bash
npx -- voyzu run-script @voyzu/widgets createWidgets -- --numberOfWidgets 20 --colour red
```

The additional separator is an npm requirement, not a Voyzu requirement. See the [npm documentation on npx and npm exec argument parsing](https://docs.npmjs.com/commands/npx/#npx-vs-npm-exec).

The Runtime passes the script parameters as an array of strings in `context.args`:

```typescript
["--numberOfWidgets", "20", "--colour", "red"]
```

Your script is responsible for parsing and validating its parameters. The example uses Node.js's built-in `parseArgs` function.

## Script context

The Runtime passes the following context to the `run` function.

| Property | Type | Description |
| --- | --- | --- |
| `projectRoot` | `string` | Absolute path to the Voyzu project directory. |
| `applicationRoot` | `string` | Absolute path to the application directory. |
| `name` | `string` | Application package name, e.g. `@voyzu/widgets`. |
| `scriptName` | `string` | Name of the script being executed, without the `.ts` extension. |
| `args` | `string[]` | Command-line parameters supplied to the script. |

## How it works

Voyzu uses [tsx](https://tsx.is/), a standard project dependency, to execute TypeScript directly in Node.js without a separate compilation step.

When running a script, Voyzu:

1. Resolves the application and the requested script.
2. Loads the project's environment variables.
3. Sets the working directory to the application root.
4. Loads the TypeScript script using `tsx`.
5. Validates and executes the `run` function, awaiting its completion.

Scripts can use the project's installed npm dependencies and TypeScript path aliases.

If a script throws an error, Voyzu reports the failure and exits with a non-zero exit code.

## Scripts and installation

Scripts are executed on demand. They are not automatically executed during application installation or project composition.

Required seed data, such as reference data needed for the application to operate, should be populated by the application's [install](/guides/patterns/install-and-uninstall) function. Sample data used for development or testing is a good use case for scripts.

## More information

- [Application contract — `scripts` property](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/application.ts)
- [ApplicationScript interface](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/contracts/scripts.ts)
- [Widgets createWidgets script — GitHub](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/scripts/createWidgets.ts)
- [tsx](https://tsx.is/)
