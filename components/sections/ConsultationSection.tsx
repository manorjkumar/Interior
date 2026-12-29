"use client";

import { useState } from "react";
import { ArrowUpRight, CheckCircle2, MessageCircle, X } from "lucide-react";
import { BRAND } from "@/data/interior-data";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useEstimateProposal } from "@/components/providers/EstimateContext";
import {
  ConsultationApiResponse,
  ConsultationFormInput,
  ConsultationRequestPayload,
  ConsultationValidationErrors,
  EMAIL_PATTERN,
  INPUT_LIMITS,
  isValidPhone,
  validateConsultationInput,
} from "@/lib/consultation";

const INITIAL_STATE: ConsultationFormInput = {
  name: "",
  email: "",
  phone: "",
  propertyType: "3 BHK / 4 BHK Apartment",
  city: "",
  message: "",
  companyWebsite: "",
};

export function ConsultationSection() {
  const { proposalSummary, setProposalSummary } = useEstimateProposal();
  const [form, setForm] = useState<ConsultationFormInput>(INITIAL_STATE);
  const [propertyEdited, setPropertyEdited] = useState(false);
  const [errors, setErrors] = useState<ConsultationValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const mappedProposalScope = proposalSummary
    ? proposalSummary.propertyLabel === "Penthouse"
      ? "Penthouse / Sky Residence"
      : proposalSummary.propertyLabel === "Independent Villa"
      ? "Independent Villa"
      : "3 BHK / 4 BHK Apartment"
    : null;

  const activePropertyScope =
    !propertyEdited && mappedProposalScope
      ? mappedProposalScope
      : form.propertyType;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);

    const payload: ConsultationRequestPayload = {
      ...form,
      propertyType: activePropertyScope,
      estimateSummary: proposalSummary,
    };

    // Client-side validation (server also validates independently)
    if (!form.companyWebsite || form.companyWebsite.trim().length === 0) {
      const validationErrors = validateConsultationInput(payload);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as
        | ConsultationApiResponse
        | null;

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setSubmitError(
          data?.error ||
            "Unable to submit your brief right now. Please try again or reach us via WhatsApp."
        );
        return;
      }

      setReferenceId(data.referenceId ?? null);
      setSubmitted(true);
    } catch {
      setSubmitError(
        "Network error while submitting your brief. Please check your connection or reach us via WhatsApp."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    proposalSummary
      ? `Hello FRESHBEES INTERIOR, I configured an indicative estimate (${proposalSummary.propertyLabel}, ${proposalSummary.bedrooms} BHK, ${proposalSummary.sqft} sq.ft., ${proposalSummary.styleLabel}) and would like to book a consultation.`
      : "Hello FRESHBEES INTERIOR, I would like to discuss a residential interior design consultation."
  );

  return (
    <section id="contact" className="relative bg-ivory-white py-24 sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Left Studio Invitation */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <SectionHeading
                eyebrow="Private Consultation"
                title="Begin Your Architectural Conversation."
                subtitle="Share your floor plan, possession timeline, or renovation vision. Our senior design directors respond within one business day."
              />

              <div className="mt-10 space-y-6 border-t border-espresso/14 pt-8 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="eyebrow text-medium-walnut">Studio Address</p>
                    <span className="border border-espresso/15 bg-soft-cream px-2 py-0.5 text-[9px] tracking-[0.16em] text-taupe uppercase">
                      Sample Studio Contact
                    </span>
                  </div>
                  <p className="mt-1.5 text-medium-walnut">{BRAND.address}</p>
                </div>
                <div>
                  <p className="eyebrow text-medium-walnut">Studio Hours (Sample)</p>
                  <p className="mt-1.5 text-medium-walnut">{BRAND.hours}</p>
                </div>
                <div>
                  <p className="eyebrow text-medium-walnut">Direct Desk (Demo)</p>
                  <p className="mt-1.5 text-espresso">
                    {BRAND.phone} · {BRAND.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 border border-espresso/14 bg-soft-cream p-6">
              <p className="eyebrow text-medium-walnut">Instant Studio Connect</p>
              <p className="mt-2 text-sm text-medium-walnut">
                Prefer sharing site photos or a floor plan PDF directly over
                WhatsApp?
              </p>
              <a
                href={`https://wa.me/${BRAND.whatsappNumber}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-3 border border-antique-gold/75 bg-deep-walnut px-6 py-3.5 text-xs font-medium tracking-[0.18em] text-ivory-white uppercase transition-colors hover:border-antique-gold hover:bg-antique-gold hover:text-espresso focus-visible:outline-2 focus-visible:outline-antique-gold"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <p className="mt-3 text-[11px] text-taupe">
                Demo WhatsApp target — replace with official business number
                before launch.
              </p>
            </div>
          </div>

          {/* Right Enquiry Form */}
          <div className="border border-espresso/15 bg-pure-white p-6 sm:p-10 lg:col-span-7">
            {submitted ? (
              <div
                className="flex h-full min-h-[400px] flex-col items-start justify-center space-y-5"
                role="status"
                aria-live="polite"
              >
                <CheckCircle2
                  className="h-10 w-10 text-antique-gold"
                  aria-hidden="true"
                />
                <span className="eyebrow text-medium-walnut">
                  {referenceId
                    ? `Enquiry Recorded · Ref ${referenceId}`
                    : "Enquiry Recorded"}
                </span>
                <h3 className="font-editorial text-3xl font-medium text-espresso">
                  Thank you, {form.name.trim() || "Guest"}.
                </h3>
                <p className="max-w-lg text-base leading-relaxed text-medium-walnut">
                  Your consultation brief for{" "}
                  <strong className="text-espresso">{activePropertyScope}</strong>
                  {form.city.trim() ? ` in ${form.city.trim()}` : ""} has been
                  received. Our studio team will follow up within one business
                  day.
                </p>
                {proposalSummary && (
                  <div className="w-full border border-espresso/12 bg-soft-cream p-4 text-xs text-medium-walnut">
                    <strong className="text-espresso">Attached Estimate Profile:</strong>{" "}
                    {proposalSummary.propertyLabel} · {proposalSummary.bedrooms} BHK ·{" "}
                    {proposalSummary.sqft.toLocaleString()} sq.ft. ·{" "}
                    {proposalSummary.styleLabel} ({proposalSummary.budgetRange})
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setForm(INITIAL_STATE);
                    setPropertyEdited(false);
                    setErrors({});
                    setSubmitError(null);
                    setReferenceId(null);
                    setSubmitted(false);
                  }}
                  className="border border-espresso px-6 py-3 text-xs font-medium tracking-[0.18em] text-espresso uppercase transition-colors hover:bg-espresso hover:text-antique-gold"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="flex items-center justify-between border-b border-espresso/12 pb-4">
                  <span className="eyebrow text-espresso">
                    Consultation Brief
                  </span>
                  <span className="text-xs text-taupe">
                    Direct Studio Desk
                  </span>
                </div>

                {/* Honeypot anti-spam trap (hidden from assistive tech & visual flow) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-company-website">
                    Leave this field blank
                  </label>
                  <input
                    id="contact-company-website"
                    type="text"
                    name="companyWebsite"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.companyWebsite ?? ""}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, companyWebsite: e.target.value }))
                    }
                  />
                </div>

                {proposalSummary && (
                  <div className="flex items-start justify-between gap-4 border border-antique-gold/60 bg-soft-cream p-4">
                    <div className="text-xs leading-relaxed">
                      <p className="font-medium tracking-[0.14em] text-medium-walnut uppercase">
                        Attached Estimator Configuration
                      </p>
                      <p className="mt-1 text-espresso">
                        {proposalSummary.propertyLabel} · {proposalSummary.bedrooms}{" "}
                        BHK · {proposalSummary.sqft.toLocaleString()} sq.ft. ·{" "}
                        {proposalSummary.styleLabel}
                      </p>
                      <p className="mt-0.5 text-taupe">
                        Indicative Range: {proposalSummary.budgetRange} ·{" "}
                        {proposalSummary.serviceLabels.join(", ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProposalSummary(null)}
                      className="flex h-7 w-7 shrink-0 items-center justify-center border border-espresso/15 text-taupe transition-colors hover:border-espresso hover:text-espresso"
                      aria-label="Remove attached estimate summary"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="eyebrow block text-espresso"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={INPUT_LIMITS.nameMax}
                      autoComplete="name"
                      value={form.name}
                      aria-invalid={Boolean(errors.name)}
                      onChange={(e) => {
                        const value = e.target.value;
                        setForm((f) => ({ ...f, name: value }));
                        if (errors.name && value.trim().length >= INPUT_LIMITS.nameMin) {
                          setErrors((err) => ({ ...err, name: undefined }));
                        }
                      }}
                      placeholder="e.g. Aarav Sharma"
                      className={`mt-2 w-full border bg-soft-cream px-4 py-3 text-sm text-espresso placeholder:text-taupe focus:bg-pure-white focus:outline-none focus:ring-1 focus:ring-antique-gold ${
                        errors.name
                          ? "border-medium-walnut"
                          : "border-espresso/20 focus:border-antique-gold"
                      }`}
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-medium-walnut">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="eyebrow block text-espresso"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      maxLength={INPUT_LIMITS.phoneRawMax}
                      autoComplete="tel"
                      value={form.phone}
                      aria-invalid={Boolean(errors.phone)}
                      onChange={(e) => {
                        const value = e.target.value;
                        setForm((f) => ({ ...f, phone: value }));
                        if (errors.phone && isValidPhone(value.trim())) {
                          setErrors((err) => ({ ...err, phone: undefined }));
                        }
                      }}
                      placeholder="+91 98XXX XXXXX"
                      className={`mt-2 w-full border bg-soft-cream px-4 py-3 text-sm text-espresso placeholder:text-taupe focus:bg-pure-white focus:outline-none focus:ring-1 focus:ring-antique-gold ${
                        errors.phone
                          ? "border-medium-walnut"
                          : "border-espresso/20 focus:border-antique-gold"
                      }`}
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1.5 text-xs text-medium-walnut">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="eyebrow block text-espresso"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={INPUT_LIMITS.emailMax}
                      autoComplete="email"
                      value={form.email}
                      aria-invalid={Boolean(errors.email)}
                      onChange={(e) => {
                        const value = e.target.value;
                        setForm((f) => ({ ...f, email: value }));
                        if (errors.email && EMAIL_PATTERN.test(value.trim())) {
                          setErrors((err) => ({ ...err, email: undefined }));
                        }
                      }}
                      placeholder="you@domain.com"
                      className={`mt-2 w-full border bg-soft-cream px-4 py-3 text-sm text-espresso placeholder:text-taupe focus:bg-pure-white focus:outline-none focus:ring-1 focus:ring-antique-gold ${
                        errors.email
                          ? "border-medium-walnut"
                          : "border-espresso/20 focus:border-antique-gold"
                      }`}
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1.5 text-xs text-medium-walnut">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-city"
                      className="eyebrow block text-espresso"
                    >
                      City & Neighbourhood
                    </label>
                    <input
                      id="contact-city"
                      type="text"
                      maxLength={INPUT_LIMITS.cityMax}
                      value={form.city}
                      aria-invalid={Boolean(errors.city)}
                      onChange={(e) => {
                        const value = e.target.value;
                        setForm((f) => ({ ...f, city: value }));
                        if (errors.city && value.trim().length <= INPUT_LIMITS.cityMax) {
                          setErrors((err) => ({ ...err, city: undefined }));
                        }
                      }}
                      placeholder="e.g. Indiranagar, Bengaluru"
                      className="mt-2 w-full border border-espresso/20 bg-soft-cream px-4 py-3 text-sm text-espresso placeholder:text-taupe focus:border-antique-gold focus:bg-pure-white focus:outline-none focus:ring-1 focus:ring-antique-gold"
                    />
                    {errors.city && (
                      <p role="alert" className="mt-1.5 text-xs text-medium-walnut">
                        {errors.city}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-property"
                    className="eyebrow block text-espresso"
                  >
                    Residence Scope
                  </label>
                  <select
                    id="contact-property"
                    value={activePropertyScope}
                    onChange={(e) => {
                      setPropertyEdited(true);
                      setForm((f) => ({ ...f, propertyType: e.target.value }));
                    }}
                    className="mt-2 w-full border border-espresso/20 bg-soft-cream px-4 py-3 text-sm text-espresso focus:border-antique-gold focus:bg-pure-white focus:outline-none focus:ring-1 focus:ring-antique-gold"
                  >
                    <option>3 BHK / 4 BHK Apartment</option>
                    <option>Penthouse / Sky Residence</option>
                    <option>Independent Villa</option>
                    <option>Selective Room Renovation</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="eyebrow block text-espresso"
                  >
                    Tell Us About Your Space
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    maxLength={INPUT_LIMITS.messageMax}
                    value={form.message}
                    aria-invalid={Boolean(errors.message)}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm((f) => ({ ...f, message: value }));
                      if (errors.message && value.trim().length <= INPUT_LIMITS.messageMax) {
                        setErrors((err) => ({ ...err, message: undefined }));
                      }
                    }}
                    placeholder="Share approximate sq.ft., expected handover date, or preferred interior aesthetic..."
                    className="mt-2 w-full border border-espresso/20 bg-soft-cream px-4 py-3 text-sm text-espresso placeholder:text-taupe focus:border-antique-gold focus:bg-pure-white focus:outline-none focus:ring-1 focus:ring-antique-gold"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-medium-walnut">
                      {errors.message}
                    </p>
                  )}
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="border-l-2 border-antique-gold bg-soft-cream p-3.5 text-xs leading-relaxed text-medium-walnut"
                  >
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-3 border border-antique-gold bg-antique-gold px-8 py-4 text-xs font-medium tracking-[0.2em] text-espresso uppercase transition-colors hover:border-antique-gold-hover hover:bg-antique-gold-hover focus-visible:outline-2 focus-visible:outline-antique-gold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>
                    {isSubmitting
                      ? "Submitting Consultation Brief..."
                      : "Schedule Design Consultation"}
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
