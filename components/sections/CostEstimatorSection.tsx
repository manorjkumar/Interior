"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Calculator, Check, Info } from "lucide-react";
import { ESTIMATOR_CONFIG } from "@/data/interior-data";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useEstimateProposal } from "@/components/providers/EstimateContext";
import { scrollToTarget } from "@/lib/scroll";

const MIN_SQFT = 750;
const MAX_SQFT = 6500;

function formatINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  return `₹${(amount / 100000).toFixed(1)} Lakhs`;
}

export function CostEstimatorSection() {
  const { setProposalSummary } = useEstimateProposal();
  const [propertyType, setPropertyType] = useState("apartment");
  const [sqft, setSqft] = useState(1850);
  const [sqftInput, setSqftInput] = useState("1850");
  const [sqftError, setSqftError] = useState<string | null>(null);
  const [bedrooms, setBedrooms] = useState(3);
  const [styleId, setStyleId] = useState("warm-contemporary");
  const [selectedServices, setSelectedServices] = useState<string[]>([
    "living",
    "bedrooms",
    "kitchen",
    "wardrobes",
    "ceilings",
  ]);
  const [serviceNotice, setServiceNotice] = useState<string | null>(null);

  const handleSliderChange = (value: number) => {
    setSqft(value);
    setSqftInput(String(value));
    setSqftError(null);
  };

  const handleNumericSqftChange = (raw: string) => {
    setSqftInput(raw);
    if (raw.trim() === "") {
      setSqftError(`Enter an area between ${MIN_SQFT} and ${MAX_SQFT} sq.ft.`);
      return;
    }
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) {
      setSqftError("Please enter a valid number.");
      return;
    }
    if (parsed < MIN_SQFT || parsed > MAX_SQFT) {
      setSqftError(`Area must be between ${MIN_SQFT} and ${MAX_SQFT} sq.ft.`);
      setSqft(Math.min(MAX_SQFT, Math.max(MIN_SQFT, Math.round(parsed))));
      return;
    }
    setSqftError(null);
    setSqft(Math.round(parsed));
  };

  const handleNumericSqftBlur = () => {
    const parsed = Number(sqftInput);
    const clamped = Number.isNaN(parsed)
      ? MIN_SQFT
      : Math.min(MAX_SQFT, Math.max(MIN_SQFT, Math.round(parsed)));
    setSqft(clamped);
    setSqftInput(String(clamped));
    setSqftError(null);
  };

  const toggleService = (id: string) => {
    setSelectedServices((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) {
          setServiceNotice(
            "At least one interior discipline must stay selected to compute an estimate."
          );
          return prev;
        }
        setServiceNotice(null);
        return prev.filter((item) => item !== id);
      }
      setServiceNotice(null);
      return [...prev, id];
    });
  };

  const estimate = useMemo(() => {
    const prop =
      ESTIMATOR_CONFIG.propertyTypes.find((p) => p.id === propertyType) ||
      ESTIMATOR_CONFIG.propertyTypes[0];
    const style =
      ESTIMATOR_CONFIG.styles.find((s) => s.id === styleId) ||
      ESTIMATOR_CONFIG.styles[1];

    let serviceSum = 0;
    const serviceLabels: string[] = [];

    selectedServices.forEach((srvId) => {
      const srv = ESTIMATOR_CONFIG.services.find((s) => s.id === srvId);
      if (!srv) return;
      serviceLabels.push(srv.label);
      if ("perBedroom" in srv && typeof srv.perBedroom === "number") {
        serviceSum += srv.baseCost + srv.perBedroom * bedrooms;
      } else if ("perSqFt" in srv && typeof srv.perSqFt === "number") {
        serviceSum += srv.baseCost + srv.perSqFt * sqft;
      }
    });

    const styleFactor = style.ratePerSqFt / 2250;
    const rawEstimate = serviceSum * prop.multiplier * styleFactor;

    const minEstimate = Math.round((rawEstimate * 0.9) / 25000) * 25000;
    const maxEstimate = Math.round((rawEstimate * 1.12) / 25000) * 25000;
    const weeks = Math.min(
      28,
      Math.max(10, 8 + selectedServices.length * 2 + (sqft > 3000 ? 4 : 0))
    );

    return {
      min: minEstimate,
      max: maxEstimate,
      weeks,
      propertyLabel: prop.label,
      styleLabel: style.label,
      serviceLabels,
      budgetRange: `${formatINR(minEstimate)} – ${formatINR(maxEstimate)}`,
    };
  }, [propertyType, sqft, bedrooms, styleId, selectedServices]);

  const handleRequestProposal = () => {
    setProposalSummary({
      propertyLabel: estimate.propertyLabel,
      bedrooms,
      sqft,
      styleLabel: estimate.styleLabel,
      serviceLabels: estimate.serviceLabels,
      budgetRange: estimate.budgetRange,
      weeks: estimate.weeks,
    });
    scrollToTarget("#contact", { offset: -72 });
  };

  return (
    <section
      id="estimator"
      className="relative border-b border-espresso/12 bg-ivory-white py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="Interactive Budget Planner"
          title="Project Cost Estimator."
          subtitle="Configure your residence profile and desired disciplines to view an indicative planning range based on our sample studio benchmarks."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-8 border border-espresso/14 bg-soft-cream p-6 sm:p-10 lg:col-span-7">
            {/* Property Type */}
            <fieldset>
              <legend className="eyebrow block text-espresso">
                01 / Property Type
              </legend>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {ESTIMATOR_CONFIG.propertyTypes.map((prop) => {
                  const active = propertyType === prop.id;
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPropertyType(prop.id)}
                      className={`border px-3 py-3 text-xs font-medium tracking-[0.12em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-antique-gold ${
                        active
                          ? "border-espresso bg-espresso text-antique-gold"
                          : "border-espresso/15 bg-ivory-white text-medium-walnut hover:border-antique-gold hover:text-espresso"
                      }`}
                    >
                      {prop.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Area & Bedrooms */}
            <div className="grid gap-8 border-t border-espresso/12 pt-7 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="sqft-number" className="eyebrow text-espresso">
                    02 / Total Carpet Area
                  </label>
                  <div className="flex items-center gap-1.5 border border-espresso/20 bg-pure-white px-2.5 py-1 focus-within:border-antique-gold focus-within:ring-1 focus-within:ring-antique-gold">
                    <input
                      id="sqft-number"
                      type="number"
                      min={MIN_SQFT}
                      max={MAX_SQFT}
                      step={50}
                      value={sqftInput}
                      onChange={(e) => handleNumericSqftChange(e.target.value)}
                      onBlur={handleNumericSqftBlur}
                      aria-invalid={Boolean(sqftError)}
                      className="w-16 bg-transparent text-right font-editorial text-xl font-medium text-espresso focus:outline-none"
                    />
                    <span className="text-xs text-taupe">sq.ft.</span>
                  </div>
                </div>
                <input
                  id="sqft-range"
                  type="range"
                  aria-label="Total carpet area slider in square feet"
                  min={MIN_SQFT}
                  max={MAX_SQFT}
                  step={50}
                  value={sqft}
                  onChange={(e) => handleSliderChange(Number(e.target.value))}
                  className="mt-4 h-1.5 w-full cursor-pointer appearance-none bg-espresso/18 accent-medium-walnut"
                />
                <div className="mt-2 flex justify-between text-[11px] text-taupe">
                  <span>{MIN_SQFT} sq.ft.</span>
                  <span>{MAX_SQFT.toLocaleString()} sq.ft.</span>
                </div>
                {sqftError && (
                  <p role="alert" className="mt-1.5 text-xs text-medium-walnut">
                    {sqftError}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="eyebrow block text-espresso">
                  03 / Number of Bedrooms
                </legend>
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((count) => {
                    const active = bedrooms === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setBedrooms(count)}
                        className={`border py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-antique-gold ${
                          active
                            ? "border-deep-walnut bg-deep-walnut text-antique-gold"
                            : "border-espresso/15 bg-ivory-white text-espresso hover:border-antique-gold"
                        }`}
                      >
                        {count}
                        {count === 5 ? "+" : ""}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {/* Interior Style */}
            <fieldset className="border-t border-espresso/12 pt-7">
              <legend className="eyebrow block text-espresso">
                04 / Interior Aesthetic Direction
              </legend>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {ESTIMATOR_CONFIG.styles.map((style) => {
                  const active = styleId === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStyleId(style.id)}
                      className={`flex items-center justify-between border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-antique-gold ${
                        active
                          ? "border-espresso bg-espresso text-ivory-white"
                          : "border-espresso/15 bg-ivory-white text-espresso hover:border-antique-gold"
                      }`}
                    >
                      <span className="text-sm font-medium">{style.label}</span>
                      <span
                        className={`text-[11px] ${
                          active ? "text-antique-gold" : "text-taupe"
                        }`}
                      >
                        Tier {style.ratePerSqFt >= 2550 ? "Signature" : "Curated"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Selected Services */}
            <fieldset className="border-t border-espresso/12 pt-7">
              <legend className="eyebrow block text-espresso">
                05 / Included Services ({selectedServices.length} Selected)
              </legend>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {ESTIMATOR_CONFIG.services.map((srv) => {
                  const checked = selectedServices.includes(srv.id);
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleService(srv.id)}
                      className={`flex items-center justify-between border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-antique-gold ${
                        checked
                          ? "border-espresso/40 bg-pure-white text-espresso"
                          : "border-espresso/12 bg-ivory-white/60 text-taupe hover:border-antique-gold"
                      }`}
                    >
                      <span>{srv.label}</span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center border ${
                          checked
                            ? "border-deep-walnut bg-deep-walnut text-antique-gold"
                            : "border-espresso/25"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              {serviceNotice && (
                <p
                  role="status"
                  className="mt-3 border-l-2 border-antique-gold pl-3 text-xs text-medium-walnut"
                >
                  {serviceNotice}
                </p>
              )}
            </fieldset>
          </div>

          {/* Summary Output Panel */}
          <div className="flex flex-col justify-between border border-antique-gold/25 bg-espresso p-7 text-ivory-white sm:p-10 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-champagne/20 pb-5">
                <div className="flex items-center gap-2.5">
                  <Calculator className="h-4 w-4 text-antique-gold" aria-hidden="true" />
                  <span className="eyebrow text-antique-gold">
                    Indicative Budget Summary
                  </span>
                </div>
                <span className="border border-antique-gold/40 px-2.5 py-1 text-[10px] tracking-[0.18em] text-antique-gold uppercase">
                  Sample Pricing
                </span>
              </div>

              <div className="mt-8">
                <p className="text-xs tracking-[0.18em] text-champagne uppercase">
                  Estimated Investment Range
                </p>
                <p className="mt-3 font-editorial text-4xl leading-tight font-medium text-ivory-white sm:text-5xl">
                  {estimate.budgetRange}
                </p>
                <p className="mt-2 text-xs text-antique-gold">
                  Estimated Execution Window: ~{estimate.weeks} Weeks
                </p>
              </div>

              <dl className="mt-8 space-y-3 border-y border-champagne/20 py-6 text-sm">
                <div className="flex justify-between">
                  <dt className="text-taupe">Property Profile</dt>
                  <dd className="font-medium text-ivory-white">
                    {estimate.propertyLabel} · {bedrooms} BHK
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-taupe">Carpet Area</dt>
                  <dd className="font-medium text-ivory-white">
                    {sqft.toLocaleString()} sq.ft.
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-taupe">Design Style</dt>
                  <dd className="font-medium text-ivory-white">
                    {estimate.styleLabel}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-taupe">Disciplines Included</dt>
                  <dd className="font-medium text-ivory-white">
                    {selectedServices.length} of {ESTIMATOR_CONFIG.services.length}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex items-start gap-3 border border-champagne/20 bg-deep-walnut/75 p-4 text-xs leading-relaxed text-warm-beige">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-antique-gold"
                  aria-hidden="true"
                />
                <p>
                  <strong className="text-ivory-white">Indicative Estimate Only:</strong>{" "}
                  Figures displayed are calculated from sample configurable
                  studio rates for initial planning and do not constitute a
                  formal quotation or final Bill of Quantities.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleRequestProposal}
                className="inline-flex w-full items-center justify-center gap-2 border border-antique-gold bg-antique-gold px-6 py-4 text-xs font-medium tracking-[0.2em] text-espresso uppercase transition-colors hover:border-antique-gold-hover hover:bg-antique-gold-hover focus-visible:outline-2 focus-visible:outline-antique-gold"
              >
                <span>Request Detailed Proposal</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
