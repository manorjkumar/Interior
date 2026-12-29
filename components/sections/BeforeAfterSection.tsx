"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function BeforeAfterSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(52);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, Math.round(pct))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((p) => Math.max(4, p - 4));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((p) => Math.min(96, p + 4));
    } else if (e.key === "Home") {
      e.preventDefault();
      setPosition(4);
    } else if (e.key === "End") {
      e.preventDefault();
      setPosition(96);
    }
  };

  return (
    <section
      id="before-after"
      className="relative border-b border-espresso/12 bg-ivory-white py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Transformation Study"
            title="From Raw Concrete Shell to Lived-In Warmth."
            subtitle="Drag the architectural divider across the frame to compare a bare structural apartment handover against the finished Freshbees Interior execution."
          />

          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: "Bare Shell", val: 88 },
              { label: "50 / 50", val: 50 },
              { label: "Finished Room", val: 12 },
            ].map((preset) => {
              const isNear = Math.abs(position - preset.val) <= 3;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setPosition(preset.val)}
                  className={`border px-3.5 py-2 text-xs tracking-[0.14em] uppercase transition-colors ${
                    isNear
                      ? "border-deep-walnut bg-deep-walnut text-ivory-white"
                      : "border-espresso/20 bg-soft-cream text-espresso hover:border-antique-gold hover:bg-antique-gold hover:text-espresso"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={handleKeyDown}
            role="slider"
            tabIndex={0}
            aria-label="Before and after living room transformation comparison"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={position}
            className="relative aspect-[16/10] w-full cursor-ew-resize touch-none select-none overflow-hidden border border-espresso/18 bg-espresso focus-visible:outline-2 focus-visible:outline-antique-gold sm:aspect-[16/9]"
          >
            {/* AFTER (Full underlying image) */}
            <Image
              src="/images/after-room.jpg"
              alt="Completed Freshbees Interior living room with herringbone walnut flooring, cove ceiling, and bespoke furniture"
              fill
              sizes="(max-width: 1400px) 100vw, 1400px"
              className="pointer-events-none object-cover"
              draggable={false}
            />

            {/* BEFORE (Clipped left overlay) */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <Image
                src="/images/before-room.jpg"
                alt="Unfinished bare concrete and plastered living room shell before interior transformation"
                fill
                sizes="(max-width: 1400px) 100vw, 1400px"
                className="object-cover"
                draggable={false}
              />
            </div>

            {/* Responsive Corner Labels (clean & non-overlapping on 360px/390px) */}
            <div className="pointer-events-none absolute top-3 left-3 border border-antique-gold/30 bg-espresso/88 px-2.5 py-1 text-[10px] tracking-[0.16em] text-ivory-white uppercase backdrop-blur-xs sm:top-4 sm:left-4 sm:px-3.5 sm:py-1.5 sm:text-[11px] sm:tracking-[0.2em]">
              Before<span className="hidden sm:inline"> · Raw Site Shell</span>
            </div>
            <div className="pointer-events-none absolute top-3 right-3 border border-antique-gold/55 bg-ivory-white/95 px-2.5 py-1 text-[10px] font-medium tracking-[0.16em] text-espresso uppercase backdrop-blur-xs sm:top-4 sm:right-4 sm:px-3.5 sm:py-1.5 sm:text-[11px] sm:tracking-[0.2em]">
              After<span className="hidden sm:inline"> · Freshbees Turnkey</span>
            </div>

            {/* Architectural Divider Line & Handle */}
            <div
              className="pointer-events-none absolute inset-y-0 z-10 w-px bg-ivory-white shadow-[0_0_12px_rgba(31,23,19,0.55)]"
              style={{ left: `${position}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-antique-gold bg-espresso text-antique-gold shadow-lg sm:h-12 sm:w-12">
                <MoveHorizontal className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-taupe">
            <span>
              Sample visualization scope: Herringbone walnut flooring · Recessed
              false ceiling · Fluted panelling · Custom seating & lighting
            </span>
            <span className="tracking-[0.16em] text-medium-walnut uppercase">
              Split Position: {position}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
