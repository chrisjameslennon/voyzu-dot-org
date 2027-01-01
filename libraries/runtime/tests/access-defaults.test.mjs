import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveRouteAuthorization } from '../src/contracts/access.ts';
import { composeApplications } from '../src/composition/applications.ts';
import { registerHttpApis } from '../src/composition/http-api-registration.ts';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { createPageRuntime } from '../src/routing/pages.ts';
const checkAccess = async () => ({ decision: 'allow' });
test('route, root, application and authenticated fallback', () => {
  assert.deepEqual(resolveRouteAuthorization({}, undefined, undefined), {access:'authenticated'});
  assert.deepEqual(resolveRouteAuthorization({}, undefined, 'public'), {access:'public'});
  assert.deepEqual(resolveRouteAuthorization({}, ['admin'], 'public'), {access:['admin']});
  assert.deepEqual(resolveRouteAuthorization({access:'authenticated'}, 'public'), {access:'authenticated'});
  assert.deepEqual(resolveRouteAuthorization({access: checkAccess}, 'public'), {access: checkAccess});
  const applicationAccess = () => ({ decision: 'allow' });
  assert.deepEqual(resolveRouteAuthorization({}, undefined, applicationAccess), {access: applicationAccess});
  assert.deepEqual(resolveRouteAuthorization({}, checkAccess, applicationAccess), {access: checkAccess});
  assert.deepEqual(resolveRouteAuthorization({access:'public'}, checkAccess, applicationAccess), {access:'public'});
});
test('page composition resolves inherited access', () => {
  const route = {path:'/example',pageTitle:'Example',loadPage:async()=>()=>null};
  const result = composeApplications([{name:'example',definition:{pageRouting:{access:'public',roots:{'/example':{access:['admin'],routes:{'example.home':route}}}}}}]);
  assert.deepEqual(result.pageRoutes[0].access,['admin']);
});
test('HTTP API root defaults resolve independently, declared root wins', () => {
  const route = {path:'/example/admin/test', method:'GET', responses:{200:{description:'OK'}},loadHandler:async()=>()=>null};
  const [registration] = registerHttpApis('example',{internalApi:{httpApiRouting:{access:'public',roots:{'/example':{access:['view'],routes:{}},'/example/admin':{access:['admin'],routes:{'example.test':route}}}}}});
  assert.deepEqual(registration.routing.routes['example.test'].access,['admin']);
});

test('page composition preserves effective root access defaults for unmatched web paths', () => {
  const result = composeApplications([
    { name: 'website', definition: { pageRouting: {
      access: 'public',
      roots: {
        '/': { routes: {} },
        '/applications': { routes: {} },
        '/private': { access: ['admin'], routes: {} },
      },
    } } },
    { name: 'example', definition: { pageRouting: {
      roots: { '/example': { routes: {} } },
    } } },
  ]);
  assert.deepEqual(result.pageAccessRoots, [
    { path: '/', access: 'public' },
    { path: '/applications', access: 'public' },
    { path: '/private', access: ['admin'] },
    { path: '/example', access: 'authenticated' },
  ]);

});

test('function-based defaults apply to matched page routes, not missing paths', () => {
  const route = {path:'/example',pageTitle:'Example',loadPage:async()=>()=>null};
  const result = composeApplications([{name:'example',definition:{pageRouting:{
    access: checkAccess,
    roots:{'/example':{routes:{'example.home':route}}, '/public':{access:'public',routes:{}}}
  }}}]);
  assert.equal(result.pageRoutes[0].access, checkAccess);
  assert.deepEqual(result.pageAccessRoots, [
    {path:'/example',access:'authenticated'},
    {path:'/public',access:'public'},
  ]);
});

