import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_daily_logs_sleep_quality" AS ENUM('poor', 'okay', 'good', 'great');
  CREATE TYPE "public"."enum_daily_logs_workout_done" AS ENUM('yes', 'no');
  CREATE TABLE "daily_logs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"member_id" integer NOT NULL,
  	"date" varchar NOT NULL,
  	"water_glasses" numeric,
  	"sleep_quality" "enum_daily_logs_sleep_quality",
  	"workout_done" "enum_daily_logs_workout_done",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "homepage_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"title" varchar NOT NULL
  );
  
  ALTER TABLE "homepage_founder_slides" ALTER COLUMN "photo_id" DROP NOT NULL;
  ALTER TABLE "homepage_founder_slides" ALTER COLUMN "caption" DROP NOT NULL;
  ALTER TABLE "homepage_founder_slides" ALTER COLUMN "message" DROP NOT NULL;
  ALTER TABLE "homepage" ALTER COLUMN "founder_author" DROP NOT NULL;
  ALTER TABLE "homepage" ALTER COLUMN "founder_author_title" DROP NOT NULL;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "daily_logs_id" integer;
  ALTER TABLE "daily_logs" ADD CONSTRAINT "daily_logs_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_videos" ADD CONSTRAINT "homepage_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "daily_logs_member_idx" ON "daily_logs" USING btree ("member_id");
  CREATE INDEX "daily_logs_date_idx" ON "daily_logs" USING btree ("date");
  CREATE INDEX "daily_logs_updated_at_idx" ON "daily_logs" USING btree ("updated_at");
  CREATE INDEX "daily_logs_created_at_idx" ON "daily_logs" USING btree ("created_at");
  CREATE UNIQUE INDEX "member_date_idx" ON "daily_logs" USING btree ("member_id","date");
  CREATE INDEX "homepage_videos_order_idx" ON "homepage_videos" USING btree ("_order");
  CREATE INDEX "homepage_videos_parent_id_idx" ON "homepage_videos" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_daily_logs_fk" FOREIGN KEY ("daily_logs_id") REFERENCES "public"."daily_logs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_daily_logs_id_idx" ON "payload_locked_documents_rels" USING btree ("daily_logs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "daily_logs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_videos" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "daily_logs" CASCADE;
  DROP TABLE "homepage_videos" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_daily_logs_fk";
  
  DROP INDEX "payload_locked_documents_rels_daily_logs_id_idx";
  ALTER TABLE "homepage_founder_slides" ALTER COLUMN "photo_id" SET NOT NULL;
  ALTER TABLE "homepage_founder_slides" ALTER COLUMN "caption" SET NOT NULL;
  ALTER TABLE "homepage_founder_slides" ALTER COLUMN "message" SET NOT NULL;
  ALTER TABLE "homepage" ALTER COLUMN "founder_author" SET NOT NULL;
  ALTER TABLE "homepage" ALTER COLUMN "founder_author_title" SET NOT NULL;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "daily_logs_id";
  DROP TYPE "public"."enum_daily_logs_sleep_quality";
  DROP TYPE "public"."enum_daily_logs_workout_done";`)
}
