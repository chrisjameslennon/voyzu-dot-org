import type { PageComponent } from '@voyzu/runtime/contracts/page-routing';
import { SiteLayout } from './SiteLayout';

export function websitePage(Page: PageComponent, path: string): PageComponent {
  const page = path === '/' ? 'voyzu-homepage' : path === '/getting-started' ? 'getting-started'
    : path === '/applications' ? 'applications' : 'ui-reference-application-detail';
  return function WebsitePage(props) {
    if (!props.context.routeDefinition.unframed) return <Page {...props} />;
    return <SiteLayout page={page} section={path === '/getting-started' ? 'getting-started' : undefined}><Page {...props} /></SiteLayout>;
  };
}
