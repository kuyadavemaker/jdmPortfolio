import React, { useRef } from "react";
import { X, Sparkles, Layers, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ArtworkVisual } from "../artwork/ArtworkVisual";
import { useModalAccessibility } from "../../hooks/useModalAccessibility";

export function DesignShowcaseModal({ design, onClose }) {
  const closeBtnRef = useRef(null);
  const dialogRef = useRef(null);

  useModalAccessibility({
    isOpen: Boolean(design),
    onClose,
    dialogRef,
    initialFocusRef: closeBtnRef,
  });

  if (!design) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B0B0D]/90 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="design-title"
      >
        <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 w-full max-w-4xl max-h-[90vh] bg-[#101013] border border-[#29292F] rounded-sm shadow-2xl flex flex-col overflow-hidden text-left"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-[#29292F] bg-[#111114] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase text-[#F2F2F2]">
                {design.category}
              </span>
              <span className="font-mono text-[10px] text-[#92929A] px-2 py-0.5 rounded-sm bg-[#16161B] border border-[#29292F]">
                {design.award}
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="accent-interactive p-1.5 rounded-sm text-[#92929A] hover:bg-[#16161B] border border-transparent hover:border-[#29292F] transition-colors"
              aria-label="Close design modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
            <div className="aspect-[16/9] w-full rounded-sm bg-[#070709] border border-[#29292F] overflow-hidden flex items-center justify-center">
              <ArtworkVisual
                image={design.fullImage || design.thumbnail}
                visualType="movie-poster"
                title={design.title}
                imgClassName="object-contain"
              />
            </div>

            <div>
              <h3 id="design-title" className="text-2xl font-bold text-[#F2F2F2]">
                {design.title}
              </h3>
              <p className="mt-2 text-sm text-[#92929A] leading-relaxed">
                {design.description}
              </p>
            </div>

            {/* Creative Process */}
            <div className="p-4 rounded-sm bg-[#111114] border border-[#29292F]">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#92929A] block mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#92929A]" />
                <span>Creative Process &amp; Execution</span>
              </span>
              <p className="text-xs text-[#F2F2F2] leading-relaxed">
                {design.creativeProcess}
              </p>
            </div>

            {/* Techniques & Software */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#65656D] block mb-2">
                  Digital Design Techniques
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {design.techniques.map((t) => (
                    <span key={t} className="font-mono text-[10px] text-[#92929A] px-2 py-0.5 rounded-sm bg-[#16161B] border border-[#29292F]">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#65656D] block mb-2">
                  Creative Tools
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {design.software.map((s) => (
                    <span key={s} className="font-mono text-[10px] text-[#F2F2F2] px-2 py-0.5 rounded-sm bg-[#16161B] border border-[#29292F]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-3.5 border-t border-[#29292F] bg-[#111114] flex items-center justify-between text-xs font-mono text-[#65656D]">
            <span>Digital Art &amp; Design Piece</span>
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
