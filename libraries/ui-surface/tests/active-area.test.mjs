import test from 'node:test';
import assert from 'node:assert/strict';
import { activeNavigationArea } from '../src/navigation/active-area.ts';

const areas = [
  { id: 'settings', slot: 'settings', rootPath: '/settings', ownedRouteIds: ['audit.list', 'audit.coverage'] },
  { id: 'system-info', slot: 'developerNav', rootPath: '/settings/system-info', ownedRouteIds: ['system.info'] },
  { id: 'docs', slot: 'developerNav', rootPath: '/docs', ownedRouteIds: ['docs.home'] },
  { id: 'widgets', slot: 'topNav', rootPath: '/widgets', ownedRouteIds: ['widgets.home'] },
];

test('settings and developer tools are active according to route ownership', () => {
  assert.equal(activeNavigationArea(areas, { id: 'audit.list', path: '/settings/audit' })?.slot, 'settings');
  assert.equal(activeNavigationArea(areas, { id: 'audit.coverage', path: '/settings/audit/coverage' })?.slot, 'settings');
  assert.equal(activeNavigationArea(areas, { id: 'system.info', path: '/settings/system-info' })?.slot, 'developerNav');
  assert.equal(activeNavigationArea(areas, { id: 'docs.home', path: '/docs' })?.slot, 'developerNav');
  assert.equal(activeNavigationArea(areas, { id: 'widgets.home', path: '/widgets' })?.slot, 'topNav');
});

test('unlisted drill-down routes resolve to the most specific matching navigation root', () => {
  assert.equal(activeNavigationArea(areas, { id: 'audit.detail', path: '/settings/audit/[id]' })?.slot, 'settings');
  assert.equal(activeNavigationArea(areas, { id: 'system.detail', path: '/settings/system-info/[id]' })?.slot, 'developerNav');
  assert.equal(activeNavigationArea(areas, { id: 'docs.detail', path: '/docs/[slug]' })?.slot, 'developerNav');
  assert.equal(activeNavigationArea(areas, { id: 'other', path: '/settings-other' }), undefined);
  assert.equal(activeNavigationArea(areas), undefined);
});

test('explicit ownership wins over the longest matching root', () => {
  assert.equal(activeNavigationArea(areas, { id: 'system.info', path: '/settings' })?.id, 'system-info');
  const multiRoot = [
    { id: 'wide', rootPath: '/settings', rootPaths: ['/settings', '/unrelated/very/long/root'] },
    ...areas,
  ];
  assert.equal(activeNavigationArea(multiRoot, { id: 'system.detail', path: '/settings/system-info/child' })?.id, 'system-info');
});
