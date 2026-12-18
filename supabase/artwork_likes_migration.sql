-- ============================================================================
-- Artwork Likes: Atomic Toggle, No Caller-Controlled Initial Counts & Safety
-- Run this script in Supabase Dashboard -> SQL Editor -> New query
-- Safe to re-run (idempotent) and preserves all existing counts & voter rows.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.artwork_likes (
  artwork_id text PRIMARY KEY,
  like_count integer NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.artwork_like_voters (
  artwork_id text NOT NULL,
  visitor_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (artwork_id, visitor_id)
);

CREATE INDEX IF NOT EXISTS idx_artwork_like_voters_visitor
  ON public.artwork_like_voters (visitor_id);

-- Idempotently seed known portfolio artworks without overwriting existing counts
INSERT INTO public.artwork_likes (artwork_id, like_count)
VALUES
  ('artwork-007', 7),
  ('artwork-003', 5),
  ('artwork-004', 6),
  ('artwork-001', 4),
  ('artwork-002', 6),
  ('artwork-005', 3),
  ('artwork-006', 5),
  ('artwork-008', 4)
ON CONFLICT (artwork_id) DO NOTHING;

ALTER TABLE public.artwork_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artwork_like_voters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "artwork_likes_select_public" ON public.artwork_likes;
CREATE POLICY "artwork_likes_select_public"
  ON public.artwork_likes
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "artwork_likes_deny_direct_write" ON public.artwork_likes;
CREATE POLICY "artwork_likes_deny_direct_write"
  ON public.artwork_likes
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS "artwork_like_voters_deny_direct" ON public.artwork_like_voters;
CREATE POLICY "artwork_like_voters_deny_direct"
  ON public.artwork_like_voters
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- Remove legacy 3-argument overloads that accepted caller-controlled p_initial_likes
DROP FUNCTION IF EXISTS public.get_artwork_like_state(text, text, integer);
DROP FUNCTION IF EXISTS public.toggle_artwork_like(text, text, integer);

-- Fetch current like count and whether this visitor has liked the artwork.
-- Never accepts caller-supplied initial counts and never inserts rows on read.
CREATE OR REPLACE FUNCTION public.get_artwork_like_state(
  p_artwork_id text,
  p_visitor_id text DEFAULT NULL
)
RETURNS TABLE (
  like_count integer,
  has_liked boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_artwork_id text;
  v_visitor_id text;
  v_count integer := 0;
  v_has_liked boolean := false;
BEGIN
  v_artwork_id := btrim(coalesce(p_artwork_id, ''));
  IF v_artwork_id = '' OR v_artwork_id !~ '^[a-zA-Z0-9_-]{1,80}$' THEN
    RETURN QUERY SELECT 0, false;
    RETURN;
  END IF;

  SELECT al.like_count INTO v_count
  FROM public.artwork_likes al
  WHERE al.artwork_id = v_artwork_id;

  v_visitor_id := btrim(coalesce(p_visitor_id, ''));
  IF v_visitor_id <> '' AND v_visitor_id ~ '^[a-zA-Z0-9_-]{8,128}$' THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.artwork_like_voters v
      WHERE v.artwork_id = v_artwork_id
        AND v.visitor_id = v_visitor_id
    ) INTO v_has_liked;
  END IF;

  RETURN QUERY SELECT coalesce(v_count, 0), v_has_liked;
END;
$$;

-- Atomically and concurrency-safely toggle a visitor's like.
-- Locks the artwork_likes row and only increments/decrements when the voter
-- record is actually inserted/deleted.
CREATE OR REPLACE FUNCTION public.toggle_artwork_like(
  p_artwork_id text,
  p_visitor_id text
)
RETURNS TABLE (
  like_count integer,
  has_liked boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_artwork_id text;
  v_visitor_id text;
  v_current_count integer;
  v_new_count integer;
  v_new_liked boolean;
BEGIN
  v_artwork_id := btrim(coalesce(p_artwork_id, ''));
  IF v_artwork_id = '' OR v_artwork_id !~ '^[a-zA-Z0-9_-]{1,80}$' THEN
    RAISE EXCEPTION 'Invalid artwork identifier.';
  END IF;

  v_visitor_id := btrim(coalesce(p_visitor_id, ''));
  IF v_visitor_id = '' OR v_visitor_id !~ '^[a-zA-Z0-9_-]{8,128}$' THEN
    RAISE EXCEPTION 'Invalid visitor identifier.';
  END IF;

  -- Lock the artwork counter row to serialize concurrent toggles for this artwork
  SELECT al.like_count
  INTO v_current_count
  FROM public.artwork_likes al
  WHERE al.artwork_id = v_artwork_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Artwork not found.';
  END IF;

  -- Attempt atomic unlike first
  DELETE FROM public.artwork_like_voters v
  WHERE v.artwork_id = v_artwork_id
    AND v.visitor_id = v_visitor_id;

  IF FOUND THEN
    UPDATE public.artwork_likes al
    SET like_count = greatest(0, al.like_count - 1),
        updated_at = now()
    WHERE al.artwork_id = v_artwork_id
    RETURNING al.like_count INTO v_new_count;

    v_new_liked := false;
  ELSE
    -- Attempt atomic like; increment count only if a new voter row was inserted
    INSERT INTO public.artwork_like_voters (artwork_id, visitor_id)
    VALUES (v_artwork_id, v_visitor_id)
    ON CONFLICT (artwork_id, visitor_id) DO NOTHING;

    IF FOUND THEN
      UPDATE public.artwork_likes al
      SET like_count = al.like_count + 1,
          updated_at = now()
      WHERE al.artwork_id = v_artwork_id
      RETURNING al.like_count INTO v_new_count;
    ELSE
      v_new_count := v_current_count;
    END IF;

    v_new_liked := true;
  END IF;

  RETURN QUERY SELECT v_new_count, v_new_liked;
END;
$$;

REVOKE ALL ON FUNCTION public.get_artwork_like_state(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_artwork_like_state(text, text) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.toggle_artwork_like(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.toggle_artwork_like(text, text) TO anon, authenticated;
