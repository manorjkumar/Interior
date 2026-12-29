"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { BRAND, STUDIO_PILLARS } from "@/data/interior-data";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function BrandIntroSection() {
  return (
    <section
      id="about"
      className="relative border-b border-espresso/12 bg-soft-cream py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Asymmetric Column: Portrait Architectural Detail */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden border border-espresso/15 bg-light-sand">
              <Image
                src="/images/brand-vignette.jpg"
                alt="Fluted walnut console, travertine plinth and ceramic sculpture inside a Freshbees Interior living space"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-espresso/14 pt-3 text-xs text-medium-walnut">
              <span className="tracking-[0.18em] text-deep-walnut uppercase">
                Materiality Study 01
              </span>
              <span className="text-taupe">Walnut · Roman Travertine · Limewash</span>
            </div>
          </motion.div>

          {/* Right Editorial Narrative Column */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: 0.75,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-7 lg:pt-6"
          >
            <SectionHeading
              eyebrow="The Studio"
              title="Architecture That Honors How You Truly Live."
            />

            <div className="mt-8 space-y-6 text-base leading-[1.82] text-medium-walnut sm:text-lg">
              <p>
                At <strong className="font-semibold text-espresso">{BRAND.name}</strong>,
                we treat every residence as an intimate architectural portrait.
                Rather than imposing fleeting trends, we sculpt natural light,
                honest timber grains, tactile stone, and calm negative space into
                environments that age with quiet dignity.
              </p>
              <p>
                From structural space planning and concealed lighting geometry to
                factory-finished bespoke wardrobes and hand-selected upholstery,
                our studio bridges architectural rigor with the warmth of home.
              </p>
            </div>

            <blockquote className="my-10 border-l-2 border-antique-gold bg-light-sand/65 py-5 pr-6 pl-6">
              <p className="font-editorial text-2xl leading-snug text-espresso italic sm:text-3xl">
                &ldquo;{BRAND.tagline}&rdquo;
              </p>
              <footer className="mt-2 text-xs tracking-[0.2em] text-medium-walnut uppercase">
                Freshbees Interior Design Philosophy
              </footer>
            </blockquote>

            <div className="grid gap-6 border-t border-espresso/15 pt-10 sm:grid-cols-3">
              {STUDIO_PILLARS.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <p className="font-editorial text-4xl font-medium text-espresso sm:text-[2.65rem]">
                    {item.metric}
                  </p>
                  <p className="text-sm font-medium text-deep-walnut">
                    {item.label}
                  </p>
                  <p className="text-xs text-taupe">{item.note}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
