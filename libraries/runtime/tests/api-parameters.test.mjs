import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest, NextResponse } from 'next/server';
import { createHttpRuntime } from '../src/http/dispatch.ts';
import { parsePageParameters, validatePageRouting } from '../src/contracts/page-routing.ts';
import { registerHttpApis } from '../src/composition/http-api-registration.ts';
import { resolveHttpApiContracts } from '../src/composition/resolve-http-api.ts';

const provider = { name: 'test', load: async () => async () => ({ id: 'u', code: 'U', displayName: 'User', permissions: [] }) };
const path = { id: { type: 'integer', minimum: 1 } };
const query = {
  active: { type: 'boolean', default: true },
  limit: { type: 'integer', default: 20 },
  names: { type: 'array', items: { type: 'string' } },
  email: { type: 'string', format: 'email', required: true },
};
const load = () => async (_request, context) => NextResponse.json(context);
const route = {
  path: '/widgets/[id]', method: 'GET', request: { path, query },
  responses: { 200: { description: 'OK' } }, loadHandler: async () => load(),
};
function register(definition = route) {
  return registerHttpApis('example', { internalApi: { httpApiRouting: { roots: { '/widgets': { routes: { 'widget.get': definition } } } } } });
}
function runtime(definition = route) {
  const routes = [...resolveHttpApiContracts(register(definition)).routes.values()];
  return createHttpRuntime({ basePath: '/api', routes }, provider);
}
function request(rt, suffix, urlQuery = '') {
  return rt.GET(new NextRequest('https://example.com/api/widgets/' + suffix + urlQuery), { params: Promise.resolve({ path: ['widgets', suffix] }) });
}
test('API passes typed path and query values, defaults and arrays to the handler; page uses the same parsing', async () => {
  const response = await request(runtime(), '42', '?active=false&names=a&names=b&email=a%40example.com&extra=ignored');
  assert.equal(response.status, 200);
  const context = await response.json();
  assert.deepEqual(context, { user: { id: 'u', code: 'U', displayName: 'User', permissions: [] }, pathParams: { id: 42 }, queryParams: { active: false, limit: 20, names: ['a', 'b'], email: 'a@example.com' } });
  const page = { path: '/widgets/[id]', pageTitle: 'Widget', pathParams: path, queryParams: query, loadPage: async () => () => null };
  assert.doesNotThrow(() => validatePageRouting('example', { roots: { '/widgets': { routes: { 'widgets.page': page } } } }));
  assert.deepEqual(parsePageParameters({ ...page, id: 'widgets.page' }, 'pathParams', { id: '42' }), context.pathParams);
  assert.deepEqual(parsePageParameters({ ...page, id: 'widgets.page' }, 'queryParams', { active: 'false', names: ['a','b'], email: 'a@example.com', extra: 'ignored' }), context.queryParams);
});
test('invalid parameters return 400 and never load or invoke handler', async () => {
  let loaded = false;
  const rt = runtime({ ...route, loadHandler: async () => { loaded = true; return load(); } });
  for (const [id, query] of [['invalid','?email=a%40example.com'],['1',''],['1','?email=invalid'],['1','?email=a%40example.com&active=1'],['1','?email=a%40example.com&limit=1&limit=2']]) {
    assert.equal((await request(rt, id, query)).status, 400);
  }
  assert.equal(loaded, false);
});
test('composition validates declared roots, parameter maps, and descriptions', () => {
  assert.throws(() => register({ ...route, path: '/other/[id]' }), /outside its declared root/);
  assert.throws(() => register({ ...route, request: {} }), /must match path placeholders/);
  assert.throws(() => resolveHttpApiContracts(register({ ...route, request: { path, query: { invalid: { type: 'string', required: true, default: 'x' } } } })), /cannot have defaults/);
  assert.throws(() => resolveHttpApiContracts(register({ ...route, summary: 'Old' })), /retired route metadata/);
  assert.equal(resolveHttpApiContracts(register({ ...route, caption: 'Get widget' })).routes.get('widget.get').caption, 'Get widget');
  assert.throws(() => resolveHttpApiContracts(register({ ...route, caption: ' ' })), /caption must be a non-empty string/);
  const external = description => registerHttpApis('example', { externalApi: { httpApiRouting: {
    roots: { '/widgets': { routes: { 'widget.get': { ...route, description } } } },
  } } });
  assert.equal(resolveHttpApiContracts(external('Fetch a widget')).routes.get('widget.get').description, 'Fetch a widget');
  assert.doesNotThrow(() => resolveHttpApiContracts(external(undefined)));
  assert.throws(() => resolveHttpApiContracts(external(' ')), /description must be a non-empty string/);
});
test('static routes take priority over dynamic ones independent of registration order', async () => {
  const staticRoute = { ...route, path: '/widgets/search', request: undefined, loadHandler: async () => async () => NextResponse.json({ static: true }) };
  const routes = registerHttpApis('example', { internalApi: { httpApiRouting: { roots: { '/widgets': { routes: { 'widget.get': route, 'widget.search': staticRoute } } } } } });
  const rt = createHttpRuntime({ basePath: '/api', routes: [...resolveHttpApiContracts(routes).routes.values()] }, provider);
  assert.deepEqual(await (await request(rt, 'search')).json(), { static: true });
});


test('CDL-style allOf string constraints work for both APIs and pages', async () => {
  const codeSchema = { type: 'string', minLength: 1, pattern: '\\S', maxLength: 255,
    allOf: [{ type: 'string', pattern: '^[A-Z0-9][A-Z0-9_-]*$' }] };
  const requestDefinition = { path: { id: { schema: codeSchema } } };
  const rt = runtime({ ...route, request: requestDefinition });
  const valid = await request(rt, 'W-01');
  assert.deepEqual((await valid.json()).pathParams, { id: 'W-01' });
  for (const invalid of ['w-01', 'W%20A', '_W']) assert.equal((await request(rt, invalid)).status, 400);
  const page = { path: '/widgets/[id]', pageTitle: 'Widget', pathParams: requestDefinition.path, loadPage: async () => () => null };
  assert.doesNotThrow(() => validatePageRouting('example', { roots: { '/widgets': { routes: { 'widgets.page': page } } } }));
  assert.throws(() => parsePageParameters({ ...page, id: 'widgets.page' }, 'pathParams', { id: 'w-01' }), /does not satisfy/);
  const incompatible = { ...codeSchema, allOf: [{ type: 'integer' }] };
  assert.throws(() => resolveHttpApiContracts(register({ ...route, request: { path: { id: { schema: incompatible } } } })), /same primitive type/);
  const unsupported = { ...codeSchema, allOf: [{ type: 'string', anyOf: [{ type: 'string' }] }] };
  assert.throws(() => resolveHttpApiContracts(register({ ...route, request: { path: { id: { schema: unsupported } } } })), /unsupported URL schema keyword anyOf/);
});
