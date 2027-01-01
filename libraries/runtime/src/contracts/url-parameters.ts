import type { Validator } from "typebox/schema";
import type { TSchema } from "typebox";
import { compileSchema } from '@voyzu/toolkit/validation';
import type { UrlParameter, UrlParameters, UrlParameterValue, RawUrlParameters } from '@voyzu/toolkit/http-api/types';

const validators = new WeakMap<object, Validator>();
type UrlSchema = TSchema & { type?: unknown; items?: UrlSchema; pattern?: unknown };
export function urlParameterSchema(parameter: UrlParameter): UrlSchema {
  if (parameter.schema) return parameter.schema;
  const { default: _default, description: _description, required: _required, ...schema } = parameter;
  return schema as TSchema;
}
function validator(parameter: UrlParameter): Validator {
  let result = validators.get(parameter);
  if (!result) {
    result = compileSchema(urlParameterSchema(parameter));
    validators.set(parameter, result);
  }
  return result;
}

function validateSchema(schema: UrlSchema, arrayAllowed: boolean, location: string): void {
  if (!schema || typeof schema !== "object" || !["string", "number", "integer", "boolean", ...(arrayAllowed ? ["array"] : [])].includes(String(schema.type))) {
    throw new Error(`${location}: use a primitive schema${arrayAllowed ? " or an array of primitives" : ""}.`);
  }
  for (const key of ["anyOf", "oneOf", "not", "$ref", "if", "then", "else", "properties", "required"]) {
    if (key in schema) throw new Error(`${location}: unsupported URL schema keyword ${key}.`);
  }
  if (schema.type === "array") validateSchema(schema.items as UrlSchema, false, `${location}.items`);
  const values = schema as Record<string, unknown>;
  const numeric = schema.type === "number" || schema.type === "integer";
  const allowed = new Set([
    "type", "enum", "const", "description", "title", "$id", "$schema", "examples", "default", "allOf",
    ...(schema.type === "string" ? ["minLength", "maxLength", "pattern", "format"] : []),
    ...(numeric ? ["minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf"] : []),
    ...(schema.type === "array" ? ["items", "minItems", "maxItems", "uniqueItems"] : []),
  ]);
  for (const key of Object.keys(values)) {
    if (!allowed.has(key)) throw new Error(`${location}: unsupported or incompatible ${key} constraint.`);
  }
  if ("allOf" in values) {
    // CDL-generated string schemas combine independent patterns using allOf.
    // Accept intersections of constraints without changing the conversion type.
    // Validate the original, unmodified schema at request time.
    if (schema.type === "array" || !Array.isArray(values.allOf) || !values.allOf.length) {
      throw new Error(`${location}: allOf must contain primitive schema constraints.`);
    }
    for (const [index, branch] of values.allOf.entries()) {
      const branchLocation = `${location}.allOf[${index}]`;
      if (!branch || typeof branch !== "object" || Array.isArray(branch) ||
          ("type" in branch && branch.type !== schema.type)) {
        throw new Error(`${branchLocation}: allOf constraints must use the same primitive type.`);
      }
      validateSchema({ ...branch, type: schema.type } as UrlSchema, false, branchLocation);
    }
  }
  for (const key of ["minLength", "maxLength", "minItems", "maxItems"]) {
    if (key in values && (typeof values[key] !== "number" || !Number.isInteger(values[key]) || (values[key] as number) < 0)) throw new Error(`${location}: ${key} must be a non-negative integer.`);
  }
  for (const key of ["minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf"]) {
    if (key in values && (typeof values[key] !== "number" || !Number.isFinite(values[key]) || (key === "multipleOf" && (values[key] as number) <= 0))) throw new Error(`${location}: invalid ${key}.`);
  }
  for (const [min, max] of [["minLength", "maxLength"], ["minItems", "maxItems"], ["minimum", "maximum"]]) {
    if (typeof values[min] === "number" && typeof values[max] === "number" && (values[min] as number) > (values[max] as number)) throw new Error(`${location}: ${min} exceeds ${max}.`);
  }
  if ("format" in schema && (typeof schema.format !== "string" || !['date','time','date-time','uuid','email'].includes(schema.format))) throw new Error(`${location}: unsupported URL format.`);
  if ("pattern" in schema) {
    if (typeof schema.pattern !== "string") throw new Error(`${location}: pattern must be a string.`);
    new RegExp(schema.pattern);
  }
  if ("enum" in values && (!Array.isArray(values.enum) || !values.enum.length)) throw new Error(`${location}: enum must be a non-empty array.`);
  if ("uniqueItems" in values && typeof values.uniqueItems !== "boolean") throw new Error(`${location}: uniqueItems must be boolean.`);
}

