"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HERO_VIDEO_CONFIG } from "@/lib/video-config";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const targetProgressRef = useRef(0);
  const durationRef = useRef(0);
  const pendingTargetTimeRef = useRef<number | null>(null);
  const seekRafRef = useRef<number | null>(null);
  const rvfcHandleRef = useRef<number | null>(null);
  const isMountedRef = useRef(false);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMobileFallback, setIsMobileFallback] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    const updateEnvironment = () => {
      setPrefersReducedMotion(motionQuery.matches);
      setIsMobileFallback(mobileQuery.matches);
    };

    updateEnvironment();
    motionQuery.addEventListener("change", updateEnvironment);
    mobileQuery.addEventListener("change", updateEnvironment);

    return () => {
      motionQuery.removeEventListener("change", updateEnvironment);
      mobileQuery.removeEventListener("change", updateEnvironment);
    };
  }, []);

  const showScrollVideo =
    !prefersReducedMotion && !isMobileFallback && !hasVideoError;

  const commitVideoSeek = useCallback(() => {
    seekRafRef.current = null;
    if (!isMountedRef.current) return;

    const videoEl = videoRef.current;
    if (!videoEl) return;

    const duration = durationRef.current;
    if (!Number.isFinite(duration) || duration <= 0) return;

    if (!videoEl.paused) {
      videoEl.pause();
    }

    const maxTime = Math.max(0, duration - 0.04);
    const desiredTime =
      pendingTargetTimeRef.current !== null
        ? Math.max(0, Math.min(maxTime, pendingTargetTimeRef.current))
        : Math.max(0, Math.min(maxTime, targetProgressRef.current * maxTime));

    if (videoEl.readyState < 2) {
      pendingTargetTimeRef.current = desiredTime;
      return;
    }

    if (videoEl.seeking) {
      pendingTargetTimeRef.current = desiredTime;
      return;
    }

    if (Math.abs(videoEl.currentTime - desiredTime) < 0.016) {
      pendingTargetTimeRef.current = null;
      return;
    }

    pendingTargetTimeRef.current = null;
    try {
      videoEl.currentTime = desiredTime;
    } catch {
      pendingTargetTimeRef.current = desiredTime;
    }
  }, []);

  const scheduleVideoSeek = useCallback(() => {
    if (!isMountedRef.current || seekRafRef.current !== null) return;
    seekRafRef.current = window.requestAnimationFrame(commitVideoSeek);
  }, [commitVideoSeek]);

  useEffect(() => {
    if (!showScrollVideo) return;

    const videoEl = videoRef.current;
    if (!videoEl) return;

    isMountedRef.current = true;

    const registerFrameListener = () => {
      if (
        !isMountedRef.current ||
        typeof videoEl.requestVideoFrameCallback !== "function"
      ) {
        return;
      }
      rvfcHandleRef.current = videoEl.requestVideoFrameCallback(() => {
        if (!isMountedRef.current) return;
        if (pendingTargetTimeRef.current !== null) {
          scheduleVideoSeek();
        }
        registerFrameListener();
      });
    };

    const handleLoadedMetadata = () => {
      if (!isMountedRef.current) return;
      const duration = videoEl.duration;
      if (!Number.isFinite(duration) || duration <= 0) {
        setHasVideoError(true);
        return;
      }

      durationRef.current = duration;
      setHasVideoError(false);
      videoEl.pause();
      ScrollTrigger.refresh();
      scheduleVideoSeek();
    };

    const handleFrameReady = () => {
      if (!isMountedRef.current) return;
      if (!videoEl.paused) {
        videoEl.pause();
      }
      scheduleVideoSeek();
    };

    const handleSeeked = () => {
      if (!isMountedRef.current) return;
      if (pendingTargetTimeRef.current !== null) {
        scheduleVideoSeek();
      }
    };

    const handleBuffering = () => {
      if (!isMountedRef.current) return;
      const duration = durationRef.current;
      if (Number.isFinite(duration) && duration > 0) {
        const maxTime = Math.max(0, duration - 0.04);
        pendingTargetTimeRef.current = Math.max(
          0,
          Math.min(maxTime, targetProgressRef.current * maxTime)
        );
      }
    };

    const handlePreventAutoplay = () => {
      if (!videoEl.paused) {
        videoEl.pause();
      }
    };

    const handleError = () => {
      if (isMountedRef.current) {
        setHasVideoError(true);
      }
    };

    videoEl.addEventListener("loadedmetadata", handleLoadedMetadata);
    videoEl.addEventListener("loadeddata", handleFrameReady);
    videoEl.addEventListener("canplay", handleFrameReady);
    videoEl.addEventListener("seeked", handleSeeked);
    videoEl.addEventListener("waiting", handleBuffering);
    videoEl.addEventListener("stalled", handleBuffering);
    videoEl.addEventListener("play", handlePreventAutoplay);
    videoEl.addEventListener("error", handleError);

    registerFrameListener();

    if (videoEl.readyState >= 1) {
      handleLoadedMetadata();
    }

    return () => {
      isMountedRef.current = false;
      if (seekRafRef.current !== null) {
        window.cancelAnimationFrame(seekRafRef.current);
        seekRafRef.current = null;
      }
      if (
        rvfcHandleRef.current !== null &&
        typeof videoEl.cancelVideoFrameCallback === "function"
      ) {
        videoEl.cancelVideoFrameCallback(rvfcHandleRef.current);
        rvfcHandleRef.current = null;
      }
      videoEl.removeEventListener("loadedmetadata", handleLoadedMetadata);
      videoEl.removeEventListener("loadeddata", handleFrameReady);
      videoEl.removeEventListener("canplay", handleFrameReady);
      videoEl.removeEventListener("seeked", handleSeeked);
      videoEl.removeEventListener("waiting", handleBuffering);
      videoEl.removeEventListener("stalled", handleBuffering);
      videoEl.removeEventListener("play", handlePreventAutoplay);
      videoEl.removeEventListener("error", handleError);
    };
  }, [showScrollVideo, scheduleVideoSeek]);

  useGSAP(
    () => {
      if (prefersReducedMotion) return;

      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      entranceTl.fromTo(
        ".hero-stagger",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.09 },
        0.08
      );

      gsap.to(".hero-scroll-arrow", {
        y: 5,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      if (!showScrollVideo || !containerRef.current) return;

      // Single unified ScrollTrigger synced with Lenis driving both video time and editorial typography flow.
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            targetProgressRef.current = self.progress;
            const duration = durationRef.current;
            if (Number.isFinite(duration) && duration > 0) {
              const maxTime = Math.max(0, duration - 0.04);
              pendingTargetTimeRef.current = Math.max(
                0,
                Math.min(maxTime, self.progress * maxTime)
              );
            }
            scheduleVideoSeek();
          },
        },
      });

      scrollTl
        .to(
          ".hero-editorial-panel",
          { y: -8, ease: "none", duration: 0.85 },
          0
        )
        .to(
          ".hero-lead-copy",
          { opacity: 0.82, y: -3, ease: "none", duration: 0.55 },
          0.12
        )
        .to(
          ".hero-scroll-cue",
          { opacity: 0.35, y: 4, ease: "none", duration: 0.25 },
          0
        )
        .to(
          ".hero-editorial-panel",
          { opacity: 0.92, ease: "none", duration: 0.15 },
          0.85
        );
    },
    {
      scope: containerRef,
      dependencies: [prefersReducedMotion, showScrollVideo, scheduleVideoSeek],
    }
  );

  const outerHeightClass = showScrollVideo
    ? "relative h-[320vh] w-full bg-[#30251E] text-[#F5F0E6] lg:h-[400vh]"
    : "relative flex min-h-screen w-full items-end overflow-hidden bg-[#30251E] text-[#F5F0E6]";

  return (
    <section
      id="home"
      ref={containerRef}
      aria-label="FRESHBEES INTERIOR Hero"
      className={outerHeightClass}
    >
      <div
        className={
          showScrollVideo
            ? "sticky top-0 flex h-screen w-full items-end overflow-hidden bg-[#30251E]"
            : "relative flex min-h-screen w-full items-end overflow-hidden bg-[#30251E]"
        }
      >
        {/* Full-screen Background Video Layer */}
        <div className="hero-media-frame absolute inset-0 z-0 h-full w-full overflow-hidden">
          {showScrollVideo ? (
            <video
              ref={videoRef}
              src={HERO_VIDEO_CONFIG.src}
              preload="auto"
              muted
              playsInline
              disablePictureInPicture
              aria-hidden="true"
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <Image
              src={HERO_VIDEO_CONFIG.mobileFallbackImage}
              alt={HERO_VIDEO_CONFIG.mobileFallbackAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          )}

          {/* Subtle dark gradient overlays for natural text legibility */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#30251E]/68 via-[#30251E]/22 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#30251E]/64 via-transparent to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Clean Single-Font (Manrope) Editorial Typography Directly Over Video */}
        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 pt-24 pb-8 font-sans sm:px-8 sm:pt-28 sm:pb-12 lg:px-12 lg:pt-28 lg:pb-14">
          <div className="hero-editorial-panel grid items-end gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <div className="hero-stagger mb-3.5 inline-flex items-center gap-3">
                <span className="h-px w-10 bg-[#D8BE91]" aria-hidden="true" />
                <p className="font-sans text-[11px] font-semibold tracking-[0.24em] text-[#D8BE91] uppercase">
                  INTERIOR DESIGN STUDIO
                </p>
              </div>

              <h1 className="hero-stagger font-sans text-[2.5rem] leading-[1.06] font-bold tracking-[-0.025em] text-[#F5F0E6] sm:text-[3.5rem] lg:text-[4.15rem] xl:text-[4.65rem]">
                Spaces That
                <br />
                <span className="font-light tracking-[-0.015em] text-[#D8BE91] italic">
                  Tell Your Story.
                </span>
              </h1>

              <p className="hero-stagger hero-lead-copy mt-4 max-w-lg font-sans text-sm leading-[1.7] font-normal text-[#F1EAE0] sm:mt-5 sm:max-w-xl sm:text-base lg:text-[1.05rem]">
                We transform ordinary houses into extraordinary living spaces
                through thoughtful design, beautiful materials and exceptional
                craftsmanship.
              </p>

              <div className="hero-stagger mt-6 flex flex-wrap items-center gap-3.5 sm:mt-7 sm:gap-4">
                <a
                  href="#projects"
                  className="group inline-flex items-center gap-3 border border-[#F5F0E6] bg-[#F5F0E6] px-6 py-3.5 font-sans text-xs font-semibold tracking-[0.18em] text-[#30251E] uppercase transition-colors duration-300 hover:border-[#D8BE91] hover:bg-[#D8BE91] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D8BE91] sm:px-7 sm:py-4"
                >
                  <span>EXPLORE OUR PROJECTS</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href="#about"
                  className="inline-flex items-center gap-3 border border-[rgba(245,240,230,0.65)] bg-transparent px-6 py-3.5 font-sans text-xs font-semibold tracking-[0.18em] text-[#F5F0E6] uppercase transition-colors duration-300 hover:border-[#F5F0E6] hover:bg-[#30251E]/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D8BE91] sm:px-7 sm:py-4"
                >
                  <span>DISCOVER OUR STORY</span>
                </a>
              </div>
            </div>

            {/* Right Editorial Signature & Scroll Indicator */}
            <div className="hero-stagger flex items-end justify-between border-t border-[rgba(245,240,230,0.28)] pt-5 lg:col-span-5 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0 lg:text-right">
              <div className="space-y-1.5">
                <p className="font-sans text-[11px] font-semibold tracking-[0.24em] text-[#D8BE91] uppercase">
                  SIGNATURE PHILOSOPHY
                </p>
                <p className="font-sans text-lg font-medium tracking-[-0.01em] text-[#F5F0E6] sm:text-xl">
                  Crafting Spaces. Creating Experiences.
                </p>
              </div>

              <a
                href="#about"
                className="hero-scroll-cue group mt-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold tracking-[0.22em] text-[#D8BE91] uppercase transition-colors hover:text-[#F5F0E6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D8BE91] lg:mt-6"
                aria-label="Scroll to explore website"
              >
                <span>SCROLL TO EXPLORE</span>
                <span className="flex h-10 w-10 items-center justify-center border border-[rgba(245,240,230,0.65)] text-[#F5F0E6] transition-colors group-hover:border-[#F5F0E6] group-hover:bg-[#F5F0E6] group-hover:text-[#30251E]">
                  <ArrowDown
                    className="hero-scroll-arrow h-4 w-4"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
