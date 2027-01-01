import type { ApplicationDetailContent } from './developer-applications';

export const getStartedApplication = {
  id: 'get-started',
  name: 'Get Started',
  packageName: '@voyzu/get-started',
  description: 'A welcome application to help you explore Voyzu and start building your own applications.',
  installNote: 'The application is automatically installed when a Voyzu project is created. The application can also be added to a project at any time using:',
  navigation: 'Available from the main menu.',
  permissions: 'The application requires an authenticated user.',
  features: [
    { label: 'A welcome page with guidance on installing example applications and creating your own application.' },
    { label: 'A working example of page routing, navigation and an external HTTP API.' },
    { label: 'No database required.' },
  ],
  usage: {
    heading: 'Usage',
    paragraphs: [
      'When you no longer need the welcome application, you can remove it using voyzu uninstall @voyzu/get-started.',
    ],
  },
  moreInformation: { href: '/getting-started', label: 'Getting Started' },
} as const satisfies ApplicationDetailContent;

export const applicationTemplate = {
  id: 'application-template',
  name: 'Application Template',
  packageName: '@voyzu/application-template',
  description: 'A minimal starter application for building your own Voyzu application from scratch.',
  installHeading: 'Create an application',
  installNote: 'The command creates and installs a new application based on Application Template, using the package name you supply.',
  navigation: 'The new application appears in the main menu.',
  permissions: 'The new application requires an authenticated user by default.',
  features: [
    { label: 'A welcome page with guidance on developing your application.' },
    { label: 'Example page routing and navigation contracts.' },
    { label: 'No database required.' },
  ],
  usage: {
    heading: 'Usage',
    paragraphs: [
      { parts: ['Application Template is used automatically by ', { code: 'voyzu create-app' }, '. You do not need to install the template itself.'] },
      'Open your newly created application from the main menu. Its welcome page provides instructions for making your first code changes.',
    ],
  },
  moreInformation: { href: '/guides/developing-an-application/introduction', label: 'Developing an application' },
} as const satisfies ApplicationDetailContent;

export const widgetsApplication = {
  id: 'widgets',
  name: 'Widgets',
  packageName: '@voyzu/widgets',
  description: 'A working database-backed example of developing a Voyzu application, from defining data to building pages, business logic and APIs.',
  installNote: 'The application requires a PostgreSQL database connection. Set VOYZU_DATABASE_URL in the .env.local file at your project root before installing:',
  navigation: 'Available from the main menu.',
  permissions: 'The application requires an authenticated user.',
  features: [
    { label: 'Widget creation, editing, searching and filtering.' },
    { label: 'Individual and batch activation, deactivation and deletion.' },
    { label: 'CSV exports and printable reports with PDF download.' },
    { label: 'CDL data definitions and generated SQL, TypeScript and validation schemas.' },
    { label: 'External HTTP APIs with request and response contracts.' },
  ],
  usage: {
    heading: 'Usage',
    paragraphs: [
      'Installation creates the Widgets table and adds sample records. Open Widgets from the main menu and try creating and updating records.',
      'Widgets demonstrates business rules as well as data management. Active widgets must have a positive price and must be deactivated before they can be deleted.',
      'Use Data Model Visualizer to explore the data definitions and API Explorer to inspect the external HTTP APIs if you have those applications installed.',
    ],
  },
  moreInformation: { href: '/guides/data-models', label: 'Data models' },
} as const satisfies ApplicationDetailContent;

export const uglyPackageApplication = {
  id: 'ugly-package',
  name: 'Ugly Package',
  packageName: '@voyzu/ugly-package',
  description: 'A deliberately unconventional example showing that Voyzu applications are free to use their own styling, dependencies and HTTP handling.',
  navigation: 'Available from the main menu.',
  permissions: 'The application requires an authenticated user.',
  features: [
    { label: 'Custom page layouts and CSS without using the standard Voyzu UI components.' },
    { label: 'An application-specific third-party dependency.' },
    { label: 'Application-owned public assets.' },
    { label: 'An external HTTP API demonstrating direct access to the request and response.' },
    { label: 'No database required.' },
  ],
  usage: {
    heading: 'Usage',
    paragraphs: [
      'Explore the example pages and their source code to see how an application can choose its own UI and dependencies. The visual design is intentionally unconventional rather than a recommended design pattern.',
    ],
  },
} as const satisfies ApplicationDetailContent;
