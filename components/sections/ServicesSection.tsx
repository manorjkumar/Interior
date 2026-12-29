"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { SERVICES } from "@/data/interior-data";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ServicesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedMobileIndex, setExpandedMobileIndex] = useState<number>(0);
  const activeService = SERVICES[activeIndex];

  return (
    <section
      id="services"
      className="relative border-b border-espresso/12 bg-ivory-white py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-espresso/14 pb-12 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Comprehensive Disciplines"
            title="Tailored Interior Services, Crafted End to End."
            subtitle="Eight specialized residential disciplines executed under one architectural roof—ensuring every room speaks the same calm material language."
          />
          <a
            href="#estimator"
            className="inline-flex w-fit items-center gap-2 border border-antique-gold bg-antique-gold px-6 py-3.5 text-xs font-medium tracking-[0.18em] text-espresso uppercase transition-colors hover:border-antique-gold-hover hover:bg-antique-gold-hover focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
          >
            <span>Calculate Scope</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Desktop Interactive Editorial Split */}
        <div className="mt-14 hidden gap-12 lg:grid lg:grid-cols-12">
          {/* Interactive Index List */}
          <div className="lg:col-span-5">
            <div className="divide-y divide-espresso/12 border-y border-espresso/12">
              {SERVICES.map((service, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onClick={() => setActiveIndex(index)}
                    aria-pressed={isActive}
                    className={`group flex w-full items-center justify-between py-5 text-left transition-all duration-200 ${
                      isActive ? "border-l-2 border-antique-gold pl-4" : "hover:pl-2"
                    }`}
                  >
                    <div className="flex items-baseline gap-5">
                      <span
                        className={`text-xs font-medium tracking-[0.22em] transition-colors ${
                          isActive ? "text-medium-walnut" : "text-taupe"
                        }`}
                      >
                        {service.number}
                      </span>
                      <div>
                        <h3
                          className={`font-editorial text-[1.65rem] font-medium transition-colors ${
                            isActive
                              ? "text-espresso"
                              : "text-medium-walnut/75 group-hover:text-espresso"
                          }`}
                        >
                          {service.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] tracking-[0.16em] text-taupe uppercase">
                          {service.subtitle}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight
                      className={`h-4 w-4 transition-all duration-200 ${
                        isActive
                          ? "translate-x-0 text-medium-walnut opacity-100"
                          : "-translate-x-2 text-taupe/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-80"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky Image-Led Showcase (snappy crossfade without blocking hover) */}
          <div className="lg:col-span-7">
            <div className="sticky top-28">
              <div className="border border-espresso/14 bg-soft-cream p-6">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-espresso/10">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={activeService.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={activeService.image}
                        alt={`${activeService.title} — ${activeService.subtitle}`}
                        fill
                        sizes="(max-width: 1280px) 55vw, 760px"
                        className="object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-7 grid items-start gap-6 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <span className="eyebrow text-medium-walnut">
                      Discipline {activeService.number} · {activeService.subtitle}
                    </span>
                    <h4 className="mt-2 font-editorial text-3xl font-medium text-espresso">
                      {activeService.title}
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-medium-walnut sm:text-base">
                      {activeService.description}
                    </p>
                  </div>
                  <div className="border-t border-espresso/12 pt-4 sm:col-span-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                    <p className="eyebrow text-taupe">Key Focus</p>
                    <ul className="mt-3 space-y-2 text-sm text-espresso">
                      {activeService.highlights.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="h-1 w-1 bg-antique-gold" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tablet (768px–1023px): Featured Active Card + Compact 2-Col Selector */}
        <div className="mt-10 hidden md:block lg:hidden">
          <div className="border border-espresso/14 bg-soft-cream p-6">
            <div className="grid items-center gap-6 md:grid-cols-12">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-espresso/10 md:col-span-6">
                <Image
                  src={activeService.image}
                  alt={activeService.title}
                  fill
                  sizes="45vw"
                  className="object-cover"
                />
              </div>
              <div className="md:col-span-6">
                <span className="eyebrow text-medium-walnut">
                  {activeService.number} · {activeService.subtitle}
                </span>
                <h3 className="mt-2 font-editorial text-3xl font-medium text-espresso">
                  {activeService.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-medium-walnut">
                  {activeService.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {activeService.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="border border-espresso/15 bg-ivory-white px-2.5 py-1 text-[11px] text-espresso"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {SERVICES.map((service, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`flex items-center justify-between border px-4 py-3 text-left transition-colors ${
                    isActive
                      ? "border-deep-walnut bg-deep-walnut text-ivory-white"
                      : "border-espresso/15 bg-soft-cream text-espresso hover:border-antique-gold"
                  }`}
                >
                  <span className="font-editorial text-lg font-medium">
                    {service.number} · {service.title}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile (<768px): Compact Image-Led Accordion */}
        <div className="mt-10 divide-y divide-espresso/12 border-y border-espresso/12 md:hidden">
          {SERVICES.map((service, idx) => {
            const isOpen = expandedMobileIndex === idx;
            return (
              <div key={service.id} className="bg-ivory-white">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedMobileIndex(isOpen ? -1 : idx)
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between py-4 text-left"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-medium tracking-[0.2em] text-medium-walnut">
                      {service.number}
                    </span>
                    <div>
                      <h3 className="font-editorial text-2xl font-medium text-espresso">
                        {service.title}
                      </h3>
                      <p className="text-[11px] tracking-[0.12em] text-taupe uppercase">
                        {service.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-espresso transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-antique-gold" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-4 pb-6">
                        <div className="relative aspect-[4/3] w-full overflow-hidden border border-espresso/14 bg-espresso/10">
                          <Image
                            src={service.image}
                            alt={service.title}
                            fill
                            sizes="100vw"
                            className="object-cover"
                          />
                        </div>
                        <p className="text-sm leading-relaxed text-medium-walnut">
                          {service.description}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {service.highlights.map((tag) => (
                            <span
                              key={tag}
                              className="border border-espresso/15 bg-soft-cream px-2.5 py-1 text-[11px] text-medium-walnut"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
