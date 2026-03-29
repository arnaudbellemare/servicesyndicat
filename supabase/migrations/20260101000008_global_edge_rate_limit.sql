-- Global rate limiting for Edge Functions (shared across all isolates).
-- Called only with service_role from send-notification.

CREATE TABLE IF NOT EXISTS public.edge_rate_limits (
  bucket_key text PRIMARY KEY,
  request_count int NOT NULL DEFAULT 0,
  window_start timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.edge_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.edge_rate_limits FROM PUBLIC;
REVOKE ALL ON public.edge_rate_limits FROM anon, authenticated;
GRANT ALL ON public.edge_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION public.check_edge_rate_limit(
  p_bucket_key text,
  p_window_seconds int,
  p_max_requests int
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_count int;
  v_start timestamptz;
  v_retry int := 1;
BEGIN
  IF p_bucket_key IS NULL OR length(trim(p_bucket_key)) < 1 OR p_window_seconds < 1 OR p_max_requests < 1 THEN
    RETURN jsonb_build_object('allowed', true, 'retry_after_sec', 0);
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext(p_bucket_key), 442011);

  SELECT el.request_count, el.window_start INTO v_count, v_start
  FROM public.edge_rate_limits el
  WHERE el.bucket_key = p_bucket_key;

  IF NOT FOUND THEN
    INSERT INTO public.edge_rate_limits (bucket_key, request_count, window_start)
    VALUES (p_bucket_key, 1, v_now);
    RETURN jsonb_build_object('allowed', true, 'retry_after_sec', 0);
  END IF;

  IF v_now >= v_start + (p_window_seconds * interval '1 second') THEN
    UPDATE public.edge_rate_limits
    SET request_count = 1, window_start = v_now
    WHERE bucket_key = p_bucket_key;
    RETURN jsonb_build_object('allowed', true, 'retry_after_sec', 0);
  END IF;

  IF v_count >= p_max_requests THEN
    v_retry := GREATEST(
      1,
      CEIL(EXTRACT(EPOCH FROM (v_start + (p_window_seconds * interval '1 second') - v_now)))::int
    );
    RETURN jsonb_build_object('allowed', false, 'retry_after_sec', v_retry);
  END IF;

  UPDATE public.edge_rate_limits
  SET request_count = request_count + 1
  WHERE bucket_key = p_bucket_key;

  RETURN jsonb_build_object('allowed', true, 'retry_after_sec', 0);
END;
$$;

REVOKE ALL ON FUNCTION public.check_edge_rate_limit(text, int, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_edge_rate_limit(text, int, int) TO service_role;
