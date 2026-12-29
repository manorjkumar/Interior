import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { BRAND } from "@/data/interior-data";

export function Footer() {
  return (
    <footer className="border-t border-[#A66F52]/25 bg-espresso text-ivory-white">
      <div className="mx-auto max-w-[1400px] px-5 pt-20 pb-12 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-b border-champagne/15 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-antique-gold">Freshbees Interior Studio</p>
            <h2 className="mt-4 font-editorial text-3xl leading-tight font-medium text-ivory-white sm:text-4xl">
              {BRAND.tagline}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-warm-beige/80">
              An architectural interior design practice dedicated to quiet
              materiality, enduring craftsmanship, and residential spaces tailored
              around the rhythm of daily life.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 border border-antique-gold bg-antique-gold px-5 py-3 text-xs font-medium tracking-[0.18em] text-espresso uppercase transition-colors hover:border-antique-gold-hover hover:bg-antique-gold-hover"
              >
                <span>Book a Studio Visit</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="#estimator"
                className="inline-flex items-center gap-2 border border-antique-gold/60 bg-deep-walnut/60 px-5 py-3 text-xs font-medium tracking-[0.18em] text-ivory-white uppercase transition-colors hover:border-antique-gold hover:text-antique-gold"
              >
                <span>Estimate Project</span>
              </a>
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="eyebrow text-taupe">Navigation</p>
              <ul className="mt-5 space-y-3 text-sm text-warm-beige">
                <li>
                  <a href="#home" className="transition-colors hover:text-antique-gold">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" className="transition-colors hover:text-antique-gold">
                    About Studio
                  </a>
                </li>
                <li>
                  <a href="#transform-3d" className="transition-colors hover:text-antique-gold">
                    3D Experience
                  </a>
                </li>
                <li>
                  <a href="#services" className="transition-colors hover:text-antique-gold">
                    Services
                  </a>
                </li>
                <li>
                  <a href="#projects" className="transition-colors hover:text-antique-gold">
                    Projects
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="eyebrow text-taupe">Specialties</p>
              <ul className="mt-5 space-y-3 text-sm text-warm-beige">
                <li>
                  <a href="#services" className="transition-colors hover:text-antique-gold">
                    Living Room Design
                  </a>
                </li>
                <li>
                  <a href="#services" className="transition-colors hover:text-antique-gold">
                    Modular Kitchens
                  </a>
                </li>
                <li>
                  <a href="#services" className="transition-colors hover:text-antique-gold">
                    Custom Wardrobes
                  </a>
                </li>
                <li>
                  <a href="#materials" className="transition-colors hover:text-antique-gold">
                    Material Library
                  </a>
                </li>
                <li>
                  <a href="#process" className="transition-colors hover:text-antique-gold">
                    Design Process
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="eyebrow text-taupe">Atelier</p>
                <span className="border border-antique-gold/30 px-2 py-0.5 text-[9px] tracking-[0.16em] text-antique-gold uppercase">
                  Sample Studio Contact
                </span>
              </div>
              <ul className="mt-5 space-y-4 text-sm text-warm-beige">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-antique-gold" aria-hidden="true" />
                  <span>{BRAND.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-antique-gold" aria-hidden="true" />
                  <a
                    href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
                    className="transition-colors hover:text-antique-gold"
                  >
                    {BRAND.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-antique-gold" aria-hidden="true" />
                  <a
                    href={`mailto:${BRAND.email}`}
                    className="transition-colors hover:text-antique-gold"
                  >
                    {BRAND.email}
                  </a>
                </li>
              </ul>
              <p className="mt-4 text-[11px] leading-relaxed text-taupe">
                Illustrative studio address, phone, and email shown for client
                presentation preview only.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-taupe sm:flex-row sm:items-center">
          <p>
            © 2026 {BRAND.name}. Frontend client presentation showcase — sample
            portfolio & indicative pricing data.
          </p>
          <a
            href="#home"
            className="tracking-[0.2em] text-warm-beige uppercase transition-colors hover:text-antique-gold"
          >
            Back to Top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
