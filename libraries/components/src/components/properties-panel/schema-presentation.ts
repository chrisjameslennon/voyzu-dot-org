import type { ReactNode } from "react";

export type JsonSchemaType = "string" | "number" | "integer" | "boolean" | "object" | "array" | "null";
export type JsonSchemaValue = JsonSchema | boolean;

export interface JsonSchema {
  type?: JsonSchemaType | readonly JsonSchemaType[];
  description?: ReactNode;
  enum?: readonly unknown[];
  const?: unknown;
  nullable?: boolean;
  format?: string;
  required?: readonly string[];
  properties?: Record<string, JsonSchemaValue>;
  items?: JsonSchemaValue | readonly JsonSchemaValue[];
  prefixItems?: readonly JsonSchemaValue[];
  minItems?: number;
  additionalItems?: JsonSchemaValue;
  additionalProperties?: JsonSchemaValue;
  patternProperties?: Record<string, JsonSchemaValue>;
  anyOf?: readonly JsonSchemaValue[];
  oneOf?: readonly JsonSchemaValue[];
  allOf?: readonly JsonSchemaValue[];
  not?: JsonSchemaValue;
  $ref?: string;
  $defs?: Record<string, JsonSchemaValue>;
  definitions?: Record<string, JsonSchemaValue>;
}

export interface SchemaField {
  name: string;
  required: boolean;
  schema: SchemaPresentation;
}

export interface SchemaPresentation {
  types: string[];
  fields: SchemaField[];
  description?: ReactNode;
  values?: unknown[];
  format?: string;
}

const unique = <T,>(values: readonly T[]): T[] => [...new Set(values)];
const empty = (type: string): SchemaPresentation => ({ types: [type], fields: [] });
const valueKey = (value: unknown) => JSON.stringify(value);
function uniqueValues(values: unknown[]): unknown[] {
  return [...new Map(values.map(value => [valueKey(value), value])).values()];
}
function literalType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}
function commonDescription(views: SchemaPresentation[]): ReactNode | undefined {
  const descriptions = unique(views.map(view => view.description).filter(value => value != null && value !== ""));
  return descriptions.length === 1 ? descriptions[0] : undefined;
}

export function formatSchemaType(view: SchemaPresentation): string {
  const nullable = view.types.includes("null") && view.types.length > 1;
  const types = nullable ? view.types.filter(type => type !== "null") : view.types;
  return (types.join(" | ") || "any")
    + (view.values?.length ? view.values.length === 1 ? " · literal" : " · enum" : "")
    + (nullable ? " · nullable" : "")
    + (view.format ? " · " + view.format : "");
}

export function formatSchemaValue(value: unknown): string {
  return value === null ? "null" : typeof value === "object" ? JSON.stringify(value) : String(value);
}

function intersect(views: SchemaPresentation[]): SchemaPresentation {
  const types = unique(views.flatMap(view => view.types).filter(type => type !== "any"));
  // Compatible TypeBox intersections commonly add object fields or scalar constraints.
  // Do not flatten a union into an intersection: preserve each operand's label.
  const typed = views.filter(view => !view.types.includes("any") || view.types.length > 1);
  const labels = unique(typed.map(view => view.types.length > 1 ? "(" + view.types.join(" | ") + ")" : view.types[0]));
  const fields = new Map<string, SchemaField>();
  for (const view of views) {
    for (const field of view.fields) {
      const previous = fields.get(field.name);
      fields.set(field.name, previous ? {
        name: field.name,
        required: previous.required || field.required,
        schema: intersect([previous.schema, field.schema]),
      } : field);
    }
  }
  const constrained = views.flatMap(view => view.values ? [view.values] : []);
  const values = constrained.length ? constrained[0].filter(value => constrained.every(group => group.some(candidate => valueKey(candidate) === valueKey(value)))) : undefined;
  const format = unique(views.flatMap(view => view.format ? [view.format] : []));
  return {
    types: views.some(view => view.types.includes("never")) || (values && !values.length) ? ["never"] :
      typed.length === 1 ? typed[0].types : types.length <= 1 ? types.length ? types : ["any"] : [labels.join(" & ")],
    fields: [...fields.values()],
    description: commonDescription(views),
    ...(values?.length ? { values } : {}),
    ...(format.length === 1 ? { format: format[0] } : {}),
  };
}

function union(views: SchemaPresentation[], exclusive: boolean): SchemaPresentation {
  const types = unique(views.flatMap(view => view.types));
  const nonNull = views.filter(view => !(view.types.length === 1 && view.types[0] === "null"));
  const structured = nonNull.filter(view => view.fields.length);
  // Nullable objects retain their normal field layout. Genuine alternatives
  // get separate rows so their respective required properties remain accurate.
  const fields = structured.length && nonNull.length > 1
    ? nonNull.map((schema, index) => ({ name: `${exclusive ? "One of" : "Option"} ${index + 1}`, required: false, schema }))
    : structured[0]?.fields ?? [];
  const values = views.every(view => view.values !== undefined || (view.types.length === 1 && view.types[0] === "null"))
    ? uniqueValues(views.flatMap(view => view.values ?? [null])) : undefined;
  const format = unique(nonNull.flatMap(view => view.format ? [view.format] : []));
  return {
    types: types.length ? types : ["never"],
    fields,
    description: commonDescription(nonNull.length ? nonNull : views),
    ...(values?.length ? { values } : {}),
    ...(format.length === 1 && nonNull.every(view => view.format === format[0]) ? { format: format[0] } : {}),
  };
}

