CREATE TABLE "assignment_submission_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"submission_id" integer NOT NULL,
	"event_type" text NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assignment_submission_events_type_check" CHECK ("assignment_submission_events"."event_type" in ('visibility_hidden', 'visibility_visible', 'window_blur', 'window_focus', 'fullscreen_enter', 'fullscreen_exit'))
);
--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "assessment_type" text DEFAULT 'practice' NOT NULL;--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "opens_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "results_published_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assignment_submission_events" ADD CONSTRAINT "assignment_submission_events_submission_id_assignment_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."assignment_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "assignment_submission_events_submission_time_idx" ON "assignment_submission_events" USING btree ("submission_id","recorded_at");--> statement-breakpoint
CREATE INDEX "assignments_course_assessment_idx" ON "assignments" USING btree ("course_id","assessment_type","is_published");--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_assessment_type_check" CHECK ("assignments"."assessment_type" in ('practice', 'exam'));