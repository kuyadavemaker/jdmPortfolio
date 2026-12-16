-- ============================================================================
-- Contact Messages: Secure Visitor Inquiry Storage
-- Run this script in Supabase Dashboard -> SQL Editor -> New query
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contact_messages_name_chk CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
  CONSTRAINT contact_messages_email_chk CHECK (char_length(btrim(email)) BETWEEN 3 AND 120),
  CONSTRAINT contact_messages_message_chk CHECK (char_length(btrim(message)) BETWEEN 1 AND 2000)
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON public.contact_messages (created_at DESC);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Visitors can submit messages, but cannot read, update, or delete anyone's inquiries
DROP POLICY IF EXISTS "contact_messages_insert_public" ON public.contact_messages;
CREATE POLICY "contact_messages_insert_public"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(btrim(name)) BETWEEN 1 AND 80
    AND char_length(btrim(email)) BETWEEN 3 AND 120
    AND char_length(btrim(message)) BETWEEN 1 AND 2000
  );

DROP POLICY IF EXISTS "contact_messages_deny_select" ON public.contact_messages;
CREATE POLICY "contact_messages_deny_select"
  ON public.contact_messages
  FOR SELECT
  TO anon, authenticated
  USING (false);

DROP POLICY IF EXISTS "contact_messages_deny_update" ON public.contact_messages;
CREATE POLICY "contact_messages_deny_update"
  ON public.contact_messages
  FOR UPDATE
  TO anon, authenticated
  USING (false);

DROP POLICY IF EXISTS "contact_messages_deny_delete" ON public.contact_messages;
CREATE POLICY "contact_messages_deny_delete"
  ON public.contact_messages
  FOR DELETE
  TO anon, authenticated
  USING (false);
