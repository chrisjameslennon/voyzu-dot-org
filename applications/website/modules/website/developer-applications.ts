type ApplicationHelpLink = { href: string; label: string };
export type ApplicationHelpParagraph =
  | string
  | { before: string; link: ApplicationHelpLink; after: string }
  | { parts: readonly (string | { code: string } | { bold: string })[] };

export type ApplicationHelpBlock = ApplicationHelpParagraph | { bullets: readonly string[] } | { command: string } | { code: string; language: string };

export interface ApplicationDetailContent {
  id: string;
  name: string;
  packageName: string;
  description: string;
  installHeading?: string;
  installNote?: string;
  installSteps?: readonly { note: ApplicationHelpParagraph; command?: string }[];
  detail?: string;
  features?: readonly { label: string; description?: string; items?: readonly string[] }[];
  navigation: string;
  permissions?: ApplicationHelpParagraph;
  usage?: {
    heading: 'Usage';
    paragraphs?: readonly ApplicationHelpParagraph[];
    sections?: readonly { heading: string; blocks: readonly ApplicationHelpBlock[] }[];
  };
  moreInformation?: ApplicationHelpLink | readonly ApplicationHelpLink[];
  githubLinks?: readonly ApplicationHelpLink[];
}

export const developerApplications = [
  {
    id: 'data-model-visualizer', name: 'Data Model Visualizer',
    packageName: '@voyzu/data-model-visualizer',
    installNote: 'The application is automatically installed when you create a project following the Voyzu Getting Started instructions. The application can also be added to a project at any time using:',
    description: "Explore your application's data models and their generated database definitions, types and validation schemas.",
    features: [
      { label: 'Interactive entity relationship diagrams.' },
      {
        label: 'Entity and relationship details, including:',
        items: [
          'Original CDL definitions.',
          'Field definitions and annotations.',
          'Generated SQL and TypeScript.',
          'Generated TypeBox read, create and update contracts.',
        ],
      },
      { label: 'Automatic diagram layout with saved entity positions and zoom settings.' },
    ],
    navigation: 'Available from the Developer Tools menu.',
    permissions: { parts: ['The application requires the ', { code: 'implementer' }, ' permission.'] },
    usage: {
      heading: 'Usage',
      paragraphs: [
        "Use Change connection to switch between an individual application's diagram and the combined project diagram.",
        'Select an entity and choose View details, or select a relationship line to inspect the relationship.',
        'The diagrams reflect compiled CDL definitions, not the live database.',
        "If a diagram does not reflect recent changes to your CDL source files, run voyzu compile-model against the application's data model directory. To refresh the combined diagram, run voyzu compose, which also runs automatically on your next npm run dev.",
      ],
    },
    moreInformation: { href: '/guides/data-models', label: 'Data models' },
  },
  {
    id: 'api-explorer', name: 'API Explorer',
    packageName: '@voyzu/api-explorer',
    installNote: 'The application is automatically installed when you create a project following the Voyzu Getting Started instructions. The application can also be added to a project at any time using:',
    description: 'Explore the external HTTP APIs exposed by your Voyzu applications.',
    features: [
      {
        label: 'Automatically generated documentation for external HTTP APIs, including:',
        items: [
          'HTTP methods and paths.',
          'Request and response schemas.',
          'Referenced TypeScript type definitions.',
          'Generated request and response examples.',
        ],
      },
      { label: 'A consolidated OpenAPI document.' },
    ],
    navigation: 'Available from the Developer Tools menu.',
    permissions: { parts: ['The application requires the ', { code: 'implementer' }, ' permission.'] },
    usage: {
      heading: 'Usage',
      paragraphs: [
        'API Explorer documents the external APIs of your enabled applications. The documentation is generated automatically when you start your project with npm run dev. If you change an API contract while the development server is running, you can refresh the documentation by running voyzu compose.',
        {
          before: "Navigation is generated from the applications and roots declared in the ",
          link: { href: '/guides/developing-an-application/api', label: 'external API routing' },
          after: ' contracts.',
        },
        'The OpenAPI Document page provides a combined OpenAPI definition.',
      ],
    },
    moreInformation: { href: '/guides/developing-an-application/api', label: 'API contract' },
  },
  {
    id: 'ui-reference', name: 'UI Reference',
    packageName: '@voyzu/ui-reference',
    installNote: 'The application is automatically installed when you create a project following the Voyzu Getting Started instructions. The application can also be added to a project at any time using:',
    description: "Build consistent application interfaces using Voyzu's reusable React components, styles and layouts.",
    features: [
      { label: 'Interactive component demonstrations with code examples.' },
      { label: 'Component property references.' },
      { label: 'Page layout examples.' },
      { label: 'Colour and typography references.' },
      { label: 'Form styling and validation examples.' },
      { label: 'Responsive design patterns.' },
    ],
    navigation: 'Available from the Developer Tools menu.',
    permissions: { parts: ['The application requires the ', { code: 'implementer' }, ' permission.'] },
    usage: {
      heading: 'Usage',
      paragraphs: [
        {
          before: "UI Reference is a locally hosted version of the website's online ",
          link: { href: '/implementer-tools/ui-reference', label: 'UI Reference' },
          after: '.',
        },
        'You do not need to install it to use the UI libraries in your applications.',
      ],
    },
  },
  {
    id: 'developer-guide', name: 'Developer Guide',
    packageName: '@voyzu/developer-guide',
    installNote: 'The application is automatically installed when you create a project following the Voyzu Getting Started instructions. The application can also be added to a project at any time using:',
    description: 'Learn how to develop applications and work with the Voyzu platform.',
    features: [
      { label: 'Application development guides and examples.' },
      { label: 'Application contract references.' },
      { label: 'Installation, commands and project configuration guidance.' },
      { label: 'Development patterns and explanations of how Voyzu works.' },
    ],
    navigation: 'Available from the Developer Tools menu.',
    permissions: { parts: ['The application requires the ', { code: 'implementer' }, ' permission.'] },
    usage: {
      heading: 'Usage',
      paragraphs: [
        {
          before: "Developer Guide is a locally hosted version of the website's online ",
          link: { href: '/guides', label: 'Developer Guide' },
          after: '.',
        },
      ],
    },
  },
  {
    id: 'system-info', name: 'System Information',
    packageName: '@voyzu/system-info',
    installNote: 'The application is automatically installed when you create a project following the Voyzu Getting Started instructions. The application can also be added to a project at any time using:',
    description: 'Inspect the configuration and runtime environment of your Voyzu project.',
    features: [
      { label: 'Installation', description: 'Voyzu Applications version, host directory and installed framework versions.' },
      { label: 'Process', description: 'Node.js process information.' },
      { label: 'Database', description: 'PostgreSQL connectivity and database information.' },
      { label: 'Operating system', description: 'Host operating system details.' },
      { label: 'Configuration', description: "The project's current voyzu.project.json." },
    ],
    navigation: 'Available from the Developer Tools menu.',
    permissions: { parts: ['The application requires the ', { code: 'admin' }, ' permission.'] },
  },
  {
    id: 'auth-dev', name: 'Development Authentication',
    packageName: '@voyzu/auth-dev',
    description: 'Develop and test protected application pages and APIs without having to implement authentication first.',
    installNote: 'The application is automatically installed and configured when you create a project following the Voyzu Getting Started instructions. The application can also be added to a project at any time using:',
    navigation: 'The local developer identity appears in the user menu. The application has no dedicated pages.',
    usage: {
      heading: 'Usage',
      paragraphs: [
        {
          parts: [
            'Voyzu delegates authentication to a single application. To use Development Authentication, set ',
            { code: 'authenticatingApplication' }, ' to ', { code: '@voyzu/auth-dev' },
            " in your project's ", { code: 'voyzu.project.json' }, '.',
          ],
        },
        {
          parts: [
            'In development mode (', { code: 'npm run dev' },
            '), requests are authenticated as a local developer with the ',
            { code: 'admin' }, ' and ', { code: 'implementer' }, ' permissions. No login or database is required.',
          ],
        },
        {
          parts: [
            'In production mode (', { code: 'npm start' },
            '), the application does not authenticate any users and all requests to routes that are not public receive a 401 Not authenticated response.',
          ],
        },
      ],
    },
    moreInformation: [
      { href: '/guides/authentication', label: 'Authentication and Authorization' },
      { href: '/guides/authentication', label: 'Authentication and Authorization' },
    ],
  },
] as const satisfies readonly ApplicationDetailContent[];

export const installCommand = (id: string) => {
  if (id === 'application-template') return 'voyzu create-app my-app';
  if (id === 'website') return 'voyzu create-project website --name my-website';
  if (id === 'audit') return 'voyzu fetch-app audit';
  return `voyzu add-app ${id}`;
};
