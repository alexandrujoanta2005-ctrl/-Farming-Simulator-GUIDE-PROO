ALTER TABLE public.guides
  ADD COLUMN price integer,
  ADD COLUMN game text NOT NULL DEFAULT 'FS25',
  ADD COLUMN mod_link text,
  ADD COLUMN specs text NOT NULL DEFAULT '',
  ADD COLUMN published boolean NOT NULL DEFAULT true;
DROP POLICY "auth read guides" ON public.guides;
CREATE POLICY "auth read guides" ON public.guides FOR SELECT TO authenticated
  USING (published OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "public read images" ON storage.objects FOR SELECT USING (bucket_id = 'images');
CREATE POLICY "admin insert images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin update images" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin delete images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'images' AND public.has_role(auth.uid(), 'admin'));