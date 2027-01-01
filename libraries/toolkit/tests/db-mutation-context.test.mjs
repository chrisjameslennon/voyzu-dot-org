import test from 'node:test';
import assert from 'node:assert/strict';
import { getDb, getPool, withMutationContext } from '../src/db/index.ts';

const settings = `SELECT
  current_setting('voyzu.app_name', true) AS app,
  current_setting('voyzu.actor_type', true) AS actor,
  current_setting('voyzu.user_id', true) AS user_id,
  current_setting('voyzu.user_code', true) AS user_code,
  current_setting('voyzu.user_name', true) AS user_name,
  current_setting('voyzu.mutation_id', true) AS mutation_id`;

test('PostgreSQL mutation context is transaction-local and shared with row triggers', {
  skip: !process.env.VOYZU_DATABASE_URL,
}, async () => {
  const db = getDb();
  const pool = getPool();
  const suffix = process.pid + '_' + Date.now();
  const table = 'voyzu_test_mutation_' + suffix;
  const audit = table + '_audit';
  const fn = table + '_fn';
  const context = { appName: '@test/widgets', actorType: 'APP', userId: 'one', userCode: 'ONE', userName: 'User One' };
  try {
    await db.query(`CREATE TABLE "${table}" (id integer PRIMARY KEY, value integer)`);
    await db.query(`CREATE TABLE "${audit}" (id integer, actor text, user_id text, mutation_id text)`);
    await db.query(`CREATE FUNCTION "${fn}"() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
      INSERT INTO "${audit}" VALUES (NEW.id, current_setting('voyzu.actor_type', true),
        current_setting('voyzu.user_id', true), current_setting('voyzu.mutation_id', true));
      RETURN NEW;
    END $$`);
    await db.query(`CREATE TRIGGER capture AFTER INSERT OR UPDATE ON "${table}" FOR EACH ROW EXECUTE FUNCTION "${fn}"()`);
    const first = await withMutationContext(context, () => db.transaction(async tx => {
      const { rows: [s] } = await tx.query(settings);
      assert.equal(s.app, context.appName);
      assert.equal(s.user_code, context.userCode);
      assert.equal(s.user_name, context.userName);
      assert.match(s.mutation_id, /^[0-9a-f-]{36}$/i);
      await db.mutate(`INSERT INTO "${table}" VALUES (1, 10), (2, 20)`);
      await db.transaction(async nested => {
        const { rows: [n] } = await nested.query(settings);
        assert.equal(n.mutation_id, s.mutation_id);
        await nested.mutate(`UPDATE "${table}" SET value = value + 1`);
      });
      return s.mutation_id;
    }));
    const { rows } = await db.query(`SELECT * FROM "${audit}"`);
    assert.equal(rows.length, 4);
    assert.ok(rows.every(r => r.mutation_id === first && r.user_id === 'one' && r.actor === 'APP'));
    await assert.rejects(withMutationContext(context, () => db.transaction(async tx => {
      await tx.mutate(`UPDATE "${table}" SET value = 99`);
      throw new Error('rollback test');
    })), /rollback test/);
    assert.equal((await db.query(`SELECT * FROM "${audit}"`)).rows.length, 4);
    const results = await Promise.all(['two', 'three'].map((id, i) =>
      withMutationContext({ ...context, userId: id }, () => db.mutate(
        `INSERT INTO "${table}" VALUES ($1, 0) RETURNING current_setting('voyzu.user_id', true) AS user_id, current_setting('voyzu.mutation_id', true) AS mutation_id`, [i + 3],
      ))));
    assert.deepEqual(results.map(r => r.rows[0].user_id), ['two', 'three']);
    assert.equal(new Set([first, ...results.map(r => r.rows[0].mutation_id)]).size, 3);
    const system = await db.mutate(`UPDATE "${table}" SET value = 0 WHERE id = 1 RETURNING current_setting('voyzu.actor_type', true) AS actor, current_setting('voyzu.user_id', true) AS user_id`);
    assert.equal(system.rows[0].actor, 'SYSTEM');
    assert.equal(system.rows[0].user_id, '');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('voyzu.user_id', 'temporary', true)");
      await client.query('COMMIT');
      assert.ok(!(await client.query(settings)).rows[0].user_id);
    } finally { client.release(); }
  } finally {
    try {
      await db.query(`DROP TABLE IF EXISTS "${table}"; DROP TABLE IF EXISTS "${audit}"; DROP FUNCTION IF EXISTS "${fn}"()`);
    } finally { await pool.end(); }
  }
});
