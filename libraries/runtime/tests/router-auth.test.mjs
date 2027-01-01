import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest, NextResponse } from 'next/server';
import { createHttpRuntime } from '../src/http/dispatch.ts';
import { createPageRuntime } from '../src/routing/pages.ts';
import { guardTransport } from '../src/http/transport.ts';
import { decodePath, pagePath } from '../src/routing/router.ts';
import { getDb, getPool, withMutationContext } from '@voyzu/toolkit/db';
import { withSystemMutationContext } from '../src/lifecycle/mutation-context.ts';

const user = { id: 'u', code: 'U', displayName: 'User', permissions: ['admin'] };
const provider = (value, observe = () => {}) => ({ name: 'test', load: async () => async (request, mode) => { observe(request, mode); return value; } });
const apiRoute = (props = {}) => ({
  id: 'example.get', packageName: '@example/widgets', rootPath: '/widgets', path: '/widgets/[code]', method: 'GET',
  request: { path: { code: { type: 'string' } } },
  responses: { 200: { description: 'OK' } },
  loadHandler: async () => async (_request, context) => NextResponse.json(context),
  ...props,
});
const pageRoute = (props = {}) => ({
  id: 'example.page', rootPath: '/widgets', path: '/widgets/[code]', pageTitle: 'Widget',
  pathParams: { code: { type: 'string' } }, loadPage: async () => () => null,
  ...props,
});
const req = (path, init) => new NextRequest('https://example.test' + path, init);
const invoke = (runtime, path, init) => runtime[init?.method ?? 'GET'](req(path, init), { params: Promise.resolve({}) });
const api = (routes, auth) => createHttpRuntime({ basePath: '/api', routes }, auth);
const page = (routes, auth, roots = []) => createPageRuntime(routes, roots, auth);
const pageRequest = (url, headers = {}) => ({ url, method: 'GET', headers: new Headers(headers), cookies: { get: () => undefined } });

test('authorization is enforced by the API dispatcher even without running proxy; forged identity is ignored', async () => {
  let loaded = false;
  const routes = [apiRoute({ access: ['admin'], loadHandler: async () => { loaded = true; throw new Error('must not load'); } })];
  const spoof = { headers: { 'x-voyzu-auth-context': JSON.stringify(user) } };
  const res = await invoke(api(routes, provider(null)), '/api/widgets/1', spoof);
  assert.equal(res.status, 401);
  assert.match(res.headers.get('www-authenticate'), /Basic/);
  assert.equal((await invoke(api(routes, provider({...user, permissions: []})), '/api/widgets/1')).status, 403);
  assert.equal(loaded, false);
});

test('API handler receives trusted identity, nullable on public routes; mode is selected by namespace', async () => {
  const modes = [];
  const external = apiRoute({ access: 'public' });
  const internal = apiRoute({ path: '/app/widgets/[code]', access: 'public' });
  const rt = api([external, internal], provider(user, (request, mode) => { modes.push(mode); assert.equal(request.cookies.get('session')?.value, 'abc'); }));
  for (const path of ['/api/widgets/1', '/api/app/widgets/1']) {
    const response = await invoke(rt, path, { headers: { cookie: 'session=abc', 'x-voyzu-auth-context': 'spoofed' } });
    assert.deepEqual((await response.json()).user, user);
  }
  assert.deepEqual(modes, ['basic', 'session']);
  assert.equal((await (await invoke(api([external], provider(null)), '/api/widgets/1')).json()).user, null);
  const internalDenied = await invoke(api([{ ...internal, access: 'authenticated' }], provider(null)), '/api/app/widgets/1');
  assert.equal(internalDenied.status, 401);
  assert.equal(internalDenied.headers.get('www-authenticate'), null);
});

test('same custom authorization callback runs on matched page and API before validation or load', async () => {
  const access = ({ user, pathParams, request }) => {
    assert.equal(request.method, 'GET');
    if (!user) return { decision: 'unauthenticated' };
    if (pathParams.code !== 'allowed') return { decision: 'forbidden' };
    return { decision: 'allow' };
  };
  const routes = [pageRoute({ access })];
  const apiRoutes = [apiRoute({ access })];
  const resolve = page(routes, provider(user));
  assert.equal((await resolve('/widgets/denied', pageRequest('/widgets/denied'))).kind, 'forbidden');
  assert.equal((await resolve('/widgets/allowed', pageRequest('/widgets/allowed'))).kind, 'page');
  assert.equal((await page(routes, provider(null))('/widgets/allowed', pageRequest('/widgets/allowed'))).kind, 'unauthenticated');
  assert.equal((await invoke(api(apiRoutes, provider(user)), '/api/widgets/denied')).status, 403);
  assert.equal((await invoke(api(apiRoutes, provider(user)), '/api/widgets/allowed')).status, 200);
  assert.equal((await invoke(api(apiRoutes, provider(null)), '/api/widgets/allowed')).status, 401);
});

