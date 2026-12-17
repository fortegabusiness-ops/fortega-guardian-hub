REVOKE ALL ON public.portal_owners FROM anon, authenticated;
REVOKE ALL ON public.resource_articles FROM anon, authenticated;
GRANT SELECT (slug, status, content, published_at, updated_at) ON public.resource_articles TO anon;
GRANT SELECT, UPDATE ON public.resource_articles TO authenticated;