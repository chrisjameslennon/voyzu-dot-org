# Create a project

A Voyzu project is a folder that contains the Voyzu runtime (Next.js host, Voyzu libraries and key files) and one or more applications. This guide shows you how to create a brand new Voyzu project, which comes with some applications pre-installed.

## 1. Install the prerequisites

You will need Node.js 24 or later and Git. See [Prerequisites](/guides/getting-started/prerequisites) for installation instructions.

## 2. Install the Voyzu CLI

```bash
npm install -g @voyzu/cli
```

You only need to do this once on your development machine. The CLI provides commands for creating projects, installing applications and managing your Voyzu development environment.

## 3. Create your project

Open a terminal in the folder where you want your new project to reside.

```bash
voyzu create-project get-started --name my-project
```

Replace `my-project` with your preferred project name. The destination folder must not already exist.

The `get-started` project profile determines which applications are included in your new project.

The command:

- Creates the project folder with the Next.js host, Voyzu libraries and project configuration files.
- Copies the applications specified in the project profile.
- Installs npm dependencies.
- Installs and initializes the applications.
- Composes the project, bringing the individual applications together into a single running system.

There is no need to install npm dependencies or compose the project manually.

## 4. Run your project

```bash
cd my-project
npm run dev
```

Open `http://localhost:3000` in your browser.

Your project includes the Get Started application, development authentication and the following developer tools:

- Developer Guide
- UI Reference
- API Explorer
- Data Model Visualizer
- System Information

The developer tools are accessible from the Developer Tools menu (`<>`) at the top right of the screen.

Development authentication automatically provides a local developer identity, so you do not need to configure authentication to start developing.

## Database configuration

The applications installed as part of the `get-started` profile do not require a database. However, many applications you subsequently install or develop will require PostgreSQL.

An `.env` file is automatically created in your project root containing a sample PostgreSQL connection string.

```dotenv
# PostgreSQL connection
# Uncomment and update to enable database-backed applications.
# VOYZU_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/my-project
```

Before installing a database application:

1. Install PostgreSQL, if not already installed.
2. Create a database for your project.
3. Uncomment and update the connection string to match your database connection details.

The `.env` file should not be committed to source control.

## Project folder structure

Once project creation completes, your target project folder (e.g. "my-project") will look like the below. Only key files and folders are shown, see [Project File Structure](/guides/project-file-structure) for a more detailed breakdown of project and application folders.

```text
my-project/
├── applications/       # Installed applications
├── host/               # Next.js host
├── libraries/          # Voyzu and shared libraries
├── app-data/           # Application-managed file storage
├── .env                # Environment variables
├── package.json        # Project dependencies and scripts
├── package-lock.json   # Dependency lockfile
├── tsconfig.json       # TypeScript configuration
├── theme.css           # Project-wide styling overrides
└── voyzu.project.json  # Active project configuration
```

The `voyzu.project.json` file determines which applications are enabled in your project and which application is responsible for authentication.

## More information

[Create an application](/guides/getting-started/create-an-application)
