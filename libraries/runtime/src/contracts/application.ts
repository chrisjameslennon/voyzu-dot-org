import type { AuthenticatedUser, Authenticate } from "./authentication";
import type { PageRouting } from './page-routing';
import type { UiSurface } from './ui-surface';
import type { InternalApiContract, ExternalApiContract } from './http-api';
export interface PackageContracts {
  pageRouting?: PageRouting;
  uiSurface?: UiSurface;
  internalApi?: InternalApiContract;
  externalApi?: ExternalApiContract;
}



export interface VoyzuPackageModuleDefinition {
  pageRoutes: Readonly<Record<string, unknown>>;
}

export interface ApplicationLifecycleContext {
  projectRoot: string;
  applicationRoot: string;
  name: string;
}

export interface ApplicationInstallContext extends ApplicationLifecycleContext {
  dataModelsDirectory?: { sourcePath: string; generatedPath: string };
}

export interface ApplicationUninstallContext extends ApplicationLifecycleContext {
  /** Only an explicit --purge authorises application data removal. */
  purge?: boolean;
}

/** Top-level contributions and lifecycle methods exported by application.ts. */
export interface VoyzuApplicationDefinition<TUser extends AuthenticatedUser = AuthenticatedUser> extends PackageContracts {
  authenticate?: Authenticate<TUser>;
  /** Application-relative directory containing authoritative CDL models; declare as a string literal. */
  dataModelsDirectory?: string;
  /** Application-relative public asset directory, installed by the CLI lifecycle. */
  publicAssets?: string;
  /** Idempotent setup, invoked only by voyzu install. */
  install?: (context: ApplicationInstallContext) => void | Promise<void>;
  uninstall?: (context: ApplicationUninstallContext) => void | Promise<void>;
  /** Application-relative scripts folder. Scripts are not enumerated or run during composition. */
  scripts?: string;
}
