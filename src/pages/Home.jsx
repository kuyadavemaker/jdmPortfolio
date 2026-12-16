import React, { useEffect } from "react";
import { Navbar } from "../components/layout/Navbar";
import { Hero } from "../components/sections/Hero";
import { About } from "../components/sections/About";
import { TechStack } from "../components/sections/TechStack";
import { Projects } from "../components/sections/Projects";
import { ArtworkGallery } from "../components/sections/ArtworkGallery";
import { CreativeTools } from "../components/sections/CreativeTools";
import { Achievements } from "../components/sections/Achievements";
import { Contact } from "../components/sections/Contact";
import { Footer } from "../components/layout/Footer";

export function Home() {
  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return undefined;
    }

    const sections = Array.from(
      document.querySelectorAll("main > section:not(#home)")
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          target.classList.toggle("is-visible", isIntersecting);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    sections.forEach((section) => {
      section.classList.add("scroll-reveal");
      observer.observe(section);
    });

    return () => {
      observer.disconnect();
      sections.forEach((section) => {
        section.classList.remove("scroll-reveal", "is-visible");
      });
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F2F2F2] flex flex-col selection:bg-white/10 selection:text-white">
      {/* Navigation */}
      <Navbar />

      {/* Main Sections */}
      <main className="flex-1">
        <Hero />
        <About />
        <TechStack />
        <Projects />
        <ArtworkGallery />
        <CreativeTools />
        <Achievements />
        <Contact />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
