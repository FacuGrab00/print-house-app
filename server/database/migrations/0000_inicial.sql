CREATE TABLE `clientes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(160) NOT NULL,
	`telefono` varchar(40),
	`email` varchar(191),
	`instagram` varchar(60),
	`notas` text,
	`etiquetas` json NOT NULL DEFAULT ('[]'),
	`creado_en` timestamp NOT NULL DEFAULT (now()),
	`actualizado_en` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `clientes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `eventos_pedido` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pedido_id` int NOT NULL,
	`tipo` enum('creado','estado','pago','pago_eliminado','editado') NOT NULL,
	`mensaje` varchar(255) NOT NULL,
	`creado_por` int,
	`creado_en` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `eventos_pedido_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `items_pedido` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pedido_id` int NOT NULL,
	`producto_id` int,
	`nombre_producto` varchar(160) NOT NULL,
	`detalle` varchar(500),
	`cantidad` int NOT NULL,
	`precio_unitario` int NOT NULL,
	`subtotal` int NOT NULL,
	CONSTRAINT `items_pedido_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pagos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pedido_id` int NOT NULL,
	`monto` int NOT NULL,
	`medio` enum('transferencia','efectivo','mercadopago','otro') NOT NULL DEFAULT 'transferencia',
	`nota` varchar(255),
	`pagado_en` timestamp NOT NULL DEFAULT (now()),
	`creado_por` int,
	CONSTRAINT `pagos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pedidos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cliente_id` int NOT NULL,
	`estado` enum('nuevo','diseno','aprobacion','produccion','listo','entregado','cancelado') NOT NULL DEFAULT 'nuevo',
	`canal` enum('whatsapp','instagram','web','presencial') NOT NULL DEFAULT 'whatsapp',
	`entrega` enum('retiro','envio') NOT NULL DEFAULT 'retiro',
	`fecha_entrega` date,
	`notas` text,
	`notas_internas` text,
	`subtotal` int NOT NULL DEFAULT 0,
	`descuento` int NOT NULL DEFAULT 0,
	`total` int NOT NULL DEFAULT 0,
	`pagado` int NOT NULL DEFAULT 0,
	`creado_por` int,
	`creado_en` timestamp NOT NULL DEFAULT (now()),
	`actualizado_en` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pedidos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `productos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(160) NOT NULL,
	`nombre` varchar(160) NOT NULL,
	`categoria` enum('sublimacion','laser','papeleria','diseno') NOT NULL,
	`descripcion` text NOT NULL,
	`icono` varchar(60) NOT NULL DEFAULT 'lucide:package',
	`imagen_url` varchar(512),
	`precio` int NOT NULL,
	`cantidad_minima` int NOT NULL DEFAULT 1,
	`opciones` json NOT NULL DEFAULT ('[]'),
	`permite_texto` boolean NOT NULL DEFAULT true,
	`permite_archivo` boolean NOT NULL DEFAULT true,
	`destacado` boolean NOT NULL DEFAULT false,
	`activo` boolean NOT NULL DEFAULT true,
	`creado_en` timestamp NOT NULL DEFAULT (now()),
	`actualizado_en` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `productos_id` PRIMARY KEY(`id`),
	CONSTRAINT `productos_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `usuarios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(120) NOT NULL,
	`email` varchar(191) NOT NULL,
	`clave_hash` varchar(255),
	`google_id` varchar(64),
	`avatar_url` varchar(512),
	`rol` enum('admin','equipo') NOT NULL DEFAULT 'equipo',
	`activo` boolean NOT NULL DEFAULT true,
	`ultimo_ingreso` timestamp,
	`creado_en` timestamp NOT NULL DEFAULT (now()),
	`actualizado_en` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `usuarios_id` PRIMARY KEY(`id`),
	CONSTRAINT `usuarios_email_unique` UNIQUE(`email`),
	CONSTRAINT `usuarios_google_id_unique` UNIQUE(`google_id`)
);
--> statement-breakpoint
ALTER TABLE `eventos_pedido` ADD CONSTRAINT `eventos_pedido_pedido_id_pedidos_id_fk` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `eventos_pedido` ADD CONSTRAINT `eventos_pedido_creado_por_usuarios_id_fk` FOREIGN KEY (`creado_por`) REFERENCES `usuarios`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `items_pedido` ADD CONSTRAINT `items_pedido_pedido_id_pedidos_id_fk` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `items_pedido` ADD CONSTRAINT `items_pedido_producto_id_productos_id_fk` FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pagos` ADD CONSTRAINT `pagos_pedido_id_pedidos_id_fk` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pagos` ADD CONSTRAINT `pagos_creado_por_usuarios_id_fk` FOREIGN KEY (`creado_por`) REFERENCES `usuarios`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pedidos` ADD CONSTRAINT `pedidos_cliente_id_clientes_id_fk` FOREIGN KEY (`cliente_id`) REFERENCES `clientes`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pedidos` ADD CONSTRAINT `pedidos_creado_por_usuarios_id_fk` FOREIGN KEY (`creado_por`) REFERENCES `usuarios`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `clientes_nombre_idx` ON `clientes` (`nombre`);--> statement-breakpoint
CREATE INDEX `clientes_telefono_idx` ON `clientes` (`telefono`);--> statement-breakpoint
CREATE INDEX `eventos_pedido_pedido_idx` ON `eventos_pedido` (`pedido_id`);--> statement-breakpoint
CREATE INDEX `items_pedido_pedido_idx` ON `items_pedido` (`pedido_id`);--> statement-breakpoint
CREATE INDEX `pagos_pedido_idx` ON `pagos` (`pedido_id`);--> statement-breakpoint
CREATE INDEX `pedidos_estado_idx` ON `pedidos` (`estado`);--> statement-breakpoint
CREATE INDEX `pedidos_fecha_entrega_idx` ON `pedidos` (`fecha_entrega`);--> statement-breakpoint
CREATE INDEX `pedidos_cliente_idx` ON `pedidos` (`cliente_id`);--> statement-breakpoint
CREATE INDEX `pedidos_creado_en_idx` ON `pedidos` (`creado_en`);--> statement-breakpoint
CREATE INDEX `productos_categoria_idx` ON `productos` (`categoria`);