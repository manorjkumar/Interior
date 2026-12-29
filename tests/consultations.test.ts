import test from "node:test";
import assert from "node:assert/strict";
import {
  processConsultationSubmission,
  type ConsultationHandlerDeps,
} from "../lib/server/consultation-handler.ts";
import {
  findRecentDuplicateConsultation,
  generateReferenceCode,
  insertConsultation,
  type SqlQueryable,
} from "../lib/server/consultations-repo.ts";
import { DatabaseNotConfiguredError, shouldUseSsl } from "../lib/server/db.ts";
import {
  buildConsultationEmailHtml,
  buildConsultationEmailText,
  sendConsultationNotification,
} from "../lib/server/email.ts";
import { ConsultationRateLimiter } from "../lib/server/rate-limit.ts";
import type { SanitizedConsultationData } from "../lib/consultation.ts";

function makeBasePayload(overrides: Record<string, unknown> = {}) {
  return {
    name: "Aarav Sharma",
    phone: "+91 98450 12345",
    email: "aarav@example.com",
    city: "Bengaluru",
    propertyType: "3 BHK / 4 BHK Apartment",
    message: "Looking for turnkey living and kitchen design.",
    companyWebsite: "",
    estimateSummary: {
      propertyLabel: "Apartment",
      bedrooms: 3,
      sqft: 1850,
      styleLabel: "Warm Contemporary",
      serviceLabels: ["Living Room Design", "Modular Kitchen"],
      budgetRange: "₹18.5 Lakhs – ₹23.0 Lakhs",
      weeks: 14,
    },
    ...overrides,
  };
}

function makeTestDeps(
  overrides: Partial<ConsultationHandlerDeps> = {}
): ConsultationHandlerDeps {
  return {
    rateLimiter: new ConsultationRateLimiter(),
    checkRecentDuplicate: async () => false,
    storeConsultation: async () => ({
      id: "00000000-0000-0000-0000-000000000001",
      referenceCode: "FB-2026-AB12CD",
      createdAt: "2026-12-24T05:30:00.000Z",
    }),
    notifyStudio: async () => ({ sent: true }),
    ...overrides,
  };
}

test("1. Valid consultation submission stores enquiry and dispatches notification", async () => {
  const captured: SanitizedConsultationData[] = [];
  let notifiedRef: string | null = null;

  const deps = makeTestDeps({
    storeConsultation: async (data) => {
      captured.push(data);
      return {
        id: "uuid-1",
        referenceCode: "FB-2026-XYZ789",
        createdAt: "2026-12-24T05:30:00.000Z",
      };
    },
    notifyStudio: async (ref) => {
      notifiedRef = ref;
      return { sent: true };
    },
  });

  const res = await processConsultationSubmission(
    makeBasePayload(),
    "203.0.113.10",
    deps
  );

  assert.equal(res.status, 201);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.referenceId, "FB-2026-XYZ789");
  assert.equal(res.body.emailNotified, true);
  assert.equal(notifiedRef, "FB-2026-XYZ789");
  assert.equal(captured.length, 1);
  assert.equal(captured[0].email, "aarav@example.com");
  assert.equal(captured[0].estimateSummary?.sqft, 1850);
});

test("2. Database repository executes parameterized INSERT and retries unique ref collision", async () => {
  const calls: { text: string; values: unknown[] | undefined }[] = [];
  let attempt = 0;

  const fakePool: SqlQueryable = {
    query: async <T>(text: string, values?: unknown[]) => {
      calls.push({ text, values });
      attempt++;
      if (attempt === 1) {
        const err = new Error("duplicate key") as Error & { code: string };
        err.code = "23505";
        throw err;
      }
      return {
        rows: [
          {
            id: "uuid-db-1",
            reference_code: String(values?.[0]),
            created_at: "2026-12-24T05:30:00.000Z",
          } as unknown as T,
        ],
        rowCount: 1,
      };
    },
  };

  const stored = await insertConsultation(
    {
      fullName: "Aarav Sharma",
      phone: "+91 98450 12345",
      email: "aarav@example.com",
      city: "Bengaluru",
      residenceScope: "3 BHK / 4 BHK Apartment",
      message: "Test parameterized query",
      estimateSummary: null,
    },
    fakePool
  );

  assert.equal(calls.length, 2);
  assert.ok(calls[0].text.includes("INSERT INTO consultations"));
  assert.ok(calls[0].text.includes("$1"));
  assert.equal(stored.id, "uuid-db-1");
  assert.match(stored.referenceCode, /^FB-\d{4}-[23456789A-HJ-NP-Z]{6}$/);

  // Verify Neon SSL detection logic
  assert.equal(
    shouldUseSsl("postgresql://user:pass@ep-cool-123.us-east-2.aws.neon.tech/neondb?sslmode=require"),
    true
  );
  assert.equal(shouldUseSsl("postgresql://postgres:pass@localhost:5432/db"), false);
});

