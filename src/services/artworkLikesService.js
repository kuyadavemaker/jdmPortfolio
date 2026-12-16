/**
 * Artwork Likes Service
 *
 * Handles reading and writing likes to LocalStorage with Supabase RPC persistence
 * for `artwork_likes` and `artwork_like_voters`.
 */

import { isSupabaseConfigured, supabaseRequest } from "./supabaseClient";
import { artworkCommentsService } from "./artworkCommentsService";

const LIKES_STORAGE_KEY = "jd_artwork_likes_v1";
const USER_LIKED_STORAGE_KEY = "jd_user_liked_artworks_v1";

function writeLocalLikeState(artworkId, count, hasLiked) {
  try {
    const countsRaw = localStorage.getItem(LIKES_STORAGE_KEY);
    const counts = countsRaw ? JSON.parse(countsRaw) : {};
    counts[artworkId] = count;
    localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(counts));

    const userRaw = localStorage.getItem(USER_LIKED_STORAGE_KEY);
    const userState = userRaw ? JSON.parse(userRaw) : {};
    userState[artworkId] = Boolean(hasLiked);
    localStorage.setItem(USER_LIKED_STORAGE_KEY, JSON.stringify(userState));
  } catch (e) {
    console.warn("Could not write likes to LocalStorage", e);
  }
}

export const artworkLikesService = {
  /**
   * Synchronously get cached like count for an artwork.
   */
  getLikes(artworkId, fallbackCount = 0) {
    try {
      const stored = localStorage.getItem(LIKES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed[artworkId] === "number") {
          return parsed[artworkId];
        }
      }
    } catch (e) {
      console.warn("Could not read likes from LocalStorage", e);
    }
    return fallbackCount;
  },

  /**
   * Synchronously check if current visitor has liked this artwork.
   */
  hasUserLiked(artworkId) {
    try {
      const stored = localStorage.getItem(USER_LIKED_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return Boolean(parsed[artworkId]);
      }
    } catch (e) {
      console.warn("Could not read user likes from LocalStorage", e);
    }
    return false;
  },

  /**
   * Fetch shared like count and visitor status from Supabase when configured.
   */
  async fetchLikeState(artworkId, fallbackCount = 0, { signal } = {}) {
    if (!artworkId) {
      return { count: fallbackCount, hasLiked: false };
    }

    if (!isSupabaseConfigured) {
      return {
        count: this.getLikes(artworkId, fallbackCount),
        hasLiked: this.hasUserLiked(artworkId),
      };
    }

    const visitorId = artworkCommentsService.getCurrentVisitorId();
    const rows = await supabaseRequest("rpc/get_artwork_like_state", {
      method: "POST",
      signal,
      body: {
        p_artwork_id: artworkId,
        p_visitor_id: visitorId,
        p_initial_likes: fallbackCount,
      },
    });

    const row = Array.isArray(rows) ? rows[0] : rows;
    if (!row || typeof row.like_count !== "number") {
      return {
        count: this.getLikes(artworkId, fallbackCount),
        hasLiked: this.hasUserLiked(artworkId),
      };
    }

    writeLocalLikeState(artworkId, row.like_count, Boolean(row.has_liked));

    return {
      count: row.like_count,
      hasLiked: Boolean(row.has_liked),
    };
  },

  /**
   * Toggle like state for the artwork.
   * Returns { count: number, hasLiked: boolean }.
   */
  async toggleLike(artworkId, currentLikes, fallbackCount = 0) {
    if (isSupabaseConfigured) {
      const visitorId = artworkCommentsService.getCurrentVisitorId();
      const rows = await supabaseRequest("rpc/toggle_artwork_like", {
        method: "POST",
        body: {
          p_artwork_id: artworkId,
          p_visitor_id: visitorId,
          p_initial_likes: fallbackCount,
        },
      });
      const row = Array.isArray(rows) ? rows[0] : rows;
      if (row && typeof row.like_count === "number") {
        writeLocalLikeState(artworkId, row.like_count, Boolean(row.has_liked));
        return {
          count: row.like_count,
          hasLiked: Boolean(row.has_liked),
        };
      }
    }

    const isLiked = this.hasUserLiked(artworkId);
    const newLikedState = !isLiked;
    const newCount = newLikedState ? currentLikes + 1 : Math.max(0, currentLikes - 1);

    writeLocalLikeState(artworkId, newCount, newLikedState);

    return {
      count: newCount,
      hasLiked: newLikedState,
    };
  },
};
