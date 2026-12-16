/**
 * Portfolio Reviews Service
 *
 * Manages visitor reviews & ratings for the entire portfolio with validation
 * and LocalStorage persistence. Ready for future Supabase integration.
 */

const REVIEWS_STORAGE_KEY = "jd_portfolio_reviews_v1";

export const REVIEW_TOPICS = [
  "Overall Portfolio",
  "Software Projects",
  "Artwork Gallery",
  "Graphic Design & Posters",
  "UI/UX & Typography"
];

export const portfolioReviewsService = {
  getReviews() {
    try {
      const stored = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read portfolio reviews from LocalStorage", e);
    }
    return [];
  },

  addReview({ topic, author, rating, text }) {
    const cleanAuthor = (author || "").trim().slice(0, 40) || "Anonymous Visitor";
    const cleanText = (text || "").trim().slice(0, 500);
    const cleanTopic = (topic || "Overall Portfolio").trim();
    const cleanRating = Math.min(5, Math.max(1, Number(rating) || 5));

    if (!cleanText) {
      throw new Error("Please write a review before submitting.");
    }

    const now = new Date();
    const formattedTimestamp = now.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });

    const newReview = {
      id: `rev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      topic: cleanTopic,
      author: cleanAuthor,
      rating: cleanRating,
      text: cleanText,
      timestamp: formattedTimestamp
    };

    try {
      const existing = this.getReviews();
      const updated = [newReview, ...existing];
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn("Could not save portfolio review to LocalStorage", e);
    }

    return newReview;
  }
};
