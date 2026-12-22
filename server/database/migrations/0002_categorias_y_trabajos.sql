CREATE TABLE `categorias` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(60) NOT NULL,
	`nombre` varchar(80) NOT NULL,
	`descripcion` varchar(300) NOT NULL DEFAULT '',
	`destacados` json NOT NULL DEFAULT ('[]'),
	`icono` varchar(60) NOT NULL DEFAULT 'lucide:package',
	`color` enum('cyan','magenta','yellow','ink') NOT NULL DEFAULT 'cyan',
	`orden` int NOT NULL DEFAULT 0,
	`activo` boolean NOT NULL DEFAULT true,
	`creado_en` timestamp NOT NULL DEFAULT (now()),
	`actualizado_en` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categorias_id` PRIMARY KEY(`id`),
	CONSTRAINT `categorias_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `trabajos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titulo` varchar(160) NOT NULL,
	`etiqueta` varchar(60) NOT NULL DEFAULT '',
	`icono` varchar(60) NOT NULL DEFAULT 'lucide:image',
	`color` enum('cyan','magenta','yellow','ink') NOT NULL DEFAULT 'cyan',
	`imagen_url` varchar(512),
	`orden` int NOT NULL DEFAULT 0,
	`activo` boolean NOT NULL DEFAULT true,
	`creado_en` timestamp NOT NULL DEFAULT (now()),
	`actualizado_en` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trabajos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `configuracion` ADD `textos_home` json;--> statement-breakpoint
ALTER TABLE `configuracion` ADD `pasos` json DEFAULT ('[]') NOT NULL;--> statement-breakpoint
ALTER TABLE `productos` ADD `categoria_id` int;--> statement-breakpoint
-- Categorías que antes vivían en el código, ahora editables desde el panel
INSERT INTO `categorias` (`slug`, `nombre`, `descripcion`, `destacados`, `icono`, `color`, `orden`) VALUES
  ('sublimacion', 'Sublimación', 'Tazas, remeras, almohadones y más con tus fotos, frases o logo.', '["Tazas", "Remeras", "Almohadones"]', 'lucide:coffee', 'cyan', 1),
  ('laser', 'Grabado láser', 'Grabados en madera, MDF y metal con terminación prolija y duradera.', '["Mates", "Tablas", "Llaveros"]', 'lucide:flame', 'magenta', 2),
  ('papeleria', 'Papelería creativa', 'Agendas, stickers, etiquetas e invitaciones para cada ocasión.', '["Agendas", "Stickers", "Invitaciones"]', 'lucide:notebook-pen', 'yellow', 3),
  ('diseno', 'Diseño gráfico', 'Logos, identidad visual y piezas para redes de tu marca.', '["Logos", "Flyers", "Redes"]', 'lucide:pen-tool', 'ink', 4);--> statement-breakpoint
-- Cada producto queda apuntando a su categoría por el slug que tenía en el enum
UPDATE `productos` `p` JOIN `categorias` `c` ON `c`.`slug` = `p`.`categoria` SET `p`.`categoria_id` = `c`.`id`;--> statement-breakpoint
-- Textos y pasos de la portada para la configuración que ya existiera
UPDATE `configuracion` SET `textos_home` = '{"heroTitulo": "Personalizamos todo lo que", "heroDestacado": "imaginás", "heroTexto": "Papelería creativa, grabados láser, sublimación y diseño gráfico. Creamos piezas únicas para regalar, para tu marca o para tu evento.", "pasosTitulo": "Cómo pedir tu producto", "pasosTexto": "Sin vueltas: nos contás tu idea y nosotros nos encargamos del resto.", "cantidadTitulo": "Souvenirs y merchandising con tu marca", "cantidadTexto": "Kits corporativos, regalos para eventos, egresados y cumpleaños. Pedidos por cantidad con descuento.", "cierreTitulo": "¿Tenés una idea? La hacemos realidad.", "cierreTexto": "Escribinos por WhatsApp con lo que tenés en mente y te pasamos el presupuesto."}' WHERE `textos_home` IS NULL;--> statement-breakpoint
UPDATE `configuracion` SET `pasos` = '[{"titulo": "Elegí tu producto", "texto": "Recorré el catálogo y elegí lo que querés personalizar.", "icono": "lucide:search", "color": "cyan"}, {"titulo": "Personalizalo", "texto": "Contanos qué querés: texto, colores, logo o foto, y la cantidad.", "icono": "lucide:wand-sparkles", "color": "magenta"}, {"titulo": "Aprobás el diseño", "texto": "Te mandamos una vista previa para que la revises antes de producir.", "icono": "lucide:check", "color": "yellow"}, {"titulo": "Lo hacemos realidad", "texto": "Producimos tu pedido y coordinamos la entrega con vos.", "icono": "lucide:package", "color": "ink"}]' WHERE JSON_LENGTH(`pasos`) = 0;--> statement-breakpoint
ALTER TABLE `configuracion` MODIFY `textos_home` json NOT NULL;