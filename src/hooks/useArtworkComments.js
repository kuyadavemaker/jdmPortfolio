import { useState, useEffect, useCallback } from "react";
import { artworkCommentsService } from "../services/artworkCommentsService";
import { getUserFriendlySupabaseError, isSupabaseConfigured } from "../services/supabaseClient";

export function useArtworkComments(artworkId, initialComments = []) {
  const [comments, setComments] = useState(() =>
    isSupabaseConfigured
      ? initialComments
      : artworkCommentsService.getComments(artworkId, initialComments)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const currentVisitorId = artworkCommentsService.getCurrentVisitorId();

  useEffect(() => {
    setComments(
      isSupabaseConfigured
        ? initialComments
        : artworkCommentsService.getComments(artworkId, initialComments)
    );
    setLoadError("");

    if (!artworkId) {
      return undefined;
    }

    const controller = new AbortController();
    let isActive = true;
    setIsLoading(true);

    artworkCommentsService
      .fetchComments(artworkId, initialComments, { signal: controller.signal })
      .then((fetched) => {
        if (isActive) {
          setComments(fetched);
          setLoadError("");
        }
      })
      .catch((error) => {
        if (isActive && error?.name !== "AbortError") {
          console.warn("Could not refresh comments", error);
          setLoadError(
            getUserFriendlySupabaseError(
              error,
              "Comments are temporarily unavailable. Please try again shortly."
            )
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [artworkId, initialComments]);

  const addComment = useCallback(
    async (author, text) => {
      const newComment = await artworkCommentsService.addComment(artworkId, { author, text });
      setComments((prev) => [newComment, ...prev.filter((c) => c.id !== newComment.id)]);
      setLoadError("");
      return newComment;
    },
    [artworkId]
  );

  const updateComment = useCallback(
    async (commentId, text, expectedUpdatedAt) => {
      const updated = await artworkCommentsService.updateComment(artworkId, commentId, {
        text,
        expectedUpdatedAt,
      });
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      return updated;
    },
    [artworkId]
  );

  const deleteComment = useCallback(
    async (commentId) => {
      await artworkCommentsService.deleteComment(artworkId, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      return true;
    },
    [artworkId]
  );

  return {
    comments,
    isLoading,
    loadError,
    currentVisitorId,
    addComment,
    updateComment,
    deleteComment,
  };
}
