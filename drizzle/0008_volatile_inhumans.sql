CREATE TABLE `asset_assessments` (
	`id` text PRIMARY KEY NOT NULL,
	`asset_id` text NOT NULL,
	`assessment_date` text NOT NULL,
	`next_due_date` text NOT NULL,
	`recorded_at` text NOT NULL,
	`recorded_by` text NOT NULL,
	`condition` text NOT NULL,
	`priority` text NOT NULL,
	`snapshot` text NOT NULL,
	FOREIGN KEY (`asset_id`) REFERENCES `assets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `asset_assessments_asset_date` ON `asset_assessments` (`asset_id`,`recorded_at`);--> statement-breakpoint
ALTER TABLE `photos` ADD `deleted_at` text;