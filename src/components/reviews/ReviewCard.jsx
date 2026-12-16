import React, { useState } from "react";
import { Star, User } from "lucide-react";

export function ReviewCard({ review }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = (review.text || "").length > 150;

  return (
    <div className="bg-[#101013] border border-[#29292F] rounded-sm p-4 sm:p-5 shadow-bryl-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#29292F]/80">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#92929A] truncate">
            {review.topic}
          </span>
          <div
            className="flex items-center gap-0.5 flex-shrink-0"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3 h-3 ${
                  star <= review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-[#29292F]"
                }`}
              />
            ))}
          </div>
        </div>

        <p
          className={`text-xs text-[#F2F2F2] leading-relaxed break-words ${
            !expanded && isLong ? "line-clamp-4" : ""
          }`}
        >
          “{review.text}”
        </p>

        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="accent-link mt-1.5 font-mono text-[10px] uppercase tracking-wider text-[#92929A] transition-colors"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-[#29292F]/60 flex items-center justify-between font-mono text-[10px] text-[#65656D]">
        <span className="flex items-center gap-1.5 text-[#92929A] truncate">
          <User className="w-3 h-3" />
          <span>{review.author}</span>
        </span>
        <span>{review.timestamp}</span>
      </div>
    </div>
  );
}
