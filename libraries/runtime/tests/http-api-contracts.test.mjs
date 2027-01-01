import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHttpApis } from '../src/composition/http-api-registration.ts';
import { resolveHttpApiContracts } from '../src/composition/resolve-http-api.ts';

const routes = { description: 'Catalog API', roots: { '/catalog': { description: 'Catalog', routes: {} } } };

test('Both API scopes share the same routing contract and preserve descriptions', () => {
  for (const scope of ['internal', 'external']) {
    const entries = registerHttpApis('@example/catalog', { [scope + 'Api']: { httpApiRouting: routes } });
    assert.equal(entries.length, 1);
    assert.equal(entries[0].scope, scope);
    assert.equal(entries[0].packageName, '@example/catalog');
    assert.equal(entries[0].routing.description, routes.description);
    assert.deepEqual(entries[0].routing.roots['/catalog'], { description: 'Catalog' });
    assert.doesNotThrow(() => resolveHttpApiContracts(entries));
  }
});

test('Descriptions are optional and obsolete API documentation is rejected', () => {
  assert.doesNotThrow(() => resolveHttpApiContracts(registerHttpApis('example', { externalApi: { httpApiRouting: { roots: {} } } })));
  for (const scope of ['internal', 'external']) {
    assert.throws(() => registerHttpApis('example', { [scope + 'Api']: { httpApiRouting: routes, httpApiDocumentation: {} } }), /documentation is generated/);
  }
  assert.throws(() => registerHttpApis('example', { httpApiRouting: routes }), /use internalApi\/externalApi contracts/);
});
