import crypto from "node:crypto";
import {
  normalizePhoneDigits,
  type SanitizedConsultationData,
} from "../consultation.ts";
import { getDbPool } from "./db.ts";

export interface StoredConsultationRecord {
  id: string;
  referenceCode: string;
  createdAt: string;
}

export interface SqlQueryable {
  query: <T = Record<string, unknown>>(
    text: string,
    values?: unknown[]
  ) => Promise<{ rows: T[]; rowCount: number | null }>;
}

const REFERENCE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const bytes = crypto.randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += REFERENCE_ALPHABET[bytes[i] % REFERENCE_ALPHABET.length];
  }
  return `FB-${year}-${suffix}`;
}

export async function findRecentDuplicateConsultation(
  email: string,
  phone: string,
  queryable?: SqlQueryable
): Promise<boolean> {
  const pool = queryable ?? getDbPool();
  const normalizedPhone = normalizePhoneDigits(phone);
  const sql = `
    SELECT 1
    FROM consultations
    WHERE LOWER(email) = LOWER($1)
      AND regexp_replace(phone, '[^0-9+]', '', 'g') = $2
      AND created_at >= NOW() - INTERVAL '2 minutes'
    LIMIT 1;
  `;
  const result = await pool.query(sql, [email, normalizedPhone]);
  return (result.rowCount ?? 0) > 0;
}

export async function insertConsultation(
  data: SanitizedConsultationData,
  queryable?: SqlQueryable
): Promise<StoredConsultationRecord> {
  const pool = queryable ?? getDbPool();

  const sql = `
    INSERT INTO consultations (
      reference_code,
      full_name,
      phone,
      email,
      city,
      residence_scope,
      message,
      estimate_summary
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
    RETURNING id, reference_code, created_at;
  `;

  for (let attempt = 0; attempt < 2; attempt++) {
    const referenceCode = generateReferenceCode();
    const values = [
      referenceCode,
      data.fullName,
      data.phone,
      data.email,
      data.city,
      data.residenceScope,
      data.message,
      data.estimateSummary ? JSON.stringify(data.estimateSummary) : null,
    ];

    try {
      const result = await pool.query<{
        id: string;
        reference_code: string;
        created_at: Date | string;
      }>(sql, values);

      const row = result.rows[0];
      return {
        id: row.id,
        referenceCode: row.reference_code,
        createdAt:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : String(row.created_at),
      };
    } catch (err) {
      const pgCode =
        typeof err === "object" && err !== null && "code" in err
          ? (err as { code?: string }).code
          : undefined;

      // Retry once if generated reference_code collides (23505)
      if (pgCode === "23505" && attempt === 0) {
        continue;
      }
      throw err;
    }
  }

  throw new Error("Failed to insert consultation after reference retry.");
}
