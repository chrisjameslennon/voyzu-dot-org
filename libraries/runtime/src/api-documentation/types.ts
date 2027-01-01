type JsonSchema = Record<string, unknown>;
export type OperationDocMethod = "get" | "post" | "put" | "patch" | "delete";
export type SchemaRefDoc = string | { type: "array"; items: SchemaRefDoc };

export interface DtoDoc {
  name: string;
  sourceFile: string;
  typescript: string;
}

export interface OperationDocRequestBody {
  required?: boolean;
  contentType?: string;
  schemaRef?: SchemaRefDoc;
  schema: JsonSchema;
  example?: unknown;
}

export interface OperationDocRequestParam {
  required?: boolean;
  description?: string;
  schema: JsonSchema;
  example?: unknown;
}


export interface OperationDocResponse {
  description: string;
  contentType?: string;
  schemaRef?: SchemaRefDoc;
  schema?: JsonSchema;
  example?: unknown;
  cookies?: readonly string[];
}

export interface OperationDoc {
  operationId: string;
  method: OperationDocMethod;
  path: string;
  caption?: string;
  description?: string;
  tags?: string[];
  requestPathParams?: Record<string, OperationDocRequestParam>;
  requestQuerystringParams?: Record<string, OperationDocRequestParam>;
  requestCookies?: readonly string[];
  requestBody?: OperationDocRequestBody;
  responses: Record<string, OperationDocResponse>;
}
