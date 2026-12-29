"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Layers } from "lucide-react";
import {
  MATERIAL_CATEGORIES,
  MaterialCategoryId,
  MaterialSwatch,
} from "@/data/interior-data";
import { SectionHeading } from "@/components/ui/SectionHeading";

function MaterialTextureSample({
  swatch,
  size = "lg",
}: {
  swatch: MaterialSwatch;
  size?: "sm" | "lg";
}) {
  const filterId = useId();
  const isLarge = size === "lg";

  const backgroundStyle = (() => {
    switch (swatch.textureKind) {
      case "wood":
        return {
          backgroundColor: swatch.primaryHex,
          backgroundImage: `
            repeating-linear-gradient(88deg, ${swatch.secondaryHex}30 0px, ${swatch.secondaryHex}30 1.5px, transparent 1.5px, transparent 9px),
            repeating-linear-gradient(92deg, ${swatch.accentHex}22 0px, ${swatch.accentHex}22 2px, transparent 2px, transparent 19px),
            linear-gradient(125deg, ${swatch.primaryHex} 0%, ${swatch.secondaryHex} 55%, ${swatch.accentHex} 100%)
          `,
        };
      case "marble":
        return {
          backgroundColor: swatch.primaryHex,
          backgroundImage: `
            linear-gradient(112deg, transparent 22%, ${swatch.secondaryHex}52 27%, ${swatch.accentHex}38 30%, transparent 34%),
            linear-gradient(158deg, transparent 52%, ${swatch.secondaryHex}44 56%, transparent 60%),
            linear-gradient(42deg, transparent 68%, ${swatch.secondaryHex}30 71%, transparent 74%),
            radial-gradient(ellipse at 32% 38%, ${swatch.accentHex}60 0%, transparent 60%),
            linear-gradient(140deg, ${swatch.primaryHex} 0%, ${swatch.accentHex} 100%)
          `,
        };
      case "tile":
        return {
          backgroundColor: swatch.primaryHex,
          backgroundImage: `
            radial-gradient(${swatch.secondaryHex}48 1.5px, transparent 1.5px),
            radial-gradient(${swatch.accentHex}62 1.2px, transparent 1.2px),
            radial-gradient(${swatch.secondaryHex}28 2px, transparent 2px),
            linear-gradient(160deg, ${swatch.primaryHex}, ${swatch.secondaryHex}22)
          `,
          backgroundSize: isLarge
            ? "26px 26px, 18px 18px, 34px 34px, 100% 100%"
            : "14px 14px, 10px 10px, 18px 18px, 100% 100%",
          backgroundPosition: "0 0, 8px 9px, 12px 4px, 0 0",
        };
      case "fabric":
        return {
          backgroundColor: swatch.primaryHex,
          backgroundImage: `
            repeating-linear-gradient(0deg, ${swatch.secondaryHex}32 0px, ${swatch.secondaryHex}32 1px, transparent 1px, transparent 4px),
            repeating-linear-gradient(90deg, ${swatch.accentHex}38 0px, ${swatch.accentHex}38 1px, transparent 1px, transparent 4px),
            radial-gradient(circle at 25% 25%, ${swatch.accentHex}30 0%, transparent 65%)
          `,
        };
      case "paint":
      default:
        return {
          backgroundColor: swatch.primaryHex,
          backgroundImage: `
            radial-gradient(circle at 24% 28%, ${swatch.accentHex}55 0%, transparent 55%),
            radial-gradient(circle at 75% 70%, ${swatch.secondaryHex}40 0%, transparent 55%),
            linear-gradient(145deg, ${swatch.primaryHex} 0%, ${swatch.secondaryHex} 100%)
          `,
        };
    }
  })();

  return (
    <div
      className={`relative overflow-hidden border border-espresso/15 ${
        isLarge ? "h-72 w-full sm:h-96" : "h-14 w-14 shrink-0"
      }`}
      style={backgroundStyle}
      aria-hidden="true"
    >
      {/* Subtle organic mineral/fiber SVG grain overlay */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16] mix-blend-overlay"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id={filterId}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency={
              swatch.textureKind === "wood"
                ? "0.02 0.35"
                : swatch.textureKind === "marble"
                ? "0.025 0.045"
                : "0.65"
            }
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect
          width="100%"
          height="100%"
          filter={`url(#${filterId})`}
        />
      </svg>

      {isLarge && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/10" />
      )}
    </div>
  );
}

