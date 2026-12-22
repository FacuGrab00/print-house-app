CREATE TABLE `configuracion` (
	`id` int NOT NULL,
	`nombre` varchar(120) NOT NULL,
	`tagline` varchar(160) NOT NULL,
	`descripcion` text NOT NULL,
	`whatsapp` varchar(30) NOT NULL,
	`instagram` varchar(60) NOT NULL DEFAULT '',
	`email` varchar(191) NOT NULL DEFAULT '',
	`horario` varchar(120) NOT NULL DEFAULT '',
	`ubicacion` varchar(160) NOT NULL DEFAULT '',
	`sena_sugerida` int NOT NULL DEFAULT 50,
	`alias_pago` varchar(120) NOT NULL DEFAULT '',
	`descuentos_cantidad` json NOT NULL DEFAULT ('[]'),
	`creado_en` timestamp NOT NULL DEFAULT (now()),
	`actualizado_en` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `configuracion_id` PRIMARY KEY(`id`)
);
