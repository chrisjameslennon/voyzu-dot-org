import { createHttpRuntime } from '@voyzu/runtime/http';
import { voyzuHttpApiConfig } from '../http-api.config';
import { authentication } from '../../../../.generated/auth';
const handlers = createHttpRuntime(voyzuHttpApiConfig, authentication);
export const GET = handlers.GET;
export const POST = handlers.POST;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
