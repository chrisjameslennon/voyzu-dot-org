# Voyzu Applications

Voyzu Applications is the backbone of the Voyzu Platform — a rapid application development system built on Node.js.

Full documentation is available on the [voyzu.org](https://voyzu.org) website.

## Quick start

Create a Voyzu project and build your first application.

### Prerequisites

- Node.js 24 or later.
- Git.

PostgreSQL is only required when working with database applications.

### Create a project

Open a terminal in the folder where you want to create your project.

```bash
npm install -g @voyzu/cli
voyzu create-project get-started --name my-project
cd my-project
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The **Get Started** application is available from the main menu. The project also includes several developer tools, accessible from the Developer Tools menu (`<>`) at the top right of the screen.

### Create an application

Stop the development server and run the following commands from the project root:

```bash
voyzu create-app my-app
npm run dev
```

Open your new application from the main menu. Its welcome page provides instructions for making your first changes.

### Try a sample database application

Widgets demonstrates data management, validation, reporting and exports.

Install PostgreSQL and create a database.

When you create a Voyzu project, a `.env` file is created in the project root containing a sample PostgreSQL connection string.

```dotenv
# VOYZU_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/my-project
```

Uncomment the connection string and update it to match your database connection details.

Then run:

```bash
voyzu add-app widgets
```

Installation creates the database table and adds sample data.

## Documentation

- [Developer Guide](https://voyzu.org/guides)
- [UI Reference](https://voyzu.org/implementer-tools/ui-reference)
