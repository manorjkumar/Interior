"use client";

import { motion } from "framer-motion";
import { PROCESS_STEPS } from "@/data/interior-data";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ProcessSection() {
  return (
    <section
      id="process"
      className="relative border-b border-antique-gold/20 bg-deep-walnut py-24 text-ivory-white sm:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-champagne/20 pb-12 lg:flex-row lg:items-end">
          <SectionHeading
            theme="dark"
            eyebrow="Studio Methodology"
            title="Five Measured Phases from Brief to Handover."
            subtitle="Structured timelines, transparent budgeting, and architect-supervised execution remove uncertainty from bespoke residential work."
          />
          <p className="text-xs tracking-[0.2em] text-antique-gold uppercase">
            Typical Turnkey Window · 16–24 Weeks
          </p>
        </div>

        <div className="mt-14 divide-y divide-champagne/16 border-b border-champagne/16">
          {PROCESS_STEPS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
              className="grid items-start gap-6 py-9 lg:grid-cols-12 lg:gap-10"
            >
              <div className="flex items-baseline gap-5 lg:col-span-3">
                <span className="font-editorial text-4xl font-medium text-antique-gold">
                  {item.step}
                </span>
                <div>
                  <p className="eyebrow text-champagne">{item.phase}</p>
                  <p className="mt-1 text-xs text-champagne/80">{item.duration}</p>
                </div>
              </div>

              <div className="lg:col-span-5">
                <h3 className="font-editorial text-2xl font-medium text-ivory-white sm:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-warm-beige/85 sm:text-base">
                  {item.description}
                </p>
              </div>

              <div className="lg:col-span-4 lg:pl-6">
                <p className="eyebrow text-champagne/80">Key Deliverables</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.deliverables.map((del) => (
                    <span
                      key={del}
                      className="border border-antique-gold/30 bg-espresso/55 px-3 py-1.5 text-xs text-warm-beige"
                    >
                      {del}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
