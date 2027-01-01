import test from 'node:test';
import assert from 'node:assert/strict';
import { composeApplications } from '../src/composition/applications.ts';

const registration = (applicationDefault, routeValue) => ({
  name: 'example',
  definition: { pageRouting: { unframed: applicationDefault, roots: {
    '/example': { routes: { 'example.home': {
      path: '/example', pageTitle: 'Example', access: 'public', unframed: routeValue,
      loadPage: async () => { throw new Error('Must not load during composition'); },
    } } },
  } } },
});
test('framing precedence is route, application, framed default', () => {
  for (const app of [undefined, false, true])
    for (const route of [undefined, false, true])
      assert.equal(composeApplications([registration(app, route)]).pageRoutes[0].unframed,
        route ?? app ?? false);
});
test('framing flags must be boolean', () => {
  assert.throws(() => composeApplications([registration('true')]), /unframed/);
  assert.throws(() => composeApplications([registration(undefined, 'true')]), /unframed/);
});

test('legacy breadcrumbBase is rejected with migration guidance', () => {
  const app = registration(undefined, undefined);
  app.definition.pageRouting.roots['/example'].routes['example.home'].breadcrumbBase = [
    { label: 'Example' },
  ];
  assert.throws(() => composeApplications([app]), /example\.home: breadcrumbBase is no longer supported\. Pass items to the Breadcrumbs component/);
});
