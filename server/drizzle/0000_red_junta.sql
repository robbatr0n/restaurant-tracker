CREATE TYPE "public"."price_range" AS ENUM('£', '££', '£££', '££££');--> statement-breakpoint
CREATE TYPE "public"."status" AS ENUM('want_to_try', 'been');--> statement-breakpoint
CREATE TABLE "restaurants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" varchar(255) NOT NULL,
	"cuisine" varchar(100),
	"city" varchar(100),
	"address" text,
	"lat" numeric(10, 7),
	"lng" numeric(10, 7),
	"price_range" "price_range",
	"source" varchar(255),
	"status" "status" DEFAULT 'want_to_try' NOT NULL,
	"visited_at" timestamp,
	"notes" text,
	"google_place_id" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "restaurants" ADD CONSTRAINT "restaurants_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;