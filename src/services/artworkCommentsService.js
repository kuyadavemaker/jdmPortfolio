/**
 * Artwork Comments Service
 *
 * Manages visitor comments with input validation, sanitization, visitor ownership,
 * LocalStorage draft/comment persistence, and Supabase REST/RPC integration.
 */

import { isSupabaseConfigured, supabaseRequest } from "./supabaseClient";
import { visitorIdentityService } from "./visitorIdentityService";

const COMMENTS_STORAGE_KEY = "jd_artwork_comments_v1";
const COMMENT_DRAFTS_KEY = "jd_artwork_comment_drafts_v1";

const MAX_AUTHOR_LENGTH = 40;
const MAX_COMMENT_LENGTH = 500;
const DEFAULT_AUTHOR = visitorIdentityService.DEFAULT_VISITOR_NAME || "Guest";
const ARTWORK_ID_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;

function formatCommentTimestamp(isoOrDate) {
  const date = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));

  if (elapsedMinutes < 60) {
    return `${elapsedMinutes}m`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) {
    return `${elapsedHours}h`;
  }

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) {
    return `${elapsedDays}d`;
  }

  const elapsedWeeks = Math.floor(elapsedDays / 7);
  if (elapsedWeeks < 5) {
    return `${elapsedWeeks}w`;
  }

  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function readLocalCommentsMap() {
  try {
    const stored = localStorage.getItem(COMMENTS_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (e) {
    console.warn("Could not read comments from LocalStorage", e);
    return {};
  }
}

function writeLocalCommentsMap(map) {
  try {
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn("Could not write comments to LocalStorage", e);
  }
}

function readDraftsMap() {
  try {
    const stored = localStorage.getItem(COMMENT_DRAFTS_KEY);
    const parsed = stored ? JSON.parse(stored) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (e) {
    return {};
  }
}

function writeDraftsMap(map) {
  try {
    localStorage.setItem(COMMENT_DRAFTS_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn("Could not write comment drafts to LocalStorage", e);
  }
}

function normalizeComment(row, fallbackArtworkId = "", currentVisitorId = null) {
  const safeRow = row && typeof row === "object" ? row : {};
  const createdAt = safeRow.created_at || safeRow.createdAt || null;
  const updatedAt = safeRow.updated_at || safeRow.updatedAt || createdAt;
  const isEdited = Boolean(
    safeRow.isEdited ||
      (createdAt &&
        updatedAt &&
        Math.abs(new Date(updatedAt).getTime() - new Date(createdAt).getTime()) > 1000)
  );
  const rawVisitorId = safeRow.visitor_id || safeRow.visitorId || null;

  return {
    id: safeRow.id,
    artworkId: safeRow.artwork_id || safeRow.artworkId || fallbackArtworkId,
    author:
      safeRow.author && safeRow.author.trim() && safeRow.author !== "Anonymous Visitor"
        ? safeRow.author
        : DEFAULT_AUTHOR,
    text: typeof safeRow.text === "string" ? safeRow.text : "",
    timestamp: createdAt ? formatCommentTimestamp(createdAt) : safeRow.timestamp || "",
    createdAt,
    updatedAt,
    isEdited,
    visitorId: isSupabaseConfigured ? null : rawVisitorId,
    isOwner: isSupabaseConfigured
      ? safeRow.is_owner === true || safeRow.isOwner === true
      : safeRow.is_owner === true ||
        safeRow.isOwner === true ||
        Boolean(currentVisitorId && rawVisitorId && rawVisitorId === currentVisitorId),
  };
}

function assertValidArtworkId(artworkId) {
  const cleanId = typeof artworkId === "string" ? artworkId.trim() : "";
  if (!cleanId || !ARTWORK_ID_PATTERN.test(cleanId)) {
    throw new Error("Invalid artwork identifier.");
  }
  return cleanId;
}

function assertValidCommentId(commentId) {
  const cleanId = typeof commentId === "string" ? commentId.trim() : "";
  if (!cleanId) {
    throw new Error("Invalid comment identifier.");
  }
  return cleanId;
}

function sanitizeAuthor(author) {
  const clean = typeof author === "string" ? author.trim().slice(0, MAX_AUTHOR_LENGTH) : "";
  if (!clean || clean === "Anonymous Visitor") {
    return DEFAULT_AUTHOR;
  }
  return clean;
}

function sanitizeCommentText(text) {
  const cleanText = typeof text === "string" ? text.trim().slice(0, MAX_COMMENT_LENGTH) : "";
  if (!cleanText) {
    throw new Error("Comment text cannot be empty.");
  }
  return cleanText;
}

export const artworkCommentsService = {
  /**
   * Anonymous id of the current visitor (used for ownership checks and likes).
   */
  getCurrentVisitorId() {
    return visitorIdentityService.getCurrentVisitorId();
  },

  /**
   * Synchronously read cached/local comments for immediate initial render.
   */
  getComments(artworkId, fallbackComments = []) {
    if (!artworkId) {
      return fallbackComments;
    }

    const map = readLocalCommentsMap();
    const currentVisitorId = visitorIdentityService.getCurrentVisitorId();
    const localForArtwork = (map[artworkId] || []).map((c) =>
      normalizeComment(c, artworkId, currentVisitorId)
    );

    const existingIds = new Set(localForArtwork.map((c) => c.id));
    const initialFiltered = fallbackComments
      .filter((c) => !existingIds.has(c.id))
      .map((c) => normalizeComment(c, artworkId, currentVisitorId));

    return [...localForArtwork, ...initialFiltered];
  },

  /**
   * Fetch comments from Supabase when configured, otherwise from LocalStorage.
   */
  async fetchComments(artworkId, fallbackComments = [], { signal } = {}) {
    if (!artworkId) {
      return fallbackComments;
    }

    if (!isSupabaseConfigured) {
      return this.getComments(artworkId, fallbackComments);
    }

    const validArtworkId = assertValidArtworkId(artworkId);
    const identity = visitorIdentityService.getIdentity();
    const rows = await supabaseRequest("rpc/get_artwork_comments", {
      method: "POST",
      signal,
      body: {
        p_artwork_id: validArtworkId,
        p_visitor_token: identity.visitorToken,
      },
    });
    if (!Array.isArray(rows)) {
      throw new Error("Supabase returned an invalid comments response.");
    }
    const remoteComments = rows
      .filter((row) => row && typeof row.id === "string")
      .map((row) => normalizeComment(row, validArtworkId));

    const existingIds = new Set(remoteComments.map((c) => c.id));
    const initialFiltered = fallbackComments
      .filter((c) => !existingIds.has(c.id))
      .map((c) => normalizeComment(c, validArtworkId));

    return [...remoteComments, ...initialFiltered];
  },

  /**
   * Add a new comment with sanitization, validation, and visitor ownership.
   */
  async addComment(artworkId, { author, text }) {
    const validArtworkId = assertValidArtworkId(artworkId);
    const cleanAuthor = sanitizeAuthor(author);
    const cleanText = sanitizeCommentText(text);
    const identity = visitorIdentityService.getIdentity();
    const nowIso = new Date().toISOString();

    let newComment;

    if (isSupabaseConfigured) {
      const rows = await supabaseRequest("rpc/add_artwork_comment", {
        method: "POST",
        body: {
          p_artwork_id: validArtworkId,
          p_author: cleanAuthor,
          p_text: cleanText,
          p_visitor_id: identity.visitorId,
          p_visitor_token: identity.visitorToken,
        },
      });
      const created = Array.isArray(rows) ? rows[0] : rows;
      if (!created || typeof created.id !== "string") {
        throw new Error("Supabase returned an invalid comment response.");
      }
      newComment = normalizeComment(created, validArtworkId);
      return newComment;
    }

    newComment = normalizeComment(
      {
        id: `comm-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        artworkId: validArtworkId,
        author: cleanAuthor,
        text: cleanText,
        timestamp: formatCommentTimestamp(nowIso),
        createdAt: nowIso,
        updatedAt: nowIso,
        isEdited: false,
        visitorId: identity.visitorId,
      },
      validArtworkId,
      identity.visitorId
    );

    const map = readLocalCommentsMap();
    const existing = (map[validArtworkId] || []).filter((c) => c.id !== newComment.id);
    map[validArtworkId] = [newComment, ...existing];
    writeLocalCommentsMap(map);

    return newComment;
  },

  /**
   * Update an existing comment owned by the current visitor.
   */
  async updateComment(artworkId, commentId, { text, expectedUpdatedAt }) {
    const validArtworkId = assertValidArtworkId(artworkId);
    const validCommentId = assertValidCommentId(commentId);
    const cleanText = sanitizeCommentText(text);
    const identity = visitorIdentityService.getIdentity();

    if (isSupabaseConfigured) {
      const rows = await supabaseRequest("rpc/update_artwork_comment", {
        method: "POST",
        body: {
          p_comment_id: validCommentId,
          p_artwork_id: validArtworkId,
          p_visitor_token: identity.visitorToken,
          p_text: cleanText,
          p_expected_updated_at: expectedUpdatedAt || null,
        },
      });
      const updatedRow = Array.isArray(rows) ? rows[0] : rows;
      if (!updatedRow || typeof updatedRow.id !== "string") {
        throw new Error("Supabase returned an invalid comment update response.");
      }
      return normalizeComment(updatedRow, validArtworkId);
    }

    const map = readLocalCommentsMap();
    const existingList = map[validArtworkId] || [];
    const target = existingList.find((c) => c.id === validCommentId);

    if (!target) {
      throw new Error("Comment not found.");
    }
    if (!target.visitorId || target.visitorId !== identity.visitorId) {
      throw new Error("You can only edit your own comments.");
    }
    if (expectedUpdatedAt && target.updatedAt && target.updatedAt !== expectedUpdatedAt) {
      throw new Error("This comment was updated elsewhere. Please reload and try again.");
    }

    const nowIso = new Date().toISOString();
    const updatedComment = normalizeComment(
      {
        ...target,
        text: cleanText,
        updatedAt: nowIso,
        isEdited: true,
      },
      validArtworkId,
      identity.visitorId
    );

    map[validArtworkId] = existingList.map((c) =>
      c.id === validCommentId ? updatedComment : c
    );
    writeLocalCommentsMap(map);

    return updatedComment;
  },

  /**
   * Delete an existing comment owned by the current visitor.
   */
  async deleteComment(artworkId, commentId) {
    const validArtworkId = assertValidArtworkId(artworkId);
    const validCommentId = assertValidCommentId(commentId);
    const identity = visitorIdentityService.getIdentity();

    if (isSupabaseConfigured) {
      const result = await supabaseRequest("rpc/delete_artwork_comment", {
        method: "POST",
        body: {
          p_comment_id: validCommentId,
          p_artwork_id: validArtworkId,
          p_visitor_token: identity.visitorToken,
        },
      });
      const deleted = Array.isArray(result) ? result[0] : result;
      if (deleted !== true) {
        throw new Error("Supabase returned an invalid comment delete response.");
      }
      return true;
    }

    const map = readLocalCommentsMap();
    const existingList = map[validArtworkId] || [];
    const target = existingList.find((c) => c.id === validCommentId);

    if (!target) {
      throw new Error("Comment not found.");
    }
    if (!target.visitorId || target.visitorId !== identity.visitorId) {
      throw new Error("You can only delete your own comments.");
    }

    map[validArtworkId] = existingList.filter((c) => c.id !== validCommentId);
    writeLocalCommentsMap(map);

    return true;
  },

  getCommentDraft(artworkId) {
    if (!artworkId) {
      return { author: "", text: "", showNameField: false };
    }

    const drafts = readDraftsMap();
    const entry = drafts[`new:${artworkId}`];

    return {
      author: typeof entry?.author === "string" ? entry.author : "",
      text: typeof entry?.text === "string" ? entry.text : "",
      showNameField: Boolean(entry?.showNameField),
    };
  },

  saveCommentDraft(artworkId, draft) {
    if (!artworkId) {
      return;
    }

    const drafts = readDraftsMap();
    const hasContent = Boolean(
      draft?.text?.trim() || draft?.author?.trim() || draft?.showNameField
    );

    if (hasContent) {
      drafts[`new:${artworkId}`] = {
        author: (draft.author || "").slice(0, MAX_AUTHOR_LENGTH),
        text: (draft.text || "").slice(0, MAX_COMMENT_LENGTH),
        showNameField: Boolean(draft.showNameField),
      };
    } else {
      delete drafts[`new:${artworkId}`];
    }

    writeDraftsMap(drafts);
  },

  clearCommentDraft(artworkId) {
    if (!artworkId) {
      return;
    }

    const drafts = readDraftsMap();
    delete drafts[`new:${artworkId}`];
    writeDraftsMap(drafts);
  },

  getEditDraft(artworkId, commentId) {
    if (!artworkId || !commentId) {
      return null;
    }

    const drafts = readDraftsMap();
    const value = drafts[`edit:${artworkId}:${commentId}`];
    return typeof value === "string" ? value : null;
  },

  saveEditDraft(artworkId, commentId, text) {
    if (!artworkId || !commentId) {
      return;
    }

    const drafts = readDraftsMap();
    drafts[`edit:${artworkId}:${commentId}`] = (text || "").slice(0, MAX_COMMENT_LENGTH);
    writeDraftsMap(drafts);
  },

  clearEditDraft(artworkId, commentId) {
    if (!artworkId || !commentId) {
      return;
    }

    const drafts = readDraftsMap();
    delete drafts[`edit:${artworkId}:${commentId}`];
    writeDraftsMap(drafts);
  },
};