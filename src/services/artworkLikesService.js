/**
 * Artwork Likes Service
 *
 * Handles reading and writing likes via Supabase RPCs when configured,
 * with LocalStorage used only for non-configured local development.
 */

import { isSupabaseConfigured, supabaseRequest } from "./supabaseClient";
import { visitorIdentityService } from "./visitorIdentityService";

const LIKES_STORAGE_KEY = "jd_artwork_likes_v1";
const USER_LIKED_STORAGE_KEY = "jd_user_liked_artworks_v1";
const ARTWORK_ID_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;

function assertValidArtworkId(artworkId) {
  const cleanId = typeof artworkId === "string" ? artworkId.trim() : "";
  if (!cleanId || !ARTWORK_ID_PATTERN.test(cleanId)) {
    throw new Error("Invalid artwork identifier.");
  }
  return cleanId;
}

function readLocalLikeState(artworkId, fallbackCount = 0) {
  let count = fallbackCount;
  let hasLiked = false;

  try {
    const countsRaw = localStorage.getItem(LIKES_STORAGE_KEY);
    if (countsRaw) {
      const parsed = JSON.parse(countsRaw);
      if (parsed && typeof parsed[artworkId] === "number" && Number.isFinite(parsed[artworkId])) {
        count = Math.max(0, parsed[artworkId]);
      }
    }
  } catch (e) {
    console.warn("Could not read likes from LocalStorage", e);
  }

  try {
    const userRaw = localStorage.getItem(USER_LIKED_STORAGE_KEY);
    if (userRaw) {
      const parsed = JSON.parse(userRaw);
      hasLiked = Boolean(parsed?.[artworkId]);
    }
  } catch (e) {
    console.warn("Could not read user likes from LocalStorage", e);
  }

  return { count, hasLiked };
}

function writeLocalLikeState(artworkId, count, hasLiked) {
  try {
    const countsRaw = localStorage.getItem(LIKES_STORAGE_KEY);
    const parsedCounts = countsRaw ? JSON.parse(countsRaw) : {};
    const counts = parsedCounts && typeof parsedCounts === "object" ? parsedCounts : {};
    counts[artworkId] = count;
    localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(counts));

    const userRaw = localStorage.getItem(USER_LIKED_STORAGE_KEY);
    const parsedUser = userRaw ? JSON.parse(userRaw) : {};
    const userState = parsedUser && typeof parsedUser === "object" ? parsedUser : {};
    userState[artworkId] = Boolean(hasLiked);
    localStorage.setItem(USER_LIKED_STORAGE_KEY, JSON.stringify(userState));
  } catch (e) {
    console.warn("Could not write likes to LocalStorage", e);
  }
}

function parseLikeRpcResponse(rows, contextLabel) {
  const row = Array.isArray(rows) ? rows[0] : rows;
  if (
    !row ||
    typeof row.like_count !== "number" ||
    !Number.isInteger(row.like_count) ||
    row.like_count < 0 ||
    typeof row.has_liked !== "boolean"
  ) {
    throw new Error(`Supabase returned an invalid like ${contextLabel} response.`);
  }

  return {
    count: row.like_count,
    hasLiked: row.has_liked,
  };
}

export const artworkLikesService = {
  /**
   * Synchronously get cached/local like count for an artwork.
   */
  getLikes(artworkId, fallbackCount = 0) {
    if (!artworkId || isSupabaseConfigured) {
      return fallbackCount;
    }
    return readLocalLikeState(artworkId, fallbackCount).count;
  },

  /**
   * Synchronously check if current visitor has liked this artwork (local mode only).
   */
  hasUserLiked(artworkId) {
    if (!artworkId || isSupabaseConfigured) {
      return false;
    }
    return readLocalLikeState(artworkId).hasLiked;
  },

  /**
   * Fetch shared like count and visitor status from Supabase when configured.
   */
  async fetchLikeState(artworkId, fallbackCount = 0, { signal } = {}) {
    if (!artworkId) {
      return { count: fallbackCount, hasLiked: false };
    }

    if (!isSupabaseConfigured) {
      return readLocalLikeState(artworkId, fallbackCount);
    }

    const validArtworkId = assertValidArtworkId(artworkId);
    const visitorId = visitorIdentityService.getCurrentVisitorId();
    const rows = await supabaseRequest("rpc/get_artwork_like_state", {
      method: "POST",
      signal,
      body: {
        p_artwork_id: validArtworkId,
        p_visitor_id: visitorId,
      },
    });

    return parseLikeRpcResponse(rows, "state");
  },

  /**
   * Toggle like state for the artwork atomically on Supabase when configured.
   * Returns { count: number, hasLiked: boolean }.
   */
  async toggleLike(artworkId, currentLikes) {
    const validArtworkId = assertValidArtworkId(artworkId);

    if (isSupabaseConfigured) {
      const visitorId = visitorIdentityService.getCurrentVisitorId();
      const rows = await supabaseRequest("rpc/toggle_artwork_like", {
        method: "POST",
        body: {
          p_artwork_id: validArtworkId,
          p_visitor_id: visitorId,
        },
      });
      return parseLikeRpcResponse(rows, "toggle");
    }

    const isLiked = this.hasUserLiked(validArtworkId);
    const newLikedState = !isLiked;
    const baseLikes = typeof currentLikes === "number" && Number.isFinite(currentLikes)
      ? Math.max(0, currentLikes)
      : 0;
    const newCount = newLikedState ? baseLikes + 1 : Math.max(0, baseLikes - 1);

    writeLocalLikeState(validArtworkId, newCount, newLikedState);

    return {
      count: newCount,
      hasLiked: newLikedState,
    };
  },
};
