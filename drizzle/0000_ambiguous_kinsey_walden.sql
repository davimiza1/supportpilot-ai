CREATE TABLE `replies` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ticket_id` integer NOT NULL,
	`owner_email` text NOT NULL,
	`body` text NOT NULL,
	`created_at` text NOT NULL
);
