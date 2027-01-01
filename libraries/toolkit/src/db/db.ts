import { AsyncLocalStorage } from "node:async_hooks";
import { Pool, type PoolClient, type QueryResult } from "pg";

import {
  parsePostgresError,
  validateDatabaseUrl,
  type DatabaseUrlValidationResult,
} from "./util";

let pool: Pool | null = null;
let db: DbExecutor | null = null;
let databaseUrlValidation: DatabaseUrlValidationResult | null = null;

export interface MutationContext {
  appName: string;
  actorType: 'APP' | 'API' | 'SYSTEM';
  userId?: string;
  userCode?: string;
  userName?: string;
}

type DbResult = QueryResult<Record<string, unknown>>;
export type DbExecutor = {
  query: (text: string, params?: unknown[]) => Promise<DbResult>;
  mutate: (text: string, params?: unknown[]) => Promise<DbResult>;
  transaction: <T>(fn: (client: DbExecutor) => Promise<T>) => Promise<T>;
};

const dbGlobal = globalThis as typeof globalThis & {
  __voyzuDbTransactionStorage?: AsyncLocalStorage<DbExecutor>;
  __voyzuMutationContextStorage?: AsyncLocalStorage<Partial<MutationContext> | false>;
};

dbGlobal.__voyzuDbTransactionStorage ??= new AsyncLocalStorage<DbExecutor>();
const transactionStorage = dbGlobal.__voyzuDbTransactionStorage;
dbGlobal.__voyzuMutationContextStorage ??= new AsyncLocalStorage<Partial<MutationContext> | false>();
const mutationContextStorage = dbGlobal.__voyzuMutationContextStorage;

/** Override inherited mutation metadata, or skip transaction-local configuration entirely. */
export function withMutationContext<T>(context: Partial<MutationContext> | false, fn: () => T): T {
  if (transactionStorage.getStore()) throw new Error('Cannot change mutation context inside a transaction.');
  const previous = mutationContextStorage.getStore();
  const effective = context === false ? false : { ...(previous || {}), ...context };
  return mutationContextStorage.run(effective, fn);
}

function getDatabaseUrlValidation(): DatabaseUrlValidationResult {
  databaseUrlValidation ??= validateDatabaseUrl();
  return databaseUrlValidation;
}

function isPostgresError(error: unknown): error is Error & { code?: string } {
  if (!(error instanceof Error)) return false;

  const code = (error as { code?: unknown }).code;

  return (
    typeof code === "string" ||
    error.message.includes("SCRAM-SERVER-FIRST-MESSAGE") ||
    error.message.includes("ECONNREFUSED") ||
    error.message.includes("ENOTFOUND")
  );
}

export function normalizeDbError(error: unknown): unknown {
  if (!isPostgresError(error)) return error;

  const validation = getDatabaseUrlValidation();

  return parsePostgresError(error, {
    hasPassword: validation.hasPassword,
    hasSocketHost: validation.hasSocketHost,
  });
}

export function getPool(): Pool {
  if (!pool) {
    const validation = getDatabaseUrlValidation();

    pool = new Pool({
      connectionString: validation.databaseUrl,
    });

    pool.on("error", (error) => {
      console.error(
        "Unexpected idle database client error",
        parsePostgresError(error, {
          hasPassword: validation.hasPassword,
          hasSocketHost: validation.hasSocketHost,
        }),
      );
    });
  }

  return pool;
}

export function getDb(): DbExecutor {
  const transactionDb = transactionStorage.getStore();
  if (transactionDb) return transactionDb;

  db ??= {
    async query(text, params) {
      try {
        const active = transactionStorage.getStore();
        return await (active ? active.query(text, params) : getPool().query(text, params));
      } catch (error) {
        throw normalizeDbError(error);
      }
    },
    mutate(text, params) {
      return transaction(client => client.mutate(text, params));
    },
    transaction,
  };

  return db;
}

async function transaction<T>(
  fn: (client: DbExecutor) => Promise<T>,
): Promise<T> {
  const existingTransaction = transactionStorage.getStore();
  if (existingTransaction) return fn(existingTransaction);

  let client: PoolClient;

  try {
    client = await getPool().connect();
  } catch (error) {
    const validation = getDatabaseUrlValidation();

    throw parsePostgresError(error, {
      hasPassword: validation.hasPassword,
      hasSocketHost: validation.hasSocketHost,
    });
  }

  try {
    await client.query("BEGIN");
    const context = mutationContextStorage.getStore();
    if (context !== false) {
      await client.query(`SELECT
        set_config('voyzu.app_name', $1, true),
        set_config('voyzu.actor_type', $2, true),
        set_config('voyzu.user_id', $3, true),
        set_config('voyzu.user_code', $4, true),
        set_config('voyzu.user_name', $5, true),
        set_config('voyzu.mutation_id', gen_random_uuid()::text, true)`,
        [context?.appName ?? '', context?.actorType ?? 'SYSTEM',
          context?.userId ?? '', context?.userCode ?? '', context?.userName ?? '']);
    }

    let queryQueue = Promise.resolve();
    const transactionDb: DbExecutor = {
      query(text, params) {
        const nextQuery = queryQueue.then(() => client.query(text, params));
        queryQueue = nextQuery.then(
          () => undefined,
          () => undefined,
        );
        return nextQuery;
      },
      mutate(text, params) {
        return transactionDb.query(text, params);
      },
      transaction,
    };

    const result = await transactionStorage.run(
      transactionDb,
      () => fn(transactionDb),
    );
    await queryQueue;

    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // ignore rollback failure
    }
    throw normalizeDbError(error);
  } finally {
    client.release();
  }
}

/** Existing Commerce callers retain this entry point until migrated. */
export const withTransaction = transaction;
