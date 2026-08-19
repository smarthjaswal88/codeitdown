import { AboutSection } from "@/components/about/AboutSection";
import { ContactSection } from "@/components/contact/ContactSection";
import { DemoSection } from "@/components/demo/DemoSection";
import { Hero } from "@/components/hero/Hero";
import { Footer } from "@/components/shared/Footer";
import { ScrollRail } from "@/components/shared/ScrollRail";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { WorkSection } from "@/components/work/WorkSection";

export default function Home() {
  return (
    <>
      <ScrollRail />
      <main id="main">
        <Hero />
        <DemoSection />
        <WorkSection />
        <SkillsSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
