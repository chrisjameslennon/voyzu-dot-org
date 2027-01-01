import { NextResponse, type NextRequest } from "next/server";
import type { TSchema } from "typebox";
import type { Validator } from "typebox/schema";
import { compileSchema } from '@voyzu/toolkit/validation';

import type { VoyzuHttpApiRoute } from "./types";
import { parseUrlParameters } from "../contracts/url-parameters";
import { rawQueryParameters } from "../routing/router";
import type { HttpApiHandlerContext } from "../contracts/http-api";

const validators = new WeakMap<TSchema, Validator>();
// Reuse compiled schemas across requests without retaining obsolete schemas after reloads.

function mediaType(value: string | null): string | undefined {
  return value?.split(";", 1)[0]?.trim().toLowerCase() || undefined;
}

function validator(schema: TSchema): Validator {
  const existing = validators.get(schema);
  if (existing) return existing;
  const compiled = compileSchema(schema);
  validators.set(schema, compiled);
  return compiled;
}

function validationMessages(schema: TSchema, value: unknown, path: string): string[] {
  return validator(schema).Errors(value)[1].map((error) =>
    `${path}${error.instancePath} ${error.message}`.trim(),
  );
}

function validationError(message: string): NextResponse {
  return NextResponse.json({ code: "INPUT_VALIDATION_ERROR", message }, { status: 400 });
}

function invalidResponse(
  response: NextResponse,
  route: VoyzuHttpApiRoute,
  errors: readonly string[],
): NextResponse {
  const message = `Invalid ${route.id} (${route.method} ${route.path}) response: ${errors.join("; ")}`;
  if (process.env.NODE_ENV !== "production") throw new Error(message);
  console.error(message);
  return response;
}

export async function validateHttpApiRequest(
  request: NextRequest,
  route: VoyzuHttpApiRoute,
  params: Record<string, string>,
): Promise<{ context: Omit<HttpApiHandlerContext, "user">; error: null } | { context: null; error: NextResponse }> {
  const definition = route.request ?? {};
  const path = parseUrlParameters(route.id, "request.path", definition.path ?? {}, params, false);
  const rawQuery = rawQueryParameters(request.nextUrl.searchParams);
  const query = parseUrlParameters(route.id, "request.query", definition.query ?? {}, rawQuery, true);
  const errors = [...path.errors, ...query.errors];

  for (const name of definition.cookies ?? []) {
    if (!request.cookies.has(name)) errors.push(`cookie.${name} is required`);
  }

  if (definition.body) {
    const expectedContentType = definition.contentType ?? "application/json";
    const actualContentType = mediaType(request.headers.get("content-type"));
    if (actualContentType !== expectedContentType) {
      errors.push(`content-type must be ${expectedContentType}`);
    } else if (expectedContentType === "application/json") {
      try {
        // Validation must leave the request body available to the application handler.
        const body = await request.clone().json() as unknown;
        if (!validator(definition.body).Check(body)) {
          errors.push(...validationMessages(definition.body, body, "body"));
        }
      } catch {
        errors.push("body is required and must be valid JSON");
      }
    } else {
      const body = await request.clone().arrayBuffer();
      if (body.byteLength === 0) errors.push("body is required");
    }
  }

  return errors.length > 0 ? { context: null, error: validationError(errors.join("; ")) } : { context: { pathParams: path.values, queryParams: query.values }, error: null };
}

export async function validateHttpApiResponse(
  response: NextResponse,
  route: VoyzuHttpApiRoute,
): Promise<NextResponse> {
  const definition = route.responses[String(response.status)];
  if (!definition) return invalidResponse(response, route, [`status ${response.status} is not declared`]);
  const missingCookies = (definition.cookies ?? []).filter(name => !response.cookies.has(name));
  if (missingCookies.length) return invalidResponse(response, route, missingCookies.map(name => `cookie.${name} is required`));

  const expectedContentType = definition.contentType ?? (definition.body ? "application/json" : undefined);
  if (expectedContentType) {
    const actualContentType = mediaType(response.headers.get("content-type"));
    if (actualContentType !== expectedContentType) {
      return invalidResponse(response, route, [`content-type must be ${expectedContentType}`]);
    }
  }

  if (!definition.body || expectedContentType !== "application/json") return response;

  try {
    const body = await response.clone().json() as unknown;
    return validator(definition.body).Check(body)
      ? response
      : invalidResponse(response, route, validationMessages(definition.body, body, "body"));
  } catch (error) {
    if (error instanceof SyntaxError) return invalidResponse(response, route, ["body must be valid JSON"]);
    throw error;
  }
}
