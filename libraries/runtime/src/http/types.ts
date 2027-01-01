import type { NextRequest } from "next/server";
import type { HttpApiRegisteredRoute, HttpApiHandlerContext } from "../contracts/http-api";
import type {
  HttpApiCookieDefinition,
  HttpApiParameterDefinition,
  HttpApiRequestDefinition,
  HttpApiResponseDefinition,
} from "@voyzu/toolkit/http-api/types";

export type VoyzuHttpApiRouteHandler = (
  request: NextRequest,
  context: HttpApiHandlerContext,
) => Promise<Response>;

export interface VoyzuHttpApiRoute extends Omit<HttpApiRegisteredRoute, "loadHandler"> {
  loadHandler: () => Promise<VoyzuHttpApiRouteHandler>;
}

export type VoyzuHttpApiParameterDefinition = HttpApiParameterDefinition;
export type VoyzuHttpApiCookieDefinition = HttpApiCookieDefinition;
export type VoyzuHttpApiRequestDefinition = HttpApiRequestDefinition;
export type VoyzuHttpApiResponseDefinition = HttpApiResponseDefinition;

export interface VoyzuHttpApiConfig {
  basePath: "/api";
  routes: VoyzuHttpApiRoute[];
}
