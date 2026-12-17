CREATE TABLE public.portal_owners (
  email text PRIMARY KEY,
  user_id uuid UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.portal_owners TO service_role;
ALTER TABLE public.portal_owners ENABLE ROW LEVEL SECURITY;
INSERT INTO public.portal_owners (email) VALUES ('info@fortega.ca');

CREATE OR REPLACE FUNCTION public.is_portal_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  select exists (select 1 from public.portal_owners where user_id = auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.is_portal_owner() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_portal_owner() TO authenticated, service_role;

CREATE TABLE public.resource_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'draft',
  content jsonb NOT NULL,
  review jsonb NOT NULL DEFAULT '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT resource_articles_status_check CHECK (status IN ('draft', 'published')),
  CONSTRAINT resource_articles_slug_check CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
CREATE INDEX resource_articles_status_idx ON public.resource_articles (status, published_at DESC);

GRANT SELECT (slug, status, content, published_at, updated_at) ON public.resource_articles TO anon;
GRANT SELECT, UPDATE ON public.resource_articles TO authenticated;
GRANT ALL ON public.resource_articles TO service_role;
ALTER TABLE public.resource_articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors read published articles" ON public.resource_articles
  FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "Portal owner reads all articles" ON public.resource_articles
  FOR SELECT TO authenticated USING ((select public.is_portal_owner()));
CREATE POLICY "Portal owner updates articles" ON public.resource_articles
  FOR UPDATE TO authenticated USING ((select public.is_portal_owner())) WITH CHECK ((select public.is_portal_owner()));