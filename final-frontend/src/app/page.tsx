import ClientSection from "@/components/ClientSection";
import { FeaturesSection } from "@/components/FeatureSection";
import HeroSection from "@/components/HeroSection";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SphereMask } from "@/components/SphereMask";
import Particles from "@/components/ui/particles";

export default function Home() {
  return (
    <div>
      <SiteHeader />
      <HeroSection />
      <ClientSection />
      <SphereMask />
      <FeaturesSection />
      <Particles
        className="-z-10 absolute inset-0 text-black dark:text-white"
        quantity={50}
        ease={70}
        size={0.05}
        staticity={40}
      />
      <SiteFooter />
    </div>
  );
}
