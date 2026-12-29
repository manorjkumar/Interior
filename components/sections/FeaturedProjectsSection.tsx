"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MapPin, X } from "lucide-react";
import {
  FEATURED_PROJECTS,
  ProjectItem,
  ProjectStyle,
} from "@/data/interior-data";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { scrollToTarget } from "@/lib/scroll";

const STYLE_FILTERS: ("All" | ProjectStyle)[] = [
  "All",
  "Modern Luxury",
  "Minimalist",
  "Contemporary Indian",
  "Warm Contemporary",
];

export function FeaturedProjectsSection() {
  const [selectedStyle, setSelectedStyle] = useState<"All" | ProjectStyle>("All");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const visibleProjects =
    selectedStyle === "All"
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((p) => p.style === selectedStyle);

  const isSingleResult = visibleProjects.length === 1;

  useEffect(() => {
    if (!activeProject) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [activeProject]);

  const openProjectModal = (
    project: ProjectItem,
    triggerEl: HTMLButtonElement
  ) => {
    lastTriggerRef.current = triggerEl;
    setActiveProject(project);
  };

  return (
    <section
      id="projects"
      className="relative border-b border-espresso/12 bg-soft-cream py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Curated Demo Portfolio"
            title="Selected Residential Concepts."
            subtitle="Explore four signature architectural aesthetics—presented as sample studio concepts demonstrating our spatial range and material craft."
          />

          {/* Style Filter Bar */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter projects by interior style"
          >
            {STYLE_FILTERS.map((style) => {
              const active = selectedStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedStyle(style)}
                  className={`border px-4 py-2 text-xs tracking-[0.15em] uppercase transition-colors ${
                    active
                      ? "border-espresso bg-espresso text-ivory-white"
                      : "border-espresso/20 bg-ivory-white text-medium-walnut hover:border-antique-gold hover:text-espresso"
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {visibleProjects.length} {selectedStyle === "All" ? "sample" : selectedStyle} project
          {visibleProjects.length === 1 ? "" : "s"}.
        </p>

        {/* Responsive Grid: Full-width split spotlight for single filtered item, asymmetric 2-col otherwise */}
        <div
          className={`mt-14 grid gap-10 lg:gap-12 ${
            isSingleResult ? "grid-cols-1" : "md:grid-cols-2"
          }`}
        >
          {visibleProjects.map((project, idx) => (
            <article
              key={project.id}
              className={`group flex flex-col border border-espresso/14 bg-pure-white ${
                isSingleResult
                  ? "lg:grid lg:grid-cols-12"
                  : idx % 2 === 1
                  ? "md:mt-10"
                  : ""
              }`}
            >
              <div
                className={`relative overflow-hidden bg-espresso/10 ${
                  isSingleResult
                    ? "aspect-[4/3] w-full lg:col-span-7 lg:aspect-[16/11]"
                    : "aspect-[4/3] w-full"
                }`}
              >
                <Image
                  src={project.image}
                  alt={`${project.title} — ${project.style} interior design`}
                  fill
                  loading="eager"
                  sizes="(max-width: 768px) 100vw, 55vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  <span className="border border-antique-gold/35 bg-espresso/88 px-3 py-1 text-[10px] tracking-[0.2em] text-ivory-white uppercase backdrop-blur-xs">
                    {project.style}
                  </span>
                  <span className="border border-antique-gold/60 bg-ivory-white/95 px-2.5 py-1 text-[10px] font-medium tracking-[0.16em] text-medium-walnut uppercase">
                    Demo Portfolio
                  </span>
                </div>
              </div>

              <div
                className={`flex flex-1 flex-col justify-between p-6 sm:p-8 ${
                  isSingleResult ? "lg:col-span-5 lg:p-10" : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-medium-walnut">
                    <span className="tracking-[0.16em] text-deep-walnut uppercase">
                      {project.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-taupe">
                      <MapPin
                        className="h-3.5 w-3.5 text-taupe"
                        aria-hidden="true"
                      />
                      {project.location}
                    </span>
                  </div>

                  <h3 className="mt-3 font-editorial text-2xl font-medium text-espresso sm:text-3xl">
                    {project.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-medium-walnut sm:text-base">
                    {project.description}
                  </p>

                  {isSingleResult && (
                    <div className="mt-6 flex flex-wrap gap-2 border-t border-espresso/10 pt-5">
                      {project.materialsUsed.map((mat) => (
                        <span
                          key={mat}
                          className="border border-espresso/15 bg-soft-cream px-2.5 py-1 text-xs text-espresso"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-espresso/12 pt-5">
                  <span className="text-xs tracking-[0.14em] text-taupe uppercase">
                    {project.areaSqFt} · {project.duration}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => openProjectModal(project, e.currentTarget)}
                    className="inline-flex items-center gap-2 border border-antique-gold bg-transparent px-4 py-2 text-xs font-medium tracking-[0.18em] text-espresso uppercase transition-colors hover:bg-antique-gold hover:text-espresso focus-visible:outline-2 focus-visible:outline-antique-gold"
                  >
                    <span>View Project</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Editorial Project Dossier Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-espresso/82 p-4 backdrop-blur-xs sm:p-6"
            onClick={() => setActiveProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-antique-gold/30 bg-ivory-white text-espresso"
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setActiveProject(null)}
                className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center border border-espresso/20 bg-ivory-white text-espresso transition-colors hover:border-espresso hover:bg-espresso hover:text-antique-gold focus-visible:outline-2 focus-visible:outline-antique-gold"
                aria-label="Close project details"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid lg:grid-cols-12">
                <div className="relative aspect-[4/3] w-full lg:col-span-6 lg:aspect-auto lg:min-h-[460px]">
                  <Image
                    src={activeProject.image}
                    alt={activeProject.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover"
                  />
                </div>

                <div className="p-6 sm:p-8 lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-2 pr-10">
                    <span className="border border-medium-walnut/35 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-medium-walnut uppercase">
                      {activeProject.style}
                    </span>
                    <span className="bg-espresso px-2.5 py-1 text-[10px] tracking-[0.18em] text-antique-gold uppercase">
                      Sample Demo Concept
                    </span>
                  </div>

                  <h3
                    id="project-modal-title"
                    className="mt-4 font-editorial text-3xl font-medium text-espresso"
                  >
                    {activeProject.title}
                  </h3>
                  <p className="mt-1 text-xs tracking-[0.16em] text-taupe uppercase">
                    {activeProject.category} · {activeProject.location}
                  </p>

                  <p className="mt-5 text-sm leading-relaxed text-medium-walnut sm:text-base">
                    {activeProject.description}
                  </p>

                  <div className="mt-5 border-l-2 border-antique-gold bg-soft-cream p-4 text-xs leading-relaxed text-medium-walnut">
                    {activeProject.architecturalNote}
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-4 border-y border-espresso/12 py-4 text-xs">
                    <div>
                      <p className="text-taupe uppercase">Area</p>
                      <p className="mt-1 font-medium text-espresso">
                        {activeProject.areaSqFt}
                      </p>
                    </div>
                    <div>
                      <p className="text-taupe uppercase">Timeline</p>
                      <p className="mt-1 font-medium text-espresso">
                        {activeProject.duration}
                      </p>
                    </div>
                    <div>
                      <p className="text-taupe uppercase">Concept Year</p>
                      <p className="mt-1 font-medium text-espresso">
                        {activeProject.year}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <p className="eyebrow text-taupe">
                      Specified Materials
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeProject.materialsUsed.map((mat) => (
                        <span
                          key={mat}
                          className="border border-espresso/15 bg-soft-cream px-3 py-1.5 text-xs text-espresso"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProject(null);
                        setTimeout(() => scrollToTarget("#contact", { offset: -72 }), 50);
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 border border-antique-gold bg-antique-gold px-6 py-3.5 text-xs font-medium tracking-[0.2em] text-espresso uppercase transition-colors hover:border-antique-gold-hover hover:bg-antique-gold-hover"
                    >
                      <span>Request Similar Concept</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
