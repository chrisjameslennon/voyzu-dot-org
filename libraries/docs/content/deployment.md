# Deploy a project

The Voyzu platform uses Next.js as its web server. You can deploy a Voyzu project to hosting services that support Next.js, or host it on your own server.

Before deploying your project, it is recommended that you build and test it locally in production mode. See [Run in production](/guides/run-in-production).

## Deploying to Vercel

Vercel, the company behind Next.js, provides a managed hosting service with built-in support for Next.js applications.

### 1. Publish your project

Commit your Voyzu project to a Git repository, such as GitHub.

Ensure that your `voyzu.project.json` is committed and contains the applications and configuration you intend to run in production.

### 2. Create a Vercel project

Create a project in Vercel and connect it to your Git repository.

Configure the following build settings:

| Setting | Value |
|---|---|
| Framework Preset | Next.js |
| Root Directory | `host` |
| Include files outside the root directory | Enabled |
| Node.js Version | 24.x |
| Install Command | `cd .. && npm install` |
| Build Command | `cd .. && npx voyzu replace-assets && npm run build` |
| Output Directory | Default |

Although the Next.js application lives in `host/`, Vercel needs access to the entire Voyzu project during the build process. Vercel supports this through its monorepo build configuration.

The build command publishes application public assets, composes the project and creates the production build.

### 3. Configure environment variables

Add your application's production environment variables through the Vercel dashboard.

For example, if your applications require a PostgreSQL database, configure `VOYZU_DATABASE_URL` with your production database connection string.

Any required database installation or migration processes should be performed separately from the Vercel build process.

### 4. Deploy

Deploy your project. Vercel installs the dependencies, builds the project and hosts the resulting Next.js application.

By default, subsequent commits to your production branch trigger a new deployment.

You can also configure a custom domain through the Vercel dashboard.

### Things to note

Vercel hosting does not include a database. If your project requires PostgreSQL, you can use a separate cloud database service such as [Supabase](https://supabase.com/) or your own database server.

Vercel is not a traditional server with persistent local storage. Applications that write files at runtime should use an external storage service where those files need to be retained.

### PDF generation

Voyzu Toolkit uses Puppeteer and Chromium to generate PDFs. A full Chromium installation is too large to reliably package into a Vercel Function.

When running on Vercel, Toolkit uses `puppeteer-core` and [@sparticuz/chromium-min](https://github.com/Sparticuz/chromium), which downloads and extracts a compressed Chromium archive at runtime.

If your project generates PDFs, host a compatible Chromium archive at `/chromium-pack.tar` on your production site (for example, place it in `host/public/chromium-pack.tar`). Toolkit uses Vercel's `VERCEL_PROJECT_PRODUCTION_URL` environment variable to locate the archive. Ensure it is publicly accessible and matches your Chromium dependency version. Do not rely on the fallback example archive for production.

Test PDF generation on your deployed project. The Vercel deployment and PDF configuration have not yet been verified end to end for Voyzu 0.2.

## Self-hosting

You can host a Voyzu project on your own Linux server in much the same way as any other Next.js project.

### 1. Prepare your server

- Install Node.js and npm.
- Clone your project's Git repository.
- Configure your production environment variables.
- Configure your database, if required.

### 2. Install and build your project

From your project folder:

```bash
npm install
npx voyzu replace-assets
npm run build
```

Run any application installation or database setup processes required by your applications.

### 3. Run your project

```bash
npm start
```

By default, the Next.js server listens on port 3000.

Use a Linux service manager such as `systemd` to run the project as a background service, start it automatically when the server boots and restart it if it stops unexpectedly.

### 4. Configure a reverse proxy

It is recommended that you use a reverse proxy such as Nginx rather than exposing the Next.js server directly to the internet.

The reverse proxy handles incoming HTTP and HTTPS requests and forwards them to the Next.js server.

```text
                  Internet
                     |
                   HTTPS
                     |
           +-------------------+
           |       Nginx       |
           | Reverse proxy/TLS |
           +-------------------+
                     |
                  Port 3000
                     |
           +-------------------+
           |   Voyzu project   |
           | Next.js/npm start |
           | Managed by systemd|
           +-------------------+
```

### 5. Deploy subsequent changes

To deploy changes to your project:

- Pull the latest source code.
- Install any updated dependencies.
- Replace public assets.
- Build the project.
- Restart the service.

Ensure that application data, databases and environment configuration are preserved between deployments.

## More information

- [Vercel documentation](https://vercel.com/docs)
- [Next.js self-hosting guide](https://nextjs.org/docs/app/guides/self-hosting)
- [Run in production](/guides/run-in-production)
