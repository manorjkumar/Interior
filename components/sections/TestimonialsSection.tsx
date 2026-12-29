"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { DEMO_TESTIMONIALS } from "@/data/interior-data";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="relative border-b border-espresso/12 bg-soft-cream py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Client Reflections (Demo)"
            title="Voices From Our Sample Residence Stories."
            subtitle="Illustrative client testimonials showcasing how homeowners experience our design rigor, site clarity, and finished spaces."
          />
          <span className="w-fit border border-medium-walnut/35 bg-ivory-white px-3 py-1.5 text-[10px] font-medium tracking-[0.2em] text-medium-walnut uppercase">
            Sample Demo Testimonials
          </span>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {DEMO_TESTIMONIALS.map((item, idx) => (
            <motion.blockquote
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className="flex flex-col justify-between border border-espresso/14 bg-pure-white p-7 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Quote
                    className="h-6 w-6 text-antique-gold"
                    aria-hidden="true"
                  />
                  <span className="text-[10px] tracking-[0.18em] text-taupe uppercase">
                    Demo Review
                  </span>
                </div>
                <p className="mt-6 font-editorial text-2xl leading-relaxed text-espresso">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <footer className="mt-8 border-t border-espresso/12 pt-5">
                <p className="font-medium text-espresso">{item.clientName}</p>
                <p className="mt-0.5 text-xs text-taupe">
                  {item.projectTitle} · {item.location}
                </p>
                <span className="mt-2 inline-block text-[10px] tracking-[0.18em] text-medium-walnut uppercase">
                  {item.style}
                </span>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