test('composed page, internal and external routes preserve inherited access callbacks', async t => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'voyzu-access-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const entry = path.join(root, 'application.ts');
  writeFileSync(path.join(root, 'package.json'), '{"type":"module"}');
  writeFileSync(entry, `
    const check = expected => ({pathParams}) => {
      return { decision: pathParams.code === expected ? 'allow' : 'forbidden' };
    };
    const page = (path, access) => ({
      path, pageTitle:'Widget', pathParams:{code:{type:'string'}}, access,loadPage:async()=>()=>null,
    });
    const api = (path, access) => ({
      path, method:'GET',
      responses:{200:{description:'OK'}},loadHandler:async()=>()=>null,
      access, request:{path:{code:{schema:{type:'string'}}}},
    });
    export default {
      pageRouting:{access:check('page-app'),roots:{
        '/widget':{access:check('page-root'),routes:{
          'example.page.root':page('/widget/[code]'),
          'example.page.route':page('/widget/route/[code]',check('page-route')),
          'example.page.public':page('/widget/public/[code]','public'),
        }},
        '/other':{routes:{'example.page.app':page('/other/[code]')}}
      }},
      internalApi:{httpApiRouting:{access:check('internal-app'),
        roots: {
          '/app/widgets': { access:check('internal-root'), routes: {
            'example.internal.root':api('/app/widgets/[code]'),
            'example.internal.route':api('/app/widgets/route/[code]',check('internal-route')),
            'example.internal.public':api('/app/widgets/public/[code]','public'),
          }},
          '/app/widgets/deep': { access:check('internal-deep'), routes: {
            'example.internal.deep':api('/app/widgets/deep/[code]'),
          }},
          '/app/other': { routes: { 'example.internal.app':api('/app/other/[code]') } },
        }
      }},
      externalApi:{httpApiRouting:{access:check('external-app'),
        roots: {
          '/widgets': { access:check('external-root'), routes: {
            'example.external.root':api('/widgets/[code]'),
            'example.external.route':api('/widgets/route/[code]',check('external-route')),
            'example.external.public':api('/widgets/public/[code]','public'),
          }},
          '/other': { routes: { 'example.external.app':api('/other/[code]') } },
        }}}
    };
  `);
  const definition = (await import(pathToFileURL(entry).href)).default;
  const app = { name:'example', entry, definition };
  const result = composeApplications([app]);
  const accessRoutes = [...result.pageRoutes, ...result.httpApiRoutes.map(route => ({...route, path: '/api' + route.path}))];
  const { pageAccessRoots } = result;
  for (const [routePath, code] of [
    ['/widget/[code]','page-root'], ['/widget/route/[code]','page-route'], ['/other/[code]','page-app'],
    ['/api/app/widgets/[code]','internal-root'], ['/api/app/widgets/deep/[code]','internal-deep'],
    ['/api/app/widgets/route/[code]','internal-route'], ['/api/app/other/[code]','internal-app'],
    ['/api/widgets/[code]','external-root'], ['/api/widgets/route/[code]','external-route'], ['/api/other/[code]','external-app'],
  ]) {
    const route = accessRoutes.find(route => route.path === routePath);
    assert.equal(typeof route?.access, 'function');
    assert.deepEqual(await route.access({pathParams:{code}}), { decision: 'allow' });
    assert.deepEqual(await route.access({pathParams:{code:'denied'}}), { decision: 'forbidden' });
  }
  for (const routePath of ['/widget/public/[code]','/api/app/widgets/public/[code]','/api/widgets/public/[code]']) {
    assert.equal(accessRoutes.find(route => route.path === routePath)?.access, 'public');
  }
  assert.deepEqual(pageAccessRoots, [{path:'/widget',access:'authenticated'},{path:'/other',access:'authenticated'}]);
  const resolve = createPageRuntime(result.pageRoutes, pageAccessRoots, { name:'example',load:async()=>async()=>null });
  assert.equal((await resolve('/widget/no/such/page', { url: '/widget/no/such/page', method: 'GET', headers: new Headers(), cookies: { get: () => undefined } })).kind, 'unauthenticated');
});
