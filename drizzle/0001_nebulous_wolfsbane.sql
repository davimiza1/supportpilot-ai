CREATE TABLE `ticket_states` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ticket_id` integer NOT NULL,
	`owner_email` text NOT NULL,
	`status` text NOT NULL,
	`priority` text NOT NULL,
	`updated_at` text NOT NULL
);
