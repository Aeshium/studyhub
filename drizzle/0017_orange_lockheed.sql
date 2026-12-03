ALTER TABLE "assignments" ADD COLUMN "subject_id" text DEFAULT 'tin-hoc' NOT NULL;--> statement-breakpoint
ALTER TABLE "assignments" ADD COLUMN "skill_id" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "source_key" text;--> statement-breakpoint
ALTER TABLE "topics" ADD COLUMN "subject_id" text DEFAULT 'tin-hoc' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "questions_source_key_unique" ON "questions" USING btree ("source_key");