"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { Eye, Layers, Sparkles } from "lucide-react";
import { scrollToTarget } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

const DynamicLivingRoomScene = dynamic(
  () =>
    import("@/components/three/LivingRoomScene").then(
      (mod) => mod.LivingRoomScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-espresso text-warm-beige">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border border-antique-gold border-t-transparent" />
          <span className="eyebrow text-antique-gold">
            Initialising Architectural 3D Stage
          </span>
        </div>
      </div>
    ),
  }
);

const TRANSFORM_STAGES = [
  {
    id: 0,
    code: "01",
    range: [0, 0.2],
    targetProgress: 0.08,
    label: "Architectural Shell",
    title: "Raw Structural Envelope",
    description:
      "Every Freshbees transformation begins with a laser-verified bare shell—studying structural columns, window daylight orientation, and spatial proportion.",
    layers: ["Concrete Floor Slab", "Structural Walls", "Window Aperture"],
  },
  {
    id: 1,
    code: "02",
    range: [0.2, 0.42],
    targetProgress: 0.34,
    label: "Finishes & Envelope",
    title: "Walnut, Travertine & Ceiling Geometry",
    description:
      "Smoked European walnut planks, fluted timber panelling, bookmatched travertine slabs, and recessed tray ceilings establish architectural warmth.",
    layers: ["Walnut Flooring", "Fluted Wall Panelling", "Recessed Tray Ceiling"],
  },
  {
    id: 2,
    code: "03",
    range: [0.42, 0.65],
    targetProgress: 0.56,
    label: "Bespoke Furniture",
    title: "Sculptural Seating & Joinery",
    description:
      "Low-profile bouclé modular seating, floating walnut TV console, travertine nesting plinths, and tailored accent seating anchor daily living.",
    layers: ["Bouclé Sectional", "Travertine Coffee Table", "Floating Credenza"],
  },
  {
    id: 3,
    code: "04",
    range: [0.65, 0.84],
    targetProgress: 0.76,
    label: "Styling & Craft",
    title: "Art, Linen Drapery & Botanicals",
    description:
      "Floor-to-ceiling sheer Belgian linen, curated framed relief art, artisanal ceramics, and indoor foliage soften crisp architectural geometry.",
    layers: ["Ripple-Fold Sheer Linen", "Framed Relief Art", "Olive Tree Planter"],
  },
  {
    id: 4,
    code: "05",
    range: [0.84, 1.01],
    targetProgress: 0.96,
    label: "Luminous Completion",
    title: "Warm Cove Lighting & Golden Hour Glow",
    description:
      "Concealed perimeter cove LEDs, brushed brass floor lighting, and filtered sunlight unite the complete luxury living room experience.",
    layers: ["Linear Cove Illumination", "Brushed Brass Lamp", "Daylight Balance"],
  },
];

