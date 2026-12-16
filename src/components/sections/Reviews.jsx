import React, { useState } from "react";
import { Star, Send, MessageSquareQuote, ArrowRight } from "lucide-react";
import { usePortfolioReviews } from "../../hooks/usePortfolioReviews";
import { REVIEW_TOPICS } from "../../services/portfolioReviewsService";
import { ReviewCard } from "../reviews/ReviewCard";
import { AllReviewsModal } from "../reviews/AllReviewsModal";

const MAX_PREVIEW_REVIEWS = 4;

export function Reviews() {
  const { reviews, addReview } = usePortfolioReviews();
  const [topic, setTopic] = useState(REVIEW_TOPICS[0]);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [allModalOpen, setAllModalOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSubmitted(false);

    if (!text.trim()) {
      setError("Please write your feedback or review before submitting.");
      return;
    }

    try {
      addReview({ topic, author, rating, text });
      setText("");
      setAuthor("");
      setRating(5);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      setError(err.message || "Could not submit review.");
    }
  };

  const previewReviews = reviews.slice(0, MAX_PREVIEW_REVIEWS);
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
      : null;

  return (
    <section id="reviews" className="py-12 md:py-16 border-t border-[#29292F] relative bg-[#0B0B0D]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mb-8 md:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F2F2F2] flex flex-wrap items-center gap-3">
              <span>Portfolio Reviews</span>
              {reviews.length > 0 && (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-normal text-[#F2F2F2] px-2.5 py-0.5 rounded-sm bg-[#111114] border border-[#29292F]">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{avgRating}</span>
                  <span className="text-[#65656D]">•</span>
                  <span className="text-[#92929A]">{reviews.length}</span>
                </span>
              )}
            </h2>
            <p className="text-xs sm:text-sm text-[#92929A] mt-1.5 max-w-2xl leading-relaxed">
              Feedback from visitors on my software projects, artworks, graphic design, and overall portfolio experience.
            </p>
          </div>

          {reviews.length > MAX_PREVIEW_REVIEWS && (
            <button
              type="button"
              onClick={() => setAllModalOpen(true)}
              className="accent-interactive inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#F2F2F2] pb-1 border-b border-[#29292F] transition-colors self-start sm:self-auto"
            >
              <span>VIEW ALL REVIEWS ({reviews.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Review Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-[#101013] border border-[#29292F] rounded-sm p-5 sm:p-6 shadow-bryl-card space-y-3.5 text-left"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[#29292F]">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#F2F2F2] flex items-center gap-1.5">
                <MessageSquareQuote className="w-3.5 h-3.5 text-[#92929A]" />
                <span>Leave a Review</span>
              </span>

              {/* Interactive Star Rating */}
              <div className="flex items-center gap-1" role="group" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5 focus-visible:outline-none transition-transform hover:scale-110"
                    aria-label={`Rate ${star} out of 5 stars`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-[#65656D]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs font-mono text-rose-400">{error}</p>}
            {submitted && (
              <p className="text-xs font-mono text-emerald-400">
                Thank you! Your review has been added.
              </p>
            )}

            <div>
              <label
                htmlFor="review-topic"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#92929A] mb-1"
              >
                Focus Area
              </label>
              <select
                id="review-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-sm bg-[#111114] border border-[#29292F] text-xs text-[#F2F2F2] focus-visible:outline-none"
              >
                {REVIEW_TOPICS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="review-author"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#92929A] mb-1"
              >
                Your Name (Optional)
              </label>
              <input
                id="review-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Visitor name or handle"
                maxLength={40}
                className="w-full px-3 py-2 rounded-sm bg-[#111114] border border-[#29292F] text-xs text-[#F2F2F2] placeholder:text-[#65656D] focus-visible:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="review-text"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#92929A] mb-1"
              >
                Review / Feedback
              </label>
              <textarea
                id="review-text"
                rows={3}
                required
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share your thoughts on my portfolio, projects, or artwork..."
                maxLength={500}
                className="w-full px-3 py-2 rounded-sm bg-[#111114] border border-[#29292F] text-xs text-[#F2F2F2] placeholder:text-[#65656D] focus-visible:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="accent-control w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm font-mono text-xs uppercase tracking-widest font-semibold transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Review</span>
            </button>
          </form>

          {/* Capped Preview Reviews Grid (max 4 on main page) */}
          <div className="lg:col-span-7">
            {reviews.length === 0 ? (
              <div className="bg-[#101013] border border-[#29292F] rounded-sm p-8 shadow-bryl-card text-center flex flex-col items-center justify-center min-h-[220px]">
                <MessageSquareQuote className="w-6 h-6 text-[#65656D] mb-2.5" />
                <p className="text-sm font-medium text-[#F2F2F2]">
                  No reviews yet
                </p>
                <p className="text-xs text-[#92929A] mt-1 max-w-sm">
                  Be the first visitor to share your feedback on the portfolio, projects, or artworks.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {previewReviews.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>

                {reviews.length > MAX_PREVIEW_REVIEWS && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setAllModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#111114] hover:bg-[#16161B] border border-[#29292F] hover:border-[#3D3D47] font-mono text-[11px] uppercase tracking-wider text-[#F2F2F2] transition-colors"
                    >
                      <span>View all {reviews.length} reviews</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#92929A]" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scalable All Reviews Modal */}
      <AllReviewsModal
        isOpen={allModalOpen}
        onClose={() => setAllModalOpen(false)}
        reviews={reviews}
      />
    </section>
  );
}