export function MaterialExperienceSection() {
  const [activeCatId, setActiveCatId] = useState<MaterialCategoryId>("wood");
  const [selectedByCat, setSelectedByCat] = useState<
    Record<MaterialCategoryId, string>
  >({
    wood: MATERIAL_CATEGORIES[0].swatches[0].id,
    marble: MATERIAL_CATEGORIES[1].swatches[0].id,
    tiles: MATERIAL_CATEGORIES[2].swatches[0].id,
    fabric: MATERIAL_CATEGORIES[3].swatches[0].id,
    wall: MATERIAL_CATEGORIES[4].swatches[0].id,
  });

  const activeCategory =
    MATERIAL_CATEGORIES.find((c) => c.id === activeCatId) ||
    MATERIAL_CATEGORIES[0];

  const activeSwatch =
    activeCategory.swatches.find((s) => s.id === selectedByCat[activeCatId]) ||
    activeCategory.swatches[0];

  const paletteBoard = MATERIAL_CATEGORIES.map((cat) => ({
    catId: cat.id,
    category: cat.label,
    swatch:
      cat.swatches.find((s) => s.id === selectedByCat[cat.id]) ||
      cat.swatches[0],
  }));

  return (
    <section
      id="materials"
      className="relative border-b border-espresso/12 bg-light-sand py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Tactile Material Studio"
            title="Curate Your Architectural Palette."
            subtitle="Explore the veneers, natural stones, tiles, fabrics, and mineral pigments we specify across our residential commissions."
          />

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Material categories"
          >
            {MATERIAL_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCatId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCatId(cat.id)}
                  className={`border px-4 py-2.5 text-xs tracking-[0.16em] uppercase transition-colors ${
                    isActive
                      ? "border-espresso bg-espresso text-antique-gold"
                      : "border-espresso/20 bg-ivory-white text-medium-walnut hover:border-antique-gold hover:text-espresso"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Material Workbench */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          {/* Left: Category Summary + Swatch Selector */}
          <div className="space-y-6 lg:col-span-5">
            <div className="border-b border-espresso/14 pb-5">
              <p className="eyebrow text-medium-walnut">{activeCategory.eyebrow}</p>
              <p className="mt-3 text-sm leading-relaxed text-medium-walnut sm:text-base">
                {activeCategory.summary}
              </p>
            </div>

            <div className="space-y-3">
              {activeCategory.swatches.map((swatch) => {
                const isSelected = swatch.id === activeSwatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedByCat((prev) => ({
                        ...prev,
                        [activeCatId]: swatch.id,
                      }))
                    }
                    className={`flex w-full items-center gap-4 border p-4 text-left transition-all duration-300 ${
                      isSelected
                        ? "border-espresso bg-pure-white ring-1 ring-antique-gold"
                        : "border-espresso/14 bg-ivory-white/85 hover:border-antique-gold hover:bg-ivory-white"
                    }`}
                  >
                    <MaterialTextureSample swatch={swatch} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-editorial text-xl font-medium text-espresso">
                          {swatch.name}
                        </span>
                        {isSelected && (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-espresso text-antique-gold">
                            <Check className="h-3 w-3" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs tracking-[0.14em] text-taupe uppercase">
                        {swatch.code} · {swatch.origin}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Large Sample Slab & Specifications */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSwatch.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
                className="border border-espresso/15 bg-pure-white p-6 sm:p-8"
              >
                <div className="relative">
                  <MaterialTextureSample swatch={activeSwatch} size="lg" />
                  <div className="absolute bottom-4 left-4 border border-antique-gold/40 bg-espresso/90 px-4 py-2 text-ivory-white backdrop-blur-xs">
                    <p className="text-[10px] tracking-[0.22em] text-antique-gold uppercase">
                      Studio Sample {activeSwatch.code}
                    </p>
                    <p className="font-editorial text-2xl font-medium">
                      {activeSwatch.name}
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-base leading-relaxed text-medium-walnut">
                  {activeSwatch.description}
                </p>

                <dl className="mt-6 grid gap-6 border-t border-espresso/12 pt-6 sm:grid-cols-3">
                  <div>
                    <dt className="eyebrow text-taupe">Provenance</dt>
                    <dd className="mt-1.5 text-sm font-medium text-espresso">
                      {activeSwatch.origin}
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-taupe">Surface Finish</dt>
                    <dd className="mt-1.5 text-sm font-medium text-espresso">
                      {activeSwatch.finish}
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-taupe">Recommended Use</dt>
                    <dd className="mt-1.5 text-sm font-medium text-espresso">
                      {activeSwatch.application}
                    </dd>
                  </div>
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Clickable Live Material Moodboard Strip */}
        <div className="mt-12 border border-espresso/14 bg-ivory-white p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-espresso/12 pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-medium-walnut" aria-hidden="true" />
              <span className="eyebrow text-espresso">
                Your Assembled Material Moodboard
              </span>
            </div>
            <span className="text-xs text-taupe">
              Click any swatch below to jump back and refine its finish
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-5">
            {paletteBoard.map(({ catId, category, swatch }) => {
              const isCurrentCategory = catId === activeCatId;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => setActiveCatId(catId)}
                  className={`flex items-center gap-3 border p-3 text-left transition-all ${
                    isCurrentCategory
                      ? "border-espresso bg-pure-white ring-1 ring-antique-gold"
                      : "border-espresso/12 bg-soft-cream/80 hover:border-antique-gold hover:bg-pure-white"
                  }`}
                >
                  <MaterialTextureSample swatch={swatch} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[10px] tracking-[0.16em] text-medium-walnut uppercase">
                      {category}
                    </p>
                    <p className="truncate text-sm font-medium text-espresso">
                      {swatch.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
