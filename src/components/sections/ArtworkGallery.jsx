import React, { useState } from "react";
import { artworks, artworkCategories } from "../../data/artworks";
import { ArtworkCard } from "../artwork/ArtworkCard";
import { ArtworkDetail } from "../artwork/ArtworkDetail";
import { Filter } from "lucide-react";

export function ArtworkGallery() {
  const [selectedCategory, setSelectedCategory] = useState("All Artworks");
  const [activeArtwork, setActiveArtwork] = useState(null);

  const filteredArtworks =
    selectedCategory === "All Artworks"
      ? artworks
      : artworks.filter((item) => item.category === selectedCategory);

  const handleNextArtwork = () => {
    if (!activeArtwork) {
      return;
    }

    const currentIndex = filteredArtworks.findIndex((a) => a.id === activeArtwork.id);
    const nextIndex = (currentIndex + 1) % filteredArtworks.length;
    setActiveArtwork(filteredArtworks[nextIndex]);
  };

  const handlePrevArtwork = () => {
    if (!activeArtwork) {
      return;
    }

    const currentIndex = filteredArtworks.findIndex((a) => a.id === activeArtwork.id);
    const prevIndex = (currentIndex - 1 + filteredArtworks.length) % filteredArtworks.length;
    setActiveArtwork(filteredArtworks[prevIndex]);
  };

  return (
    <section id="artwork" className="py-12 md:py-16 border-t border-[#29292F] relative bg-[#0B0B0D]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F2F2F2]">
            Curated Art Collection
          </h2>
          <p className="text-xs sm:text-sm text-[#92929A] mt-1.5 max-w-2xl leading-relaxed">
            A personal gallery of traditional ballpoint pen illustrations, multicolored pen studies, pencil drawings, and digital poster designs.
          </p>
        </div>

        {/* Category Filters Bar */}
        <div className="flex items-center justify-between flex-wrap gap-3 mb-8 pb-3 border-b border-[#29292F]/60">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <span className="font-mono text-xs uppercase text-[#65656D] tracking-wider flex items-center gap-1.5 mr-2">
              <Filter className="w-3.5 h-3.5" />
              <span>Medium:</span>
            </span>
            {artworkCategories.map((category) => {
              const count =
                category === "All Artworks"
                  ? artworks.length
                  : artworks.filter((a) => a.category === category).length;
              const isActive = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 rounded-sm font-mono text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap focus-visible:outline-none ${
                    isActive
                      ? "accent-selected"
                      : "accent-interactive bg-[#111114] text-[#92929A] border border-[#29292F]"
                  }`}
                  aria-pressed={isActive}
                >
                  <span>{category}</span>
                  <span className={`ml-1.5 text-[9px] ${isActive ? "accent-selected-count" : "text-[#65656D]"}`}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:block font-mono text-xs text-[#65656D]">
            Exhibiting {filteredArtworks.length} of {artworks.length} Artifacts
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
          {filteredArtworks.map((artwork) => (
            <ArtworkCard
              key={artwork.id}
              artwork={artwork}
              onSelect={(art) => setActiveArtwork(art)}
            />
          ))}
        </div>

        {/* Dedicated Two-Column Detail View / Modal */}
        <ArtworkDetail
          artwork={activeArtwork}
          onClose={() => setActiveArtwork(null)}
          onNext={handleNextArtwork}
          onPrev={handlePrevArtwork}
          hasMultiple={filteredArtworks.length > 1}
        />
      </div>
    </section>
  );
}