test("3. Unique reference number generator creates valid distinct FB-YYYY-XXXXXX codes", () => {
  const codes = new Set<string>();
  for (let i = 0; i < 50; i++) {
    const code = generateReferenceCode();
    assert.match(code, /^FB-\d{4}-[23456789A-HJ-NP-Z]{6}$/);
    codes.add(code);
  }
  assert.equal(codes.size, 50);
});

test("4. Email templates escape HTML safely and include all required fields", async () => {
  const payload: SanitizedConsultationData = {
    fullName: 'Aarav <script>alert("xss")</script>',
    phone: "+91 98450 12345",
    email: "aarav@example.com",
    city: "Bengaluru",
    residenceScope: "Penthouse / Sky Residence",
    message: 'Need "warm" walnut & <travertine> finishes.',
    estimateSummary: {
      propertyLabel: "Penthouse",
      bedrooms: 4,
      sqft: 3200,
      styleLabel: "Modern Luxury",
      serviceLabels: ["Living Room Design", "Modular Kitchen"],
      budgetRange: "₹35.0 Lakhs – ₹42.0 Lakhs",
      weeks: 20,
    },
  };

  const html = buildConsultationEmailHtml("FB-2026-TST123", payload);
  const text = buildConsultationEmailText("FB-2026-TST123", payload);

  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("FB-2026-TST123"));
  assert.ok(html.includes("+91 98450 12345"));
  assert.ok(html.includes("aarav@example.com"));
  assert.ok(html.includes("Bengaluru"));
  assert.ok(html.includes("Penthouse / Sky Residence"));
  assert.ok(html.includes("₹35.0 Lakhs – ₹42.0 Lakhs"));
  assert.ok(text.includes("FB-2026-TST123"));
  assert.ok(text.includes("Modern Luxury"));

  // Without credentials, sendConsultationNotification fails gracefully
  const unconfigured = await sendConsultationNotification("FB-2026-TST123", payload);
  assert.equal(unconfigured.sent, false);
});

test("5. Invalid email and invalid phone are rejected with 400", async () => {
  const badEmail = await processConsultationSubmission(
    makeBasePayload({ email: "not-an-email" }),
    "203.0.113.12",
    makeTestDeps()
  );
  assert.equal(badEmail.status, 400);
  assert.ok(badEmail.body.fieldErrors?.email);

  const badPhone = await processConsultationSubmission(
    makeBasePayload({ phone: "12345" }),
    "203.0.113.13",
    makeTestDeps()
  );
  assert.equal(badPhone.status, 400);
  assert.ok(badPhone.body.fieldErrors?.phone);
});

test("6. Missing required fields and excessively long inputs are rejected with 400", async () => {
  const missing = await processConsultationSubmission(
    { name: "", phone: "", email: "", propertyType: "" },
    "203.0.113.11",
    makeTestDeps()
  );
  assert.equal(missing.status, 400);
  assert.ok(missing.body.fieldErrors?.name);
  assert.ok(missing.body.fieldErrors?.phone);
  assert.ok(missing.body.fieldErrors?.email);
  assert.ok(missing.body.fieldErrors?.propertyType);

  const tooLong = await processConsultationSubmission(
    makeBasePayload({
      name: "A".repeat(101),
      city: "B".repeat(121),
      message: "C".repeat(2001),
    }),
    "203.0.113.14",
    makeTestDeps()
  );
  assert.equal(tooLong.status, 400);
  assert.ok(tooLong.body.fieldErrors?.name);
  assert.ok(tooLong.body.fieldErrors?.city);
  assert.ok(tooLong.body.fieldErrors?.message);
});