test('async custom denial redirects pages but returns standard API errors before loading handlers', async () => {
  const access = async ({ user }) => user
    ? { decision: 'forbidden', redirectTo: '/widgets?denied=1' }
    : { decision: 'unauthenticated', redirectTo: '/login' };
  const routes = [pageRoute({ access, loadPage: async () => assert.fail('denied page loaded') })];
  const apiRoutes = [
    apiRoute({ access, loadHandler: async () => assert.fail('denied handler loaded') }),
    apiRoute({ path: '/app/widgets/[code]', access, loadHandler: async () => assert.fail('denied handler loaded') }),
  ];
  assert.deepEqual(await page(routes, provider(user))('/widgets/1', pageRequest('/widgets/1')),
    { kind: 'redirect', redirectTo: '/widgets?denied=1' });
  assert.deepEqual(await page(routes, provider(null))('/widgets/1', pageRequest('/widgets/1')),
    { kind: 'redirect', redirectTo: '/login' });
  for (const url of ['/api/widgets/1', '/api/app/widgets/1']) {
    const anonymous = await invoke(api(apiRoutes, provider(null)), url);
    assert.equal(anonymous.status, 401);
    assert.equal(anonymous.headers.get('location'), null);
    assert.equal((await anonymous.json()).code, 'UNAUTHORIZED');
    assert.equal(anonymous.headers.has('www-authenticate'), !url.startsWith('/api/app'));
    const denied = await invoke(api(apiRoutes, provider(user)), url);
    assert.equal(denied.status, 403);
    assert.equal(denied.headers.get('location'), null);
    assert.equal((await denied.json()).code, 'FORBIDDEN');
  }
});

test('missing or invalid authorization results and unexpected errors fail closed', async t => {
  t.mock.method(console, 'error', () => {});
  for (const access of [() => undefined, () => ({ decision: 'forbidden', redirectTo: '//outside.test' }), () => { throw new Error('unexpected'); }]) {
    const resolve = page([pageRoute({ access })], provider(user));
    await assert.rejects(() => resolve('/widgets/1', pageRequest('/widgets/1')));
    const response = await invoke(api([apiRoute({ access, loadHandler: async () => assert.fail('invalid access loaded handler') })], provider(user)), '/api/widgets/1');
    assert.equal(response.status, 500);
    assert.equal((await response.json()).code, 'INTERNAL_SERVER_ERROR');
  }
});

test('page access ignores spoofed identity and matches static paths before dynamic paths', async () => {
  const routes = [pageRoute({ access: 'public' }), pageRoute({ path: '/widgets/search', access: ['admin'], pathParams: {} })];
  const resolve = page(routes, provider(null));
  assert.equal((await resolve('/widgets/search', pageRequest('/widgets/search', { 'x-voyzu-auth-context': JSON.stringify(user) }))).kind, 'unauthenticated');
  assert.equal((await resolve('/widgets/other', pageRequest('/widgets/other'))).kind, 'page');
});

test('missing public page root skips auth, shared private root and APIs fail closed', async () => {
  const roots = [{ path: '/', access: 'public' }, { path: '/settings', access: 'public' }, { path: '/settings', access: ['admin'] }];
  const resolve = page([], provider(null), roots);
  assert.equal((await resolve('/missing', pageRequest('/missing'))).kind, 'not-found');
  assert.equal((await resolve('/settings/missing', pageRequest('/settings/missing'))).kind, 'unauthenticated');
  assert.equal((await invoke(api([], provider(null)), '/api/missing')).status, 401);
  assert.equal((await invoke(api([], provider(user)), '/api/missing')).status, 404);
  const publicOnly = page([], { name: 'test', load: async () => { throw new Error('must not load'); } }, roots);
  assert.equal((await publicOnly('/missing', pageRequest('/missing'))).kind, 'not-found');
});

test('dispatcher rejects cross-origin internal mutations even without proxy', async () => {
  const rt = api([apiRoute({ method: 'POST', path: '/app/widgets/[code]', access: 'public' })], provider(user));
  assert.equal((await invoke(rt, '/api/app/widgets/1', { method: 'POST', headers: { origin: 'https://evil.test' } })).status, 403);
  assert.equal((await invoke(rt, '/api/app/widgets/1', { method: 'POST', headers: { origin: 'https://example.test' } })).status, 200);
  assert.equal(guardTransport(req('/page', { method: 'POST', headers: { 'sec-fetch-site': 'cross-site' } })).status, 403);
});

