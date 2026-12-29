import { Pool } from "pg";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("PostgreSQL database connection is not configured.");
    this.name = "DatabaseNotConfiguredError";
  }
}

declare global {
  var __freshbeesPgPool: Pool | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function shouldUseSsl(connectionString: string): boolean {
  if (connectionString.includes("sslmode=disable")) {
    return false;
  }
  const isLocalHost =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  return (
    connectionString.includes("sslmode=require") ||
    connectionString.includes(".neon.tech") ||
    (process.env.NODE_ENV === "production" && !isLocalHost)
  );
}

export function getDbPool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new DatabaseNotConfiguredError();
  }

  if (!globalThis.__freshbeesPgPool) {
    const useSsl = shouldUseSsl(connectionString);

    const pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
      ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
    });

    // Guard against unhandled error events when Neon suspends idle compute connections
    pool.on("error", (err) => {
      const safeMsg = err.message.replace(
        /postgres(?:ql)?:\/\/\S+/gi,
        "[redacted-db-url]"
      );
      console.error("[pg-pool] Idle client error:", safeMsg);
    });

    globalThis.__freshbeesPgPool = pool;
  }

  return globalThis.__freshbeesPgPool;
}
