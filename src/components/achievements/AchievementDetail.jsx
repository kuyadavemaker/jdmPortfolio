import React, { useRef } from "react";
import { X, Trophy, Award, Calendar, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ArtworkVisual } from "../artwork/ArtworkVisual";
import { useModalAccessibility } from "../../hooks/useModalAccessibility";

export function AchievementDetail({ achievement, onClose, onExploreArtwork }) {
  const closeBtnRef = useRef(null);
  const dialogRef = useRef(null);

  useModalAccessibility({
    isOpen: Boolean(achievement),
    onClose,
    dialogRef,
    initialFocusRef: closeBtnRef,
  });

  if (!achievement) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B0B0D]/90 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievement-title"
      >
        <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-[#101013] border border-[#29292F] rounded-sm shadow-2xl flex flex-col overflow-hidden text-left"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-[#29292F] bg-[#111114] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="font-mono text-xs uppercase text-[#F2F2F2]">
                {achievement.awardBadge}
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="accent-interactive p-1.5 rounded-sm text-[#92929A] hover:bg-[#16161B] border border-transparent hover:border-[#29292F] transition-colors"
              aria-label="Close achievement modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
            {/* Visual Frame */}
            <div className="aspect-[16/10] w-full rounded-sm bg-[#070709] border border-[#29292F] overflow-hidden flex items-center justify-center p-2 sm:p-3">
              <ArtworkVisual
                image={achievement.image}
                visualType="movie-poster"
                title={achievement.title}
                imgClassName="object-contain"
              />
            </div>

            <div>
              <span className="font-mono text-xs text-[#92929A] uppercase tracking-widest block mb-1">
                {achievement.category} • {achievement.year}
              </span>
              <h3 id="achievement-title" className="text-2xl sm:text-3xl font-bold text-[#F2F2F2]">
                {achievement.title}
              </h3>
              {achievement.organization && (
                <p className="font-mono text-xs text-[#92929A] mt-1">
                  Awarding Organization: {achievement.organization}
                </p>
              )}
            </div>

            <div className="p-4 rounded-sm bg-[#111114] border border-[#29292F]">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#92929A] block mb-1.5">
                Official Citation
              </span>
              <p className="text-xs sm:text-sm text-[#F2F2F2] leading-relaxed">
                {achievement.description}
              </p>
            </div>

            {/* Highlights */}
            {achievement.highlights && (
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#65656D] block mb-2">
                  Achievement Merits
                </span>
                <ul className="space-y-2">
                  {achievement.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#92929A] leading-relaxed">
                      <span className="text-[#F2F2F2] font-mono">•</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="px-6 py-3.5 border-t border-[#29292F] bg-[#111114] flex items-center justify-between text-xs font-mono text-[#65656D]">
            <span>Verified Personal Recognition</span>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded-sm bg-[#16161B] text-[#F2F2F2] border border-[#29292F] uppercase text-[11px]"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
