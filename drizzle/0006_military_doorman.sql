CREATE TABLE `asset_visits` (
	`id` text PRIMARY KEY NOT NULL,
	`asset_id` text NOT NULL,
	`assessor_id` text NOT NULL,
	`assessor_email` text NOT NULL,
	`assessor_name` text NOT NULL,
	`scanned_at` text NOT NULL,
	FOREIGN KEY (`asset_id`) REFERENCES `assets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `asset_visits_asset_time` ON `asset_visits` (`asset_id`,`scanned_at`);--> statement-breakpoint
ALTER TABLE `photos` ADD `uploaded_at` text;--> statement-breakpoint
ALTER TABLE `photos` ADD `uploaded_by` text;--> statement-breakpoint
ALTER TABLE `photos` ADD `comment` text;--> statement-breakpoint
ALTER TABLE `photos` ADD `visit_id` text;--> statement-breakpoint
ALTER TABLE `photos` ADD `stamped_key` text;