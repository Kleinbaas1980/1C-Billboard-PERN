CREATE TABLE `deletion_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`asset_id` text NOT NULL,
	`requested_by` text NOT NULL,
	`requester_name` text NOT NULL,
	`reason` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL,
	`reviewed_by` text,
	`reviewed_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `one_pending_deletion_per_asset` ON `deletion_requests` (`asset_id`) WHERE "deletion_requests"."status" = 'pending';--> statement-breakpoint
ALTER TABLE `assets` ADD `deleted_at` text;