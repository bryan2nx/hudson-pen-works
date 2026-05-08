import Hero from "@/components/sections/Hero";
import Heritage from "@/components/sections/Heritage";
import RitualMoment from "@/components/sections/RitualMoment";
import WorkshopFilm from "@/components/sections/WorkshopFilm";
import Materials from "@/components/sections/Materials";
import Inks from "@/components/sections/Inks";
import CTA from "@/components/sections/CTA";
import Footer from "@/components/sections/Footer";

export default function HomePage() {
  return (
    <main className="relative">
      <Hero />
      <div id="after-hero" />
      <Heritage />
      <RitualMoment />
      <WorkshopFilm />
      <Materials />
      <Inks />
      <CTA />
      <Footer />
    </main>
  );
}
