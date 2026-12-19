import { useState, useEffect, useCallback, useRef } from "react";
import { artworkLikesService } from "../services/artworkLikesService";
import { getUserFriendlySupabaseError } from "../services/supabaseClient";

export function useArtworkLikes(artworkId, initialCount = 0) {
  const toggleLockRef = useRef(false);
  const [likes, setLikes] = useState(() =>
    artworkLikesService.getLikes(artworkId, initialCount)
  );
  const [hasLiked, setHasLiked] = useState(() =>
    artworkLikesService.hasUserLiked(artworkId)
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLikes(artworkLikesService.getLikes(artworkId, initialCount));
    setHasLiked(artworkLikesService.hasUserLiked(artworkId));
    setError("");

    if (!artworkId) {
      return undefined;
    }

    const controller = new AbortController();
    let isActive = true;

    artworkLikesService
      .fetchLikeState(artworkId, initialCount, { signal: controller.signal })
      .then((state) => {
        if (isActive) {
          setLikes(state.count);
          setHasLiked(state.hasLiked);
          setError("");
        }
      })
      .catch((fetchError) => {
        if (isActive && fetchError?.name !== "AbortError") {
          console.warn("Could not refresh artwork likes", fetchError);
        }
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [artworkId, initialCount]);

  const toggleLike = useCallback(async () => {
    if (toggleLockRef.current || !artworkId) {
      return;
    }

    const previousLiked = hasLiked;
    const previousLikes = likes;
    const optimisticLiked = !previousLiked;
    const optimisticCount = optimisticLiked ? previousLikes + 1 : Math.max(0, previousLikes - 1);

    setError("");
    setHasLiked(optimisticLiked);
    setLikes(optimisticCount);
    setIsUpdating(true);

    try {
      toggleLockRef.current = true;
      const result = await artworkLikesService.toggleLike(artworkId, previousLikes);
      setLikes(result.count);
      setHasLiked(result.hasLiked);
    } catch (toggleError) {
      console.warn("Could not update artwork like", toggleError);
      setHasLiked(previousLiked);
      setLikes(previousLikes);
      setError(
        getUserFriendlySupabaseError(toggleError, "Could not update like. Please try again.")
      );
    } finally {
      setIsUpdating(false);
      toggleLockRef.current = false;
    }
  }, [artworkId, hasLiked, likes]);

  return { likes, hasLiked, isUpdating, error, toggleLike };
}
