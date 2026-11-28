ALTER TABLE public.guides
  ADD COLUMN gallery text[] NOT NULL DEFAULT '{}',
  ADD COLUMN pros text NOT NULL DEFAULT '',
  ADD COLUMN cons text NOT NULL DEFAULT '',
  ADD COLUMN good_for text NOT NULL DEFAULT '',
  ADD COLUMN activities text NOT NULL DEFAULT '',
  ADD COLUMN tips text NOT NULL DEFAULT '',
  ADD COLUMN attributes jsonb NOT NULL DEFAULT '{}'::jsonb;