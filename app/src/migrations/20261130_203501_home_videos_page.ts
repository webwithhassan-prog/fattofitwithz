import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "home_videos_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "home_videos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  -- Keep the videos: move them from Homepage text (old tab) to the new "Homepage videos" page.
  INSERT INTO "home_videos" ("updated_at", "created_at") VALUES (now(), now());
  INSERT INTO "home_videos_videos" ("_order", "_parent_id", "id", "url", "title")
    SELECT "_order", (SELECT "id" FROM "home_videos" ORDER BY "id" LIMIT 1), "id", "url", "title" FROM "homepage_videos";
  DROP TABLE "homepage_videos" CASCADE;
  ALTER TABLE "home_videos_videos" ADD CONSTRAINT "home_videos_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_videos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_videos_videos_order_idx" ON "home_videos_videos" USING btree ("_order");
  CREATE INDEX "home_videos_videos_parent_id_idx" ON "home_videos_videos" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "homepage_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"title" varchar NOT NULL
  );
  
  DROP TABLE "home_videos_videos" CASCADE;
  DROP TABLE "home_videos" CASCADE;
  ALTER TABLE "homepage_videos" ADD CONSTRAINT "homepage_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "homepage_videos_order_idx" ON "homepage_videos" USING btree ("_order");
  CREATE INDEX "homepage_videos_parent_id_idx" ON "homepage_videos" USING btree ("_parent_id");`)
}
