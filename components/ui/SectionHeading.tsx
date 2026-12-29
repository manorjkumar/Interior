interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  theme = "light",
}: SectionHeadingProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={
        align === "center"
          ? "mx-auto max-w-3xl text-center"
          : "max-w-3xl text-left"
      }
    >
      <div
        className={`mb-4 inline-flex items-center gap-3 ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        <span
          className={`h-px w-8 ${isDark ? "bg-[#A66F52]" : "bg-[#A66F52]"}`}
          aria-hidden="true"
        />
        <span
          className={`eyebrow ${
            isDark ? "text-antique-gold" : "text-medium-walnut"
          }`}
        >
          {eyebrow}
        </span>
      </div>
      <h2
        className={`font-editorial text-[2.2rem] leading-[1.08] font-medium tracking-[-0.015em] sm:text-[2.75rem] lg:text-[3.35rem] ${
          isDark ? "text-ivory-white" : "text-espresso"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-5 max-w-2xl text-[0.98rem] leading-[1.75] sm:text-[1.05rem] ${
            align === "center" ? "mx-auto" : ""
          } ${isDark ? "text-warm-beige" : "text-medium-walnut"}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
