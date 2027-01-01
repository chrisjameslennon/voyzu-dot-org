import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRouteAccess, validateRouteAuthorization, validateRouteAuthorizationResult } from '../src/contracts/access.ts';
import { composeUiSurfaces } from '../src/composition/navigation.ts';

const user = { id: '1', code: 'J', displayName: 'J', permissions: ['A', 'B'] };
const route = (id, rootPath, path, access = 'public') => ({ id, rootPath, path, access, packageName: 'example' });
const entry = (label, routeId, leftNavMenuItems) => ({ label, ...(routeId ? { routeId } : {}), ...(leftNavMenuItems ? { leftNavMenuItems } : {}) });
const menu = routeId => [{ label: 'Group', items: [{ label: 'Home', routeId }] }];
const registration = (navigation, packageName = 'example', roots = ['/app']) =>
  ({ packageName, roots, surface: { navigation } });

test('permissions are all-of, nullable and default authenticated', () => {
  assert.equal(evaluateRouteAccess(undefined, null), 'unauthenticated');
  assert.equal(evaluateRouteAccess('authenticated', null), 'unauthenticated');
  assert.equal(evaluateRouteAccess('public', null), 'allow');
  assert.equal(evaluateRouteAccess(undefined, user), 'allow');
  assert.equal(evaluateRouteAccess(['A', 'B'], user), 'allow');
  assert.equal(evaluateRouteAccess(['A', 'MISSING'], user), 'forbidden');
});

test('admin and implementer permissions are independent and case-sensitive', () => {
  const implementer = { ...user, permissions: ['implementer'] };
  assert.equal(evaluateRouteAccess(['implementer'], implementer), 'allow');
  assert.equal(evaluateRouteAccess(['admin'], implementer), 'forbidden');
  assert.equal(evaluateRouteAccess(['implementer'], { ...user, permissions: ['IMPLEMENTER'] }), 'forbidden');
  assert.equal(evaluateRouteAccess(['implementer'], { ...user, permissions: ['admin'] }), 'forbidden');
});

test('invalid and obsolete route access policies fail validation', () => {
  for (const definition of [
    { access: [] }, { access: [''] }, { access: ['A'], authorize: async () => {} },
    { authorize: async () => {} }, { access: {} },
    { public: true }, { adminRequired: true }, { auth: { required: false } },
  ]) assert.throws(() => validateRouteAuthorization(definition, 'route'));
  assert.doesNotThrow(() => validateRouteAuthorization({ access: 'public' }, 'route'));
  assert.doesNotThrow(() => validateRouteAuthorization({ access: async () => ({ decision: 'allow' }) }, 'route'));
  assert.throws(() => validateRouteAuthorization({ authorize: async () => {} }, 'route'), /declare a function in access/);
});

test('primary navigation composes slot, route and ordered menu metadata', () => {
  const routes = [route('app.home', '/app', '/app'), route('app.next', '/app', '/app/next')];
  const result = composeUiSurfaces([registration({ topNav: [entry('App', 'app.home', [
    { label: 'Home', routeId: 'app.home' },
    { label: 'Reports', items: [{ label: 'Next', routeId: 'app.next' }] },
    { label: 'More', children: [{ label: 'Help', path: '/app/help' }] },
  ])] })], routes, { logo: '/branding/logo.svg' });
  assert.equal(result.logo, '/branding/logo.svg');
  assert.equal(result.topNavigation[0].id, 'example:topNav:app.home');
  assert.equal(result.topNavigation[0].slot, 'topNav');
  assert.deepEqual(result.areas[0].ownedRouteIds, ['app.home', 'app.next']);
  assert.deepEqual(result.areas[0].leftNav.map(group => group.label), [undefined, 'Reports', undefined]);
  assert.equal(result.areas[0].leftNav[2].items[0].children[0].path, '/app/help');
  assert.equal(result.areas[0].routePolicies['app.home'].access, 'public');
});

test('Settings contributors merge without visible primary items', () => {
  const routes = [route('app.settings', '/settings', '/settings/info'), route('app.more', '/settings', '/settings/more')];
  const result = composeUiSurfaces([
    registration({ settings: [entry('Settings', undefined, menu('app.settings'))] }),
    registration({ settings: [entry('More', undefined, [{ label: 'More', routeId: 'app.more' }])] }, 'other'),
  ], routes);
  assert.equal(result.topNavigation.length, 0);
  assert.equal(result.developerNavigation.length, 0);
  assert.deepEqual(result.areas.find(area => area.slot === 'settings')?.leftNav.map(group => group.label), ['Group', 'More']);
});

test('duplicate navigation destinations fail across applications', () => {
  const routes = [route('app.home', '/app', '/app')];
  assert.throws(() => composeUiSurfaces([
    registration({ topNav: [entry('Same', 'app.home')] }),
    registration({ developerNav: [entry('Same', 'app.home')] }, 'other'),
  ], routes), /belongs to both/);
});

test('unknown navigation routes and duplicate page-root ownership fail', () => {
  const routes = [route('app.home', '/app', '/app'), route('app.next', '/app', '/app/next')];
  assert.throws(() => composeUiSurfaces([registration({ topNav: [entry('Bad', 'missing')] })], routes), /unknown primary route/);
  assert.throws(() => composeUiSurfaces([registration({ topNav: [entry('First', 'app.home'), entry('Second', 'app.next')] })], routes), /page root .* belongs to both/);
});

