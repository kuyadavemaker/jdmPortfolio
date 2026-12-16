import { useState, useEffect, useCallback } from "react";
import { artworkCommentsService } from "../services/artworkCommentsService";

export function useArtworkComments(artworkId, initialComments = []) {
  const [comments, setComments] = useState(() =>
    artworkCommentsService.getComments(artworkId, initialComments)
  );
  const [isLoading, setIsLoading] = useState(false);
  const currentVisitorId = artworkCommentsService.getCurrentVisitorId();

  useEffect(() => {
    setComments(artworkCommentsService.getComments(artworkId, initialComments));
    if (!artworkId) return undefined;

    const controller = new AbortController();
    let isActive = true;
    setIsLoading(true);

    artworkCommentsService
      .fetchComments(artworkId, initialComments, { signal: controller.signal })
      .then((fetched) => {
        if (isActive) {
          setComments(fetched);
        }
      })
      .catch((error) => {
        if (error?.name !== "AbortError") {
          console.warn("Could not refresh comments", error);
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
    currentVisitorId,
    addComment,
    updateComment,
    deleteComment,
  };
}
