import type { EstimateProposalSummary } from "@/components/providers/EstimateContext";

export interface ConsultationFormInput {
  name: string;
  email: string;
  phone: string;
  propertyType: string;
  city: string;
  message: string;
  /** Honeypot anti-spam field — must remain empty */
  companyWebsite?: string;
}

export interface ConsultationRequestPayload extends ConsultationFormInput {
  estimateSummary?: EstimateProposalSummary | null;
}

export interface SanitizedConsultationData {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  residenceScope: string;
  message: string;
  estimateSummary: EstimateProposalSummary | null;
}

export interface ConsultationValidationErrors {
  name?: string;
  email?: string;
  phone?: string;
  propertyType?: string;
  city?: string;
  message?: string;
}

export interface ConsultationApiResponse {
  ok: boolean;
  referenceId?: string;
  emailNotified?: boolean;
  error?: string;
  fieldErrors?: ConsultationValidationErrors;
}

export const INPUT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  phoneMinDigits: 10,
  phoneMaxDigits: 15,
  phoneRawMax: 24,
  emailMax: 160,
  cityMax: 120,
  propertyTypeMax: 80,
  messageMax: 2000,
} as const;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[\s\-().]/g, "");
}

export function isValidPhone(phone: string): boolean {
  if (phone.length > INPUT_LIMITS.phoneRawMax) return false;
  const cleaned = normalizePhoneDigits(phone);
  return /^\+?\d{10,15}$/.test(cleaned);
}

export function validateConsultationInput(
  input: ConsultationFormInput
): ConsultationValidationErrors {
  const errors: ConsultationValidationErrors = {};

  const trimmedName = input.name.trim();
  if (
    trimmedName.length < INPUT_LIMITS.nameMin ||
    trimmedName.length > INPUT_LIMITS.nameMax
  ) {
    errors.name = `Please enter your full name (${INPUT_LIMITS.nameMin}–${INPUT_LIMITS.nameMax} characters).`;
  }

  const trimmedPhone = input.phone.trim();
  if (!isValidPhone(trimmedPhone)) {
    errors.phone =
      "Please enter a valid 10–15 digit phone or WhatsApp number.";
  }

  const trimmedEmail = input.email.trim();
  if (
    !EMAIL_PATTERN.test(trimmedEmail) ||
    trimmedEmail.length > INPUT_LIMITS.emailMax
  ) {
    errors.email = "Please enter a valid email address.";
  }

  if (input.city.trim().length > INPUT_LIMITS.cityMax) {
    errors.city = `City must be ${INPUT_LIMITS.cityMax} characters or fewer.`;
  }

  const trimmedScope = input.propertyType.trim();
  if (
    trimmedScope.length === 0 ||
    trimmedScope.length > INPUT_LIMITS.propertyTypeMax
  ) {
    errors.propertyType = "Please select a valid residence scope.";
  }

  if (input.message.trim().length > INPUT_LIMITS.messageMax) {
    errors.message = `Message must be ${INPUT_LIMITS.messageMax.toLocaleString()} characters or fewer.`;
  }

  return errors;
}

function sanitizeEstimateSummary(raw: unknown): EstimateProposalSummary | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  if (
    typeof candidate.propertyLabel !== "string" ||
    typeof candidate.bedrooms !== "number" ||
    !Number.isFinite(candidate.bedrooms) ||
    typeof candidate.sqft !== "number" ||
    !Number.isFinite(candidate.sqft) ||
    typeof candidate.styleLabel !== "string" ||
    typeof candidate.budgetRange !== "string" ||
    typeof candidate.weeks !== "number" ||
    !Number.isFinite(candidate.weeks) ||
    !Array.isArray(candidate.serviceLabels)
  ) {
    return null;
  }

  return {
    propertyLabel: candidate.propertyLabel.trim().slice(0, 60),
    bedrooms: Math.max(1, Math.min(20, Math.round(candidate.bedrooms))),
    sqft: Math.max(100, Math.min(100000, Math.round(candidate.sqft))),
    styleLabel: candidate.styleLabel.trim().slice(0, 60),
    serviceLabels: candidate.serviceLabels
      .filter((s): s is string => typeof s === "string")
      .slice(0, 12)
      .map((s) => s.trim().slice(0, 80)),
    budgetRange: candidate.budgetRange.trim().slice(0, 60),
    weeks: Math.max(1, Math.min(104, Math.round(candidate.weeks))),
  };
}

export function parseAndValidateServerPayload(rawBody: unknown):
  | {
      ok: true;
      isHoneypot: boolean;
      data: SanitizedConsultationData;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: ConsultationValidationErrors;
    } {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return { ok: false, error: "Invalid request payload." };
  }

  const body = rawBody as Record<string, unknown>;

  if (
    typeof body.companyWebsite === "string" &&
    body.companyWebsite.trim().length > 0
  ) {
    return {
      ok: true,
      isHoneypot: true,
      data: {
        fullName: "",
        phone: "",
        email: "",
        city: "",
        residenceScope: "",
        message: "",
        estimateSummary: null,
      },
    };
  }

  const requiredStringFields = ["name", "phone", "email", "propertyType"] as const;
  for (const field of requiredStringFields) {
    if (typeof body[field] !== "string") {
      return {
        ok: false,
        error: "Please fill in all required fields.",
        fieldErrors: { [field]: "This field is required." },
      };
    }
  }

  const input: ConsultationFormInput = {
    name: body.name as string,
    phone: body.phone as string,
    email: body.email as string,
    propertyType: body.propertyType as string,
    city: typeof body.city === "string" ? body.city : "",
    message: typeof body.message === "string" ? body.message : "",
  };

  const fieldErrors = validateConsultationInput(input);
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please review the highlighted form fields.",
      fieldErrors,
    };
  }

  return {
    ok: true,
    isHoneypot: false,
    data: {
      fullName: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      city: input.city.trim(),
      residenceScope: input.propertyType.trim(),
      message: input.message.trim(),
      estimateSummary: sanitizeEstimateSummary(body.estimateSummary),
    },
  };
}
