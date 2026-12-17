CREATE TABLE public.article_pipeline_state (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled boolean NOT NULL DEFAULT true,
  publish_mode text NOT NULL DEFAULT 'auto' CHECK (publish_mode IN ('auto', 'review')),
  paused_reason text,
  lease_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.article_pipeline_state (id) VALUES (1);

CREATE TABLE public.article_pipeline_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'collect' CHECK (status IN ('collect','choose','research','outline','write','faqs','finish','published','held','failed')),
  trigger text NOT NULL DEFAULT 'schedule',
  hold_for_review boolean NOT NULL DEFAULT false,
  attempts integer NOT NULL DEFAULT 0,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  article_id uuid,
  outcome text,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX article_pipeline_runs_created_idx ON public.article_pipeline_runs (created_at DESC);

ALTER TABLE public.article_pipeline_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_pipeline_runs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.article_pipeline_state FROM anon, authenticated;
REVOKE ALL ON public.article_pipeline_runs FROM anon, authenticated;
GRANT SELECT ON public.article_pipeline_state TO authenticated;
GRANT SELECT ON public.article_pipeline_runs TO authenticated;
GRANT ALL ON public.article_pipeline_state TO service_role;
GRANT ALL ON public.article_pipeline_runs TO service_role;

CREATE POLICY "Portal owner reads pipeline state" ON public.article_pipeline_state
  FOR SELECT TO authenticated USING ((select public.is_portal_owner()));
CREATE POLICY "Portal owner reads pipeline runs" ON public.article_pipeline_runs
  FOR SELECT TO authenticated USING ((select public.is_portal_owner()));