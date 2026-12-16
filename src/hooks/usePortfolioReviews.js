import { useState, useCallback } from "react";
import { portfolioReviewsService } from "../services/portfolioReviewsService";

export function usePortfolioReviews() {
  const [reviews, setReviews] = useState(() => portfolioReviewsService.getReviews());

  const addReview = useCallback((reviewData) => {
    const newReview = portfolioReviewsService.addReview(reviewData);
    setReviews((prev) => [newReview, ...prev]);
    return newReview;
  }, []);

  return { reviews, addReview };
}
