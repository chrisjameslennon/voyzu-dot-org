import { BusinessRuleError, ConflictError, ForbiddenError, InputValidationError, NotFoundError, UnauthorizedError } from "../errors/application-errors";
import type {
  BusinessRuleErrorResponseDto,
  ConflictErrorResponseDto,
  EntityNotFoundErrorResponseDto,
  ForbiddenErrorResponseDto,
  InputValidationErrorResponseDto,
  InternalServerErrorResponseDto,
  UnauthorizedErrorResponseDto,
} from "../errors/error-response.dto";

export function inputValidationError(message: string): Response {
  return Response.json(
    {
      code: "INPUT_VALIDATION_ERROR",
      message,
    } satisfies InputValidationErrorResponseDto,
    { status: 400 },
  );
}

export function unauthorizedError(message: string): Response {
  return Response.json(
    {
      code: "UNAUTHORIZED",
      message,
    } satisfies UnauthorizedErrorResponseDto,
    { status: 401 },
  );
}

export function forbiddenError(message: string): Response {
  return Response.json(
    {
      code: "FORBIDDEN",
      message,
    } satisfies ForbiddenErrorResponseDto,
    { status: 403 },
  );
}

export function conflictError(message: string): Response {
  return Response.json(
    {
      code: "CONFLICT",
      message,
    } satisfies ConflictErrorResponseDto,
    { status: 409 },
  );
}

export function businessRuleError(message: string): Response {
  return Response.json(
    {
      code: "BUSINESS_RULE",
      message,
    } satisfies BusinessRuleErrorResponseDto,
    { status: 422 },
  );
}

export function notFoundError(message: string): Response {
  return Response.json(
    {
      code: "ENTITY_NOT_FOUND",
      message,
    } satisfies EntityNotFoundErrorResponseDto,
    { status: 404 },
  );
}

export function serverError(err: unknown): Response {
  const message = err instanceof Error ? err.message : "Internal server error";

  if (err instanceof Error) {
    console.error("[SERVER ERROR]", err.message, err.stack);
  } else {
    console.error("[SERVER ERROR]", err);
  }

  return Response.json(
    {
      code: "INTERNAL_SERVER_ERROR",
      message,
    } satisfies InternalServerErrorResponseDto,
    { status: 500 },
  );
}

/** Translate application exceptions at the HTTP boundary. Unexpected errors are logged, not exposed. */
export function errorResponse(error: unknown): Response {
  if (error instanceof InputValidationError) return inputValidationError(error.message);
  if (error instanceof UnauthorizedError) return unauthorizedError(error.message);
  if (error instanceof ForbiddenError) return forbiddenError(error.message);
  if (error instanceof NotFoundError) return notFoundError(error.message);
  if (error instanceof ConflictError) return conflictError(error.message);
  if (error instanceof BusinessRuleError) return businessRuleError(error.message);
  console.error("[SERVER ERROR]", error);
  return Response.json({ code: "INTERNAL_SERVER_ERROR", message: "An unexpected server error occurred." } satisfies InternalServerErrorResponseDto, { status: 500 });
}
