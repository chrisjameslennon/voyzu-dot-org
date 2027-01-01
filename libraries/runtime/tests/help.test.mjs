import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFullHelpUrl, resolveHelpPath, resolvePageHelp } from '../src/contracts/help.ts';
import { composeApplications } from '../src/composition/applications.ts';

test('static help supports absolute and relative destinations', () => {
  assert.equal(resolveHelpPath('overview', 'https://docs.example.com/catalog'), 'https://docs.example.com/catalog/overview');
  assert.equal(resolveHelpPath('/support', 'https://docs.example.com/catalog/'), 'https://docs.example.com/support');
  assert.equal(resolveHelpPath('https://other.example.com/help', 'https://docs.example.com/'), 'https://other.example.com/help');
  assert.equal(resolveHelpPath('products', '/help/catalog/'), '/help/catalog/products');
  assert.equal(resolveHelpPath('products?tab=stock#top'), '/products?tab=stock#top');
  assert.equal(resolveHelpPath('/help/catalog'), '/help/catalog');
  assert.equal(resolveHelpPath(undefined), undefined);
});

test('dynamic help must return a fully qualified URL and invalid destinations are unavailable', () => {
  assert.equal(resolveFullHelpUrl('https://docs.example.com/products'), 'https://docs.example.com/products');
  assert.equal(resolveFullHelpUrl('/products'), undefined);
  for (const invalid of ['', '//example.com', 'javascript:alert(1)', 'data:text/plain,help', 'https://', '\\example.com']) {
    assert.equal(resolveHelpPath(invalid), undefined);
    assert.equal(resolveFullHelpUrl(invalid), undefined);
  }
});

function registration(name, uiSurface, routeHelp = {}, applicationHelp) {
  return {
    name,
    definition: { uiSurface, pageRouting: { help: applicationHelp, roots: { ['/settings']: { routes: {
      [name + '.home']: {
        path: '/settings/' + name, pageTitle: name, access: 'public',
        loadPage: async () => { throw new Error('Must not load during composition'); },
        ...routeHelp,
      },
    } } } } },
  };
}

test('help settings follow owning application, even within a shared root', () => {
  const first = registration('first', {}, { help: { path: 'detail' } }, { baseUrl: 'https://docs.example.com/first/', defaultCaption: 'First help', defaultPath: 'overview' });
  const second = registration('second', {}, { help: { pathResolver: () => { throw new Error('Must not resolve during composition'); } } }, { baseUrl: '/help/second/', defaultCaption: 'Second help' });
  const third = registration('third', {});
  const routes = composeApplications([first, second, third]).pageRoutes;
  const owned = name => routes.find(route => route.packageName === name);
  assert.deepEqual(owned('first').applicationHelp, first.definition.pageRouting.help);
  assert.deepEqual(owned('first').help, { path: 'detail' });
  assert.deepEqual(owned('second').applicationHelp, second.definition.pageRouting.help);
  assert.equal(typeof owned('second').help.pathResolver, 'function');
  assert.equal(owned('third').applicationHelp, undefined);
  assert.equal(owned('third').help, undefined);
});

test('composition validates the help object and page overrides', () => {
  for (const invalid of [{}, { defaultCaption: ' ' }, { defaultCaption: 1 }]) {
    assert.throws(() => composeApplications([registration('first', {}, {}, invalid)]), /defaultCaption/);
  }
  assert.throws(() => composeApplications([registration('first', {}, {}, { defaultCaption: 'Help', baseUrl: 'javascript:alert(1)' })]), /baseUrl/);
  assert.throws(() => composeApplications([registration('first', {}, {}, { defaultCaption: 'Help', defaultPath: '' })]), /defaultPath/);
  assert.throws(() => composeApplications([registration('first', { overrides: { help: 'bad' } })], {uiSurfaceProvider:'first'}), /help override must be a loader/);
  assert.throws(() => composeApplications([registration('first', {}, { help: { path: 'javascript:alert(1)' } })]), /help.path/);
  assert.throws(() => composeApplications([registration('first', {}, { help: { path: 'help', pathResolver: () => undefined } })]), /help.path or help.pathResolver/);
  assert.throws(() => composeApplications([registration('first', {}, { help: { baseUrl: '/help' } })]), /unsupported help property baseUrl/);
  assert.throws(() => composeApplications([registration('first', {}, { help: { caption: '' } })]), /help.caption/);
});

test('composition rejects misplaced help defaults with migration guidance', () => {
  assert.throws(() => composeApplications([registration('first', { help: { defaultCaption: 'Help' } })]),
    /uiSurface.help is no longer supported; declare defaults in pageRouting.help/);
  const app = registration('first', {});
  app.definition.pageRouting.roots['/settings'].help = { defaultCaption: 'Help' };
  assert.throws(() => composeApplications([app]), /help belongs on pageRouting or individual routes/);
});

const context = { path: '/catalog/42', pathParams: { id: 42 }, queryParams: { tab: 'stock' } };
const route = {
  packageName: '@example/catalog', id: 'catalog.detail', pageTitle: 'Product',
  applicationHelp: { baseUrl: 'https://docs.example.com/catalog/', defaultCaption: 'Catalog help', defaultPath: 'overview' },
};

test('caption and path independently inherit or override application help', () => {
  assert.deepEqual(resolvePageHelp(route, context), {
    applicationName: '@example/catalog', routeId: 'catalog.detail', pageTitle: 'Product', path: '/catalog/42',
    caption: 'Catalog help', url: 'https://docs.example.com/catalog/overview',
  });
  assert.equal(resolvePageHelp({ ...route, help: { caption: 'Product help' } }, context).url, 'https://docs.example.com/catalog/overview');
  assert.equal(resolvePageHelp({ ...route, help: { caption: 'Product help' } }, context).caption, 'Product help');
  assert.equal(resolvePageHelp({ ...route, help: { path: 'detail' } }, context).caption, 'Catalog help');
  assert.equal(resolvePageHelp({ ...route, help: { path: 'detail' } }, context).url, 'https://docs.example.com/catalog/detail');
  assert.equal(resolvePageHelp({ ...route, help: { path: 'https://other.example.com/help' } }, context).url, 'https://other.example.com/help');
});

test('resolvePageHelp passes parsed context to the resolver and never joins the result to the base', () => {
  const help = { caption: 'Product help', pathResolver: actual => {
    assert.deepEqual(actual, context);
    return 'https://support.example.com/products/' + actual.pathParams.id;
  } };
  assert.equal(resolvePageHelp({ ...route, help }, context).url, 'https://support.example.com/products/42');
  assert.equal(resolvePageHelp({ ...route, help: { pathResolver: () => 'detail' } }, context).url, undefined);
  assert.equal(resolvePageHelp({ ...route, help: { pathResolver: () => undefined } }, context).url, undefined);
});

test('no application help hides the standard menu; a caption without a destination disables its item', () => {
  const noHelp = resolvePageHelp({ ...route, applicationHelp: undefined, help: { caption: 'Page help', path: 'detail' } }, context);
  assert.equal(noHelp.caption, undefined);
  assert.equal(noHelp.url, undefined);
  assert.equal(noHelp.applicationName, '@example/catalog');
  const missingPath = resolvePageHelp({ ...route, applicationHelp: { defaultCaption: 'Help' } }, context);
  assert.equal(missingPath.caption, 'Help');
  assert.equal(missingPath.url, undefined);
});
