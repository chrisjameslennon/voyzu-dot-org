import { cache } from 'react';
import { headers, cookies } from 'next/headers';
import { notFound, redirect, unauthorized, forbidden } from 'next/navigation';
import { createPageRuntime } from '@voyzu/runtime/routing/pages';
import { pagePath, type PageAccessRoot } from '@voyzu/runtime/routing';
import { authentication } from '../../../../.generated/auth';
import accessRoots from '../../../../.generated/page-routes/access-roots.json';
import type { AuthenticatedUser } from '@voyzu/runtime/contracts/authentication';
import { createVoyzuPageRenderer, rootLandingDecision } from '@voyzu/ui-surface/routing';
import { createApplicationFrame } from '@voyzu/ui-surface/frame';
import { visibleNavigation, canShowRoute } from '@voyzu/ui-surface/navigation';
import { pageRoutes } from '../../../../.generated/page-routes';
import { navigation, headerKeys, replacements } from '../../../../.generated/navigation';
import { ApplicationHeader, ApplicationTopNav, ApplicationDeveloperNav, ApplicationSettings, ApplicationUser, ApplicationHelp } from '../../../../.generated/navigation/headers';

const Frame = createApplicationFrame({
  areas: navigation.areas,
  topNavigation: navigation.topNavigation,
  developerNavigation: navigation.developerNavigation,
  brand: navigation.logo ?? undefined,
  headerKeys,
  Header: ApplicationHeader,
  TopNav: replacements.topNav ? ApplicationTopNav : undefined,
  DeveloperNav: replacements.developerNav ? ApplicationDeveloperNav : undefined,
  Help: replacements.help ? ApplicationHelp : undefined,
  Settings: replacements.settings ? ApplicationSettings : undefined,
  User: replacements.user ? ApplicationUser : undefined,
});
const customNavigation = replacements.topNav || replacements.developerNav || replacements.settings;
const renderer = createVoyzuPageRenderer(Frame);
const resolvePage = createPageRuntime(pageRoutes, accessRoots as PageAccessRoot[], authentication);
const rootRedirect = (user: AuthenticatedUser | null) => {
  const visible = visibleNavigation(
    navigation.areas, navigation.topNavigation, navigation.developerNavigation, user, customNavigation,
  );
  const candidates = [
    ...visible.top.map(item => item.defaultPath),
    ...visible.developer.map(item => item.defaultPath),
    visible.settingsPath,
    ...(customNavigation ? pageRoutes.filter(route => !route.path.includes("[") && canShowRoute({ access: typeof route.access === "function" ? undefined : route.access, custom: typeof route.access === "function" }, user)).map(route => route.path) : []),
  ];
  return candidates.find(path => path && path !== '/' && pageRoutes.some(route => route.path === path))
    ?? null;
};

interface PageRequest {
  params: Promise<{ path?: string[] }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

// React's request-scoped cache shares one identity and access decision between
// generateMetadata and the page. It never persists identities across requests.
const resolve = cache(async (path: string, encodedPath: string, query: string) => {
  const url = encodedPath + (query ? '?' + query : '');
  return resolvePage(path, { url, method: 'GET', headers: await headers(), cookies: await cookies() });
});
async function requestDetails({ params, searchParams }: PageRequest) {
  const segments = (await params).path ?? [];
  let path: string;
  try { path = pagePath(segments); } catch { notFound(); }
  const encodedPath = '/' + segments.join('/');
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries((await searchParams) ?? {})) {
    for (const item of typeof value === 'string' ? [value] : value ?? []) query.append(key, item);
  }
  return { path, encodedPath, query: query.toString() };
}
const loginPath = '/login/no-session';
const hasPublicLogin = pageRoutes.some(route => route.path === loginPath && route.access === 'public');
function denyAnonymous(url: string): never {
  if (hasPublicLogin) redirect(loginPath + '?next=' + encodeURIComponent(url));
  unauthorized();
}
export async function generateMetadata(props: PageRequest) {
  const { path, encodedPath, query } = await requestDetails(props);
  const result = await resolve(path, encodedPath, query);
  return { title: result.kind === 'page' ? result.route.pageTitle : 'Voyzu' };
}
export default async function Page(props: PageRequest) {
  const { path, encodedPath, query } = await requestDetails(props);
  const result = await resolve(path, encodedPath, query);
  switch (result.kind) {
    case 'not-found': notFound();
    case 'unauthenticated': denyAnonymous(encodedPath + (query ? '?' + query : ''));
    case 'forbidden': forbidden();
    case 'redirect': redirect(result.redirectTo);
    case 'landing': {
      if (result.user && rootLandingDecision(result.user, user => visibleNavigation(navigation.areas, navigation.topNavigation, navigation.developerNavigation, user, customNavigation).noNavigation) === 'no-authorised-pages') {
        return renderer.landing(result.user);
      }
      const destination = rootRedirect(result.user);
      if (destination) redirect(destination);
      if (!result.user) denyAnonymous('/');
      return renderer.landing(result.user);
    }
    case 'page': return renderer.render(result.route, result.context, result.user);
  }
}
