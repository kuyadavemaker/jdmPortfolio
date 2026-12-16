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

/**
 * Lightweight dependency-free Supabase PostgREST / RPC helper.
 * Avoids requiring @supabase/supabase-js while supporting standard REST & RPC calls.
 */
export async function supabaseRequest(path, { method = "GET", body, headers = {}, signal } = {}) {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    signal,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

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
    throw error;
  }

  return data;
}

const supabase = null;

export { supabase };
