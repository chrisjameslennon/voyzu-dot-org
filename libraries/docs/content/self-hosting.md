# Self Hosting

Keep the complete project available: host/, applications/, voyzu.project.json, package.json and the shared lockfile.

## Install and run

From the project root:

```bash
npm install
# Install applications requiring setup or public assets before building.
npm run build
npm start
```

Configure host/.env.local or supply environment variables to the running process. Application setup and public asset publication are explicit through `voyzu install <app-name>`; do not run destructive uninstall commands during deployment.

When using `npm run dev`, if port 3000 is in use, Next.js displays a warning and selects the next available port. This is standard Next.js behaviour. To require a specific port and fail if it is in use, run:

```bash
npm run dev -- --port 3000
```

## Persistent storage

Preserve app-data/ across deployments. Studio writes connection settings and layouts there. Application databases and other application-owned storage require their own persistence and backups.

The production Next.js server runs from host/ and uses host/.next. Runtime locates the project root through voyzu.project.json. Ensure applications/, .generated/, host/public/ and required dependencies are available to the deployed process.
