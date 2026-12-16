import { useState, useEffect, useCallback, useRef } from "react";
import { artworkLikesService } from "../services/artworkLikesService";

export function useArtworkLikes(artworkId, initialCount = 0) {
  const toggleLockRef = useRef(false);
  const [likes, setLikes] = useState(() =>
    artworkLikesService.getLikes(artworkId, initialCount)
  );
  const [hasLiked, setHasLiked] = useState(() =>
    artworkLikesService.hasUserLiked(artworkId)
  );

  useEffect(() => {
    setLikes(artworkLikesService.getLikes(artworkId, initialCount));
    setHasLiked(artworkLikesService.hasUserLiked(artworkId));
    if (!artworkId) return undefined;

    const controller = new AbortController();
    let isActive = true;

    artworkLikesService
      .fetchLikeState(artworkId, initialCount, { signal: controller.signal })
      .then((state) => {
        if (isActive) {
          setLikes(state.count);
          setHasLiked(state.hasLiked);
        }
      })
      .catch((error) => {
        if (error?.name !== "AbortError") {
          console.warn("Could not refresh artwork likes", error);
        }
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [artworkId, initialCount]);

  const toggleLike = useCallback(async () => {
    if (toggleLockRef.current || !artworkId) return;

    const optimisticLiked = !hasLiked;
    const optimisticCount = optimisticLiked ? likes + 1 : Math.max(0, likes - 1);
    setHasLiked(optimisticLiked);
    setLikes(optimisticCount);

    try {
      toggleLockRef.current = true;
      const result = await artworkLikesService.toggleLike(artworkId, likes, initialCount);
      setLikes(result.count);
      setHasLiked(result.hasLiked);
    } catch (error) {
      console.warn("Could not update artwork like", error);
      setHasLiked(hasLiked);
      setLikes(likes);
    } finally {
      toggleLockRef.current = false;
    }
  }, [artworkId, hasLiked, likes, initialCount]);

  return { likes, hasLiked, toggleLike };
}
