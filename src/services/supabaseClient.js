/**
 * Supabase Client Configuration
 * 
 * Future-ready Supabase integration file.
 * To enable real-time cloud persistence across all visitors:
 * 1. Install @supabase/supabase-js (`npm install @supabase/supabase-js`)
 * 2. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file
 * 3. Flip isSupabaseConfigured to true or pass the client to services.
 */

const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL?.replace(/\/+$/, "") || "";
const SUPABASE_ANON_KEY =
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env?.VITE_SUPABASE_ANON_KEY ||
  "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const DEFAULT_REQUEST_TIMEOUT_MS = 10000;

const SAFE_USER_MESSAGES = new Set([
  "Comment text cannot be empty.",
  "Comment not found.",
  "You can only edit your own comments.",
  "You can only delete your own comments.",
  "This comment was updated elsewhere. Please reload and try again.",
  "Please fill out your name, email address, and message.",
  "Please enter a valid email address.",
  "Direct message delivery is currently unavailable. Please copy the email address to contact me directly.",
]);

/**
 * Translate Supabase, timeout, and network errors into calm, visitor-friendly
 * text without leaking raw database, RPC, or internal technical details.
 */
export function getUserFriendlySupabaseError(
  error,
  fallbackMessage = "This feature is temporarily unavailable. Please try again shortly."
) {
  if (!error) {
    return fallbackMessage;
  }

  if (error.isTimeout) {
    return "Request timed out. Please try again in a moment.";
  }

  if (error.isNetworkError) {
    return "Unable to connect right now. Please check your connection and try again.";
  }

  if (error.status === 429) {
    return "Too many requests right now. Please wait a moment and try again.";
  }

  if (typeof error.status === "number" && error.status >= 500) {
    return "This feature is temporarily unavailable. Please try again shortly.";
  }

  if (error.isUserFacing === true && typeof error.message === "string" && error.message.trim()) {
    return error.message;
  }

  const rawMessage = typeof error.message === "string" ? error.message.trim() : "";
  if (rawMessage && SAFE_USER_MESSAGES.has(rawMessage)) {
    return rawMessage;
  }

  return fallbackMessage;
}

/**
 * Lightweight dependency-free Supabase PostgREST / RPC helper.
 * Avoids requiring @supabase/supabase-js while supporting standard REST & RPC calls
 * with bounded timeouts and clear error classification.
 */
export async function supabaseRequest(
  path,
  { method = "GET", body, headers = {}, signal, timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS } = {}
) {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort(signal?.reason);
  };

  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      signal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const effectiveTimeout =
    Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_REQUEST_TIMEOUT_MS;
  const timerId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, effectiveTimeout);

  let response;
  try {
    response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      method,
      signal: controller.signal,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      if (timedOut) {
        const timeoutError = new Error("Request timed out. Please try again in a moment.");
        timeoutError.code = "TIMEOUT";
        timeoutError.isTimeout = true;
        throw timeoutError;
      }
      throw err;
    }

    const networkError = new Error(
      "Unable to reach the server. Please check your connection and try again."
    );
    networkError.code = "NETWORK_ERROR";
    networkError.isNetworkError = true;
    networkError.cause = err;
    throw networkError;
  } finally {
    clearTimeout(timerId);
    if (signal) {
      signal.removeEventListener("abort", onExternalAbort);
    }
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && (data.message || data.error_description || data.hint)) ||
      `Supabase request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.code = data?.code;
    error.isSupabaseError = true;
    throw error;
  }

  return data;
}

const supabase = null;

export { supabase };
