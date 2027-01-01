import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { externalApi } from './contracts/external-api';
import { pageRouting } from './contracts/page-routing';
import { uiSurface } from './contracts/ui-surface';

export default {
  externalApi,
  pageRouting,
  uiSurface,
  uninstall: () => { /* This application has no data to clean up. */ },
} satisfies VoyzuApplicationDefinition;
