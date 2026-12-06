import ClientSection from "@/components/ClientSection";
import { FeaturesSection } from "@/components/FeatureSection";
import HeroSection from "@/components/HeroSection";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";


export default function Home() {
  return (
    <div>
      <SiteHeader />
      <main id="main-content">
      <HeroSection />
      <ClientSection />

      <FeaturesSection />
      </main>
      <SiteFooter />
    </div>
  );
}
