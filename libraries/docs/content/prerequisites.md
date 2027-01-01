# Prerequisites

Voyzu development requires Node.js 24 or later (including npm) and Git. Install PostgreSQL if you plan to work with database applications.

## Installation

Select your operating system. Skip any software you already have installed.

<!-- docs:tabs -->

### Windows <!-- docs:tab -->

#### Node.js and Git

From PowerShell using Windows Package Manager (winget):

```powershell
winget install --id OpenJS.NodeJS.LTS --exact
winget install --id Git.Git --exact
```

Open a new terminal after installation.

#### PostgreSQL (optional)

```powershell
winget install --id PostgreSQL.PostgreSQL.16 --exact --interactive
```

Alternatively, use the [PostgreSQL Windows installer](https://www.postgresql.org/download/windows/), which includes pgAdmin for managing databases. Choose a password for the database user during setup.

### macOS <!-- docs:tab -->

#### Node.js and Git

Using [Homebrew](https://brew.sh/):

```bash
brew install node@24 git
```

Add Node.js 24 to your PATH. For the default macOS shell (zsh):

```bash
echo 'export PATH="$(brew --prefix node@24)/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

#### PostgreSQL (optional)

```bash
brew install postgresql@16
brew services start postgresql@16
```

### Linux <!-- docs:tab -->

#### Node.js and Git

On Ubuntu or Debian, install Git and use the [NodeSource repository](https://github.com/nodesource/distributions) for Node.js 24:

```bash
sudo apt update
sudo apt install -y git curl
curl -fsSL https://deb.nodesource.com/setup_24.x -o nodesource_setup.sh
sudo bash nodesource_setup.sh
sudo apt install -y nodejs
```

For other distributions, see the [Node.js installation instructions](https://nodejs.org/en/download) and your distribution's Git package.

#### PostgreSQL (optional)

On Ubuntu or Debian:

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
```

<!-- /docs:tabs -->

## Verify your installation

Open a terminal and check that Node.js, npm and Git are available:

```bash
node --version
npm --version
git --version
```

Node.js must be version 24 or later.

## Prepare a database (optional)

For database applications, ensure PostgreSQL is running. Create a database using pgAdmin or another PostgreSQL client. For example, from a SQL session with permission to create databases:

```sql
CREATE DATABASE "my-project";
```

Use the database name, host, port and credentials of a PostgreSQL user with access to create tables in that database when setting `VOYZU_DATABASE_URL` in your Voyzu project's `.env` file.

Continue with the [Quick start](/guides/developing-an-application/introduction).
