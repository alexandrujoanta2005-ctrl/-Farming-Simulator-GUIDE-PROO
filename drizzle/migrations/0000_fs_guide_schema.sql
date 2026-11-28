CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  emoji text NOT NULL DEFAULT '🚜',
  description text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read categories" ON public.categories FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  brand text NOT NULL DEFAULT '',
  horsepower int,
  difficulty text NOT NULL DEFAULT 'începător',
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.guides TO anon, authenticated;
GRANT ALL ON public.guides TO service_role;
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read guides" ON public.guides FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.messages TO anon, authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read messages" ON public.messages FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  link text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.notifications TO anon, authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read notifications" ON public.notifications FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.categories (slug, name, emoji, description, sort_order) VALUES
('tractoare-mici','Tractoare mici','🚜','Tractoare compacte, până la 120 CP',1),
('tractoare-medii','Tractoare medii','🚜','Tractoare versatile, 120–250 CP',2),
('tractoare-mari','Tractoare mari','🏋️','Tractoare puternice, peste 250 CP',3),
('combine','Combine','🌾','Combine pentru recoltare',4),
('utilaje','Utilaje','⚙️','Pluguri, semănători, cultivatoare și altele',5),
('remorci','Remorci','🚛','Remorci și transport',6),
('culturi','Culturi','🌱','Ghiduri pentru fiecare cultură',7),
('animale','Animale','🐄','Creșterea animalelor',8),
('harti','Hărți','🗺️','Hărțile din FS25',9),
('moduri','Moduri','🧩','Moduri recomandate',10),
('incepatori','Ghiduri pentru începători','📘','Primii pași în FS25',11);