"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BRAND } from "@/data/interior-data";
import { scrollToTarget } from "@/lib/scroll";

const NAV_LINKS = [
  { label: "HOME", href: "#home" },
  { label: "ABOUT", href: "#about" },
  { label: "SERVICES", href: "#services" },
  { label: "PROJECTS", href: "#projects" },
  { label: "CONTACT", href: "#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState("#home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);

      const probeY = window.scrollY + 140;
      let current = "#home";
      for (const link of NAV_LINKS) {
        const el = document.querySelector(link.href) as HTMLElement | null;
        if (el && el.offsetTop <= probeY) {
          current = link.href;
        }
      }
      setActiveHref(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const returnFocusEl = menuButtonRef.current;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
      returnFocusEl?.focus();
    };
  }, [mobileOpen]);

  const handleMobileNav = (href: string) => {
    setActiveHref(href);
    setMobileOpen(false);
    setTimeout(() => scrollToTarget(href, { offset: -72 }), 40);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b border-[rgba(214,183,126,0.25)] bg-[#2B211B] text-[#F8F3E9] transition-all duration-500 ${
          scrolled
            ? "py-3.5 shadow-[0_8px_24px_rgba(20,14,10,0.38)]"
            : "py-4 sm:py-5"
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a
            href="#home"
            className="group flex items-center gap-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D6B77E]"
            aria-label="FRESHBEES INTERIOR Home"
          >
            <span className="flex h-9 w-9 items-center justify-center border border-[#C6A675] font-editorial text-sm font-medium tracking-widest text-[#D6C8B2] transition-colors duration-300 group-hover:border-[#D6B77E] group-hover:bg-[#D6B77E] group-hover:text-[#2B211B]">
              FB
            </span>
            <div className="flex flex-col">
              <span className="font-editorial text-base font-medium tracking-[0.18em] text-[#F8F3E9] sm:text-lg">
                {BRAND.name}
              </span>
              <span className="text-[9px] tracking-[0.26em] text-[#D6C8B2] uppercase transition-colors">
                ARCHITECTURAL STUDIO
              </span>
            </div>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-9 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative text-[11px] font-medium tracking-[0.2em] uppercase transition-colors duration-300 after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-[#D6B77E] after:transition-all after:duration-300 hover:text-[#D6B77E] hover:after:w-full focus-visible:text-[#D6B77E] focus-visible:outline-none ${
                    isActive
                      ? "text-[#D6B77E] after:w-full"
                      : "text-[#F8F3E9] after:w-0"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#contact"
              className="hidden items-center gap-2 border border-[#D6B77E] bg-[#D6B77E] px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-[#2B211B] uppercase transition-colors duration-300 hover:border-[#C6A675] hover:bg-[#C6A675] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D6B77E] sm:inline-flex"
            >
              <span>LET&apos;S TALK</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#C6A675] text-[#D6C8B2] transition-colors duration-300 hover:border-[#D6B77E] hover:bg-[#D6B77E] hover:text-[#2B211B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D6B77E] lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-[60] flex flex-col justify-between overflow-y-auto bg-[#2B211B] px-6 py-8 text-[#F8F3E9] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <div className="flex items-center justify-between border-b border-[rgba(214,183,126,0.25)] pb-5">
              <div>
                <p className="font-editorial text-xl font-medium tracking-[0.16em] text-[#F8F3E9]">
                  {BRAND.name}
                </p>
                <p className="text-[10px] tracking-[0.24em] text-[#D6C8B2] uppercase">
                  ARCHITECTURAL STUDIO
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-10 items-center justify-center border border-[#C6A675] text-[#D6C8B2] transition-colors hover:border-[#D6B77E] hover:bg-[#D6B77E] hover:text-[#2B211B]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile primary navigation" className="my-auto flex flex-col gap-5 py-8">
              {NAV_LINKS.map((link, idx) => {
                const isActive = activeHref === link.href;
                return (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleMobileNav(link.href);
                    }}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.35 }}
                    className={`group flex items-baseline justify-between border-b border-[rgba(214,183,126,0.25)] pb-4 font-editorial text-3xl transition-colors hover:text-[#D6B77E] ${
                      isActive ? "text-[#D6B77E]" : "text-[#F8F3E9]"
                    }`}
                  >
                    <span>{link.label}</span>
                    <span className="font-sans text-xs tracking-[0.22em] text-[#D6C8B2]">
                      0{idx + 1}
                    </span>
                  </motion.a>
                );
              })}
            </nav>

            <div className="space-y-4 border-t border-[rgba(214,183,126,0.25)] pt-6">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleMobileNav("#contact");
                }}
                className="flex w-full items-center justify-center gap-2 border border-[#D6B77E] bg-[#D6B77E] px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#2B211B] uppercase transition-colors hover:border-[#C6A675] hover:bg-[#C6A675]"
              >
                <span>LET&apos;S TALK — BOOK CONSULTATION</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="text-center text-xs text-[#D6C8B2]/80">
                Sample Studio: {BRAND.address}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
