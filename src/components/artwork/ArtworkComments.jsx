import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Send,
  User,
  X,
  ChevronDown,
  Pencil,
  Trash2,
  Check,
} from "lucide-react";
import { artworkCommentsService } from "../../services/artworkCommentsService";
import { getUserFriendlySupabaseError } from "../../services/supabaseClient";

const INITIAL_VISIBLE = 10;
const LOAD_STEP = 10;
const MOBILE_SHEET_RATIO = 0.65;
const MAX_MESSAGE_HEIGHT = 112;

function getSafeAreaInsets() {
  const probe = document.createElement("div");
  probe.style.cssText = [
    "position:fixed",
    "visibility:hidden",
    "pointer-events:none",
    "padding-top:env(safe-area-inset-top,0px)",
    "padding-bottom:env(safe-area-inset-bottom,0px)",
  ].join(";");
  document.body.appendChild(probe);

  const styles = window.getComputedStyle(probe);
  const insets = {
    top: Number.parseFloat(styles.paddingTop) || 0,
    bottom: Number.parseFloat(styles.paddingBottom) || 0,
  };

  probe.remove();
  return insets;
}

export function ArtworkComments({
  artworkTitle,
  artworkId,
  comments,
  isLoading = false,
  loadError = "",
  currentVisitorId,
  addComment,
  updateComment,
  deleteComment,
  anchorRef,
  isOpen,
  onCloseComments,
}) {
  const closeBtnRef = useRef(null);
  const dialogRef = useRef(null);
  const listRef = useRef(null);
  const messageRef = useRef(null);
  const editTextareaRef = useRef(null);
  const scrollToLatestRef = useRef(false);
  const submitLockRef = useRef(false);
  const editLockRef = useRef(false);
  const deleteLockRef = useRef(false);
  const hydratedDraftArtworkRef = useRef("");

  const [author, setAuthor] = useState("");
  const [showNameField, setShowNameField] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [bounds, setBounds] = useState(null);

  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editError, setEditError] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const draft = artworkCommentsService.getCommentDraft(artworkId);
    hydratedDraftArtworkRef.current = artworkId;
    setVisibleCount(INITIAL_VISIBLE);
    setAuthor(draft.author);
    setShowNameField(draft.showNameField);
    setText(draft.text);
    setError("");
    setEditingCommentId(null);
    setEditText("");
    setEditError("");
    setConfirmDeleteId(null);
    setDeletingCommentId(null);
    setActionError("");
  }, [artworkId]);

  useEffect(() => {
    if (!artworkId || hydratedDraftArtworkRef.current !== artworkId) {
      return;
    }

    artworkCommentsService.saveCommentDraft(artworkId, { author, text, showNameField });
  }, [artworkId, author, text, showNameField]);

  useEffect(() => {
    if (editingCommentId) {
      editTextareaRef.current?.focus();
    }
  }, [editingCommentId]);

  useLayoutEffect(() => {
    if (!scrollToLatestRef.current) {
      return;
    }

    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
    scrollToLatestRef.current = false;
  }, [comments.length]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const message = messageRef.current;
    if (!message) {
      return;
    }

    message.style.height = "auto";
    message.style.height = `${Math.min(message.scrollHeight, MAX_MESSAGE_HEIGHT)}px`;
    message.style.overflowY =
      message.scrollHeight > MAX_MESSAGE_HEIGHT ? "auto" : "hidden";
  }, [text, isOpen]);

  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen || !anchorRef.current) {
      setBounds(null);
      return undefined;
    }

    const anchor = anchorRef.current;
    const visualViewport = window.visualViewport;

    const updateBounds = () => {
      const rect = anchor.getBoundingClientRect();
      const viewportTop = visualViewport?.offsetTop ?? 0;
      const viewportHeight = visualViewport?.height ?? window.innerHeight;
      const viewportBottom = viewportTop + viewportHeight;
      const isMobile = window.matchMedia("(max-width: 1023px)").matches;

      if (!isMobile) {
        setBounds({
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          isMobile: false,
        });
        return;
      }

      const safeArea = getSafeAreaInsets();
      const safeTop = viewportTop + safeArea.top;
      const safeBottom = viewportBottom - safeArea.bottom;
      const availableHeight = Math.max(0, safeBottom - safeTop);
      const desiredHeight = Math.min(
        availableHeight * MOBILE_SHEET_RATIO,
        Math.max(0, availableHeight - 16)
      );
      const top = Math.max(safeTop, safeBottom - desiredHeight - 8);
      const height = Math.min(desiredHeight, Math.max(0, safeBottom - top));

      setBounds({
        left: rect.left,
        top,
        width: rect.width,
        height,
        isMobile: true,
        backdropTop: viewportTop,
        backdropHeight: Math.max(0, top - viewportTop),
      });
    };

    updateBounds();
    window.addEventListener("resize", updateBounds);
    visualViewport?.addEventListener("resize", updateBounds);
    visualViewport?.addEventListener("scroll", updateBounds);

    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateBounds);
    resizeObserver?.observe(anchor);

    return () => {
      window.removeEventListener("resize", updateBounds);
      visualViewport?.removeEventListener("resize", updateBounds);
      visualViewport?.removeEventListener("scroll", updateBounds);
      resizeObserver?.disconnect();
    };
  }, [anchorRef, isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (submitLockRef.current || !text.trim()) {
      return;
    }

    try {
      submitLockRef.current = true;
      setIsSubmitting(true);
      await addComment(author, text);
      artworkCommentsService.clearCommentDraft(artworkId);
      scrollToLatestRef.current = true;
      setText("");
      setAuthor("");
      setShowNameField(false);
    } catch (submitError) {
      setError(
        getUserFriendlySupabaseError(
          submitError,
          "Could not post your comment right now. Please try again."
        )
      );
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const handleStartEdit = (comment) => {
    const savedDraft = artworkCommentsService.getEditDraft(artworkId, comment.id);
    setConfirmDeleteId(null);
    setActionError("");
    setEditError("");
    setEditingCommentId(comment.id);
    setEditText(savedDraft !== null ? savedDraft : comment.text);
  };

  const handleEditTextChange = (commentId, value) => {
    setEditText(value);
    setEditError("");
    artworkCommentsService.saveEditDraft(artworkId, commentId, value);
  };

  const handleCancelEdit = (commentId) => {
    artworkCommentsService.clearEditDraft(artworkId, commentId);
    setEditingCommentId(null);
    setEditText("");
    setEditError("");
  };

  const handleSaveEdit = async (comment) => {
    if (editLockRef.current) {
      return;
    }

    if (!editText.trim()) {
      setEditError("Comment text cannot be empty.");
      return;
    }

    try {
      editLockRef.current = true;
      setIsSavingEdit(true);
      setEditError("");
      await updateComment(comment.id, editText, comment.updatedAt);
      artworkCommentsService.clearEditDraft(artworkId, comment.id);
      setEditingCommentId(null);
      setEditText("");
    } catch (saveError) {
      setEditError(
        getUserFriendlySupabaseError(
          saveError,
          "Could not update your comment right now. Please try again."
        )
      );
    } finally {
      setIsSavingEdit(false);
      editLockRef.current = false;
    }
  };

  const handleRequestDelete = (commentId) => {
    setEditingCommentId(null);
    setEditError("");
    setActionError("");
    setConfirmDeleteId(commentId);
  };

  const handleConfirmDelete = async (commentId) => {
    if (deleteLockRef.current) {
      return;
    }

    try {
      deleteLockRef.current = true;
      setDeletingCommentId(commentId);
      setActionError("");
      await deleteComment(commentId);
      artworkCommentsService.clearEditDraft(artworkId, commentId);
      setConfirmDeleteId(null);
    } catch (deleteError) {
      setActionError(
        getUserFriendlySupabaseError(
          deleteError,
          "Could not delete this comment right now. Please try again."
        )
      );
    } finally {
      setDeletingCommentId(null);
      deleteLockRef.current = false;
    }
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Tab") {
      return;
    }

    const focusable = dialogRef.current?.querySelectorAll(
      [
        "button:not(:disabled)",
        "input:not(:disabled)",
        "textarea:not(:disabled)",
        "[href]",
        '[tabindex]:not([tabindex="-1"])',
      ].join(", ")
    );

    if (!focusable?.length) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const focusIsInside = dialogRef.current.contains(document.activeElement);

    if (event.shiftKey && (!focusIsInside || document.activeElement === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (!focusIsInside || document.activeElement === last)) {
      event.preventDefault();
      first.focus();
    }
  };

  const visibleComments = comments.slice(0, visibleCount);
  const hasMore = visibleCount < comments.length;
  const panelBounds = bounds && {
    left: bounds.left + (bounds.isMobile ? 0 : 12),
    top: bounds.top + (bounds.isMobile ? 0 : 12),
    width: Math.max(0, bounds.width - (bounds.isMobile ? 0 : 24)),
    height: Math.max(0, bounds.height - (bounds.isMobile ? 0 : 24)),
  };
  const backdropBounds = bounds && {
    left: bounds.left,
    top: bounds.isMobile ? bounds.backdropTop : bounds.top,
    width: bounds.width,
    height: bounds.isMobile ? bounds.backdropHeight : bounds.height,
  };

  return createPortal(
    <AnimatePresence initial={false}>
      {isOpen && bounds && panelBounds && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[70] overscroll-none"
        >
          <div
            aria-hidden="true"
            className={`fixed ${
              bounds.isMobile
              ? "artwork-comments-backdrop"
                : "bg-[#0B0B0D]/45 backdrop-blur-[2px]"
            }`}
            style={backdropBounds}
          />

          <motion.section
            ref={dialogRef}
            initial={bounds.isMobile ? { opacity: 0, y: 16 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={bounds.isMobile ? { opacity: 0, y: 12 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className={`fixed flex min-h-0 flex-col overflow-hidden border border-[#29292F] bg-[#101013] text-left shadow-2xl ${
              bounds.isMobile ? "rounded-t-sm" : "rounded-sm"
            }`}
            style={panelBounds}
            role="dialog"
            id="artwork-comments-dialog"
            aria-modal="true"
            aria-labelledby="artwork-comments-title"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            <header className="shrink-0 flex items-center justify-between gap-2 px-2.5 py-2 sm:px-4 sm:py-3 border-b border-[#29292F]">
              <div className="min-w-0">
                <h3
                  id="artwork-comments-title"
                  className="font-mono text-xs sm:text-sm uppercase tracking-widest text-[#F2F2F2] flex items-center gap-2"
                >
                  <span>Visitor Comments</span>
                  <span className="text-[#65656D]">({comments.length})</span>
                </h3>
                <p className="hidden sm:block mt-1 text-xs text-[#65656D] truncate">
                  Comments on {artworkTitle}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onCloseComments}
                className="accent-interactive shrink-0 inline-flex min-h-9 min-w-9 items-center justify-center rounded-sm text-[#92929A] hover:bg-[#16161B] transition-colors focus-visible:outline-none"
                aria-label="Close comments"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div
              role="region"
              aria-label="Comment list"
              ref={listRef}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2.5 py-2 sm:p-4"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {isLoading && comments.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#65656D]">
                  Loading comments...
                </p>
              ) : loadError && comments.length === 0 ? (
                <p role="alert" className="py-8 text-center text-xs text-rose-400 px-2">
                  {loadError}
                </p>
              ) : comments.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#65656D]">
                  No visitor comments yet. Be the first to share an impression.
                </p>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  {loadError && (
                    <p role="alert" className="text-xs text-rose-400 px-1">
                      {loadError}
                    </p>
                  )}
                  {actionError && (
                    <p role="alert" className="text-xs text-rose-400 px-1">
                      {actionError}
                    </p>
                  )}
                  {visibleComments.map((comment) => {
                    const isOwner = Boolean(
                      comment.isOwner ||
                        (currentVisitorId &&
                          comment.visitorId &&
                          comment.visitorId === currentVisitorId)
                    );
                    const isEditing = editingCommentId === comment.id;
                    const isConfirmingDelete = confirmDeleteId === comment.id;
                    const isDeleting = deletingCommentId === comment.id;

                    return (
                      <article
                        key={comment.id}
                        className="px-1 py-2 text-sm space-y-1 sm:px-3 sm:py-3 sm:space-y-1.5 border-b border-[#29292F]/70 last:border-0"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                          <span className="font-mono font-medium text-[#F2F2F2] flex items-start gap-1.5 min-w-0 flex-1">
                            <User className="w-3.5 h-3.5 text-[#92929A] shrink-0" />
                            <span className="min-w-0 break-words">
                              {comment.author || "Guest"}
                            </span>
                          </span>
                          <div className="flex flex-wrap items-center justify-end gap-x-1 gap-y-0.5 shrink-0 max-w-full">
                            {comment.timestamp && (
                              <time className="font-mono text-[9px] sm:text-[11px] text-[#65656D] flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{comment.timestamp}</span>
                                {comment.isEdited && (
                                  <span className="text-[10px] text-[#65656D]">(edited)</span>
                                )}
                              </time>
                            )}
                            {isOwner && !isEditing && !isConfirmingDelete && (
                              <div className="flex items-center gap-0.5 ml-1">
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(comment)}
                                  className="accent-interactive inline-flex min-h-8 min-w-8 items-center justify-center rounded-sm text-[#92929A] hover:bg-[#16161B] border border-transparent hover:border-[#29292F] transition-colors focus-visible:outline-none"
                                  aria-label="Edit comment"
                                  title="Edit comment"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRequestDelete(comment.id)}
                                  className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-sm text-[#92929A] hover:text-rose-400 hover:bg-[#16161B] border border-transparent hover:border-[#29292F] transition-colors focus-visible:outline-none"
                                  aria-label="Delete comment"
                                  title="Delete comment"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="space-y-2 pt-1">
                            <label htmlFor={`edit-comment-${comment.id}`} className="sr-only">
                              Edit your comment
                            </label>
                            <textarea
                              id={`edit-comment-${comment.id}`}
                              ref={editTextareaRef}
                              rows={3}
                              value={editText}
                              onChange={(event) => handleEditTextChange(comment.id, event.target.value)}
                              maxLength={500}
                              disabled={isSavingEdit}
                              className="w-full px-3 py-2 text-base sm:text-sm rounded-sm bg-[#111114] !border !border-solid !border-[color:var(--border,#29292F)] hover:!border-[color:var(--border-hover,#3D3D47)] focus:!border focus:!border-solid focus:!border-[color:var(--accent-indicator,#6580F7)] text-[#F2F2F2] placeholder:text-[#65656D] resize-y transition-colors"
                            />
                            {editError && (
                              <p role="alert" className="text-xs text-rose-400">
                                {editError}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-[10px] text-[#65656D]">
                                {500 - editText.length} left
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleCancelEdit(comment.id)}
                                  disabled={isSavingEdit}
                                  className="accent-interactive inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#29292F] bg-[#111114] text-[#92929A] hover:bg-[#16161B] font-mono text-[11px] uppercase tracking-wider transition-colors disabled:opacity-50"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Cancel</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEdit(comment)}
                                  disabled={isSavingEdit || !editText.trim()}
                                  className="accent-control inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm font-mono text-[11px] uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{isSavingEdit ? "Saving..." : "Save"}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs sm:text-sm text-[#92929A] leading-relaxed break-words">
                            {comment.text}
                          </p>
                        )}

                        {isConfirmingDelete && (
                          <div
                            role="region"
                            aria-label="Confirm comment deletion"
                            className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-rose-500/35 bg-rose-500/10 px-3 py-2"
                          >
                            <span className="font-mono text-[11px] text-[#F2F2F2]">
                              Delete this comment?
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={isDeleting}
                                className="accent-interactive px-2.5 py-1 rounded-sm border border-[#29292F] bg-[#111114] text-[#92929A] hover:bg-[#16161B] font-mono text-[11px] uppercase tracking-wider transition-colors disabled:opacity-50"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(comment.id)}
                                disabled={isDeleting}
                                className="px-2.5 py-1 rounded-sm bg-rose-600 hover:bg-rose-500 text-white hover:!text-white font-mono text-[11px] uppercase tracking-wider transition-colors disabled:opacity-50"
                              >
                                {isDeleting ? "Deleting..." : "Confirm Delete"}
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}

                  {hasMore && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount((count) => count + LOAD_STEP)}
                      className="accent-interactive w-full min-h-11 py-2 text-[#92929A] font-mono text-xs uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <span>
                        Load {Math.min(LOAD_STEP, comments.length - visibleCount)} more
                      </span>
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="shrink-0 px-2.5 pt-1.5 pb-2 sm:p-3 border-t border-[#29292F] space-y-1.5 sm:space-y-2"
              style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
            >
              {error && (
                <p role="alert" className="text-sm text-rose-400">
                  {error}
                </p>
              )}
              {showNameField && (
                <>
                  <label htmlFor={`author-${artworkId}`} className="sr-only">
                    Your name or handle (optional)
                  </label>
                  <input
                    id={`author-${artworkId}`}
                    type="text"
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                    placeholder="Your name or handle (optional)"
                    maxLength={40}
                    className="artwork-comment-field w-full min-h-9 px-2.5 py-1.5 text-base sm:text-sm rounded-sm bg-[#111114] !border !border-solid !border-[color:var(--border,#29292F)] hover:!border-[color:var(--border-hover,#3D3D47)] focus:!border focus:!border-solid focus:!border-[color:var(--accent-indicator,#6580F7)] text-[#F2F2F2] placeholder:text-[#65656D] transition-colors"
                  />
                </>
              )}
              <label htmlFor={`comment-${artworkId}`} className="sr-only">
                Your comment
              </label>
              <div className="relative flex min-h-12 items-center rounded-sm border border-[#29292F] bg-[#111114] focus-within:border-[#3D3D47] transition-colors">
                <textarea
                  id={`comment-${artworkId}`}
                  ref={messageRef}
                  rows={1}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Write a comment..."
                  maxLength={500}
                  required
                  className="artwork-comment-field w-full min-h-10 max-h-28 px-2.5 py-2 pr-12 text-base sm:text-sm bg-transparent text-[#F2F2F2] placeholder:text-[#65656D] resize-none overflow-y-hidden"
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !text.trim()}
                  className="accent-control absolute right-1 bottom-1 inline-flex min-h-10 min-w-10 items-center justify-center rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Send comment"
                  title="Send comment"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNameField((visible) => !visible);
                      if (showNameField) {
                        setAuthor("");
                      }
                    }}
                    className="accent-interactive inline-flex min-h-8 items-center gap-1 px-1 text-[#92929A] font-mono text-[10px] uppercase tracking-wider transition-colors"
                    aria-expanded={showNameField}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{showNameField ? "Hide name" : "Add name"}</span>
                  </button>
                  <span className="font-mono text-[10px] text-[#65656D]">
                    {500 - text.length} left
                  </span>
                </div>
              </div>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
