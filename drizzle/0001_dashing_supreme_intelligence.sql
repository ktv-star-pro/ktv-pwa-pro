CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userName` varchar(255) NOT NULL,
	`transId` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `payments_transId_unique` UNIQUE(`transId`)
);
--> statement-breakpoint
CREATE TABLE `songs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`artist` varchar(255) NOT NULL,
	`youtubeId` varchar(100) NOT NULL,
	`language` enum('Myanmar','English','Thai','Chinese','Korean') NOT NULL DEFAULT 'English',
	`genre` enum('Pop','Rock','Ballad','R&B','Hip-Hop','Jazz','Classical') NOT NULL DEFAULT 'Pop',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `songs_id` PRIMARY KEY(`id`)
);
