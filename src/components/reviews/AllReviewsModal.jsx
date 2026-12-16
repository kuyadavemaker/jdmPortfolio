import React, { useState, useEffect, useRef, useMemo } from "react";
import { X, Star, ArrowDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ReviewCard } from "./ReviewCard";
import { REVIEW_TOPICS } from "../../services/portfolioReviewsService";

const BATCH_SIZE = 8;

export function AllReviewsModal({ isOpen, onClose, reviews = [] }) {
  const closeBtnRef = useRef(null);
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [sortBy, setSortBy] = useState("newest"); // "newest" | "highest"
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  useEffect(() => {
    if (!isOpen) return;

    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isOpen, onClose]);

  const filteredAndSorted = useMemo(() => {
    const base =
      selectedTopic === "All"
        ? reviews
        : reviews.filter((r) => r.topic === selectedTopic);

    if (sortBy === "highest") {
      return [...base].sort((a, b) => b.rating - a.rating);
    }
    return base;
  }, [reviews, selectedTopic, sortBy]);

  const visibleReviews = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
      : "0.0";

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#0B0B0D]/95 backdrop-blur-md overscroll-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="all-reviews-title"
      >
        <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 w-full max-w-5xl h-[90dvh] lg:h-[85vh] bg-[#101013] border border-[#29292F] rounded-sm shadow-2xl flex flex-col overflow-hidden text-left"
        >
          {/* Header */}
          <div className="px-5 sm:px-6 py-4 border-b border-[#29292F] bg-[#111114] flex items-center justify-between gap-4 flex-shrink-0">
            <div className="flex flex-wrap items-center gap-3">
              <h3 id="all-reviews-title" className="text-lg sm:text-xl font-bold text-[#F2F2F2]">
                All Portfolio Reviews
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-[#16161B] border border-[#29292F] font-mono text-[11px] text-[#F2F2F2]">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>{avgRating}</span>
                <span className="text-[#65656D]">•</span>
                <span className="text-[#92929A]">{reviews.length} total</span>
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="accent-interactive p-1.5 rounded-sm text-[#92929A] hover:bg-[#16161B] border border-transparent hover:border-[#29292F] transition-colors focus-visible:outline-none"
              aria-label="Close reviews modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filter & Sort Bar */}
          <div className="px-5 sm:px-6 py-3 border-b border-[#29292F] bg-[#0B0B0D]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {["All", ...REVIEW_TOPICS].map((topic) => {
                const isActive = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setSelectedTopic(topic);
                      setVisibleCount(BATCH_SIZE);
                    }}
                    className={`px-2.5 py-1 rounded-sm font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-colors ${
                      isActive
                        ? "accent-selected"
                        : "accent-interactive bg-[#111114] text-[#92929A] border border-[#29292F]"
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase flex-shrink-0">
              <span className="text-[#65656D]">Sort:</span>
              <button
                type="button"
                onClick={() => setSortBy("newest")}
                className={`px-2 py-1 rounded-sm border ${
                  sortBy === "newest"
                    ? "accent-selected"
                    : "accent-interactive bg-transparent text-[#92929A] border-transparent"
                }`}
              >
                Newest
              </button>
              <button
                type="button"
                onClick={() => setSortBy("highest")}
                className={`px-2 py-1 rounded-sm border ${
                  sortBy === "highest"
                    ? "accent-selected"
                    : "accent-interactive bg-transparent text-[#92929A] border-transparent"
                }`}
              >
                Top Rated
              </button>
            </div>
          </div>

          {/* Scrollable Reviews List */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6">
            {visibleReviews.length === 0 ? (
              <div className="py-12 text-center font-mono text-xs text-[#65656D]">
                No reviews found for this category.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visibleReviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            )}

            {hasMore && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + BATCH_SIZE)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#111114] hover:bg-[#16161B] border border-[#29292F] hover:border-[#3D3D47] font-mono text-xs uppercase tracking-wider text-[#F2F2F2] transition-colors"
                >
                  <span>Load More ({filteredAndSorted.length - visibleCount} remaining)</span>
                  <ArrowDown className="w-3.5 h-3.5 text-[#92929A]" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
