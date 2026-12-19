import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArtworkVisual } from "./ArtworkVisual";
import { ArtworkLikes } from "./ArtworkLikes";
import { ArtworkComments } from "./ArtworkComments";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Info,
  Sparkles,
  Layers,
  MessageCircleMore,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useArtworkComments } from "../../hooks/useArtworkComments";

const EMPTY_COMMENTS = [];

export function ArtworkDetail({
  artwork,
  onClose,
  onNext,
  onPrev,
  hasMultiple = true,
}) {
  const closeBtnRef = useRef(null);
  const detailsRef = useRef(null);
  const commentsTriggerRef = useRef(null);
  const wasCommentsOpenRef = useRef(false);
  const scrollLockRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const {
    comments,
    isLoading: isCommentsLoading,
    loadError: commentsLoadError,
    currentVisitorId,
    addComment,
    updateComment,
    deleteComment,
  } = useArtworkComments(
    artwork?.id ?? "",
    artwork?.initialComments ?? EMPTY_COMMENTS
  );

  useEffect(() => {
    if (artwork) {
      closeBtnRef.current?.focus();
    }
  }, [artwork?.id]);

  useEffect(() => {
    if (!isCommentsOpen && wasCommentsOpenRef.current) {
      commentsTriggerRef.current?.focus();
    }
    wasCommentsOpenRef.current = isCommentsOpen;
  }, [isCommentsOpen]);

  const openComments = (event) => {
    commentsTriggerRef.current = event.currentTarget;
    setIsCommentsOpen(true);
  };

  useLayoutEffect(() => {
    if (!artwork || scrollLockRef.current) {
      return undefined;
    }

    const htmlStyle = document.documentElement.style;
    const bodyStyle = document.body.style;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    scrollLockRef.current = {
      htmlOverflow: htmlStyle.overflow,
      htmlPaddingRight: htmlStyle.paddingRight,
      bodyOverflow: bodyStyle.overflow,
    };

    htmlStyle.overflow = "hidden";
    if (scrollbarWidth > 0) {
      htmlStyle.paddingRight = `${scrollbarWidth}px`;
    }
    bodyStyle.overflow = "hidden";

    return undefined;
  }, [Boolean(artwork)]);

  const releaseScrollLock = () => {
    const lock = scrollLockRef.current;
    if (!lock) {
      return;
    }

    document.documentElement.style.overflow = lock.htmlOverflow;
    document.documentElement.style.paddingRight = lock.htmlPaddingRight;
    document.body.style.overflow = lock.bodyOverflow;
    scrollLockRef.current = null;
  };

  useEffect(() => () => {
    releaseScrollLock();
  }, []);

  useEffect(() => {
    if (!artwork) {
      setIsFullscreen(false);
      return;
    }

    const handleKeyDown = (e) => {
      if (isCommentsOpen) {
        if (e.key === "Escape") {
          setIsCommentsOpen(false);
        }
        return;
      }

      if (e.key === "Escape") {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      } else if (e.key === "ArrowRight" && onNext) {
        onNext();
      } else if (e.key === "ArrowLeft" && onPrev) {
        onPrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [artwork, onClose, onNext, onPrev, isFullscreen, isCommentsOpen]);

  return (
    <AnimatePresence onExitComplete={releaseScrollLock}>
      {artwork && (
        <div
          key="artwork-detail"
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#0B0B0D]/95 overscroll-none"
          role="dialog"
          aria-modal={!isCommentsOpen}
          aria-hidden={isCommentsOpen}
          aria-labelledby={isCommentsOpen ? "artwork-comments-title" : "artwork-detail-title"}
        >
          {/* Backdrop click */}
          <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

          {/* Modal Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={prefersReducedMotion ? undefined : { willChange: "transform, opacity" }}
            className={`relative z-10 w-full ${
              isFullscreen ? "max-w-7xl h-[94svh]" : "max-w-6xl h-[92svh] lg:h-[88svh]"
            } bg-[#101013] border border-[#29292F] rounded-sm shadow-2xl overflow-hidden flex flex-col lg:flex-row text-left`}
          >
            {/* LEFT / TOP SIDE — ARTWORK IMAGE (Centered, uncropped, full visibility on mobile) */}
            <div
              className={`relative ${
                isFullscreen
                  ? "w-full h-full"
                  : "w-full h-[42svh] sm:h-[46svh] lg:h-full lg:w-3/5 flex-shrink-0"
              } bg-[#070709] border-b lg:border-b-0 lg:border-r border-[#29292F] flex items-center justify-center min-h-0 p-3 sm:p-6`}
            >
              {/* Mobile Quick Close Button */}
              {!isFullscreen && (
                <button
                  type="button"
                  onClick={onClose}
                  className="lg:hidden absolute top-3 right-3 z-20 p-1.5 rounded-sm bg-[#111114]/90 text-[#F2F2F2] border border-[#29292F] hover:border-[#3D3D47] transition-colors"
                  aria-label="Close artwork detail modal"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <div className="w-full h-full min-h-0 flex items-center justify-center">
                <ArtworkVisual
                  image={artwork.image}
                  visualType={artwork.visualType}
                  title={artwork.title}
                  imgClassName="object-contain max-h-full max-w-full"
                  className="w-full h-full rounded-sm border border-[#29292F]/60"
                />
              </div>

              {/* Navigation Overlay Controls */}
              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={onPrev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-sm bg-[#111114]/80 hover:bg-[#16161B] text-[#F2F2F2] border border-[#29292F] transition-colors"
                    aria-label="Previous artwork (Left arrow key)"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-sm bg-[#111114]/80 hover:bg-[#16161B] text-[#F2F2F2] border border-[#29292F] transition-colors"
                    aria-label="Next artwork (Right arrow key)"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Fullscreen Toggle Button */}
              <button
                type="button"
                onClick={() => {
                  setIsFullscreen((current) => !current);
                  setIsCommentsOpen(false);
                }}
                className="accent-interactive absolute bottom-3 right-3 p-2 rounded-sm bg-[#111114]/80 hover:bg-[#16161B] text-[#92929A] border border-[#29292F] transition-colors"
                aria-label={isFullscreen ? "Exit fullscreen view" : "Enter fullscreen view"}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>

            {/* RIGHT / BOTTOM SIDE — INDEPENDENTLY SCROLLABLE ARTWORK DOSSIER */}
            {!isFullscreen && (
              <div
                id="artwork-details-panel"
                ref={detailsRef}
                className="w-full lg:w-2/5 flex-1 min-h-0 p-5 sm:p-7 flex flex-col justify-between overflow-y-auto overscroll-contain bg-[#101013] space-y-6"
              >
                <div>
                  {/* Header Bar */}
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#29292F]">
                    <div>
                      <span className="font-mono text-xs uppercase tracking-widest text-[#92929A]">
                        {artwork.category}
                      </span>
                      <h3 id="artwork-detail-title" className="text-2xl font-bold text-[#F2F2F2] mt-1">
                        {artwork.title}
                      </h3>
                    </div>

                    <button
                      ref={closeBtnRef}
                      type="button"
                      onClick={onClose}
                      className="accent-interactive p-1.5 rounded-sm text-[#92929A] hover:bg-[#16161B] border border-transparent hover:border-[#29292F] transition-colors focus-visible:outline-none"
                      aria-label="Close artwork detail modal (Press Escape)"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Heart / Like Interaction Callout */}
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <ArtworkLikes artworkId={artwork.id} initialLikes={artwork.initialLikes} />
                      <button
                        type="button"
                        onClick={openComments}
                        className="accent-interactive inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border border-[#29292F] bg-[#111114] text-[#92929A] hover:border-[#3D3D47] font-mono text-xs transition-colors focus-visible:outline-none"
                        aria-label={`View all ${comments.length} comments`}
                        aria-expanded={isCommentsOpen}
                        aria-controls="artwork-comments-dialog"
                      >
                        <MessageCircleMore className="w-4 h-4" />
                        <span>{comments.length}</span>
                      </button>
                    </div>
                    <span className="font-mono text-xs text-[#92929A]">{artwork.date}</span>
                  </div>

                  {/* Description */}
                  <div className="mt-5 space-y-1.5">
                    <h4 className="font-mono text-[10px] uppercase tracking-widest text-[#92929A] flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-[#92929A]" />
                      <span>Curatorial Description</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-[#F2F2F2] leading-relaxed">
                      {artwork.description}
                    </p>
                  </div>

                  {/* Medium & Inspiration Metadata */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 font-mono text-xs text-[#92929A]">
                    <div className="space-y-1">
                      <span className="flex items-center gap-1.5 text-[#65656D]">
                        <Layers className="w-3.5 h-3.5" />
                        <span>Medium &amp; Materials</span>
                      </span>
                      <p className="text-[#F2F2F2] leading-relaxed">
                        {artwork.medium.join(", ")}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="flex items-center gap-1.5 text-[#65656D]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Inspiration</span>
                      </span>
                      <p className="text-[#F2F2F2] leading-relaxed">
                        {artwork.inspiration}
                      </p>
                    </div>
                  </div>

                  {/* Artistic Techniques */}
                  <div className="mt-4">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#65656D] block mb-2">
                      Artistic Techniques
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {artwork.techniques.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-[10px] text-[#92929A] px-2 py-0.5 rounded-sm bg-[#111114]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Latest visitor comment */}
                  <section className="mt-5" aria-labelledby="visitor-comment-heading">
                    <h4
                      id="visitor-comment-heading"
                      className="font-mono text-[10px] uppercase tracking-widest text-[#92929A] mb-2"
                    >
                      Visitor Comment
                    </h4>
                    {comments.length > 0 ? (
                      <div className="text-xs leading-relaxed">
                        <p className="font-mono text-[#F2F2F2] mb-0.5">
                          {comments[0].author || "Guest"}
                        </p>
                        <p className="text-[#92929A] break-words">{comments[0].text}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#65656D] italic">
                        No comments yet. Share your thoughts on this artwork.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={openComments}
                      className="accent-link mt-2 font-mono text-[10px] uppercase tracking-wider transition-colors focus-visible:outline-none"
                      aria-expanded={isCommentsOpen}
                      aria-controls="artwork-comments-dialog"
                    >
                      View All Comments
                    </button>
                  </section>
                </div>

                {/* Modal Footer Controls */}
                <div className="pt-4 border-t border-[#29292F] flex items-center justify-between text-xs font-mono text-[#65656D]">
                  <span>Use Arrow keys to cycle exhibits</span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-1 rounded-sm bg-[#16161B] hover:bg-[#1C1C22] text-[#F2F2F2] border border-[#29292F] uppercase text-[11px] tracking-wider transition-colors"
                  >
                    Close Exhibit
                  </button>
                </div>
              </div>
            )}

            <ArtworkComments
              artworkTitle={artwork.title}
              artworkId={artwork.id}
              comments={comments}
              isLoading={isCommentsLoading}
              loadError={commentsLoadError}
              currentVisitorId={currentVisitorId}
              addComment={addComment}
              updateComment={updateComment}
              deleteComment={deleteComment}
              anchorRef={detailsRef}
              isOpen={isCommentsOpen}
              onCloseComments={() => setIsCommentsOpen(false)}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
