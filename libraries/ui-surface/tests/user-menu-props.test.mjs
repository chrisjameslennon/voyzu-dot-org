import test from 'node:test';
import assert from 'node:assert/strict';
import { userMenuProps } from '../src/frame/user-menu-props.ts';
import { canShowRoute } from '../src/navigation/visibility.ts';

test('UI Surface uses the authenticated identity for access and projects only client-safe menu fields', () => {
  const user = {
    id: 'internal-id',
    code: 'jsmith',
    displayName: 'John Smith',
    email: 'john@example.com',
    permissions: Object.freeze(['admin']),
    privateApplicationField: 'internal',
  };
  assert.equal(canShowRoute({ access: ['admin'] }, user), true);
  assert.equal(canShowRoute({ access: ['implementer'] }, user), false);
  const props = userMenuProps(user);
  assert.deepEqual(props, {
    code: 'jsmith', displayName: 'John Smith', email: 'john@example.com', permissions: ['admin'],
  });
  assert.notEqual(props.permissions, user.permissions);
});
