import React from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useArtworkLikes } from "../../hooks/useArtworkLikes";

export function ArtworkLikes({ artworkId, initialLikes = 0 }) {
  const { likes, hasLiked, toggleLike } = useArtworkLikes(artworkId, initialLikes);

  return (
    <button
      type="button"
      onClick={toggleLike}
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-sm border font-mono text-xs transition-all duration-200 focus-visible:outline-none ${
        hasLiked
          ? "accent-interactive bg-[#111114] border-[#29292F] text-[#92929A]"
          : "accent-interactive bg-[#111114] border-[#29292F] hover:border-[#3D3D47] text-[#92929A]"
      }`}
      aria-label={hasLiked ? "Unlike artwork" : "Like artwork"}
      title={hasLiked ? "You liked this artwork" : "Give this artwork a heart"}
    >
      <motion.div
        animate={hasLiked ? { scale: [1, 1.35, 1] } : { scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Heart
          className={`w-4 h-4 transition-colors ${
            hasLiked
              ? "artwork-like-icon artwork-like-icon--active fill-current"
              : "artwork-like-icon artwork-like-icon--inactive"
          }`}
        />
      </motion.div>
      <span className="font-semibold">{likes}</span>
      <span className="text-[10px] text-[#65656D] uppercase">
        {likes === 1 ? "Appreciation" : "Appreciations"}
      </span>
    </button>
  );
}
