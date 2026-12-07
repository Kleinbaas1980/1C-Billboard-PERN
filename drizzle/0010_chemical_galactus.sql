CREATE TABLE `asset_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`asset_id` text NOT NULL,
	`category` text NOT NULL,
	`name` text NOT NULL,
	`content_type` text NOT NULL,
	`storage_key` text NOT NULL,
	`uploaded_at` text NOT NULL,
	`uploaded_by` text NOT NULL,
	FOREIGN KEY (`asset_id`) REFERENCES `assets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `billboard_approvals` (
	`asset_id` text PRIMARY KEY NOT NULL,
	`status` text DEFAULT 'Not submitted' NOT NULL,
	`reference` text DEFAULT '' NOT NULL,
	`submitted_date` text DEFAULT '' NOT NULL,
	`approved_date` text DEFAULT '' NOT NULL,
	`expiry_date` text DEFAULT '' NOT NULL,
	`comments` text DEFAULT '' NOT NULL,
	`updated_at` text NOT NULL,
	`updated_by` text NOT NULL,
	FOREIGN KEY (`asset_id`) REFERENCES `assets`(`id`) ON UPDATE no action ON DELETE no action
);