test("7. Duplicate submissions (in-memory cooldown and DB recent check) return 409", async () => {
  const sharedLimiter = new ConsultationRateLimiter();
  const deps = makeTestDeps({ rateLimiter: sharedLimiter });

  const first = await processConsultationSubmission(
    makeBasePayload(),
    "203.0.113.19",
    deps
  );
  assert.equal(first.status, 201);

  const duplicate = await processConsultationSubmission(
    makeBasePayload(),
    "203.0.113.19",
    deps
  );
  assert.equal(duplicate.status, 409);

  // DB duplicate check path + phone normalization check
  const dbDup = await processConsultationSubmission(
    makeBasePayload({ email: "other@example.com" }),
    "203.0.113.20",
    makeTestDeps({ checkRecentDuplicate: async () => true })
  );
  assert.equal(dbDup.status, 409);

  let queriedPhoneArg: unknown;
  const repoDup = await findRecentDuplicateConsultation(
    "aarav@example.com",
    "+91 98450-12345",
    {
      query: async <T>(_sql: string, values?: unknown[]) => {
        queriedPhoneArg = values?.[1];
        return { rows: [] as T[], rowCount: 1 };
      },
    }
  );
  assert.equal(repoDup, true);
  assert.equal(queriedPhoneArg, "+919845012345");
});

test("8. IP rate limiting enforces 5 requests per window with 429 and Retry-After", async () => {
  const sharedLimiter = new ConsultationRateLimiter();
  const deps = makeTestDeps({ rateLimiter: sharedLimiter });

  for (let i = 0; i < 5; i++) {
    const okRes = await processConsultationSubmission(
      makeBasePayload({
        email: `lead${i}@example.com`,
        phone: `+91 98450 0000${i}`,
      }),
      "203.0.113.21",
      deps
    );
    assert.equal(okRes.status, 201);
  }

  const rateLimited = await processConsultationSubmission(
    makeBasePayload({
      email: "lead99@example.com",
      phone: "+91 98450 00099",
    }),
    "203.0.113.21",
    deps
  );
  assert.equal(rateLimited.status, 429);
  assert.ok(rateLimited.headers?.["Retry-After"]);
});

test("9. Honeypot submission is silently ignored without DB write or email", async () => {
  let dbCalled = false;
  let emailCalled = false;

  const res = await processConsultationSubmission(
    makeBasePayload({ companyWebsite: "https://spam-bot.example" }),
    "203.0.113.15",
    makeTestDeps({
      storeConsultation: async () => {
        dbCalled = true;
        throw new Error("Should not write");
      },
      notifyStudio: async () => {
        emailCalled = true;
        return { sent: true };
      },
    })
  );

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(dbCalled, false);
  assert.equal(emailCalled, false);
});

test("10. Database connection failure returns safe 503/500 without leaking secrets", async () => {
  const unconfigured = await processConsultationSubmission(
    makeBasePayload(),
    "203.0.113.16",
    makeTestDeps({
      storeConsultation: async () => {
        throw new DatabaseNotConfiguredError();
      },
    })
  );
  assert.equal(unconfigured.status, 503);
  assert.equal(unconfigured.body.ok, false);

  const dbFailure = await processConsultationSubmission(
    makeBasePayload(),
    "203.0.113.17",
    makeTestDeps({
      storeConsultation: async () => {
        throw new Error("postgres://secret:pass@host/db connection refused");
      },
    })
  );
  assert.equal(dbFailure.status, 500);
  assert.equal(dbFailure.body.ok, false);
  assert.ok(!dbFailure.body.error?.includes("postgres://"));
});

test("11. Email delivery failure does not invalidate stored database enquiry", async () => {
  let stored = false;
  const res = await processConsultationSubmission(
    makeBasePayload(),
    "203.0.113.18",
    makeTestDeps({
      storeConsultation: async () => {
        stored = true;
        return {
          id: "uuid-2",
          referenceCode: "FB-2026-KEEP01",
          createdAt: "2026-12-24T05:30:00.000Z",
        };
      },
      notifyStudio: async () => {
        throw new Error("Resend API unreachable");
      },
    })
  );

  assert.equal(stored, true);
  assert.equal(res.status, 201);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.referenceId, "FB-2026-KEEP01");
  assert.equal(res.body.emailNotified, false);
});