function localReference(root: JsonSchemaValue, ref: string): JsonSchemaValue | undefined {
  if (ref === "#") return root;
  if (!ref.startsWith("#/")) return undefined;
  try {
    const parts = decodeURIComponent(ref.slice(2)).split("/").map(part => part.replace(/~1/g, "/").replace(/~0/g, "~"));
    let value: unknown = root;
    for (const part of parts) {
      if (!value || typeof value !== "object" || !Object.hasOwn(value, part)) return undefined;
      value = (value as Record<string, unknown>)[part];
    }
    if (typeof value === "boolean" || (value && typeof value === "object" && !Array.isArray(value))) return value as JsonSchemaValue;
  } catch { /* Invalid or unsupported reference; show its name rather than invent a type. */ }
  return undefined;
}

export function presentSchema(root: JsonSchemaValue): SchemaPresentation {
  function visit(schema: JsonSchemaValue, ancestors: ReadonlySet<JsonSchemaValue>): SchemaPresentation {
    if (typeof schema === "boolean") return empty(schema ? "any" : "never");
    if (ancestors.has(schema)) return empty("recursive reference");
    const next = new Set(ancestors).add(schema);
    const describe = (value: JsonSchemaValue) => visit(value, next);
    const parts: SchemaPresentation[] = [];
    if (schema.$ref) {
      const target = localReference(root, schema.$ref);
      parts.push(target !== undefined ? describe(target) : empty("reference (" + schema.$ref + ")"));
    }
    const values = schema.enum ? [...schema.enum] : Object.hasOwn(schema, "const") ? [schema.const] : undefined;
    const explicitTypes = typeof schema.type === "string" ? [schema.type] : schema.type ? [...schema.type] : [];
    const types = explicitTypes.length ? explicitTypes : values?.length ? unique(values.map(literalType)) :
      schema.properties || schema.patternProperties || schema.additionalProperties !== undefined ? ["object"] :
      schema.items !== undefined || schema.prefixItems ? ["array"] : [];
    const fields: SchemaField[] = [];
    if (types.includes("object")) {
      for (const [name, property] of Object.entries(schema.properties ?? {})) {
        fields.push({ name, required: schema.required?.includes(name) ?? false, schema: describe(property) });
      }
      for (const [pattern, value] of Object.entries(schema.patternProperties ?? {})) {
        fields.push({ name: `[key: ${pattern}]`, required: false, schema: describe(value) });
      }
      if (schema.additionalProperties !== undefined && schema.additionalProperties !== false) {
        fields.push({ name: "[additional properties]", required: false, schema: describe(schema.additionalProperties) });
      }
    }
    const tuple = schema.prefixItems ?? (Array.isArray(schema.items) ? schema.items as readonly JsonSchemaValue[] : undefined);
    const arrayItem = tuple ? schema.prefixItems ? schema.items : schema.additionalItems : schema.items;
    const ownTypes = types.map(type => {
      if (type !== "array") return type;
      if (tuple) {
        tuple.forEach((item, index) => fields.push({ name: `[${index}]`, required: index < (schema.minItems ?? 0), schema: describe(item) }));
        if (arrayItem !== undefined && arrayItem !== false && !Array.isArray(arrayItem)) {
          fields.push({ name: "[additional items]", required: false, schema: describe(arrayItem as JsonSchemaValue) });
        }
        return "tuple";
      }
      if (arrayItem === undefined || Array.isArray(arrayItem)) return "array";
      if (arrayItem === false) return "array (empty)";
      const item = describe(arrayItem as JsonSchemaValue);
      // Item-level annotations (especially literal values and nullability) belong
      // to the element, not the array itself.
      if (item.values?.length || item.description || item.types.length > 1 || item.format) {
        fields.push({ name: "[items]", required: false, schema: item });
      } else {
        fields.push(...item.fields);
      }
      const itemType = item.types.length > 1 ? "(" + formatSchemaType(item) + ")" : item.types[0];
      return "array of " + itemType;
    });
    if (ownTypes.length || values !== undefined) parts.push({
      types: values?.length === 0 ? ["never"] : ownTypes.length ? ownTypes : ["any"],
      fields,
      ...(values?.length ? { values } : {}),
    });
    if (schema.anyOf) parts.push(union(schema.anyOf.map(describe), false));
    if (schema.oneOf) parts.push(union(schema.oneOf.map(describe), true));
    if (schema.allOf) parts.push(...schema.allOf.map(describe));
    if (schema.not !== undefined) {
      const negated = describe(schema.not);
      if (negated.types.length === 1 && negated.types[0] === "any") parts.push(empty("never"));
      else if (!parts.length && !negated.types.includes("never")) parts.push(empty("not (" + formatSchemaType(negated) + ")"));
    }
    const view = parts.length > 1 ? intersect(parts) : parts[0] ?? empty("any");
    return {
      ...view,
      types: schema.nullable ? unique([...view.types, "null"]) : view.types,
      description: schema.description ?? view.description,
      format: schema.format ?? view.format,
    };
  }
  return visit(root, new Set());
}
