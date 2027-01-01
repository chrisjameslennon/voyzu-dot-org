import type { ApplicationDetailContent } from './developer-applications';

export const auditApplication = {
  id: 'audit',
  name: 'Audit',
  packageName: '@voyzu/audit',
  description: 'Record and inspect database changes across your applications using PostgreSQL audit triggers.',
  installSteps: [
    {
      note: { parts: ['Set ', { code: 'VOYZU_DATABASE_URL' }, ' in the ', { code: '.env.local' }, ' file at your project root.'] },
    },
    {
      note: 'Fetch the application:',
      command: 'voyzu fetch-app audit',
    },
    {
      note: { parts: ['In ', { code: 'applications/audit/config.ts' }, ', add any tables you want to exclude from auditing (for example, tables containing sensitive information). The ', { code: 'Audit' }, ' table must remain excluded.'] },
    },
    {
      note: 'Install the application:',
      command: 'voyzu install audit',
    },
  ],
  navigation: 'Audit Log and Trigger Coverage are available under Audit in the Settings menu.',
  permissions: { parts: ['The application requires the ', { code: 'admin' }, ' permission.'] },
  features: [
    { label: 'Database-level capture of inserts, updates and deletes across eligible tables.' },
    { label: 'Field-level change history with user and operation information where available.' },
    { label: 'Searchable and filterable audit history with export.' },
    { label: 'Audit trigger coverage reporting.' },
    { label: 'Read-only APIs for accessing audit history.' },
  ],
  usage: {
    heading: 'Usage',
    sections: [
      {
        heading: 'Database',
        blocks: [
          { parts: ['Installation creates the Audit table and performs the same trigger setup as the ', { code: 'ensure-audit-triggers' }, ' script:'] },
          { bullets: [
            'Adds audit triggers to tables in the PostgreSQL public schema, except those excluded in applications/audit/config.ts and unsupported table types.',
            'Repairs outdated audit triggers.',
            'Removes audit triggers from excluded tables.',
          ] },
          'Once a trigger is installed, inserts, changes to existing records and deletes are recorded in the Audit table within the same database transaction. Changes made before the trigger was installed are not recorded. Business tables do not require audit columns or foreign keys to the Audit table.',
          'New database tables are not automatically audited. When you add tables or change the exclusion configuration, run:',
          { command: 'voyzu run-script @voyzu/audit ensure-audit-triggers' },
          'Excluding a table does not delete its existing audit history.',
          { parts: ['You can review the current trigger status of your database tables using the ', { bold: 'Trigger Coverage' }, ' report.'] },
        ],
      },
      {
        heading: 'Actor type and identity',
        blocks: [
          { parts: ['Audit triggers capture database changes independently of the application. To identify the actor responsible for a change, use ', { code: 'withMutationContext' }, ' from ', { code: '@voyzu/toolkit/db' }, ' before performing a mutation.'] },
          { bullets: [
            'APP — a change initiated by a user of the application UI (internal API).',
            'API — a change initiated by an external API caller.',
            'SYSTEM — an automated process, background job, script or installation operation.',
          ] },
          { parts: ['Set ', { code: 'appName' }, ' to the application package name. For an authenticated HTTP request, take ', { code: 'userId' }, ', ', { code: 'userCode' }, ' and ', { code: 'userName' }, ' from the trusted ', { code: 'context.user' }, ' provided by the Runtime. The Audit Log displays the name supplied as ', { code: 'userName' }, '. Do not accept actor identity from request body values.'] },
          'For example, wrap the handler with mutation context. Use APP for the internal API and API for the external API:',
          { language: 'typescript', code: `import { withMutationContext } from '@voyzu/toolkit/db';
import { unauthorizedError } from '@voyzu/toolkit/http';
import type { NextRequest } from 'next/server';
import type { HttpApiHandlerContext } from '@voyzu/runtime/contracts/http-api';

type Handler = (
  request: NextRequest,
  context: HttpApiHandlerContext,
) => Promise<Response>;

function withActor(handler: Handler, actorType: 'APP' | 'API'): Handler {
  return async (request, context) => {
    const { user } = context;
    if (!user) return unauthorizedError('Authentication is required.');

    return withMutationContext({
      appName: '@voyzu/widgets',
      actorType,
      userId: user.id,
      userCode: user.code,
      userName: user.displayName,
    }, () => handler(request, context));
  };
}

// Use the appropriate wrapper in the route's loadHandler:
// Internal API: withActor(handlePatch, 'APP')
// External API: withActor(handlePatch, 'API')` },
          'For an automated process, set the actor type to SYSTEM. Omit the user ID and code when no user is responsible; optionally supply a descriptive name for the job:',
          { language: 'typescript', code: `import { withMutationContext } from '@voyzu/toolkit/db';

await withMutationContext({
  appName: '@voyzu/widgets',
  actorType: 'SYSTEM',
  userName: 'Nightly maintenance',
}, () => runMaintenance());` },
          { parts: ['Toolkit applies this context to PostgreSQL when starting a transaction. Use ', { code: 'getDb().mutate()' }, ' for a single write or ', { code: 'getDb().transaction()' }, ' for a group of writes. Wrap the entire operation before starting the transaction; the context cannot be changed inside an active transaction. All audit events from the transaction share a generated mutation ID.'] },
          'Without mutation context, the triggers still record changes, with actor type SYSTEM and no application or user identity. Writes made using a direct PostgreSQL connection must set their own transaction-local context; the Toolkit wrapper only affects transactions managed by Toolkit.',
        ],
      },
      {
        heading: 'User interface',
        blocks: [
          { parts: ['The ', { bold: 'Audit Log' }, ' allows you to browse, search and filter recorded database changes by application, entity, user and date range.'] },
          'Select an audit event to view its details, including the previous and new values of individual fields, the user responsible for the change (where available) and the timestamp.',
          'Audit events can also be exported in CSV format.',
          { parts: ['The ', { bold: 'Trigger Coverage' }, ' report lists database tables and their audit trigger status:'] },
          { bullets: [
            'Active — the expected audit trigger is installed and enabled.',
            'Not present — an audit trigger has not been installed or has been removed.',
            'Outdated — the existing audit trigger does not match the expected definition.',
            'Excluded — the table is excluded from auditing in the configuration (applications/audit/config.ts).',
          ] },
        ],
      },
    ],
  },
  githubLinks: [
    { href: 'https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/audit/install/audit.sql', label: 'View audit trigger function (audit.sql) on GitHub' },
    { href: 'https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/modules/widgets/server/api/widget.http.handlers.ts', label: 'View mutation context example in Widgets on GitHub' },
  ],
} as const satisfies ApplicationDetailContent;

export const websiteApplication = {
  id: 'website',
  name: 'Voyzu Website',
  packageName: '@voyzu/website',
  description: 'The public Voyzu website you are currently viewing.',
  installHeading: 'Run a local copy',
  installNote: 'To run your own copy of this website, create a separate Voyzu project:',
  navigation: 'The application provides the website itself, including its own navigation.',
  permissions: 'All website pages are public.',
  features: [
    { label: 'Application directory and individual application help pages.' },
    { label: 'Developer Guide and UI Reference content from shared libraries.' },
    { label: 'An application-owned website layout.' },
  ],
  usage: {
    heading: 'Usage',
    paragraphs: [
      'The website provides its own layout rather than using the standard Voyzu application frame. It renders the Developer Guide and UI Reference directly from the shared content libraries.',
      'The website declares its pages public and provides an authentication implementation that does not authenticate visitors.',
    ],
  },
} as const satisfies ApplicationDetailContent;
