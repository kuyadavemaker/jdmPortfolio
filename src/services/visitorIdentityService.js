/**
 * Visitor Identity Service
 *
 * Generates and persists an anonymous, per-browser visitor identity in LocalStorage.
 *
 * - visitorId:    public identifier stored with comments/likes (safe to expose).
 * - visitorToken: private ownership secret. Only its SHA-256 hash is stored in
 *                 Supabase, and it is required to edit or delete a comment.
 *
 * Falls back to an in-memory identity when LocalStorage is unavailable
 * (private mode, blocked storage, SSR) so the app never crashes.
 */

const VISITOR_ID_STORAGE_KEY = "jd_visitor_id_v1";
const VISITOR_TOKEN_STORAGE_KEY = "jd_visitor_token_v1";
const LEGACY_VISITOR_IDENTITY_KEY = "jd_visitor_identity_v1";

export const DEFAULT_VISITOR_NAME = "Guest";

const VISITOR_ID_PATTERN = /^[a-zA-Z0-9_-]{8,128}$/;
const VISITOR_TOKEN_PATTERN = /^[a-zA-Z0-9_-]{32,128}$/;

let memoryIdentity = null;

function isValidVisitorId(value) {
  return typeof value === "string" && VISITOR_ID_PATTERN.test(value);
}

function isValidVisitorToken(value) {
  return typeof value === "string" && VISITOR_TOKEN_PATTERN.test(value);
}

function randomHex(byteLength) {
  const bytes = new Uint8Array(byteLength);
  const cryptoApi = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;

  if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
    cryptoApi.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function createVisitorId() {
  const cryptoApi = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoApi && typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }
  return `visitor-${randomHex(12)}`;
}

function createVisitorToken() {
  return randomHex(32);
}

function readStorage(key) {
  try {
    if (typeof localStorage === "undefined") {
      return null;
    }

    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (typeof localStorage === "undefined") {
      return false;
    }

    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    console.warn("Could not persist visitor identity to LocalStorage", e);
    return false;
  }
}

function readLegacyIdentity() {
  const raw = readStorage(LEGACY_VISITOR_IDENTITY_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    return {
      visitorId: isValidVisitorId(parsed.visitorId) ? parsed.visitorId : null,
      visitorToken: isValidVisitorToken(parsed.visitorToken) ? parsed.visitorToken : null,
    };
  } catch {
    return null;
  }
}

function loadOrCreateIdentity() {
  const storedId = readStorage(VISITOR_ID_STORAGE_KEY);
  const storedToken = readStorage(VISITOR_TOKEN_STORAGE_KEY);

  const hasValidStoredIdentity =
    isValidVisitorId(storedId) && isValidVisitorToken(storedToken);
  const legacy = hasValidStoredIdentity ? null : readLegacyIdentity();

  const visitorId = isValidVisitorId(storedId)
    ? storedId
    : legacy?.visitorId || createVisitorId();
  const visitorToken = isValidVisitorToken(storedToken)
    ? storedToken
    : legacy?.visitorToken || createVisitorToken();

  if (visitorId !== storedId) {
    writeStorage(VISITOR_ID_STORAGE_KEY, visitorId);
  }

  if (visitorToken !== storedToken) {
    writeStorage(VISITOR_TOKEN_STORAGE_KEY, visitorToken);
  }

  return { visitorId, visitorToken };
}

export const visitorIdentityService = {
  /**
   * Default display name for anonymous visitors.
   */
  DEFAULT_VISITOR_NAME,

  /**
   * Returns the current visitor identity, creating and persisting one on first use.
   * Shape: { visitorId: string, visitorToken: string }
   */
  getIdentity() {
    if (
      !memoryIdentity ||
      !isValidVisitorId(memoryIdentity.visitorId) ||
      !isValidVisitorToken(memoryIdentity.visitorToken)
    ) {
      memoryIdentity = loadOrCreateIdentity();
    }
    return { ...memoryIdentity };
  },

  /**
   * Public anonymous visitor id used for likes and local-mode ownership.
   */
  getCurrentVisitorId() {
    return this.getIdentity().visitorId;
  },

  /**
   * Private ownership token sent to Supabase RPCs (hashed server-side).
   */
  getVisitorToken() {
    return this.getIdentity().visitorToken;
  },

  /**
   * Remove the stored identity and start a fresh anonymous visitor.
   */
  resetIdentity() {
    memoryIdentity = null;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(VISITOR_ID_STORAGE_KEY);
        localStorage.removeItem(VISITOR_TOKEN_STORAGE_KEY);
        localStorage.removeItem(LEGACY_VISITOR_IDENTITY_KEY);
      }
    } catch {
      // Storage unavailable; the in-memory identity is simply regenerated.
    }
    return this.getIdentity();
  },
};