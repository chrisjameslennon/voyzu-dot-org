import type { PageProps } from "@voyzu/runtime/contracts/page-routing";
import { GeneratedOperationsPage } from "./GeneratedOperationsPage";

export function GeneratedHttpApiReferencePage({ context }: PageProps) {
  const { packageFolder, rootFolder } = context.pathParams;
  if (typeof packageFolder !== "string" || typeof rootFolder !== "string") {
    throw new Error("The generated HTTP API Reference route requires package and root folders.");
  }
  return (
    <GeneratedOperationsPage
      packageFolder={packageFolder}
      rootFolder={rootFolder}
    />
  );
}
