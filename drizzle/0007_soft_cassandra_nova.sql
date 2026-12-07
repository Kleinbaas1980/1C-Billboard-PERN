CREATE TABLE `asset_contracts` (
	`id` text PRIMARY KEY NOT NULL,
	`asset_id` text NOT NULL,
	`name` text NOT NULL,
	`content_type` text NOT NULL,
	`storage_key` text NOT NULL,
	`signed_date` text NOT NULL,
	`expiry_date` text NOT NULL,
	`uploaded_at` text NOT NULL,
	`uploaded_by` text NOT NULL,
	FOREIGN KEY (`asset_id`) REFERENCES `assets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `asset_contracts_asset_expiry` ON `asset_contracts` (`asset_id`,`expiry_date`);--> statement-breakpoint
CREATE TABLE `owner_details` (
	`owner` text PRIMARY KEY NOT NULL,
	`project_manager` text NOT NULL,
	`manager_email` text DEFAULT '' NOT NULL,
	`manager_phone` text DEFAULT '' NOT NULL,
	`updated_at` text NOT NULL
);
