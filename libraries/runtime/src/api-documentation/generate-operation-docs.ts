import * as fs from "node:fs";
import * as path from "node:path";
import { resolveHttpApiContracts, httpApiDocSegment, httpApiRootUrl, httpApiRootFolder, httpApiPackageFolder, httpApiFullPath } from "@voyzu/runtime/composition/resolve-http-api";
import type { HttpApiRegistration, HttpApiRouteDefinition } from "../contracts/http-api";
import type { UrlParameter } from "@voyzu/toolkit/http-api/types";
import { urlParameterSchema } from "../contracts/url-parameters";
import sampler from "openapi-sampler";
import { sampleWithFieldExamples } from "./field-examples";
import type { TSchema } from "typebox";
import type { OperationDoc, OperationDocRequestParam } from "./types";
export type { OperationDoc } from "./types";
const DEFAULT_CONTENT_TYPE = "application/json";
export interface GenerateOperationDocsOptions {
  outputDir: string;
  registrations: readonly HttpApiRegistration[];
  workspaceRoot: string;
}
type JsonSchema = Record<string, unknown>;
function jsonType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}
function normalizeSchemaValue(value: unknown, ancestors = new WeakSet<object>()): unknown {
  if (Array.isArray(value)) {
    return value.map(item => normalizeSchemaValue(item, ancestors));
  }
  if (!value || typeof value !== "object") return value;
  if (ancestors.has(value)) return {};
  ancestors.add(value);
  const schema = value as Record<string, unknown>;
  const entries = Object.entries(schema).filter(([key]) => key !== "$schema").map(([key, item]) => [key, normalizeSchemaValue(item, ancestors)]);
  ancestors.delete(value);
  const normalized = Object.fromEntries(entries);
  if (!("const" in schema)) return normalized;
  delete normalized.const;
  return {
    type: jsonType(schema.const),
    enum: [schema.const],
    ...normalized
  };
}
function normalizeSchema(schema: TSchema): JsonSchema {
  return normalizeSchemaValue(schema) as JsonSchema;
}
function localDefinitionName(reference: string): string {
  return reference.replace(/^#\/(?:\$defs|definitions)\//, "");
}
function inlineLocalSchemaRefs(value: unknown, definitions = new Map<string, JsonSchema>(), referenceDepth = new Map<string, number>()): unknown {
  if (Array.isArray(value)) {
    return value.map(item => inlineLocalSchemaRefs(item, definitions, referenceDepth));
  }
  if (!value || typeof value !== "object") return value;
  const schema = value as JsonSchema;
  for (const definitionKey of ["$defs", "definitions"] as const) {
    const localDefinitions = schema[definitionKey];
    if (!localDefinitions || typeof localDefinitions !== "object" || Array.isArray(localDefinitions)) {
      continue;
    }
    for (const [name, definition] of Object.entries(localDefinitions)) {
      if (definition && typeof definition === "object" && !Array.isArray(definition)) {
        definitions.set(name, definition as JsonSchema);
      }
    }
  }
  if (typeof schema.$ref === "string") {
    const name = localDefinitionName(schema.$ref);
    const definition = definitions.get(name);
    if (definition) {
      const depth = referenceDepth.get(name) ?? 0;
      if (depth > 0) return {
        type: "object"
      };
      const nestedDepth = new Map(referenceDepth);
      nestedDepth.set(name, depth + 1);
      return inlineLocalSchemaRefs(definition, definitions, nestedDepth);
    }
  }
  return Object.fromEntries(Object.entries(schema).filter(([key]) => key !== "$defs" && key !== "definitions").map(([key, item]) => [key, inlineLocalSchemaRefs(item, definitions, referenceDepth)]));
}
function sampleSchema(schema: JsonSchema, fieldName?: string): unknown {
  try {
    return sampleWithFieldExamples(schema, inlineLocalSchemaRefs(schema) as JsonSchema,
      resolved => sampler.sample(resolved as never, { skipNonRequired: false }), fieldName);
  } catch {
    return undefined;
  }
}
function sampleContent(contentType: string): string | undefined {
  if (contentType === DEFAULT_CONTENT_TYPE || contentType.endsWith("+json")) return undefined;
  if (contentType === "application/pdf") return "%PDF-1.7\n% … binary PDF data …";
  if (contentType === "text/csv") return "column_1,column_2\nvalue_1,value_2";
  if (contentType.startsWith("text/")) return `Example ${contentType} response body`;
  return `… binary ${contentType} data …`;
}
function routePathToDocPath(routePath: string): string {
  const openApiPath = routePath.replace(/\[([^\]]+)\]/g, "{$1}");
  return httpApiFullPath(openApiPath);
}
function parameterDoc(name: string, definition: UrlParameter, required: boolean): OperationDocRequestParam {
  const schema = normalizeSchema(urlParameterSchema(definition));
  if (definition.default !== undefined) schema.default = definition.default;
  const example = sampleSchema(schema, name);
  return {
    ...(definition.description ? { description: definition.description } : {}),
    required,
    schema,
    ...(example !== undefined ? { example } : {}),
  };
}
function pathParameters(route: HttpApiRouteDefinition): Record<string, OperationDocRequestParam> | undefined {
  if (!route.request?.path) return undefined;
  return Object.fromEntries(Object.entries(route.request.path).map(([name, definition]) => [name, parameterDoc(name, definition, true)]));
}
function queryParameters(route: HttpApiRouteDefinition): Record<string, OperationDocRequestParam> | undefined {
  if (!route.request?.query) return undefined;
  return Object.fromEntries(Object.entries(route.request.query).map(([name, definition]) => [name, parameterDoc(name, definition, definition.required === true)]));
}
function responseDocs(route: HttpApiRouteDefinition): OperationDoc["responses"] {
  return Object.fromEntries(Object.entries(route.responses).map(([status, response]) => {
    const contentType = response.contentType ?? (response.body ? DEFAULT_CONTENT_TYPE : undefined);
    const schema = response.body ? normalizeSchema(response.body) : undefined;
    const example = schema ? sampleSchema(schema) : contentType ? sampleContent(contentType) : undefined;
    return [status, {
      description: response.description,
      ...(contentType ? {
        contentType
      } : {}),
      ...(schema ? {
        schema
      } : {}),
      ...(example !== undefined ? {
        example
      } : {}),
      ...(response.cookies ? {
        cookies: response.cookies
      } : {})
    }];
  }));
}
function toOperationDoc(route: HttpApiRouteDefinition, id: string, tag: string): OperationDoc {
  const requestBodySchema = route.request?.body ? normalizeSchema(route.request.body) : undefined;
  const requestBodyExample = requestBodySchema ? sampleSchema(requestBodySchema) : undefined;
  const requestPathParams = pathParameters(route);
  const requestQuerystringParams = queryParameters(route);
  return {
    operationId: id,
    method: route.method.toLowerCase() as OperationDoc["method"],
    path: routePathToDocPath(route.path),
    ...(route.caption ? { caption: route.caption } : {}),
    ...(route.description ? { description: route.description } : {}),
    tags: [tag],
    ...(requestPathParams ? {
      requestPathParams
    } : {}),
    ...(requestQuerystringParams ? {
      requestQuerystringParams
    } : {}),
    ...(route.request?.cookies ? {
      requestCookies: route.request.cookies
    } : {}),
    ...(requestBodySchema ? {
      requestBody: {
        required: true,
        contentType: route.request?.contentType ?? DEFAULT_CONTENT_TYPE,
        schema: requestBodySchema,
        ...(requestBodyExample !== undefined ? {
          example: requestBodyExample
        } : {})
      }
    } : {}),
    responses: responseDocs(route)
  };
}
function cleanOutputRoot(outputRoot: string): void {
  fs.rmSync(outputRoot, {
    recursive: true,
    force: true
  });
  fs.mkdirSync(outputRoot, {
    recursive: true
  });
}
export function generateOperationDocs(options: GenerateOperationDocsOptions): string[] {
  const resolved = resolveHttpApiContracts(options.registrations);
  const outputRoot = path.resolve(options.workspaceRoot, options.outputDir);
  cleanOutputRoot(outputRoot);
  const writtenFiles: string[] = [];
  const navigation: unknown[] = [];
  const tags: { name: string; description?: string }[] = [];
  const emit = (file: string, value: unknown) => {
    fs.mkdirSync(path.dirname(file), {
      recursive: true
    });
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n", "utf8");
    writtenFiles.push(file);
  };
  // All external routes are documented automatically, grouped by their declared root.
  for (const { packageName, scope, routing } of options.registrations) {
    if (scope !== "external") continue;
    const packageFolder = httpApiPackageFolder(packageName);
    const rootNavigation: unknown[] = [];
    for (const [rootPath, root] of Object.entries(routing.roots)) {
      const entries = Object.entries(routing.routes).filter(([, route]) => route.rootPath === rootPath);
      if (!entries.length) continue;
      const outputDirectory = path.join(outputRoot, packageFolder, httpApiRootFolder(rootPath));
      const url = httpApiRootUrl(packageName, rootPath);
      const tag = `${packageName}: ${rootPath}`;
      const description = root.description ?? routing.description;
      tags.push({ name: tag, ...(description ? { description } : {}) });
      const operations = entries.map(([id, route]) => {
        const file = httpApiDocSegment(id) + ".operation-doc.json";
        emit(path.join(outputDirectory, file), toOperationDoc(resolved.routes.get(id)!, id, tag));
        const relative = (rootPath === "/" ? route.path : route.path.slice(rootPath.length)) || "/";
        return { id, file, label: route.caption ?? (route.method + " " + relative.replace(/\[([^\]]+)\]/g, "{$1}")) };
      });
      emit(path.join(outputDirectory, "root-doc.json"), {
        packageName,
        rootPath,
        path: httpApiFullPath(rootPath),
        ...(description ? { description } : {}),
        operations: operations.map(({ id, file }) => ({ id, file })),
      });
      rootNavigation.push({
        label: rootPath,
        icon: "folder",
        path: url,
        children: operations.map(operation => ({
          label: operation.label,
          path: url + "#" + httpApiDocSegment(operation.id),
        })),
      });
    }
    if (rootNavigation.length) {
      emit(path.join(outputRoot, packageFolder, "package-doc.json"), {
        packageName,
        ...(routing.description ? { description: routing.description } : {}),
      });
      navigation.push({ label: packageName, items: rootNavigation });
    }
  }
  emit(path.join(outputRoot, "navigation.json"), navigation);
  emit(path.join(outputRoot, "tags.json"), tags);
  return writtenFiles;
}
