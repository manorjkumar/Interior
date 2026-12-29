import {
  type ConsultationApiResponse,
  normalizePhoneDigits,
  parseAndValidateServerPayload,
  type SanitizedConsultationData,
} from "../consultation.ts";
import {
  findRecentDuplicateConsultation,
  insertConsultation,
  type StoredConsultationRecord,
} from "./consultations-repo.ts";
import { DatabaseNotConfiguredError } from "./db.ts";
import {
  type EmailDispatchResult,
  sendConsultationNotification,
} from "./email.ts";
import {
  ConsultationRateLimiter,
  defaultRateLimiter,
} from "./rate-limit.ts";

export interface ConsultationHandlerDeps {
  rateLimiter: ConsultationRateLimiter;
  checkRecentDuplicate: (email: string, phone: string) => Promise<boolean>;
  storeConsultation: (
    data: SanitizedConsultationData
  ) => Promise<StoredConsultationRecord>;
  notifyStudio: (
    referenceCode: string,
    data: SanitizedConsultationData
  ) => Promise<EmailDispatchResult>;
}

const DEFAULT_DEPS: ConsultationHandlerDeps = {
  rateLimiter: defaultRateLimiter,
  checkRecentDuplicate: findRecentDuplicateConsultation,
  storeConsultation: insertConsultation,
  notifyStudio: sendConsultationNotification,
};

export interface HandlerHttpResult {
  status: number;
  body: ConsultationApiResponse;
  headers?: Record<string, string>;
}

export async function processConsultationSubmission(
  rawBody: unknown,
  clientIp: string,
  deps: ConsultationHandlerDeps = DEFAULT_DEPS
): Promise<HandlerHttpResult> {
  // 1. IP rate limiting
  const ipLimit = deps.rateLimiter.checkIp(clientIp);
  if (!ipLimit.allowed) {
    return {
      status: 429,
      headers: ipLimit.retryAfterSeconds
        ? { "Retry-After": String(ipLimit.retryAfterSeconds) }
        : undefined,
      body: {
        ok: false,
        error:
          "Too many consultation requests from this network. Please wait a few minutes and try again.",
      },
    };
  }

  // 2. Strict server-side validation
  const parsed = parseAndValidateServerPayload(rawBody);
  if (!parsed.ok) {
    return {
      status: 400,
      body: {
        ok: false,
        error: parsed.error,
        fieldErrors: parsed.fieldErrors,
      },
    };
  }

  // 3. Honeypot bot trap — silently acknowledge without persisting or emailing
  if (parsed.isHoneypot) {
    return {
      status: 200,
      body: {
        ok: true,
        referenceId: "FB-RECEIVED",
        emailNotified: false,
      },
    };
  }

  const sanitized = parsed.data;
  const phoneDigits = normalizePhoneDigits(sanitized.phone);

  // 4. Duplicate submission protection (in-memory cooldown + DB recent check)
  if (deps.rateLimiter.checkAndMarkDuplicate(sanitized.email, phoneDigits)) {
    return {
      status: 409,
      body: {
        ok: false,
        error:
          "Your consultation brief was already received moments ago. Please wait a minute before submitting again.",
      },
    };
  }

  try {
    const dbDuplicate = await deps.checkRecentDuplicate(
      sanitized.email,
      sanitized.phone
    );
    if (dbDuplicate) {
      return {
        status: 409,
        body: {
          ok: false,
          error:
            "A recent consultation brief with this email and phone is already recorded.",
        },
      };
    }

    // 5. Store validated consultation in PostgreSQL
    const stored = await deps.storeConsultation(sanitized);

    // 6. Attempt Resend notification — never fail or roll back stored DB record
    let emailNotified = false;
    try {
      const emailResult = await deps.notifyStudio(
        stored.referenceCode,
        sanitized
      );
      emailNotified = emailResult.sent;
      if (!emailResult.sent && emailResult.reason) {
        console.warn(
          `[consultations] Stored ${stored.referenceCode}, email skipped/failed: ${emailResult.reason}`
        );
      }
    } catch (emailErr) {
      console.warn(
        `[consultations] Stored ${stored.referenceCode}, unexpected email error`,
        emailErr instanceof Error ? emailErr.message : "unknown"
      );
    }

    return {
      status: 201,
      body: {
        ok: true,
        referenceId: stored.referenceCode,
        emailNotified,
      },
    };
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return {
        status: 503,
        body: {
          ok: false,
          error:
            "Consultation database is not yet configured in this environment. Please use WhatsApp Enquiry or configure DATABASE_URL.",
        },
      };
    }

    const safeMsg =
      err instanceof Error
        ? err.message.replace(/postgres(?:ql)?:\/\/\S+/gi, "[redacted-db-url]")
        : "unknown";
    console.error("[consultations] Failed to store consultation:", safeMsg);

    return {
      status: 500,
      body: {
        ok: false,
        error:
          "We could not save your consultation request right now. Please try again shortly or reach us via WhatsApp.",
      },
    };
  }
}
