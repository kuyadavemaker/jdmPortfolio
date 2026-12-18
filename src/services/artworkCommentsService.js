/**
 * Artwork Comments Service
 *
 * Manages visitor comments with input validation, sanitization, visitor ownership,
 * LocalStorage draft/comment persistence, and Supabase REST/RPC integration.
 */

import { isSupabaseConfigured, supabaseRequest } from "./supabaseClient";

const COMMENTS_STORAGE_KEY = "jd_artwork_comments_v1";
const VISITOR_IDENTITY_KEY = "jd_visitor_identity_v1";
const COMMENT_DRAFTS_KEY = "jd_artwork_comment_drafts_v1";

const MAX_AUTHOR_LENGTH = 40;
const MAX_COMMENT_LENGTH = 500;

function formatCommentTimestamp(isoOrDate) {
  const date = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(date.getTime())) return "";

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

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function generateSecretToken() {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${generateId()}-${Math.random().toString(36).slice(2)}-${Date.now()}`;
}

async function hashVisitorToken(token) {
  if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
    const data = new TextEncoder().encode(token);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  throw new Error("Web Crypto API is required for secure comment ownership.");
}

function getOrCreateVisitorIdentity() {
  try {
    const stored = localStorage.getItem(VISITOR_IDENTITY_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.visitorId && parsed?.visitorToken) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Could not read visitor identity from LocalStorage", e);
  }

  const identity = {
    visitorId: generateId(),
    visitorToken: generateSecretToken(),
  };

  try {
    localStorage.setItem(VISITOR_IDENTITY_KEY, JSON.stringify(identity));
  } catch (e) {
    console.warn("Could not persist visitor identity to LocalStorage", e);
  }

  return identity;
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

function normalizeComment(row, fallbackArtworkId = "") {
  const createdAt = row.created_at || row.createdAt || null;
  const updatedAt = row.updated_at || row.updatedAt || createdAt;
  const isEdited = Boolean(
    row.isEdited ||
      (createdAt &&
        updatedAt &&
        Math.abs(new Date(updatedAt).getTime() - new Date(createdAt).getTime()) > 1000)
  );

  return {
    id: row.id,
    artworkId: row.artwork_id || row.artworkId || fallbackArtworkId,
    author:
      row.author && row.author !== "Anonymous Visitor"
        ? row.author
        : "Guest",
    text: row.text || "",
    timestamp: createdAt ? formatCommentTimestamp(createdAt) : row.timestamp || "",
    createdAt,
    updatedAt,
    isEdited,
    visitorId: row.visitor_id || row.visitorId || null,
  };
}

function sanitizeAuthor(author) {
  return (author || "").trim().slice(0, MAX_AUTHOR_LENGTH) || "Guest";
}

function sanitizeCommentText(text) {
  const cleanText = (text || "").trim().slice(0, MAX_COMMENT_LENGTH);
  if (!cleanText) {
    throw new Error("Comment text cannot be empty.");
  }
  return cleanText;
}

export const artworkCommentsService = {
  getCurrentVisitorId() {
    return getOrCreateVisitorIdentity().visitorId;
  },

  /**
   * Synchronously read cached/local comments for immediate initial render.
   */
  getComments(artworkId, fallbackComments = []) {
    if (!artworkId) return fallbackComments;
    const map = readLocalCommentsMap();
    const localForArtwork = (map[artworkId] || []).map((c) => normalizeComment(c, artworkId));
    const existingIds = new Set(localForArtwork.map((c) => c.id));
    const initialFiltered = fallbackComments
      .filter((c) => !existingIds.has(c.id))
      .map((c) => normalizeComment(c, artworkId));
    return [...localForArtwork, ...initialFiltered];
  },

  /**
   * Fetch comments from Supabase when configured, otherwise from LocalStorage.
   */
  async fetchComments(artworkId, fallbackComments = [], { signal } = {}) {
    if (!artworkId) return fallbackComments;

    if (!isSupabaseConfigured) {
      return this.getComments(artworkId, fallbackComments);
    }

    const query =
      `artwork_comments?artwork_id=eq.${encodeURIComponent(artworkId)}` +
      "&select=id,artwork_id,author,text,visitor_id,created_at,updated_at" +
      "&order=created_at.desc";

    const rows = await supabaseRequest(query, { signal });
    const remoteComments = Array.isArray(rows)
      ? rows.map((row) => normalizeComment(row, artworkId))
      : [];

    const map = readLocalCommentsMap();
    map[artworkId] = remoteComments;
    writeLocalCommentsMap(map);

    const existingIds = new Set(remoteComments.map((c) => c.id));
    const initialFiltered = fallbackComments
      .filter((c) => !existingIds.has(c.id))
      .map((c) => normalizeComment(c, artworkId));

    return [...remoteComments, ...initialFiltered];
  },

  /**
   * Add a new comment with sanitization, validation, and visitor ownership.
   */
  async addComment(artworkId, { author, text }) {
    const cleanAuthor = sanitizeAuthor(author);
    const cleanText = sanitizeCommentText(text);
    const identity = getOrCreateVisitorIdentity();
    const nowIso = new Date().toISOString();

    let newComment;

    if (isSupabaseConfigured) {
      const tokenHash = await hashVisitorToken(identity.visitorToken);
      const rows = await supabaseRequest(
        "artwork_comments?select=id,artwork_id,author,text,visitor_id,created_at,updated_at",
        {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: {
            artwork_id: artworkId,
            author: cleanAuthor,
            text: cleanText,
            visitor_id: identity.visitorId,
            visitor_token_hash: tokenHash,
          },
        }
      );
      const created = Array.isArray(rows) ? rows[0] : rows;
      newComment = normalizeComment(created, artworkId);
    } else {
      newComment = normalizeComment(
        {
          id: `comm-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          artworkId,
          author: cleanAuthor,
          text: cleanText,
          timestamp: formatCommentTimestamp(nowIso),
          createdAt: nowIso,
          updatedAt: nowIso,
          isEdited: false,
          visitorId: identity.visitorId,
        },
        artworkId
      );
    }

    const map = readLocalCommentsMap();
    const existing = (map[artworkId] || []).filter((c) => c.id !== newComment.id);
    map[artworkId] = [newComment, ...existing];
    writeLocalCommentsMap(map);

    return newComment;
  },

  /**
   * Update an existing comment owned by the current visitor.
   */
  async updateComment(artworkId, commentId, { text, expectedUpdatedAt }) {
    const cleanText = sanitizeCommentText(text);
    const identity = getOrCreateVisitorIdentity();

    let updatedComment;

    if (isSupabaseConfigured) {
      const rows = await supabaseRequest("rpc/update_artwork_comment", {
        method: "POST",
        body: {
          p_comment_id: commentId,
          p_artwork_id: artworkId,
          p_visitor_token: identity.visitorToken,
          p_text: cleanText,
          p_expected_updated_at: expectedUpdatedAt || null,
        },
      });
      const updatedRow = Array.isArray(rows) ? rows[0] : rows;
      if (!updatedRow) {
        throw new Error("Could not update comment.");
      }
      updatedComment = normalizeComment(updatedRow, artworkId);
    } else {
      const map = readLocalCommentsMap();
      const existingList = map[artworkId] || [];
      const target = existingList.find((c) => c.id === commentId);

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
      updatedComment = normalizeComment(
        {
          ...target,
          text: cleanText,
          updatedAt: nowIso,
          isEdited: true,
        },
        artworkId
      );
    }

    const map = readLocalCommentsMap();
    const list = map[artworkId] || [];
    map[artworkId] = list.map((c) => (c.id === commentId ? updatedComment : c));
    writeLocalCommentsMap(map);

    return updatedComment;
  },

  /**
   * Delete an existing comment owned by the current visitor.
   */
  async deleteComment(artworkId, commentId) {
    const identity = getOrCreateVisitorIdentity();

    if (isSupabaseConfigured) {
      await supabaseRequest("rpc/delete_artwork_comment", {
        method: "POST",
        body: {
          p_comment_id: commentId,
          p_artwork_id: artworkId,
          p_visitor_token: identity.visitorToken,
        },
      });
    } else {
      const map = readLocalCommentsMap();
      const existingList = map[artworkId] || [];
      const target = existingList.find((c) => c.id === commentId);

      if (!target) {
        throw new Error("Comment not found.");
      }
      if (!target.visitorId || target.visitorId !== identity.visitorId) {
        throw new Error("You can only delete your own comments.");
      }
    }

    const map = readLocalCommentsMap();
    map[artworkId] = (map[artworkId] || []).filter((c) => c.id !== commentId);
    writeLocalCommentsMap(map);

    return true;
  },

  getCommentDraft(artworkId) {
    if (!artworkId) return { author: "", text: "", showNameField: false };
    const drafts = readDraftsMap();
    const entry = drafts[`new:${artworkId}`];
    return {
      author: typeof entry?.author === "string" ? entry.author : "",
      text: typeof entry?.text === "string" ? entry.text : "",
      showNameField: Boolean(entry?.showNameField),
    };
  },

  saveCommentDraft(artworkId, draft) {
    if (!artworkId) return;
    const drafts = readDraftsMap();
    const hasContent = Boolean(draft?.text?.trim() || draft?.author?.trim() || draft?.showNameField);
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
    if (!artworkId) return;
    const drafts = readDraftsMap();
    delete drafts[`new:${artworkId}`];
    writeDraftsMap(drafts);
  },

  getEditDraft(artworkId, commentId) {
    if (!artworkId || !commentId) return null;
    const drafts = readDraftsMap();
    const value = drafts[`edit:${artworkId}:${commentId}`];
    return typeof value === "string" ? value : null;
  },

  saveEditDraft(artworkId, commentId, text) {
    if (!artworkId || !commentId) return;
    const drafts = readDraftsMap();
    drafts[`edit:${artworkId}:${commentId}`] = (text || "").slice(0, MAX_COMMENT_LENGTH);
    writeDraftsMap(drafts);
  },

  clearEditDraft(artworkId, commentId) {
    if (!artworkId || !commentId) return;
    const drafts = readDraftsMap();
    delete drafts[`edit:${artworkId}:${commentId}`];
    writeDraftsMap(drafts);
  },
};
