CREATE TABLE public.feedback_submissions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, kind text NOT NULL DEFAULT 'sugestie' CHECK (kind IN ('sugestie','problema','altele')), body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000), created_at timestamptz NOT NULL DEFAULT now(), read_at timestamptz);
GRANT INSERT, SELECT, UPDATE ON public.feedback_submissions TO authenticated;
GRANT ALL ON public.feedback_submissions TO service_role;
ALTER TABLE public.feedback_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members submit feedback" ON public.feedback_submissions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) = false);
CREATE POLICY "primary admin reads feedback" ON public.feedback_submissions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "primary admin marks feedback read" ON public.feedback_submissions FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX feedback_created_idx ON public.feedback_submissions (created_at DESC);