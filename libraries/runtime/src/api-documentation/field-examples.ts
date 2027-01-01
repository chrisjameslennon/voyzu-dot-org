import type { TSchema } from "typebox";
import { compileSchema } from "@voyzu/toolkit/validation";

type JsonSchema = Record<string, unknown>;

/** Shared, deterministic example values. These are documentation hints, not runtime defaults. */
const FIELD_EXAMPLES: Readonly<Record<string, string | number>> = {
  id: 10001,
  code: "ABC-001",
  name: "Example name",
  description: "Example description",
  price: 19.95,
  colour: "Blue",
  quantity: 10,
  email: "user@example.com",
};

function isSchema(value: unknown): value is JsonSchema {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function hasAuthoredValue(schema: JsonSchema): boolean {
  if (schema.example !== undefined || (Array.isArray(schema.examples) && schema.examples.length > 0) ||
      schema.default !== undefined || schema.const !== undefined) return true;
  // An example on a union/intersection branch is also application-authored.
  return ["allOf", "anyOf", "oneOf"].some(key =>
    Array.isArray(schema[key]) && schema[key].some(branch => isSchema(branch) && hasAuthoredValue(branch)));
}

function accepts(schema: JsonSchema, value: unknown): boolean {
  try {
    return compileSchema(schema as TSchema).Check(value);
  } catch {
    // Unsupported or unresolved schemas must be left to the sampler.
    return false;
  }
}

/** Add valid field examples to a sampling-only copy of an already resolved JSON Schema. */
export function withFieldExamples(schema: JsonSchema, fieldName?: string): JsonSchema {
  if (hasAuthoredValue(schema)) return schema;
  if (fieldName !== undefined && Object.hasOwn(FIELD_EXAMPLES, fieldName)) {
    const example = FIELD_EXAMPLES[fieldName];
    if (accepts(schema, example)) return { ...schema, examples: [example] };
  }

  const result = { ...schema };
  if (isSchema(schema.properties)) {
    result.properties = Object.fromEntries(Object.entries(schema.properties).map(([name, property]) =>
      [name, isSchema(property) ? withFieldExamples(property, name) : property]));
  }
  if (isSchema(schema.items)) result.items = withFieldExamples(schema.items);
  for (const key of ["items", "prefixItems", "allOf", "anyOf", "oneOf"]) {
    const children = schema[key];
    if (Array.isArray(children)) result[key] = children.map(child => isSchema(child) ? withFieldExamples(child) : child);
  }
  if (isSchema(schema.additionalProperties)) result.additionalProperties = withFieldExamples(schema.additionalProperties);
  return result;
}

/** Keep the sampler's original behaviour if combined schema constraints reject the enriched sample. */
export function sampleWithFieldExamples(
  schema: JsonSchema,
  resolvedSchema: JsonSchema,
  sample: (schema: JsonSchema) => unknown,
  fieldName?: string,
): unknown {
  const enhanced = sample(withFieldExamples(resolvedSchema, fieldName));
  return accepts(schema, enhanced) ? enhanced : sample(resolvedSchema);
}