export function validateUrlParameters(routeId: string, parameters: UrlParameters | undefined, query: boolean, property = query ? "queryParams" : "pathParams"): void {
  if (parameters === undefined) return;
  if (!parameters || typeof parameters !== "object" || Array.isArray(parameters)) throw new Error(`${routeId}: invalid parameter map.`);
  for (const [name, parameter] of Object.entries(parameters)) {
    const location = `${routeId}.${property}.${name}`;
    if (!parameter || typeof parameter !== "object") throw new Error(`${location}: invalid parameter declaration.`);
    if ("required" in parameter && (!query || typeof parameter.required !== "boolean")) throw new Error(`${location}: required is a boolean for query parameters only.`);
    if ("default" in parameter && parameter.required === true) throw new Error(`${location}: required parameters cannot have defaults.`);
    if ("schema" in parameter && (!parameter.schema || Object.keys(parameter).some(key => !["schema", "description", "default", "required"].includes(key)))) {
      throw new Error(`${location}: use schema or inline constraints, not both.`);
    }
    const schema = urlParameterSchema(parameter);
    validateSchema(schema, query, location);
    const compiled = validator(parameter);
    if ("default" in parameter && (!query || !compiled.Check(parameter.default))) throw new Error(`${location}: invalid default.`);
  }
}

function parseValue(schema: UrlSchema, raw: string | string[]): UrlParameterValue {
  if (schema.type === "array") return (Array.isArray(raw) ? raw : [raw]).map(value => parseValue(schema.items as UrlSchema, value)) as (string | number | boolean)[];
  if (Array.isArray(raw)) throw new Error("must occur only once");
  if (schema.type === "string") return raw;
  if (schema.type === "boolean") {
    if (raw === "true") return true;
    if (raw === "false") return false;
    throw new Error('must be "true" or "false"');
  }
  if (schema.type === "number" || schema.type === "integer") {
    if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw)) throw new Error("must be a signed decimal number");
    const value = Number(raw);
    if (!Number.isFinite(value) || (schema.type === "integer" && !Number.isInteger(value))) throw new Error(`must be a finite ${schema.type}`);
    return value;
  }
  throw new Error("unsupported URL schema");
}

export function parseUrlParameters(id: string, property: string, declarations: UrlParameters, raw: RawUrlParameters, query: boolean) {
  const supplied = Object.fromEntries(Object.keys(declarations).flatMap(name => !Object.hasOwn(raw, name) || raw[name] === undefined ? [] : [[name, raw[name]]]));
  const parsed: [string, UrlParameterValue | undefined][] = [];
  const errors: string[] = [];
  for (const [name, parameter] of Object.entries(declarations)) {
    try {
      const value = Object.hasOwn(supplied, name) ? supplied[name] : undefined;
      if (value === undefined) {
        if (!query || parameter.required) throw new Error("is required");
        if ("default" in parameter) parsed.push([name, structuredClone(parameter.default) as UrlParameterValue]);
        continue;
      }
      const result = parseValue(urlParameterSchema(parameter), value);
      if (!validator(parameter).Check(result)) throw new Error("does not satisfy its declared schema");
      parsed.push([name, result]);
    } catch (error) {
      errors.push(`${id}.${property}.${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return { values: Object.fromEntries(parsed), supplied, errors };
}
