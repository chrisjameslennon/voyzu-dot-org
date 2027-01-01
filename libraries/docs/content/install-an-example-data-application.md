# Install an example data application

Widgets is an example Voyzu application demonstrating how to work with persistent data, implement business rules, build user interfaces and expose HTTP APIs.

## 1. Configure your database connection

Widgets requires a PostgreSQL database. If you have not already installed PostgreSQL, see [Prerequisites](/guides/getting-started/prerequisites).

Create a database and open the `.env` file in your project root.

Uncomment and update the sample connection string to match your database connection details.

```dotenv
VOYZU_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/my-project
```

## 2. Install Widgets

Stop the development server if it is running. From your project root, run:

```bash
voyzu add-app widgets
```

The command:

- Downloads the Widgets application into your project's `applications` folder.
- Registers the application in `voyzu.project.json`.
- Compiles the application's data model.
- Creates the Widgets database table and populates it with sample data.
- Composes the project.

## 3. Run the application

```bash
npm run dev
```

Select **Widgets** from the main menu.

Try creating and editing widgets, searching and filtering records, exporting data and generating reports.

Widgets also demonstrates business rules. For example, an active widget must have a positive price, and a widget must be deactivated before it can be deleted.

## 4. Explore the application

Open the Developer Tools menu (`<>`) at the top right of the screen.

- **Data Model Visualizer:** Explore the Widgets data model.
- **API Explorer:** Explore the external HTTP APIs exposed by Widgets.
- **UI Reference:** Explore the UI components available for developing your own applications.

The Widgets source code is located in `applications/widgets`. Its data model is defined in `data-models/widgets.cds`.

You can use Widgets as a working reference when developing your own database applications.

## 5. Uninstall the application

When you no longer need Widgets, run:

```bash
voyzu uninstall @voyzu/widgets
```

This uninstalls the application but preserves its database data.

To also delete the Widgets application folder, database table and its data, use:

```bash
voyzu uninstall @voyzu/widgets --purge
```

## More information

[Data models](/guides/data-models)