test('encoded separators are rejected and legitimate path parameters decoded only once', async () => {
  for (const path of ['/api/widgets/a%2Fb', '/api/widgets/a%5Cb']) {
    assert.equal((await invoke(api([apiRoute()], provider(user)), path)).status, 400);
  }
  assert.equal(decodePath('/widgets/a%252Fb'), '/widgets/a%2Fb');
  assert.equal(pagePath(['widgets', 'a%252Fb']), '/widgets/a%2Fb');
  assert.throws(() => pagePath(['widgets', 'a%2Fb']));
  assert.throws(() => pagePath(['widgets', 'a%5Cb']));
  assert.throws(() => pagePath(['widgets', '%']));
  assert.equal(pagePath(['widgets', 'caf%C3%A9']), '/widgets/café');
  assert.throws(() => pagePath(['widgets', 'a/b']));
  const resolve = page([pageRoute()], provider(user));
  const result = await resolve('/widgets/a%2Fb', pageRequest('/widgets/a%252Fb'));
  assert.equal(result.context.pathParams.code, 'a%2Fb');
});

test('API Explorer generated documentation paths resolve scoped package names from Next page params', async () => {
  const { pageRoutes } = await import('../../../applications/api-explorer/modules/http-api-reference/pages.routes.ts');
  const { httpApiRootUrl, httpApiRootFolder, httpApiPackageFolder } = await import('../src/composition/resolve-http-api.ts');
  const route = {
    ...pageRoutes['voyzu.http-api-reference.page.generated'],
    id: 'voyzu.http-api-reference.page.generated',
    rootPath: '/implementer-tools/http-api-reference',
    access: ['implementer'],
  };
  const resolve = page([route], provider({ ...user, permissions: ['implementer'] }));
  for (const packageName of ['@voyzu/get-started', '@voyzu/widgets']) {
    const root = '/widgets/reports';
    const url = httpApiRootUrl(packageName, root);
    // Next encodes each dynamic segment before exposing it to a page component.
    const segments = url.slice(1).split('/').map(encodeURIComponent);
    assert.ok(segments[2].startsWith('%40'));
    const result = await resolve(pagePath(segments), pageRequest('/' + segments.join('/')));
    assert.equal(result.kind, 'page');
    assert.deepEqual(result.context.pathParams, {
      packageFolder: httpApiPackageFolder(packageName), rootFolder: httpApiRootFolder(root),
    });
  }
});

test('Runtime populates database context for internal, external, public and system operations', async t => {
  const previous = process.env.VOYZU_DATABASE_URL;
  process.env.VOYZU_DATABASE_URL = 'postgresql://postgres:postgres@localhost/test';
  const pool = getPool();
  const contexts = [];
  t.mock.method(pool, 'connect', async () => ({
    async query(sql, params) {
      if (sql.includes('set_config')) contexts.push(params);
      return { rows: [] };
    },
    release() {},
  }));
  const loadHandler = async () => async () => {
    await getDb().mutate('UPDATE example SET value = 1');
    return NextResponse.json({});
  };
  const external = apiRoute({ access: 'public', loadHandler });
  const internal = apiRoute({ path: '/app/widgets/[code]', access: 'public', loadHandler });
  try {
    await invoke(api([external, internal], provider(user)), '/api/widgets/1');
    await invoke(api([external, internal], provider(user)), '/api/app/widgets/1');
    await invoke(api([external], provider(null)), '/api/widgets/1');
    await withMutationContext({ appName: '@example/other', actorType: 'APP', userId: 'other' },
      () => withSystemMutationContext('@example/job', () => getDb().mutate('UPDATE example SET value = 2')));
    await getDb().mutate('UPDATE example SET value = 3');
    assert.deepEqual(contexts, [
      ['@example/widgets', 'API', 'u', 'U', 'User'],
      ['@example/widgets', 'APP', 'u', 'U', 'User'],
      ['@example/widgets', 'API', '', '', ''],
      ['@example/job', 'SYSTEM', '', '', ''],
      ['', 'SYSTEM', '', '', ''],
    ]);
  } finally {
    await pool.end();
    if (previous === undefined) delete process.env.VOYZU_DATABASE_URL;
    else process.env.VOYZU_DATABASE_URL = previous;
  }
});
