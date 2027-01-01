# Create an application

A Voyzu application is a self-contained folder located within the `applications` folder of a [Voyzu project](/guides/getting-started/create-a-project).

All Voyzu applications must conform to the [Voyzu runtime system contract](/guides/developing-an-application/application-contract). The contract is the bridge between the Voyzu platform and an application, ensuring the platform knows how to deliver the functionality the application provides.

To create a Voyzu application, you must first have [created a Voyzu project](/guides/getting-started/create-a-project).

## 1. Create your application

Stop the development server if it is running. From your project root, run:

```bash
voyzu create-app my-app
```

Replace `my-app` with your preferred application name. This can also be a scoped npm package name, such as `@mycompany/gadgets`.

The command:

- Creates an application based on the Voyzu Application Template.
- Registers the application in `voyzu.project.json`.
- Installs the application and its dependencies.
- Composes the project. Composition reads the contracts of all enabled applications and generates the shared page routes, API routes and navigation that the Voyzu runtime uses to make those applications work together.

The new application has its own welcome page and main menu entry. No database is required.

## 2. Run your application

From your project root, run:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser and select **My App** from the main menu.

## 3. Make your first change

Open your project in your preferred code editor.

Locate the following file:

```text
applications/my-app/modules/welcome/page.tsx
```

Add a paragraph immediately below the existing welcome page heading:

```tsx
<p className={typography.bodyText}>
  Hello from my first Voyzu application!
</p>
```

Save the file and return to your browser. Your change will appear automatically without restarting the development server.

This allows you to develop your application while it is running.

If you make changes to application contracts, such as page routing or navigation, run `voyzu compose` from the project root to incorporate those changes.

## More information

[Authentication and authorization](/guides/authentication)
