DROP INDEX `productos_categoria_idx` ON `productos`;--> statement-breakpoint
ALTER TABLE `productos` MODIFY COLUMN `categoria_id` int NOT NULL;--> statement-breakpoint
ALTER TABLE `productos` ADD CONSTRAINT `productos_categoria_id_categorias_id_fk` FOREIGN KEY (`categoria_id`) REFERENCES `categorias`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `productos_categoria_idx` ON `productos` (`categoria_id`);--> statement-breakpoint
ALTER TABLE `productos` DROP COLUMN `categoria`;