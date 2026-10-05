CREATE TABLE `upload_attempts` (
	`email` text PRIMARY KEY NOT NULL,
	`window` text NOT NULL,
	`count` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `upload_passwords` (
	`email` text PRIMARY KEY NOT NULL,
	`salt` text NOT NULL,
	`hash` text NOT NULL,
	`version` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `upload_unlocks` (
	`token` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`asset_id` text NOT NULL,
	`version` text NOT NULL,
	`expires` text NOT NULL
);
