import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { BrandIntroSection } from "@/components/sections/BrandIntroSection";
import { Transform3DSection } from "@/components/sections/Transform3DSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { FeaturedProjectsSection } from "@/components/sections/FeaturedProjectsSection";
import { BeforeAfterSection } from "@/components/sections/BeforeAfterSection";
import { MaterialExperienceSection } from "@/components/sections/MaterialExperienceSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { CostEstimatorSection } from "@/components/sections/CostEstimatorSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { ConsultationSection } from "@/components/sections/ConsultationSection";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory-white text-espresso">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <BrandIntroSection />
        <Transform3DSection />
        <ServicesSection />
        <FeaturedProjectsSection />
        <BeforeAfterSection />
        <MaterialExperienceSection />
        <ProcessSection />
        <CostEstimatorSection />
        <TestimonialsSection />
        <ConsultationSection />
      </main>
      <Footer />
    </div>
  );
}
