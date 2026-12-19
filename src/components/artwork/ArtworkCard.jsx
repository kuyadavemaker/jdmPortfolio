import React from "react";
import { ArtworkVisual } from "./ArtworkVisual";
import { Heart, Maximize2, Tag, Trophy } from "lucide-react";
import { useArtworkLikes } from "../../hooks/useArtworkLikes";

export function ArtworkCard({ artwork, onSelect }) {
  const { likes } = useArtworkLikes(artwork.id, artwork.initialLikes);

  return (
    <article
      onClick={() => onSelect(artwork)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(artwork);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View artwork: ${artwork.title}, ${artwork.category}, created in ${artwork.date}`}
      className="group relative bg-[#101013] border border-[#29292F] hover:border-[#3D3D47] rounded-sm overflow-hidden shadow-bryl-card transition-[border-color,box-shadow] duration-300 flex flex-col cursor-pointer text-left select-none"
    >
      {/* Artwork Canvas Frame Preserving Aspect Ratio */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#070709] border-b border-[#29292F]">
        <ArtworkVisual
          image={artwork.image}
          visualType={artwork.visualType}
          title={artwork.title}
          imgClassName="object-contain"
          className="group-hover:scale-105 transition-transform duration-700 ease-out"
        />

        {/* Hover Inspect CTA Overlay (Subtle blurred gray, keeps artwork visible) */}
        <div className="hidden sm:flex absolute inset-0 bg-[#18181B]/45 backdrop-blur-[3px] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 items-center justify-center p-4">
          <div className="theme-dark-overlay inline-flex items-center gap-2 px-3.5 py-2 rounded-sm bg-[#111114]/90 border border-[#3D3D47] text-xs font-mono uppercase tracking-widest text-[#F2F2F2] shadow-lg">
            <Maximize2 className="w-3.5 h-3.5 text-[#92929A]" />
            <span>Examine Artifact</span>
          </div>
        </div>
      </div>

      {/* Plaque Information */}
      <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between bg-[#101013]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5 sm:mb-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <span className="hidden sm:inline-block px-1.5 sm:px-2 py-0.5 rounded-sm bg-[#16161B] border border-[#29292F] font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#92929A] truncate max-w-[120px] sm:max-w-none">
                {artwork.category}
              </span>
              {artwork.awardWinner && (
                <span className="px-1.5 sm:px-2 py-0.5 rounded-sm bg-amber-500/15 border border-amber-500/40 font-mono text-[8px] sm:text-[9px] uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Trophy className="w-2.5 h-2.5" />
                  <span>Winner</span>
                </span>
              )}
            </div>
            <span className="hidden sm:inline font-mono text-[10px] text-[#65656D]">
              {artwork.date}
            </span>
          </div>

          <h3 className="accent-group-hover text-xs sm:text-lg font-bold text-[#F2F2F2] transition-colors leading-snug line-clamp-2">
            {artwork.title}
          </h3>

          <p className="hidden sm:block mt-2 text-xs text-[#92929A] line-clamp-2 leading-relaxed">
            {artwork.description}
          </p>
        </div>

        {/* Plaque Footer: Medium & Likes Counter */}
        <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-[#29292F] flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-[#65656D]">
          <span className="truncate max-w-[72%]" title={artwork.medium.join(", ")}>
            {artwork.medium.join(" • ")}
          </span>
          <div className="flex items-center gap-1 text-[#92929A] flex-shrink-0">
            <Heart className="w-3 h-3 text-[#92929A]" />
            <span>{likes}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
