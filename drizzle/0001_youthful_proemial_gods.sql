CREATE TABLE `criterios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(255) NOT NULL,
	`peso` decimal(5,2) NOT NULL,
	`orden` int NOT NULL,
	CONSTRAINT `criterios_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `evaluaciones` (
	`id` int AUTO_INCREMENT NOT NULL,
	`evaluador_nombre` varchar(255) NOT NULL,
	`evaluador_cedula` varchar(50) NOT NULL,
	`proveedor_id` int NOT NULL,
	`respuestas` text NOT NULL,
	`puntaje_final` decimal(6,2) NOT NULL,
	`concepto` enum('EXCELENTE','APROBADO','ACEPTABLE','REQUIERE_PLAN_MEJORA') NOT NULL,
	`observaciones` text,
	`fecha_evaluacion` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `evaluaciones_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `preguntas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`criterio_id` int NOT NULL,
	`texto` text NOT NULL,
	`valor` decimal(5,4) NOT NULL,
	`orden` int NOT NULL,
	CONSTRAINT `preguntas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `proveedores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(255) NOT NULL,
	`area` varchar(100) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `proveedores_id` PRIMARY KEY(`id`)
);
