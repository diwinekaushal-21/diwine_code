import Scene from "@/components/three/Scene";
import Stage from "@/components/stage/Stage";
import Preloader from "@/components/ui/Preloader";
import Cursor from "@/components/ui/Cursor";
import Navbar from "@/components/ui/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Statement from "@/components/sections/Statement";
import Services from "@/components/sections/Services";
import VegaRey from "@/components/sections/VegaRey";
import Impact from "@/components/sections/Impact";
import Voices from "@/components/sections/Voices";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Preloader />
      <Cursor />
      <Scene />
      <Navbar />

      {/* fixed stage: one chapter on screen at a time (order = src/lib/chapters.ts) */}
      <Stage>
        <Hero />
        <About />
        <Statement
          id="platform"
          index="01"
          label="Innovation"
          lines={["Architecture built", { text: "for what comes next.", className: "title-accent" }]}
          body="Every engagement starts with a resilient foundation: domain-driven architecture, automated quality gates and cloud infrastructure engineered for the scale you are heading to — not just the scale you are at."
          points={["Resilient architecture", "Automated quality gates", "Elastic cloud scale"]}
          cta="Explore the platform"
        />
        <Statement
          id="collaboration"
          index="02"
          label="Collaboration"
          align="right"
          lines={["One team.", { text: "Shared accountability.", className: "title-accent" }]}
          body="We embed with your product, engineering and security teams — your tools, your rituals, your roadmap. Clear governance, weekly delivery and full transparency at every release."
          points={["Embedded squads", "Clear governance", "Weekly delivery"]}
          cta="See how we engage"
        />
        <Services />
        <VegaRey />
        <Impact />
        <Voices />
        <Contact />
      </Stage>
    </>
  );
}
