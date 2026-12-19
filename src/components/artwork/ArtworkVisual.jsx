import React, { useState, useLayoutEffect, useRef } from "react";

export function ArtworkVisual({
  image,
  visualType,
  title = "Artwork",
  className = "",
  imgClassName = "object-cover",
}) {
  const imgRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useLayoutEffect(() => {
    setImgError(false);
    const imgEl = imgRef.current;
    setImgLoaded(Boolean(imgEl && imgEl.complete && imgEl.naturalWidth > 0));
  }, [image]);

  if (image && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#070709] flex items-center justify-center select-none ${className}`}>
        <img
          ref={imgRef}
          src={image}
          alt={title}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          decoding="async"
          className={`w-full h-full transition-opacity duration-200 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#070709] flex items-center justify-center select-none ${className}`}>
      {/* 01: Single Ballpoint Pen Art */}
      {visualType === "ballpoint-solo" && (
        <svg viewBox="0 0 500 650" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title}>
          <rect width="500" height="650" fill="#0D0E12" />
          {/* Paper grain subtle texture */}
          <radialGradient id="ballpointCore" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#1E2230" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0D0E12" stopOpacity="0" />
          </radialGradient>
          <rect width="500" height="650" fill="url(#ballpointCore)" />

          {/* Intricate Ballpoint Pen Cross-Hatching Vectors */}
          {Array.from({ length: 36 }).map((_, i) => (
            <line
              key={`h1-${i}`}
              x1={80 + i * 9}
              y1={120}
              x2={20 + i * 11}
              y2={540}
              stroke="#2E3A59"
              strokeWidth={0.85 + (i % 3) * 0.3}
              strokeOpacity={0.4 + (i % 5) * 0.12}
            />
          ))}
          {Array.from({ length: 36 }).map((_, i) => (
            <line
              key={`h2-${i}`}
              x1={400 - i * 8}
              y1={130}
              x2={460 - i * 10}
              y2={530}
              stroke="#1E2A4A"
              strokeWidth={0.8}
              strokeOpacity={0.35 + (i % 4) * 0.15}
            />
          ))}
          {/* Central Ballpoint Pen Figuration Contours */}
          <path
            d="M 180 480 Q 250 200, 310 260 T 360 480 Z"
            fill="#121722"
            stroke="#4A65A4"
            strokeWidth="1.2"
            strokeDasharray="2 3"
          />
          <circle cx="250" cy="280" r="75" fill="none" stroke="#6B88D4" strokeWidth="1.2" />
          <circle cx="250" cy="280" r="115" fill="none" stroke="#334673" strokeWidth="0.8" strokeDasharray="4 8" />
          <text x="250" y="580" textAnchor="middle" fill="#6B7280" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="4">
            BALLPOINT PEN // FINE INK ARCHIVE
          </text>
        </svg>
      )}

      {/* 02: Multicolored Ballpoint Pen Art */}
      {visualType === "multicolor-pen" && (
        <svg viewBox="0 0 500 650" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title}>
          <rect width="500" height="650" fill="#0C0D11" />
          {/* Cyan Layer */}
          {Array.from({ length: 24 }).map((_, i) => (
            <path
              key={`cyan-${i}`}
              d={`M 60 ${100 + i * 18} Q 250 ${50 + i * 15}, 440 ${120 + i * 18}`}
              fill="none"
              stroke="#0284C7"
              strokeWidth="0.9"
              strokeOpacity="0.55"
            />
          ))}
          {/* Crimson Red Layer */}
          {Array.from({ length: 24 }).map((_, i) => (
            <path
              key={`red-${i}`}
              d={`M 80 ${130 + i * 17} Q 240 ${200 + i * 14}, 420 ${100 + i * 17}`}
              fill="none"
              stroke="#E11D48"
              strokeWidth="0.9"
              strokeOpacity="0.5"
            />
          ))}
          {/* Black Ink Structural Contour Layer */}
          {Array.from({ length: 20 }).map((_, i) => (
            <line
              key={`black-${i}`}
              x1={140 + i * 12}
              y1={160}
              x2={110 + i * 13}
              y2={500}
              stroke="#1E293B"
              strokeWidth="1.1"
              strokeOpacity="0.7"
            />
          ))}
          {/* Focal Optical Blend Intersection */}
          <circle cx="250" cy="310" r="65" fill="#0C0D11" stroke="#F43F5E" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="250" cy="310" r="45" fill="none" stroke="#38BDF8" strokeWidth="1.4" />
          <text x="250" y="580" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="4">
            MULTICOLOR INK // CMYK OPTICAL SYNTHESIS
          </text>
        </svg>
      )}

      {/* 03: Chronicles of the Monolith Award Movie Poster */}
      {visualType === "movie-poster" && (
        <svg viewBox="0 0 500 700" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title}>
          <rect width="500" height="700" fill="#08080A" />
          <defs>
            <radialGradient id="posterSun" cx="50%" cy="32%" r="45%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.75" />
              <stop offset="35%" stopColor="#78350F" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#08080A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="monolithFace" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2A2E39" />
              <stop offset="100%" stopColor="#111319" />
            </linearGradient>
          </defs>
          <circle cx="250" cy="230" r="160" fill="url(#posterSun)" />

          {/* Monumental Brutalist Geometric Monolith */}
          <polygon points="190,140 310,140 310,500 190,500" fill="url(#monolithFace)" stroke="#475569" strokeWidth="0.8" />
          <line x1="250" y1="140" x2="250" y2="500" stroke="#F59E0B" strokeWidth="1" strokeOpacity="0.8" />

          {/* Architectural Coordinate Grid */}
          <line x1="50" y1="230" x2="450" y2="230" stroke="#334155" strokeWidth="0.5" strokeDasharray="3 6" />

          {/* Poster Typographic Hierarchy Inspired by Swiss Cinema Posters */}
          <text x="250" y="80" textAnchor="middle" fill="#94A3B8" fontFamily="Inter, sans-serif" fontSize="9" letterSpacing="6" fontWeight="bold">
            A JAMES DAVE RETROSPECTIVE
          </text>
          <text x="250" y="550" textAnchor="middle" fill="#F8FAFC" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="800" letterSpacing="5">
            CHRONICLES
          </text>
          <text x="250" y="575" textAnchor="middle" fill="#94A3B8" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="300" letterSpacing="8">
            OF THE MONOLITH
          </text>
          <text x="250" y="630" textAnchor="middle" fill="#64748B" fontFamily="JetBrains Mono, monospace" fontSize="8" letterSpacing="3">
            BEST IN MOVIE POSTER • THEATRICAL COMMEMORATIVE PRINT
          </text>
        </svg>
      )}

      {/* 04: Pencil Drawing Graphite Study */}
      {visualType === "pencil-study" && (
        <svg viewBox="0 0 500 650" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title}>
          <rect width="500" height="650" fill="#0F1014" />
          <defs>
            <radialGradient id="graphiteGlow" cx="45%" cy="40%" r="50%">
              <stop offset="0%" stopColor="#4A4E5C" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0F1014" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="240" cy="260" r="140" fill="url(#graphiteGlow)" />
          {/* Subtle graphite hatching contours */}
          {Array.from({ length: 30 }).map((_, i) => (
            <path
              key={`gp-${i}`}
              d={`M 140 ${160 + i * 11} C 210 ${140 + i * 12}, 290 ${180 + i * 10}, 360 ${160 + i * 11}`}
              fill="none"
              stroke="#6B7280"
              strokeWidth="0.75"
              strokeOpacity={0.25 + (i % 3) * 0.15}
            />
          ))}
          <ellipse cx="250" cy="260" rx="90" ry="120" fill="none" stroke="#9CA3AF" strokeWidth="0.9" />
          <line x1="250" y1="140" x2="250" y2="380" stroke="#4B5563" strokeWidth="0.6" strokeDasharray="3 5" />
          <text x="250" y="580" textAnchor="middle" fill="#6B7280" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="4">
            GRAPHITE 2B-6B // TONAL FALLOFF
          </text>
        </svg>
      )}

      {/* 05: Semi-Realistic Anime Illustration */}
      {visualType === "anime-illustration" && (
        <svg viewBox="0 0 500 650" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title}>
          <rect width="500" height="650" fill="#0A0B10" />
          {/* Cyberpunk Shinjuku Rain Streaks */}
          {Array.from({ length: 28 }).map((_, i) => (
            <line
              key={`rain-${i}`}
              x1={40 + i * 16}
              y1={40}
              x2={20 + i * 16}
              y2={580}
              stroke="#38BDF8"
              strokeWidth="0.7"
              strokeOpacity={0.2 + (i % 4) * 0.1}
            />
          ))}
          {/* Anime Character Silhouette & Highlights */}
          <polygon points="210,180 290,180 320,380 180,380" fill="#131622" stroke="#60A5FA" strokeWidth="1" />
          <circle cx="250" cy="180" r="45" fill="#181D2E" stroke="#E2E8F0" strokeWidth="1" />
          <line x1="210" y1="210" x2="290" y2="210" stroke="#F43F5E" strokeWidth="1.5" />
          {/* Specular White Gel Highlights */}
          <circle cx="240" cy="175" r="3" fill="#FFFFFF" />
          <circle cx="260" cy="175" r="3" fill="#FFFFFF" />
          <text x="250" y="580" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="4">
            NEON RONIN // ALCOHOL MARKER &amp; INK
          </text>
        </svg>
      )}

      {/* 06: Digital Manipulation / Matte Painting */}
      {visualType === "photo-manipulation" && (
        <svg viewBox="0 0 650 450" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title}>
          <rect width="650" height="450" fill="#060910" />
          <defs>
            <radialGradient id="abyssLight" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.5" />
              <stop offset="60%" stopColor="#0F172A" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#060910" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="650" height="450" fill="url(#abyssLight)" />
          {/* Cathedral Arch silhouettes */}
          <path d="M 120 400 L 120 180 Q 200 100, 280 180 L 280 400 Z" fill="#0B1120" stroke="#0EA5E9" strokeWidth="0.8" />
          <path d="M 370 400 L 370 180 Q 450 100, 530 180 L 530 400 Z" fill="#0B1120" stroke="#0EA5E9" strokeWidth="0.8" />
          {/* God Rays */}
          <polygon points="200,0 260,0 340,450 180,450" fill="#38BDF8" fillOpacity="0.08" />
          <polygon points="400,0 460,0 540,450 380,450" fill="#38BDF8" fillOpacity="0.08" />
          <text x="325" y="420" textAnchor="middle" fill="#64748B" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="4">
            SUBMERGED CATHEDRAL // DIGITAL MATTE PAINTING
          </text>
        </svg>
      )}
    </div>
  );
}
