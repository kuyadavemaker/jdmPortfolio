import React, { useState } from "react";
import { mediumCategories } from "../../data/mediums";
import { creativeSoftware } from "../../data/creativeSoftware";
import { DesignShowcaseModal } from "../creative/DesignShowcaseModal";
import { Pen, Palette, ArrowUpRight, ImageOff } from "lucide-react";

export function CreativeTools() {
  const [activeDesign, setActiveDesign] = useState(null);
  const [unavailableThumbnails, setUnavailableThumbnails] = useState({});

  return (
    <section
      id="tools"
      className="border-t border-[#29292F] bg-[#0B0B0D] py-8 md:py-10"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">
        <div className="mb-4 md:mb-5">
          <h2 className="text-2xl font-bold tracking-tight text-[#F2F2F2] sm:text-3xl md:text-4xl">
            Creative Tools &amp; Artistic Skills
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#92929A]">
            A selection of tools and materials I use for traditional drawing,
            graphic design, illustration, and digital artwork.
          </p>
        </div>

        <div className="grid items-stretch gap-3 md:grid-cols-2 md:gap-4">
          <section className="rounded-sm border border-[#29292F] bg-[#101013] p-3 sm:p-4">
            <h3 className="mb-3 flex items-center gap-2 border-b border-[#29292F] pb-2 text-base font-semibold text-[#F2F2F2] sm:text-lg">
              <Pen className="h-4 w-4 text-[#92929A]" />
              <span>Traditional Art</span>
            </h3>

            <div className="space-y-3">
              {mediumCategories.map((category) => (
                <div key={category.number}>
                  <h4 className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#92929A]">
                    {category.title}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {category.materials.map((material) => (
                      <span
                        key={material.name}
                        className="rounded-sm border border-[#29292F] bg-[#111114] px-2 py-1 font-mono text-[10px] leading-snug text-[#F2F2F2]"
                      >
                        {material.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-sm border border-[#29292F] bg-[#101013] p-3 sm:p-4 md:flex md:flex-col">
            <h3 className="mb-3 flex items-center gap-2 border-b border-[#29292F] pb-2 text-base font-semibold text-[#F2F2F2] sm:text-lg">
              <Palette className="h-4 w-4 text-[#92929A]" />
              <span>Digital Creativity</span>
            </h3>

            <h4 className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#92929A]">
              {creativeSoftware.primary.name}
            </h4>
            <div className="grid grid-cols-2 gap-1.5 md:flex-1 md:grid-rows-2">
              {creativeSoftware.primary.capabilities.map((capability) => (
                <div
                  key={capability.title}
                  className="flex min-h-9 items-center rounded-sm border border-[#29292F] bg-[#111114] px-2 py-1.5 font-mono text-[10px] leading-snug text-[#F2F2F2] md:py-2"
                >
                  {capability.title}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-5 md:mt-6">
          <h3 className="mb-2.5 font-mono text-[10px] uppercase tracking-widest text-[#92929A] sm:text-xs">
            Featured Digital Art Case Studies
          </h3>
          <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
            {creativeSoftware.showcaseProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setActiveDesign(project)}
                aria-label={`Inspect ${project.title}`}
                className="group w-full rounded-sm border border-[#29292F] bg-[#101013] p-2 text-left transition-colors hover:border-[#3D3D47] focus-visible:outline-none sm:p-2.5"
              >
                <div className="relative mb-2 aspect-[3/4] overflow-hidden rounded-sm border border-[#29292F] bg-[#0B0B0D] md:aspect-[4/3]">
                  {project.thumbnail && !unavailableThumbnails[project.id] && (
                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      onError={(event) => {
                        setUnavailableThumbnails((current) => ({
                          ...current,
                          [project.id]: true,
                        }));
                      }}
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-contain md:object-cover md:object-top md:transition-transform md:duration-500 md:group-hover:scale-105"
                    />
                  )}
                  {(!project.thumbnail || unavailableThumbnails[project.id]) && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#0B0B0D] text-[#65656D]">
                      <ImageOff className="h-4 w-4" aria-hidden="true" />
                      <span className="font-mono text-[9px] uppercase tracking-wider">
                        Preview unavailable
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex min-h-8 items-start justify-between gap-1.5">
                  <span className="font-mono text-[10px] font-semibold leading-snug text-[#F2F2F2]">
                    {project.title}
                  </span>
                  <ArrowUpRight className="accent-group-hover mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#92929A] transition-colors" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <DesignShowcaseModal
          design={activeDesign}
          onClose={() => setActiveDesign(null)}
        />
      </div>
    </section>
  );
}
