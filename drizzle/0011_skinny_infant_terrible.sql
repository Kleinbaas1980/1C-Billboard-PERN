CREATE TABLE `scan_forms` (
	`scope` text PRIMARY KEY NOT NULL,
	`data` text NOT NULL,
	`version` text NOT NULL,
	`updated_at` text NOT NULL,
	`updated_by` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `scan_submissions` (
	`visit_id` text PRIMARY KEY NOT NULL,
	`asset_id` text NOT NULL,
	`form_version` text NOT NULL,
	`form` text NOT NULL,
	`answers` text NOT NULL,
	`submitted_at` text NOT NULL,
	`submitted_by` text NOT NULL,
	`scanned_at` text NOT NULL,
	FOREIGN KEY (`visit_id`) REFERENCES `asset_visits`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`asset_id`) REFERENCES `assets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `scan_submissions_asset_time` ON `scan_submissions` (`asset_id`,`submitted_at`);