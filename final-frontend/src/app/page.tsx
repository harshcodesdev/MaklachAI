import ClientSection from "@/components/ClientSection";
import { FeaturesSection } from "@/components/FeatureSection";
import HeroSection from "@/components/HeroSection";
import { SiteFooter } from "@/components/site-footer";
import { SphereMask } from "@/components/SphereMask";
import Particles from "@/components/ui/particles";
import Image from "next/image";

export default function Home() {
  return (
   <div>
    			<HeroSection />
          <ClientSection/>
          <SphereMask/>
          <FeaturesSection/>
          <Particles
				className='-z-10 absolute inset-0 text-black dark:text-white'
				quantity={50}
				ease={70}
				size={0.05}
				staticity={40}
				// color={"#ffffff"}
			/>
      <SiteFooter/>


   </div>
  );
}
