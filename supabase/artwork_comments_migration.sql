-- ============================================================================
-- Artwork Comments: Secure RPCs, Private Token Hashes & Ownership Verification
-- Run this script in Supabase Dashboard -> SQL Editor -> New query
-- Safe to re-run (idempotent) and preserves all existing comment records.
-- ============================================================================

-- 1. Ensure pgcrypto is available for SHA-256 token verification
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 2. Ensure base table exists (matches existing schema)
CREATE TABLE IF NOT EXISTS public.artwork_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id text NOT NULL,
  author text NOT NULL DEFAULT 'Guest',
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Non-destructive column additions & default normalization
ALTER TABLE public.artwork_comments
  ADD COLUMN IF NOT EXISTS visitor_id text,
  ADD COLUMN IF NOT EXISTS visitor_token_hash text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.artwork_comments
  ALTER COLUMN author SET DEFAULT 'Guest';

-- Backfill updated_at for pre-existing rows so created_at == updated_at initially
UPDATE public.artwork_comments
SET updated_at = created_at
WHERE updated_at IS DISTINCT FROM created_at
  AND visitor_token_hash IS NULL;

-- 4. Data integrity constraints (added idempotently, NOT VALID to preserve legacy rows)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'artwork_comments_text_length_chk'
  ) THEN
    ALTER TABLE public.artwork_comments
      ADD CONSTRAINT artwork_comments_text_length_chk
      CHECK (char_length(btrim(text)) BETWEEN 1 AND 500) NOT VALID;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'artwork_comments_author_length_chk'
  ) THEN
    ALTER TABLE public.artwork_comments
      ADD CONSTRAINT artwork_comments_author_length_chk
      CHECK (author IS NULL OR char_length(author) <= 40) NOT VALID;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'artwork_comments_token_hash_chk'
  ) THEN
    ALTER TABLE public.artwork_comments
      ADD CONSTRAINT artwork_comments_token_hash_chk
      CHECK (visitor_token_hash IS NULL OR char_length(visitor_token_hash) = 64) NOT VALID;
  END IF;
END $$;

