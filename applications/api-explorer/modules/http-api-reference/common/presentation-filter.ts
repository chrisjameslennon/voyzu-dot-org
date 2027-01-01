import type { JsonSchema, JsonSchemaValue } from "@voyzu/components";

/** Hide audit metadata in every schema branch, including tuples and references. */
export function omitAuditFromSchema<TSchema extends JsonSchemaValue | undefined>(schema: TSchema): TSchema {
  if (!schema || typeof schema !== "object") return schema;

  const next: JsonSchema = { ...schema };
  const map = (entries: Record<string, JsonSchemaValue>) =>
    Object.fromEntries(Object.entries(entries).map(([name, value]) => [name, omitAuditFromSchema(value)]));
  if (schema.properties) {
    next.properties = map(Object.fromEntries(Object.entries(schema.properties).filter(([name]) => name !== "audit")));
  }
  if (schema.required) next.required = schema.required.filter(name => name !== "audit");
  if (schema.items !== undefined) next.items = Array.isArray(schema.items)
    ? schema.items.map(item => omitAuditFromSchema(item))
    : omitAuditFromSchema(schema.items as JsonSchemaValue);
  if (schema.prefixItems) next.prefixItems = schema.prefixItems.map(omitAuditFromSchema);
  if (schema.additionalItems !== undefined) next.additionalItems = omitAuditFromSchema(schema.additionalItems);
  if (schema.additionalProperties !== undefined) next.additionalProperties = omitAuditFromSchema(schema.additionalProperties);
  if (schema.patternProperties) next.patternProperties = map(schema.patternProperties);
  if (schema.oneOf) next.oneOf = schema.oneOf.map(omitAuditFromSchema);
  if (schema.anyOf) next.anyOf = schema.anyOf.map(omitAuditFromSchema);
  if (schema.allOf) next.allOf = schema.allOf.map(omitAuditFromSchema);
  if (schema.not !== undefined) next.not = omitAuditFromSchema(schema.not);
  if (schema.$defs) next.$defs = map(schema.$defs);
  if (schema.definitions) next.definitions = map(schema.definitions);
  return next as TSchema;
}

export function omitAuditFromExample<TValue>(value: TValue): TValue {
  if (Array.isArray(value)) {
    return value.map((item) => omitAuditFromExample(item)) as TValue;
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value)
      .filter(([name]) => name !== "audit")
      .map(([name, property]) => [name, omitAuditFromExample(property)]),
  ) as TValue;
}
