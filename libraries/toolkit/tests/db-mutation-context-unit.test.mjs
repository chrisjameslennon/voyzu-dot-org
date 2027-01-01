import test from 'node:test';
import assert from 'node:assert/strict';
import { getDb, getPool, withMutationContext } from '../src/db/index.ts';

test('transaction context inherits overrides, skips setup on request, and stays isolated', async t => {
  const previous = process.env.VOYZU_DATABASE_URL;
  process.env.VOYZU_DATABASE_URL = 'postgresql://postgres:postgres@localhost/test';
  const transactions = [];
  const pool = getPool();
  t.mock.method(pool, 'connect', async () => {
    const calls = [];
    transactions.push(calls);
    return {
      async query(sql, params) { calls.push({ sql, params }); return { rows: [] }; },
      release() {},
    };
  });
  const db = getDb();
  const config = calls => calls.filter(call => call.sql.includes('set_config'));
  const context = { appName: '@example/widgets', actorType: 'APP', userId: 'one', userCode: 'ONE', userName: 'User One' };
  try {
    await withMutationContext(context, async () => {
      await db.mutate('UPDATE example SET value = 1');
      await withMutationContext({ userName: 'Overridden' }, () => db.transaction(async tx => {
        await tx.mutate('UPDATE example SET value = 2');
        await db.transaction(nested => nested.query('SELECT 1'));
        assert.throws(() => withMutationContext(false, () => {}), /inside a transaction/);
      }));
      await withMutationContext(false, () => db.transaction(async tx => {
        await tx.mutate('UPDATE example SET value = 3');
        await db.transaction(nested => nested.query('SELECT 1'));
      }));
      await db.mutate('UPDATE example SET value = 4');
    });
    await db.mutate('UPDATE example SET value = 5');
    assert.deepEqual(config(transactions[0])[0].params, ['@example/widgets', 'APP', 'one', 'ONE', 'User One']);
    assert.equal(config(transactions[1]).length, 1);
    assert.deepEqual(config(transactions[1])[0].params, ['@example/widgets', 'APP', 'one', 'ONE', 'Overridden']);
    assert.equal(config(transactions[2]).length, 0);
    assert.deepEqual(transactions[2].map(call => call.sql), ['BEGIN', 'UPDATE example SET value = 3', 'SELECT 1', 'COMMIT']);
    assert.deepEqual(config(transactions[3])[0].params, config(transactions[0])[0].params);
    assert.deepEqual(config(transactions[4])[0].params, ['', 'SYSTEM', '', '', '']);
    await Promise.all(['two', 'three'].map(userId => withMutationContext({ ...context, userId },
      () => db.mutate('UPDATE example SET value = 6'))));
    assert.deepEqual(transactions.slice(5).map(calls => config(calls)[0].params[2]).sort(), ['three', 'two']);
    await withMutationContext(context, () => withMutationContext({ userId: undefined, userCode: undefined }, () => db.mutate('UPDATE example SET value = 7')));
    assert.deepEqual(config(transactions[7])[0].params, ['@example/widgets', 'APP', '', '', 'User One']);
  } finally {
    await pool.end();
    if (previous === undefined) delete process.env.VOYZU_DATABASE_URL;
    else process.env.VOYZU_DATABASE_URL = previous;
  }
});
