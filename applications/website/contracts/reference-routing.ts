import { createElement } from 'react';
import type { PageRouting } from '@voyzu/runtime/contracts/page-routing';
import { referenceIndex } from '../../../libraries/ui-reference/index.ts';
import { loadReferencePage } from '../../../libraries/ui-reference/pages.ts';

const root = '/implementer-tools/ui-reference';

export const referenceRouting: PageRouting = { roots: { [root]: { routes: Object.fromEntries(
  Object.entries(referenceIndex.pages).map(([name, page]) => ['website.ui-reference.page.' + name, {
    path: root + page.path,
    pageTitle: page.title,
    access: 'public' as const,
    loadPage: async () => {
      const Page = await loadReferencePage(name);
      const { WebsiteReferencePage } = await import('../modules/site/WebsiteReferencePage');
      return function ReferencePage() {
        return createElement(WebsiteReferencePage, { Page, root, currentPath: root + page.path });
      };
    },
  }]),
) } } };