export function Transform3DSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);

  const [activeStage, setActiveStage] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [isClientReady, setIsClientReady] = useState(false);
  const [useInteractiveFallback, setUseInteractiveFallback] = useState(false);

  useEffect(() => {
    const checkEnvironment = () => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const smallViewport = window.innerWidth < 768;
      let hasWebGL = true;
      try {
        const canvas = document.createElement("canvas");
        hasWebGL = Boolean(
          canvas.getContext("webgl2") || canvas.getContext("webgl")
        );
      } catch {
        hasWebGL = false;
      }
      setUseInteractiveFallback(reduced || smallViewport || !hasWebGL);
      setIsClientReady(true);
    };

    checkEnvironment();
    window.addEventListener("resize", checkEnvironment);
    return () => window.removeEventListener("resize", checkEnvironment);
  }, []);

  useEffect(() => {
    if (!isClientReady || useInteractiveFallback) {
      progressRef.current = TRANSFORM_STAGES[0].targetProgress;
      return;
    }

    const triggerEl = pinContainerRef.current;
    if (!triggerEl) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerEl,
        start: "top top",
        end: "+=260%",
        pin: true,
        scrub: 0.75,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          setScrollPct(Math.round(p * 100));

          const stageIdx = TRANSFORM_STAGES.findIndex(
            (s) => p >= s.range[0] && p < s.range[1]
          );
          if (stageIdx !== -1) {
            setActiveStage(stageIdx);
          } else if (p >= 0.84) {
            setActiveStage(4);
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isClientReady, useInteractiveFallback]);

  const handleStageSelect = (idx: number) => {
    setActiveStage(idx);
    const target = TRANSFORM_STAGES[idx].targetProgress;
    progressRef.current = target;
    setScrollPct(Math.round(target * 100));

    if (!useInteractiveFallback && pinContainerRef.current) {
      const triggers = ScrollTrigger.getAll();
      const match = triggers.find(
        (t) => t.trigger === pinContainerRef.current
      );
      if (match) {
        const scrollY = match.start + (match.end - match.start) * target;
        scrollToTarget(scrollY);
      }
    }
  };

  const handleSceneReady = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  const handleSceneError = useCallback(() => {
    setUseInteractiveFallback(true);
  }, []);

  const current = TRANSFORM_STAGES[activeStage];

  return (
    <section
      id="transform-3d"
      ref={sectionRef}
      className="relative bg-espresso text-ivory-white"
      aria-label="3D Architectural Living Room Transformation"
    >
      <div
        ref={pinContainerRef}
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden lg:h-screen"
      >
        {/* Top Editorial Bar */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1400px] items-center justify-between border-b border-champagne/15 px-5 pt-20 pb-3.5 sm:px-8 lg:px-12 lg:pt-20">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-antique-gold" aria-hidden="true" />
            <span className="eyebrow text-antique-gold">
              Interactive 3D Architectural Sequence
            </span>
          </div>
          <div className="hidden items-center gap-4 text-xs tracking-[0.2em] text-champagne uppercase sm:flex">
            <span>Stage {current.code} / 05</span>
            <span className="h-3 w-px bg-champagne/25" />
            <span>{scrollPct}% Transformed</span>
          </div>
        </div>

        {/* Main 3D Stage & Narrative Overlay */}
        <div className="relative flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-12">
          {/* 3D Viewport / Mobile Responsive Stage */}
          <div className="relative h-[52vh] min-h-[340px] w-full lg:col-span-8 lg:h-full">
            {!isClientReady ? (
              <div
                className="flex h-full w-full items-center justify-center bg-espresso text-warm-beige"
                aria-hidden="true"
              >
                <span className="eyebrow text-antique-gold">
                  Architectural Transformation Stage
                </span>
              </div>
            ) : !useInteractiveFallback ? (
              <DynamicLivingRoomScene
                progressRef={progressRef}
                onReady={handleSceneReady}
                onError={handleSceneError}
              />
            ) : (
              <div className="relative h-full w-full overflow-hidden bg-espresso p-5 sm:p-8">
                {/* Mobile / Reduced-Motion Architectural Isometric Transformation Stage */}
                <div className="relative flex h-full w-full flex-col justify-between border border-champagne/20 bg-gradient-to-b from-deep-walnut to-espresso p-5">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow text-antique-gold">
                      Stage {current.code} · {current.label}
                    </span>
                    <Layers className="h-4 w-4 text-antique-gold" aria-hidden="true" />
                  </div>

                  {/* Layered Architectural SVG Progression for Mobile */}
                  <div className="my-auto flex items-center justify-center py-4">
                    <svg
                      viewBox="0 0 420 240"
                      className="h-44 w-full max-w-md"
                      aria-label={`Architectural diagram of stage ${current.code}: ${current.title}`}
                    >
                      {/* Shell Floor & Walls */}
                      <polygon
                        points="60,175 210,220 360,175 210,130"
                        fill={activeStage >= 1 ? "#6B4935" : "#3A3834"}
                        stroke="#B69A69"
                        strokeOpacity={0.35}
                        strokeWidth="1"
                      />
                      <polygon
                        points="60,175 60,55 210,15 210,130"
                        fill={activeStage >= 1 ? "#EAE3D6" : "#2D2B27"}
                        stroke="#B69A69"
                        strokeOpacity={0.25}
                      />
                      <polygon
                        points="210,130 210,15 360,55 360,175"
                        fill={activeStage >= 1 ? "#DDD2C0" : "#272521"}
                        stroke="#B69A69"
                        strokeOpacity={0.25}
                      />

                      {/* Stage 2+: Fluted Timber Wall Lines */}
                      <motion.g
                        stroke="#4A3123"
                        strokeWidth="2"
                        strokeOpacity="0.65"
                        initial={false}
                        animate={{ opacity: activeStage >= 1 ? 1 : 0 }}
                        transition={{ duration: 0.35 }}
                      >
                        <line x1="90" y1="55" x2="90" y2="165" />
                        <line x1="104" y1="51" x2="104" y2="161" />
                        <line x1="118" y1="47" x2="118" y2="157" />
                        <line x1="132" y1="43" x2="132" y2="153" />
                      </motion.g>

                      {/* Stage 3+: Rug, Sofa & Coffee Table */}
                      <motion.g
                        initial={false}
                        animate={{
                          opacity: activeStage >= 2 ? 1 : 0,
                          y: activeStage >= 2 ? 0 : 8,
                        }}
                        transition={{ duration: 0.4 }}
                      >
                        <polygon
                          points="125,172 215,198 300,172 210,145"
                          fill="#E5DEC9"
                          opacity="0.9"
                        />
                        <polygon
                          points="120,152 200,176 220,168 140,144"
                          fill="#EFEAE0"
                        />
                        <polygon
                          points="120,152 140,144 140,126 120,134"
                          fill="#D9D0C1"
                        />
                        <ellipse
                          cx="222"
                          cy="168"
                          rx="24"
                          ry="11"
                          fill="#DDD2C0"
                          stroke="#6B4935"
                          strokeWidth="0.8"
                        />
                      </motion.g>

                      {/* Stage 4+: Framed Art, Lamp & Plant */}
                      <motion.g
                        initial={false}
                        animate={{
                          opacity: activeStage >= 3 ? 1 : 0,
                          y: activeStage >= 3 ? 0 : 6,
                        }}
                        transition={{ duration: 0.4 }}
                      >
                        <rect
                          x="245"
                          y="65"
                          width="44"
                          height="54"
                          fill="#FAF8F4"
                          stroke="#6B4935"
                          strokeWidth="3"
                        />
                        <circle cx="95" cy="145" r="14" fill="#556247" />
                        <line
                          x1="315"
                          y1="158"
                          x2="315"
                          y2="102"
                          stroke="#B69A69"
                          strokeWidth="2"
                        />
                      </motion.g>

                      {/* Stage 5: Warm Cove & Lamp Illumination */}
                      <motion.g
                        initial={false}
                        animate={{ opacity: activeStage >= 4 ? 1 : 0 }}
                        transition={{ duration: 0.45 }}
                      >
                        <line
                          x1="70"
                          y1="58"
                          x2="210"
                          y2="20"
                          stroke="#FFE0AD"
                          strokeWidth="3"
                          strokeOpacity="0.9"
                        />
                        <circle
                          cx="315"
                          cy="98"
                          r="18"
                          fill="#FFCF82"
                          opacity="0.32"
                        />
                        <circle cx="315" cy="98" r="7" fill="#FFF3DA" />
                      </motion.g>
                    </svg>
                  </div>

                  <p className="text-xs text-warm-beige/75">
                    Tap stages below to preview the architectural transformation
                    step by step.
                  </p>
                </div>
              </div>
            )}

            {/* Subtle Viewport Corner Badge */}
            {isClientReady && !useInteractiveFallback && (
              <div className="pointer-events-none absolute bottom-5 left-5 hidden items-center gap-2 border border-champagne/25 bg-espresso/85 px-3.5 py-2 text-[11px] tracking-[0.18em] text-warm-beige uppercase backdrop-blur-sm sm:flex">
                <Eye className="h-3.5 w-3.5 text-antique-gold" aria-hidden="true" />
                <span>Scroll to Transform · Move Cursor to Orbit</span>
              </div>
            )}
          </div>

          {/* Editorial Right Panel (laptop-friendly vertical spacing + internal scroll guard) */}
          <div className="relative z-10 flex min-h-0 flex-col justify-between border-t border-champagne/15 bg-deep-walnut px-5 py-7 sm:px-8 lg:col-span-4 lg:overflow-y-auto lg:border-t-0 lg:border-l lg:px-8 lg:py-6 xl:px-10 xl:py-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-editorial text-3xl text-antique-gold xl:text-4xl">
                  {current.code}
                </span>
                <span className="inline-flex items-center gap-1.5 border border-antique-gold/40 bg-espresso/50 px-2.5 py-1 text-[10px] tracking-[0.2em] text-antique-gold uppercase">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {current.label}
                </span>
              </div>

              <h3 className="mt-4 font-editorial text-2xl leading-snug font-medium text-ivory-white xl:mt-5 xl:text-3xl">
                {current.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-warm-beige/85 xl:text-base">
                {current.description}
              </p>

              <div className="mt-5 border-t border-champagne/15 pt-4 xl:mt-6 xl:pt-5">
                <p className="eyebrow text-champagne/80">Active Elements</p>
                <ul className="mt-2.5 space-y-1.5 xl:mt-3 xl:space-y-2">
                  {current.layers.map((layer) => (
                    <li
                      key={layer}
                      className="flex items-center gap-2.5 text-sm text-ivory-white/90"
                    >
                      <span className="h-1.5 w-1.5 bg-antique-gold" aria-hidden="true" />
                      <span>{layer}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Stage Selector Scrubber */}
            <div className="mt-6 border-t border-champagne/15 pt-4 xl:mt-7 xl:pt-5">
              <p className="eyebrow mb-3 text-champagne/80">Transformation Stages</p>
              <div className="grid grid-cols-5 gap-1.5">
                {TRANSFORM_STAGES.map((stage, idx) => {
                  const isActive = idx === activeStage;
                  const isCompleted = idx < activeStage;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => handleStageSelect(idx)}
                      className={`group flex flex-col items-start border p-2 text-left transition-all duration-300 ${
                        isActive
                          ? "border-antique-gold bg-antique-gold/20 text-ivory-white"
                          : isCompleted
                          ? "border-champagne/30 bg-espresso/50 text-warm-beige hover:border-antique-gold/60"
                          : "border-champagne/15 text-champagne/75 hover:border-champagne/35 hover:text-warm-beige"
                      }`}
                      aria-label={`Jump to stage ${stage.code}: ${stage.label}`}
                    >
                      <span className="text-[10px] font-medium tracking-widest">
                        {stage.code}
                      </span>
                      <span className="mt-1 hidden text-[10px] leading-tight sm:block">
                        {stage.label.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
