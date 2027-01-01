import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { authenticate } from './modules/auth/authentication';
import { pageRouting } from './contracts/page-routing';
import { uiSurface } from './contracts/ui-surface';

export default { authenticate, pageRouting, uiSurface, publicAssets: './public-assets' } satisfies VoyzuApplicationDefinition;