test('application navigation determines slot, label and order', () => {
  const routes = [route('app.home', '/app', '/app'), route('app.other', '/other', '/other')];
  const result = composeUiSurfaces([registration({ developerNav: [
    { ...entry('UI Reference', 'app.home'), order: 30 },
    { ...entry('API Explorer', 'app.other'), order: 10 },
  ] }, 'example', ['/app', '/other'])], routes);
  assert.equal(result.topNavigation.length, 0);
  assert.deepEqual(result.developerNavigation.map(item => item.label), ['API Explorer', 'UI Reference']);
  assert.equal(result.developerNavigation[1].slot, 'developerNav');
});

test('nested roots allowed and explicit roots must be registered', () => {
  const routes = [route('app.home', '/app', '/app'), route('app.more', '/app/deep', '/app/deep')];
  const result = composeUiSurfaces([registration({ topNav: [entry('Parent', 'app.home')], developerNav: [entry('Child', 'app.more')] }, 'example', ['/app', '/app/deep'])], routes);
  assert.equal(result.areas.length, 2);
  assert.throws(() => composeUiSurfaces([registration({ topNav: [{ ...entry('App', 'app.home'), roots: ['/missing'] }] })], routes), /unknown page root/);
});

test('placeholder paths stay inside application-owned page roots', () => {
  const routes = [route('app.home', '/app', '/app')];
  const bad = entry('App', 'app.home', [{ label: 'Outside', path: '/other/hidden' }]);
  assert.throws(() => composeUiSurfaces([registration({ topNav: [bad] })], routes), /placeholder path must remain/);
  const good = entry('App', 'app.home', [{ label: 'Inside', path: '/app/help' }]);
  assert.doesNotThrow(() => composeUiSurfaces([registration({ topNav: [good] })], routes));
});

test('function-based access is represented without evaluating it', () => {
  const routes = [route('app.home', '/app', '/app', () => { throw new Error('must not run during composition'); })];
  const result = composeUiSurfaces([registration({ topNav: [entry('App', 'app.home', menu('app.home'))] })], routes);
  assert.deepEqual(result.areas[0].routePolicies['app.home'], { access: undefined, custom: true });
  assert.deepEqual(JSON.parse(JSON.stringify(result.areas[0].routePolicies['app.home'])), { custom: true });
});

test('only the designated provider can override complete slots; no generated navigation for replaced slots', () => {
  const loader = () => { throw new Error('must remain lazy'); };
  const provider = { packageName: 'provider', roots: [], surface: { overrides: { topNav: loader, developerNav: loader, settings: loader, help: loader, user: loader } } };
  assert.throws(() => composeUiSurfaces([provider], []), /only the designated UI Surface provider/);
  assert.throws(() => composeUiSurfaces([provider], [], {uiSurfaceProvider: 'missing'}), /provider must be an enabled application/);
  const result = composeUiSurfaces([provider], [], { uiSurfaceProvider: 'provider' });
  assert.deepEqual(result.areas, []);
  assert.deepEqual(result.replacements, { topNav: 'provider', developerNav: 'provider', settings: 'provider', help: 'provider', user: 'provider' });
  for (const slot of ['topNav', 'developerNav', 'settings']) {
    assert.throws(() => composeUiSurfaces([registration({ [slot]: [entry('App', 'app.home')] }), provider], [route('app.home','/app','/app')], {uiSurfaceProvider:'provider'}), /cannot contribute to overridden slot/);
  }
  assert.throws(() => composeUiSurfaces([{...provider, surface: { overrides: {brand: loader} }}], [], {uiSurfaceProvider:'provider'}), /unknown override slot/);
  assert.throws(() => composeUiSurfaces([{...provider, surface: { 'topnav.brand': '/logo.svg' }}], [], {uiSurfaceProvider:'provider'}), /unsupported contribution/);
});

test('custom authorization results require an explicit decision and local denial redirects', () => {
  assert.deepEqual(validateRouteAuthorizationResult({ decision: 'allow' }), { decision: 'allow' });
  for (const decision of ['unauthenticated', 'forbidden']) {
    assert.deepEqual(validateRouteAuthorizationResult({ decision }), { decision });
    assert.deepEqual(validateRouteAuthorizationResult({ decision, redirectTo: '/login?next=%2Fwidgets#start' }),
      { decision, redirectTo: '/login?next=%2Fwidgets#start' });
  }
  for (const result of [undefined, null, 'allow', true, {}, [], { decision: 'unknown' }, { decision: 'allow', redirectTo: '/login' }]) {
    assert.throws(() => validateRouteAuthorizationResult(result), /Invalid route authorization result/);
  }
  for (const redirectTo of ['https://outside.test', '//outside.test', '/\\outside.test', '/.//outside.test', '/%2e%2e//outside.test', 'login', '/\t/outside.test', '', 123, null]) {
    assert.throws(() => validateRouteAuthorizationResult({ decision: 'forbidden', redirectTo }), /project-relative URL/);
  }
});
