import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleWithFieldExamples, withFieldExamples } from '../src/api-documentation/field-examples.ts';
import { widgetSchema, createSchema } from '../../../applications/widgets/modules/widgets/widget.data-contracts.ts';

test('adds deterministic examples to named fields, nested objects, and arrays without mutating contracts', () => {
  const schema = { type: 'object', properties: {
    id: { type: 'integer', minimum: -2147483648, maximum: 2147483647 },
    code: { type: 'string', allOf: [{ type: 'string', pattern: '^[A-Z0-9_\\-]+$' }] },
    name: { type: 'string' },
    price: { anyOf: [{ type: 'number' }, { type: 'null' }] },
    colour: { type: 'string' },
    unknown: { type: 'string' },
    rows: { type: 'array', items: { type: 'object', properties: { id: { type: 'integer' } } } },
  } };
  const original = structuredClone(schema);
  const result = withFieldExamples(schema);
  const { properties } = result;
  assert.deepEqual(properties.id.examples, [10001]);
  assert.deepEqual(properties.code.examples, ['ABC-001']);
  assert.deepEqual(properties.name.examples, ['Example name']);
  assert.deepEqual(properties.price.examples, [19.95]);
  assert.deepEqual(properties.colour.examples, ['Blue']);
  assert.deepEqual(properties.rows.items.properties.id.examples, [10001]);
  assert.equal(properties.unknown.examples, undefined);
  assert.deepEqual(schema, original);
  assert.deepEqual(withFieldExamples(schema), result);
});

test('preserves authored examples and defaults and rejects incompatible mapped values', () => {
  for (const schema of [
    { type: 'integer', minimum: 10002 },
    { type: 'string' },
    { type: 'integer', enum: [2, 3] },
    { type: 'integer', examples: [42] },
    { type: 'integer', example: 42 },
    { type: 'integer', default: 42 },
    { type: 'integer', allOf: [{ minimum: 10002 }] },
  ]) assert.deepEqual(withFieldExamples(schema, 'id'), schema);
  const schema = { type: 'object', examples: [{ id: 42 }], properties: { id: { type: 'integer' } } };
  assert.deepEqual(withFieldExamples(schema), schema);
  assert.deepEqual(withFieldExamples({ type: 'string', format: 'email' }, 'email').examples, ['user@example.com']);
  assert.equal(withFieldExamples({ type: 'string' }, 'constructor').examples, undefined);
});

test('widget request and response fields get consistent example values', () => {
  const request = withFieldExamples(createSchema);
  const response = withFieldExamples(widgetSchema);
  for (const name of ['code', 'name', 'description', 'colour', 'price']) {
    assert.ok(request.properties[name].examples, name);
    assert.deepEqual(request.properties[name].examples, response.properties[name].examples);
  }
  assert.deepEqual(response.properties.id.examples, [10001]);
});

test('falls back to the original sampler when combined schema constraints reject an enhanced sample', () => {
  const schema = { type: 'object', allOf: [
    { type: 'object', properties: { id: { type: 'integer' } } },
    { type: 'object', properties: { id: { type: 'integer', minimum: 10002 } } },
  ] };
  const seen = [];
  const result = sampleWithFieldExamples(schema, schema, candidate => {
    seen.push(candidate);
    return { id: candidate.allOf[0].properties.id.examples?.[0] ?? 10002 };
  });
  assert.equal(seen.length, 2);
  assert.deepEqual(result, { id: 10002 });
  assert.equal(seen[1], schema);
});
