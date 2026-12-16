-- ============================================================================
-- Artwork Comments: Edit, Delete, Ownership & Concurrency Migration
-- Run this script in Supabase Dashboard -> SQL Editor -> New query
-- Safe to re-run (idempotent) and preserves all existing comment records.
-- ============================================================================

-- 1. Ensure pgcrypto is available for SHA-256 token verification
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 2. Ensure base table exists (matches existing schema)
CREATE TABLE IF NOT EXISTS public.artwork_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id text NOT NULL,
  author text NOT NULL DEFAULT 'Anonymous Visitor',
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Non-destructive column additions for ownership & edit tracking
ALTER TABLE public.artwork_comments
  ADD COLUMN IF NOT EXISTS visitor_id text,
  ADD COLUMN IF NOT EXISTS visitor_token_hash text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- Backfill updated_at for pre-existing rows so created_at == updated_at initially
UPDATE public.artwork_comments
SET updated_at = created_at
WHERE updated_at IS DISTINCT FROM created_at
  AND visitor_token_hash IS NULL;

-- 4. Data integrity constraints (added idempotently)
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

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.artwork_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "artwork_comments_select_public" ON public.artwork_comments;
CREATE POLICY "artwork_comments_select_public"
  ON public.artwork_comments
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "artwork_comments_insert_public" ON public.artwork_comments;
CREATE POLICY "artwork_comments_insert_public"
  ON public.artwork_comments
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(btrim(text)) BETWEEN 1 AND 500
    AND (author IS NULL OR char_length(author) <= 40)
    AND (visitor_token_hash IS NULL OR char_length(visitor_token_hash) = 64)
  );

-- Block direct anon/authenticated UPDATE and DELETE; mutations must go through
-- the secure RPC functions below so SHA-256 visitor token ownership is verified.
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

-- 7. Secure RPC: Update owned comment with optimistic concurrency check
CREATE OR REPLACE FUNCTION public.update_artwork_comment(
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
  visitor_id text,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_clean_text text;
  v_token_hash text;
  v_row public.artwork_comments%ROWTYPE;
BEGIN
  v_clean_text := left(btrim(coalesce(p_text, '')), 500);
  IF char_length(v_clean_text) = 0 THEN
    RAISE EXCEPTION 'Comment text cannot be empty.';
  END IF;

  IF coalesce(p_visitor_token, '') = '' THEN
    RAISE EXCEPTION 'Missing visitor ownership token.';
  END IF;

  v_token_hash := encode(digest(p_visitor_token, 'sha256'), 'hex');

  SELECT *
  INTO v_row
  FROM public.artwork_comments c
  WHERE c.id = p_comment_id
    AND c.artwork_id = p_artwork_id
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
  RETURNING c.id, c.artwork_id, c.author, c.text, c.visitor_id, c.created_at, c.updated_at;
END;
$$;

-- 8. Secure RPC: Delete owned comment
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
  v_token_hash text;
  v_row public.artwork_comments%ROWTYPE;
BEGIN
  IF coalesce(p_visitor_token, '') = '' THEN
    RAISE EXCEPTION 'Missing visitor ownership token.';
  END IF;

  v_token_hash := encode(digest(p_visitor_token, 'sha256'), 'hex');

  SELECT *
  INTO v_row
  FROM public.artwork_comments c
  WHERE c.id = p_comment_id
    AND c.artwork_id = p_artwork_id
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

REVOKE ALL ON FUNCTION public.update_artwork_comment(uuid, text, text, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_artwork_comment(uuid, text, text, text, timestamptz) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.delete_artwork_comment(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_artwork_comment(uuid, text, text) TO anon, authenticated;
