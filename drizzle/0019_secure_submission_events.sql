ALTER TABLE public.assignment_submission_events ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
REVOKE ALL ON TABLE public.assignment_submission_events FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
GRANT ALL ON TABLE public.assignment_submission_events TO service_role;
--> statement-breakpoint
REVOKE ALL ON SEQUENCE public.assignment_submission_events_id_seq FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
GRANT USAGE, SELECT ON SEQUENCE public.assignment_submission_events_id_seq TO service_role;
--> statement-breakpoint
CREATE POLICY "assignment_submission_events_server_access" ON public.assignment_submission_events
  FOR ALL TO service_role USING (true) WITH CHECK (true);
