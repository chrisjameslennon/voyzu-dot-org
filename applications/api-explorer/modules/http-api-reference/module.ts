import type { VoyzuPackageModuleDefinition } from "@voyzu/runtime/contracts/application";

import { pageRoutes } from "./pages.routes";

export const httpApiReferenceModule = {
  pageRoutes } as const satisfies VoyzuPackageModuleDefinition;

export default httpApiReferenceModule;
