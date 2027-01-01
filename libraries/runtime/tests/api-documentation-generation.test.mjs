import test from 'node:test';
import assert from 'node:assert/strict';
import { NextResponse } from 'next/server';
import Type from 'typebox';
import { httpApiRootFolder, httpApiPackageFolder, httpApiRootUrl } from '../src/composition/resolve-http-api.ts';
import { registerHttpApis } from '../src/composition/http-api-registration.ts';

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
  responses: { 200: { description: 'OK', body: Type.Object({ id: Type.Integer({ minimum: -2147483648 }), code: Type.String() }) } }, loadHandler: async () => load(),
};

test('published OpenAPI includes operation metadata and typed URL parameter constraints', async t => {
  const { generateOperationDocs } = await import('../src/api-documentation/generate-operation-docs.ts');
  const { generateOpenApi } = await import('../src/api-documentation/generate-openapi.ts');
  const { mkdtempSync, readFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const root = mkdtempSync(join(tmpdir(), 'voyzu-api-docs-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const registrations = registerHttpApis('@example/catalog', {
    internalApi: { httpApiRouting: { roots: { '/app/widgets': { routes: {
      'widget.internal': { ...route, path: '/app/widgets/[id]' },
    } } } } },
    externalApi: { httpApiRouting: {
      description: 'Catalog API',
      roots: {
        '/widgets': { description: 'Widgets', routes: { 'widget.get': { ...route, caption: 'Get widget', description: 'Fetch a widget' } } },
        '/widgets/reports': { routes: { 'widget.report': { ...route, path: '/widgets/reports', request: undefined } } },
      },
    } },
  });
  generateOperationDocs({ workspaceRoot: root, outputDir: 'docs', registrations });
  const outputFile = join(root, 'openapi.json');
  generateOpenApi({ workspaceRoot: root, operationDocsDir: join(root, 'docs'), outputFile });
  const document = JSON.parse(readFileSync(outputFile, 'utf8'));
  const operation = document.paths['/api/widgets/{id}'].get;
  assert.equal(operation.summary, 'Get widget');
  assert.equal(document.paths['/api/widgets/reports'].get.summary, undefined);
  assert.equal(document.paths['/api/app/widgets/{id}'], undefined);
  assert.equal(document.paths['/api/widgets/reports'].get.description, undefined);
  assert.equal(document.tags.find(tag => tag.name === '@example/catalog: /widgets').description, 'Widgets');
  const folder = join(root, 'docs', httpApiPackageFolder('@example/catalog'));
  const rootDoc = JSON.parse(readFileSync(join(folder, httpApiRootFolder('/widgets'), 'root-doc.json'), 'utf8'));
  assert.equal(rootDoc.path, '/api/widgets');
  assert.equal(rootDoc.description, 'Widgets');
  const nav = JSON.parse(readFileSync(join(root, 'docs', 'navigation.json'), 'utf8'));
  assert.equal(nav[0].label, '@example/catalog');
  assert.equal(nav[0].items[0].label, '/widgets');
  assert.equal(nav[0].items[0].children[0].label, 'Get widget');
  assert.equal(nav[0].items[1].children[0].label, 'GET /');
  const operationDoc = JSON.parse(readFileSync(join(folder, httpApiRootFolder('/widgets'), rootDoc.operations[0].file), 'utf8'));
  assert.equal(operationDoc.caption, 'Get widget');
  assert.equal(nav[0].items[0].children[0].path, httpApiRootUrl('@example/catalog', '/widgets') + '#widget.get');
  assert.equal(operation.description, 'Fetch a widget');
  const params = Object.fromEntries(operation.parameters.map(p => [p.name, p]));
  assert.equal(params.id.schema.type, 'integer');
  assert.equal(params.id.example, 10001);
  assert.equal(params.email.example, 'user@example.com');
  assert.equal(params.limit.example, 20);
  assert.deepEqual(operation.responses['200'].content['application/json'].example, { id: 10001, code: 'ABC-001' });
  assert.equal(operation.responses['200'].content['application/json'].schema.properties.id.examples, undefined);
  assert.equal(params.active.schema.default, true);
  assert.equal(params.limit.schema.default, 20);
  assert.equal(params.email.required, true);
  assert.equal(params.email.schema.format, 'email');
});

