# Run in production

The Voyzu platform uses Next.js as its web server. You can create and run an optimized production build of your project at any time. Running your project in production mode locally is useful for testing its production behaviour prior to deployment.

## Build your project

From your project folder, run:

```bash
npm run build
```

This automatically runs `voyzu compose` before creating the optimized Next.js production build in `host/.next`.

## Run your project

```bash
npm start
```

Open `http://localhost:3000` in your browser.

Unlike `npm run dev`, `npm start` does not compose or rebuild your project. It runs the most recently built version of your application code, not your current source code.

To run subsequent code or application contract changes in production mode, run `npm run build` again before restarting.

## Development vs production

| Command | Runs `voyzu compose` | Behaviour |
|---|---|---|
| `npm run dev` | Yes | Runs current source code with live updates. |
| `npm run build` | Yes | Creates an optimized production build. |
| `npm start` | No | Runs the existing production build. |

There is no need to run `voyzu compose` manually before building your project.

## Things to note

- In production mode, the `NODE_ENV` environment variable is set to `production`. Applications may behave differently in production, particularly when it comes to authentication. You can view the current value of `NODE_ENV` in the [System Information application](https://voyzu.org/applications/system-info), available from the Developer Tools menu by default.
- Building and starting a project does not run application install hooks, update database schemas or replace public assets.

## More information

- [Next.js CLI — dev, build and start](https://nextjs.org/docs/app/api-reference/cli/next)
- [Deploy a project](/guides/deployment)
