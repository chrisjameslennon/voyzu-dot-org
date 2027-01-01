import 'server-only';
import {getDb, getPool} from '@voyzu/toolkit/db';
import type {InfoSection} from '../../dto/system-info.dto.ts';
import {formatBytes} from '../lib/system-info.formatter';
export async function databaseInformation(): Promise<InfoSection> {
  try {
    const { rows } = await getDb().query(`
      SELECT
        current_database() AS database_name,
        current_user AS database_user,
        session_user AS session_user,
        current_setting('server_version') AS postgres_version,
        version() AS postgres_build,
        current_setting('server_encoding') AS server_encoding,
        current_setting('TimeZone') AS timezone,
        current_setting('max_connections') AS max_connections,
        inet_server_addr()::text AS server_address,
        inet_server_port() AS server_port,
        inet_client_addr()::text AS client_address,
        pg_backend_pid() AS backend_pid,
        pg_is_in_recovery() AS in_recovery,
        pg_database_size(current_database())::bigint::text AS database_size_bytes,
        pg_postmaster_start_time()::text AS server_started_at,
        (now() - pg_postmaster_start_time())::text AS server_uptime,
        (SELECT datcollate FROM pg_database WHERE datname = current_database()) AS collation,
        (SELECT datctype FROM pg_database WHERE datname = current_database()) AS character_type,
        (SELECT numbackends FROM pg_stat_database WHERE datname = current_database()) AS active_connections
    `);
    const row = rows[0] ?? {};
    const pool = getPool();
    const serverAddress = row.server_address
      ? `${String(row.server_address)}${row.server_port ? `:${String(row.server_port)}` : ""}`
      : row.server_port
        ? `Local socket:${String(row.server_port)}`
        : "Local socket or unavailable";
    return {
      title: "Database",
      items: [
        { label: "Database name", value: String(row.database_name ?? "Unavailable"), mono: true },
        { label: "PostgreSQL version", value: String(row.postgres_version ?? "Unavailable") },
        { label: "PostgreSQL build", value: String(row.postgres_build ?? "Unavailable") },
        { label: "Server address", value: serverAddress, mono: true },
        { label: "Client address", value: String(row.client_address ?? "Local socket or unavailable"), mono: true },
        { label: "Database user", value: String(row.database_user ?? "Unavailable"), mono: true },
        { label: "Session user", value: String(row.session_user ?? "Unavailable"), mono: true },
        { label: "Backend PID", value: String(row.backend_pid ?? "Unavailable"), mono: true },
        { label: "Database size", value: formatBytes(Number(row.database_size_bytes)) },
        { label: "Server started", value: String(row.server_started_at ?? "Unavailable") },
        { label: "Server uptime", value: String(row.server_uptime ?? "Unavailable") },
        { label: "Recovery / standby mode", value: row.in_recovery === true ? "Yes" : "No" },
        { label: "Active database connections", value: String(row.active_connections ?? "Unavailable") },
        { label: "Maximum connections", value: String(row.max_connections ?? "Unavailable") },
        { label: "Connection pool total / idle / waiting", value: `${pool.totalCount} / ${pool.idleCount} / ${pool.waitingCount}` },
        { label: "Server encoding", value: String(row.server_encoding ?? "Unavailable") },
        { label: "Collation", value: String(row.collation ?? "Unavailable"), mono: true },
        { label: "Character type", value: String(row.character_type ?? "Unavailable"), mono: true },
        { label: "Timezone", value: String(row.timezone ?? "Unavailable") },
      ],
    };
  } catch (error) {
    return {
      title: "Database",
      items: [
        { label: "Status", value: "Database information is unavailable" },
        // Do not expose connection strings or driver error details.
      ],
    };
  }
}

