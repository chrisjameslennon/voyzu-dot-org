import type { ReferencePage } from '@libraries/ui-reference/pages';
import { referenceIndex } from '@libraries/ui-reference/index';
import { referenceGroups } from '../../contracts/reference-navigation';
import { Navigation } from './ComponentNavigation';
import { SiteLayout } from './SiteLayout';

export function WebsiteReferencePage({ Page, root, currentPath }: {
  Page: ReferencePage; root: string; currentPath: string;
}) {
  const paths = Object.fromEntries(Object.entries(referenceIndex.pages).map(([name, page]) => [
    'website.ui-reference.page.' + name, root + page.path,
  ]));
  return <SiteLayout page="ui-reference" section="ui-reference" sidebar={
    <Navigation groups={referenceGroups} paths={paths} currentPath={currentPath} />
  }>
    <Page referenceRoot={root} />
  </SiteLayout>;
}
