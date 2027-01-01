import type { PageComponent, PageRouting } from '@voyzu/runtime/contracts/page-routing';
import { guideIndex } from '../../../libraries/docs/index.ts';

const root = '/guides';

export const guideRouting: PageRouting = { roots: { [root]: { routes: {
  'website.guides.home': { path: root, pageTitle: 'Developer Guide', access: 'public', loadPage: async () => {
    const { redirect } = await import('next/navigation');
    return function GuideHome() { return redirect(root + guideIndex.pages['create-a-project'].path); };
  } },
  ...Object.fromEntries(Object.entries(guideIndex.pages).map(([name, page]) => ['website.guides.page.' + name, {
    path: root + page.path, pageTitle: page.title, access: 'public' as const,
    loadPage: async () => {
      const { GuidePage } = await import('../modules/site/GuidePage');
      return function DocumentationPage(props: Parameters<PageComponent>[0]) {
        return GuidePage({ name, pageProps: props });
      };
    },
  }])),
} } } };
