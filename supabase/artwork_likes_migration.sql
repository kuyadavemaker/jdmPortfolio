-- ============================================================================
-- Artwork Likes: Persistent Counts & Duplicate-Like Prevention
-- Run this script in Supabase Dashboard -> SQL Editor -> New query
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

-- Fetch current like count and whether this visitor has liked the artwork
CREATE OR REPLACE FUNCTION public.get_artwork_like_state(
  p_artwork_id text,
  p_visitor_id text DEFAULT NULL,
  p_initial_likes integer DEFAULT 0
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
  v_count integer;
  v_has_liked boolean := false;
BEGIN
  INSERT INTO public.artwork_likes (artwork_id, like_count)
  VALUES (p_artwork_id, greatest(0, coalesce(p_initial_likes, 0)))
  ON CONFLICT (artwork_id) DO NOTHING;

  SELECT al.like_count INTO v_count
  FROM public.artwork_likes al
  WHERE al.artwork_id = p_artwork_id;

  IF coalesce(p_visitor_id, '') <> '' THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.artwork_like_voters v
      WHERE v.artwork_id = p_artwork_id
        AND v.visitor_id = p_visitor_id
    ) INTO v_has_liked;
  END IF;

  RETURN QUERY SELECT coalesce(v_count, greatest(0, coalesce(p_initial_likes, 0))), v_has_liked;
END;
$$;

-- Atomically toggle a visitor's like without allowing duplicate likes
CREATE OR REPLACE FUNCTION public.toggle_artwork_like(
  p_artwork_id text,
  p_visitor_id text,
  p_initial_likes integer DEFAULT 0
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
  v_exists boolean;
  v_new_count integer;
  v_new_liked boolean;
BEGIN
  IF coalesce(p_visitor_id, '') = '' THEN
    RAISE EXCEPTION 'Visitor identifier is required.';
  END IF;

  INSERT INTO public.artwork_likes (artwork_id, like_count)
  VALUES (p_artwork_id, greatest(0, coalesce(p_initial_likes, 0)))
  ON CONFLICT (artwork_id) DO NOTHING;

  SELECT EXISTS (
    SELECT 1
    FROM public.artwork_like_voters v
    WHERE v.artwork_id = p_artwork_id
      AND v.visitor_id = p_visitor_id
  ) INTO v_exists;

  IF v_exists THEN
    DELETE FROM public.artwork_like_voters v
    WHERE v.artwork_id = p_artwork_id
      AND v.visitor_id = p_visitor_id;

    UPDATE public.artwork_likes al
    SET like_count = greatest(0, al.like_count - 1),
        updated_at = now()
    WHERE al.artwork_id = p_artwork_id
    RETURNING al.like_count INTO v_new_count;

    v_new_liked := false;
  ELSE
    INSERT INTO public.artwork_like_voters (artwork_id, visitor_id)
    VALUES (p_artwork_id, p_visitor_id)
    ON CONFLICT (artwork_id, visitor_id) DO NOTHING;

    UPDATE public.artwork_likes al
    SET like_count = al.like_count + 1,
        updated_at = now()
    WHERE al.artwork_id = p_artwork_id
    RETURNING al.like_count INTO v_new_count;

    v_new_liked := true;
  END IF;

  RETURN QUERY SELECT v_new_count, v_new_liked;
END;
$$;

REVOKE ALL ON FUNCTION public.get_artwork_like_state(text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_artwork_like_state(text, text, integer) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.toggle_artwork_like(text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.toggle_artwork_like(text, text, integer) TO anon, authenticated;