-- 5. Indexes for fast artwork comment lookups & ownership queries
CREATE INDEX IF NOT EXISTS idx_artwork_comments_artwork_created_at
  ON public.artwork_comments (artwork_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_artwork_comments_visitor_id
  ON public.artwork_comments (visitor_id)
  WHERE visitor_id IS NOT NULL;

-- 6. Row Level Security (RLS)
-- All reads and mutations go through the SECURITY DEFINER RPCs below so
-- `visitor_token_hash` and `visitor_id` are never exposed via direct table
-- queries and callers cannot bypass server-side validation or ownership checks.
ALTER TABLE public.artwork_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "artwork_comments_select_public" ON public.artwork_comments;
DROP POLICY IF EXISTS "artwork_comments_deny_direct_select" ON public.artwork_comments;
CREATE POLICY "artwork_comments_deny_direct_select"
  ON public.artwork_comments
  FOR SELECT
  TO anon, authenticated
  USING (false);

DROP POLICY IF EXISTS "artwork_comments_insert_public" ON public.artwork_comments;
DROP POLICY IF EXISTS "artwork_comments_deny_direct_insert" ON public.artwork_comments;
CREATE POLICY "artwork_comments_deny_direct_insert"
  ON public.artwork_comments
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (false);

DROP POLICY IF EXISTS "artwork_comments_deny_direct_update" ON public.artwork_comments;
CREATE POLICY "artwork_comments_deny_direct_update"
  ON public.artwork_comments
  FOR UPDATE
  TO anon, authenticated
  USING (false);

DROP POLICY IF EXISTS "artwork_comments_deny_direct_delete" ON public.artwork_comments;
CREATE POLICY "artwork_comments_deny_direct_delete"
  ON public.artwork_comments
  FOR DELETE
  TO anon, authenticated
  USING (false);

-- 7. Secure RPC: Fetch public comments without exposing visitor tokens or IDs
DROP FUNCTION IF EXISTS public.get_artwork_comments(text, text);
CREATE FUNCTION public.get_artwork_comments(
  p_artwork_id text,
  p_visitor_token text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  artwork_id text,
  author text,
  text text,
  created_at timestamptz,
  updated_at timestamptz,
  is_owner boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_artwork_id text;
  v_token_hash text := NULL;
BEGIN
  v_artwork_id := btrim(coalesce(p_artwork_id, ''));
  IF v_artwork_id = '' OR char_length(v_artwork_id) > 80 THEN
    RETURN;
  END IF;

  IF p_visitor_token IS NOT NULL
     AND char_length(p_visitor_token) BETWEEN 32 AND 128
     AND p_visitor_token ~ '^[a-zA-Z0-9_-]+$' THEN
    v_token_hash := encode(digest(p_visitor_token, 'sha256'), 'hex');
  END IF;

  RETURN QUERY
  SELECT
    c.id,
    c.artwork_id,
    CASE
      WHEN c.author IS NULL OR btrim(c.author) = '' OR c.author = 'Anonymous Visitor'
        THEN 'Guest'
      ELSE c.author
    END AS author,
    c.text,
    c.created_at,
    c.updated_at,
    (
      v_token_hash IS NOT NULL
      AND c.visitor_token_hash IS NOT NULL
      AND c.visitor_token_hash = v_token_hash
    ) AS is_owner
  FROM public.artwork_comments c
  WHERE c.artwork_id = v_artwork_id
  ORDER BY c.created_at DESC, c.id DESC;
END;
$$;

-- 8. Secure RPC: Add a new comment and store only the SHA-256 token hash
DROP FUNCTION IF EXISTS public.add_artwork_comment(text, text, text, text, text);
CREATE FUNCTION public.add_artwork_comment(
  p_artwork_id text,
  p_author text,
  p_text text,
  p_visitor_id text,
  p_visitor_token text
)
RETURNS TABLE (
  id uuid,
  artwork_id text,
  author text,
  text text,
  created_at timestamptz,
  updated_at timestamptz,
  is_owner boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_artwork_id text;
  v_clean_author text;
  v_clean_text text;
  v_visitor_id text;
  v_token_hash text;
BEGIN
  v_artwork_id := btrim(coalesce(p_artwork_id, ''));
  IF v_artwork_id = '' OR v_artwork_id !~ '^[a-zA-Z0-9_-]{1,80}$' THEN
    RAISE EXCEPTION 'Invalid artwork identifier.';
  END IF;

  v_clean_text := left(btrim(coalesce(p_text, '')), 500);
  IF char_length(v_clean_text) = 0 THEN
    RAISE EXCEPTION 'Comment text cannot be empty.';
  END IF;

  v_clean_author := left(btrim(coalesce(p_author, '')), 40);
  IF v_clean_author = '' OR v_clean_author = 'Anonymous Visitor' THEN
    v_clean_author := 'Guest';
  END IF;

  v_visitor_id := btrim(coalesce(p_visitor_id, ''));
  IF v_visitor_id = '' OR v_visitor_id !~ '^[a-zA-Z0-9_-]{8,128}$' THEN
    RAISE EXCEPTION 'Invalid visitor identifier.';
  END IF;

  IF p_visitor_token IS NULL
     OR char_length(p_visitor_token) NOT BETWEEN 32 AND 128
     OR p_visitor_token !~ '^[a-zA-Z0-9_-]+$' THEN
    RAISE EXCEPTION 'Invalid visitor ownership token.';
  END IF;

  v_token_hash := encode(digest(p_visitor_token, 'sha256'), 'hex');

  RETURN QUERY
  INSERT INTO public.artwork_comments (
    artwork_id,
    author,
    text,
    visitor_id,
    visitor_token_hash,
    updated_at
  )
  VALUES (
    v_artwork_id,
    v_clean_author,
    v_clean_text,
    v_visitor_id,
    v_token_hash,
    now()
  )
  RETURNING
    public.artwork_comments.id,
    public.artwork_comments.artwork_id,
    public.artwork_comments.author,
    public.artwork_comments.text,
    public.artwork_comments.created_at,
    public.artwork_comments.updated_at,
    true AS is_owner;
END;
$$;

-- 9. Secure RPC: Update owned comment with optimistic concurrency check
DROP FUNCTION IF EXISTS public.update_artwork_comment(uuid, text, text, text, timestamptz);
CREATE FUNCTION public.update_artwork_comment(
  p_comment_id uuid,
  p_artwork_id text,
  p_visitor_token text,
  p_text text,
  p_expected_updated_at timestamptz DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  artwork_id text,
  author text,
  text text,
  created_at timestamptz,
  updated_at timestamptz,
  is_owner boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_artwork_id text;
  v_clean_text text;
  v_token_hash text;
  v_row public.artwork_comments%ROWTYPE;
BEGIN
  IF p_comment_id IS NULL THEN
    RAISE EXCEPTION 'Invalid comment identifier.';
  END IF;

  v_artwork_id := btrim(coalesce(p_artwork_id, ''));
  IF v_artwork_id = '' OR v_artwork_id !~ '^[a-zA-Z0-9_-]{1,80}$' THEN
    RAISE EXCEPTION 'Invalid artwork identifier.';
  END IF;

  v_clean_text := left(btrim(coalesce(p_text, '')), 500);
  IF char_length(v_clean_text) = 0 THEN
    RAISE EXCEPTION 'Comment text cannot be empty.';
  END IF;

  IF p_visitor_token IS NULL
     OR char_length(p_visitor_token) NOT BETWEEN 32 AND 128
     OR p_visitor_token !~ '^[a-zA-Z0-9_-]+$' THEN
    RAISE EXCEPTION 'Missing or invalid visitor ownership token.';
  END IF;

  v_token_hash := encode(digest(p_visitor_token, 'sha256'), 'hex');

  SELECT *
  INTO v_row
  FROM public.artwork_comments c
  WHERE c.id = p_comment_id
    AND c.artwork_id = v_artwork_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Comment not found.';
  END IF;

  IF v_row.visitor_token_hash IS NULL OR v_row.visitor_token_hash <> v_token_hash THEN
    RAISE EXCEPTION 'You can only edit your own comments.';
  END IF;

  IF p_expected_updated_at IS NOT NULL
     AND date_trunc('milliseconds', v_row.updated_at) <> date_trunc('milliseconds', p_expected_updated_at) THEN
    RAISE EXCEPTION 'This comment was updated elsewhere. Please reload and try again.';
  END IF;

  RETURN QUERY
  UPDATE public.artwork_comments c
  SET
    text = v_clean_text,
    updated_at = now()
  WHERE c.id = p_comment_id
  RETURNING
    c.id,
    c.artwork_id,
    CASE
      WHEN c.author IS NULL OR btrim(c.author) = '' OR c.author = 'Anonymous Visitor'
        THEN 'Guest'
      ELSE c.author
    END AS author,
    c.text,
    c.created_at,
    c.updated_at,
    true AS is_owner;
END;
$$;

-- 10. Secure RPC: Delete owned comment
CREATE OR REPLACE FUNCTION public.delete_artwork_comment(
  p_comment_id uuid,
  p_artwork_id text,
  p_visitor_token text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_artwork_id text;
  v_token_hash text;
  v_row public.artwork_comments%ROWTYPE;
BEGIN
  IF p_comment_id IS NULL THEN
    RAISE EXCEPTION 'Invalid comment identifier.';
  END IF;

  v_artwork_id := btrim(coalesce(p_artwork_id, ''));
  IF v_artwork_id = '' OR v_artwork_id !~ '^[a-zA-Z0-9_-]{1,80}$' THEN
    RAISE EXCEPTION 'Invalid artwork identifier.';
  END IF;

  IF p_visitor_token IS NULL
     OR char_length(p_visitor_token) NOT BETWEEN 32 AND 128
     OR p_visitor_token !~ '^[a-zA-Z0-9_-]+$' THEN
    RAISE EXCEPTION 'Missing or invalid visitor ownership token.';
  END IF;

  v_token_hash := encode(digest(p_visitor_token, 'sha256'), 'hex');

  SELECT *
  INTO v_row
  FROM public.artwork_comments c
  WHERE c.id = p_comment_id
    AND c.artwork_id = v_artwork_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Comment not found.';
  END IF;

  IF v_row.visitor_token_hash IS NULL OR v_row.visitor_token_hash <> v_token_hash THEN
    RAISE EXCEPTION 'You can only delete your own comments.';
  END IF;

  DELETE FROM public.artwork_comments c
  WHERE c.id = p_comment_id;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.get_artwork_comments(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_artwork_comments(text, text) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.add_artwork_comment(text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_artwork_comment(text, text, text, text, text) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.update_artwork_comment(uuid, text, text, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_artwork_comment(uuid, text, text, text, timestamptz) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.delete_artwork_comment(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_artwork_comment(uuid, text, text) TO anon, authenticated;
