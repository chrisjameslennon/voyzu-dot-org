import type { TSchema } from "typebox";

export type UrlParameterSchema = {
  type: "string" | "number" | "integer" | "boolean" | "array";
  items?: UrlParameterSchema | TSchema;
  format?: string;
  enum?: readonly unknown[];
  const?: unknown;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  multipleOf?: number;
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
};
export type UrlParameter = (
  | (UrlParameterSchema & { schema?: never })
  | { schema: TSchema; type?: never }
) & { description?: string; default?: unknown; required?: boolean };
export type UrlParameters = Readonly<Record<string, UrlParameter>>;
export type RawUrlParameters = Record<string, string | string[] | undefined>;
export type UrlParameterValue = string | number | boolean | (string | number | boolean)[];
