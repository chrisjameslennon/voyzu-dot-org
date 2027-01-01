import assert from "node:assert/strict";
import test from "node:test";
import Type from "typebox";
import { formatSchemaType, presentSchema } from "../src/components/properties-panel/schema-presentation.ts";

const type = schema => formatSchemaType(presentSchema(schema));
const fields = schema => Object.fromEntries(presentSchema(schema).fields.map(field => [field.name, field]));

test("TypeBox nullable strings, numbers, enums and required flags are correctly presented", () => {
  const widget = Type.Object({
    id: Type.Integer(),
    description: Type.Optional(Type.Union([Type.String({ description: "Additional information" }), Type.Null()])),
    price: Type.Optional(Type.Union([Type.Number(), Type.Null()])),
    status: Type.Union([Type.Literal("ACTIVE"), Type.Literal("INACTIVE")], { description: "Widget lifecycle status" }),
  });
  const result = fields(widget);
  assert.equal(formatSchemaType(result.id.schema), "integer");
  assert.equal(formatSchemaType(result.description.schema), "string · nullable");
  assert.equal(result.description.schema.description, "Additional information");
  assert.equal(result.description.required, false);
  assert.equal(formatSchemaType(result.price.schema), "number · nullable");
  assert.equal(formatSchemaType(result.status.schema), "string · enum");
  assert.deepEqual(result.status.schema.values, ["ACTIVE", "INACTIVE"]);
  assert.equal(result.status.schema.description, "Widget lifecycle status");
  assert.equal(result.status.required, true);
});

test("schema type arrays, null-only, explicit nullable, constants and enum values", () => {
  assert.equal(type({ type: ["integer", "null"] }), "integer · nullable");
  assert.equal(type({ type: ["null"] }), "null");
  assert.equal(type({ type: "string", nullable: true }), "string · nullable");
  assert.equal(type(Type.Literal("A")), "string · literal");
  assert.equal(type({ const: 2 }), "integer · literal");
  assert.equal(type({ const: null }), "null · literal");
  assert.equal(type({ enum: [1, 2, 3] }), "integer · enum");
  const nullableEnum = presentSchema(Type.Union([Type.Literal("A"), Type.Literal("B"), Type.Null()]));
  assert.equal(formatSchemaType(nullableEnum), "string · enum · nullable");
  assert.deepEqual(nullableEnum.values, ["A", "B", null]);
  assert.equal(type({ type: "string", format: "uuid" }), "string · uuid");
});

test("mixed unions show the member types without inventing enum values", () => {
  const result = presentSchema(Type.Union([Type.String(), Type.Number(), Type.Literal(true)]));
  assert.equal(formatSchemaType(result), "string | number | boolean");
  assert.equal(result.values, undefined);
});

test("nested nullable objects retain fields and required status; true object alternatives stay separate", () => {
  const nullable = presentSchema(Type.Union([Type.Object({ id: Type.Integer(), name: Type.Optional(Type.String()) }), Type.Null()]));
  assert.equal(formatSchemaType(nullable), "object · nullable");
  assert.deepEqual(nullable.fields.map(field => [field.name, field.required]), [["id", true], ["name", false]]);
  const alternatives = presentSchema({ oneOf: [Type.Object({ a: Type.String() }), Type.Object({ b: Type.Number() })] });
  assert.deepEqual(alternatives.fields.map(field => field.name), ["One of 1", "One of 2"]);
  assert.deepEqual(alternatives.fields.map(field => field.schema.fields.map(child => [child.name, child.required])), [[["a", true]], [["b", true]]]);
});

test("intersections merge object fields and required flags; scalar constraints do not create bogus object types", () => {
  const intersected = presentSchema(Type.Intersect([
    Type.Object({ id: Type.Integer(), name: Type.Optional(Type.String()) }),
    Type.Object({ name: Type.String(), active: Type.Boolean() }),
  ]));
  assert.equal(formatSchemaType(intersected), "object");
  assert.deepEqual(intersected.fields.map(field => [field.name, field.required]), [["id", true], ["name", true], ["active", true]]);
  assert.equal(formatSchemaType(intersected.fields[1].schema), "string");
  assert.equal(type({ type: "string", allOf: [{ pattern: "^W" }, { type: "string" }] }), "string");
});

test("arrays, tuples and records retain their item or value types instead of displaying as object", () => {
  assert.equal(type(Type.Array(Type.String())), "array of string");
  const records = presentSchema(Type.Array(Type.Object({ code: Type.String() })));
  assert.equal(formatSchemaType(records), "array of object");
  assert.deepEqual(records.fields.map(field => [field.name, field.required]), [["code", true]]);
  const enumArray = presentSchema(Type.Array(Type.Union([Type.Literal("A"), Type.Literal("B")])));
  assert.equal(formatSchemaType(enumArray), "array of string");
  assert.deepEqual(enumArray.fields[0].schema.values, ["A", "B"]);
  const tuple = presentSchema(Type.Tuple([Type.String(), Type.Integer()]));
  assert.equal(formatSchemaType(tuple), "tuple");
  assert.deepEqual(tuple.fields.map(field => [field.name, formatSchemaType(field.schema), field.required]), [["[0]", "string", true], ["[1]", "integer", true]]);
  const modernTuple = presentSchema({ type: "array", prefixItems: [{ type: "string" }, { type: "number" }], items: false, minItems: 1 });
  assert.deepEqual(modernTuple.fields.map(field => field.required), [true, false]);
  const record = presentSchema(Type.Record(Type.String(), Type.Number()));
  assert.equal(formatSchemaType(record), "object");
  assert.equal(formatSchemaType(record.fields[0].schema), "number");
  const dictionary = presentSchema({ type: "object", additionalProperties: { type: "boolean" } });
  assert.equal(formatSchemaType(dictionary.fields[0].schema), "boolean");
});

test("local references resolve without recursive expansion; unknown schemas remain honest", () => {
  const root = {
    type: "object",
    properties: { child: { $ref: "#/$defs/Child" }, unresolved: { $ref: "#/$defs/Missing" } },
    $defs: { Child: { type: "object", properties: { id: { type: "integer" }, next: { $ref: "#/$defs/Child" } } } },
  };
  const result = fields(root);
  assert.equal(formatSchemaType(result.child.schema), "object");
  assert.equal(formatSchemaType(result.child.schema.fields[0].schema), "integer");
  assert.equal(formatSchemaType(result.child.schema.fields[1].schema), "recursive reference");
  assert.match(formatSchemaType(result.unresolved.schema), /^reference/);
  assert.equal(type(Type.Any()), "any");
  assert.equal(type(Type.Unknown()), "any");
  assert.equal(type(Type.Never()), "never");
  assert.equal(type(true), "any");
  assert.equal(type(false), "never");
});

test("API Explorer still omits audit fields in newly supported schema forms", async () => {
  const { omitAuditFromSchema } = await import("../../../applications/api-explorer/modules/http-api-reference/common/presentation-filter.ts");
  const model = Type.Object({ audit: Type.String(), id: Type.Integer() });
  const schema = { type: "array", items: [model, { $ref: "#/$defs/Model" }], $defs: { Model: model } };
  const result = presentSchema(omitAuditFromSchema(schema));
  for (const item of result.fields) assert.deepEqual(item.schema.fields.map(field => field.name), ["id"]);
  assert.ok(model.properties.audit);
});
