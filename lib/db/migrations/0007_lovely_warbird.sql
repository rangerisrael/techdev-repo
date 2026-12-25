CREATE TABLE "site_theme" (
	"id" serial PRIMARY KEY NOT NULL,
	"light" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
