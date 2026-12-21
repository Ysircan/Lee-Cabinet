CREATE TABLE IF NOT EXISTS `boards` (
	`id` integer PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`content` text NOT NULL
);
