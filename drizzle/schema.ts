import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Proveedores con área
export const proveedores = mysqlTable("proveedores", {
  id: int("id").autoincrement().primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  area: varchar("area", { length: 100 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Proveedor = typeof proveedores.$inferSelect;

// Criterios de evaluación (4 criterios ponderados)
export const criterios = mysqlTable("criterios", {
  id: int("id").autoincrement().primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  peso: decimal("peso", { precision: 5, scale: 2 }).notNull(), // e.g. 30.00
  orden: int("orden").notNull(),
});

export type Criterio = typeof criterios.$inferSelect;

// Preguntas de evaluación (12 preguntas)
export const preguntas = mysqlTable("preguntas", {
  id: int("id").autoincrement().primaryKey(),
  criterioId: int("criterio_id").notNull(),
  texto: text("texto").notNull(),
  valor: decimal("valor", { precision: 5, scale: 4 }).notNull(), // peso relativo dentro del criterio
  orden: int("orden").notNull(),
});

export type Pregunta = typeof preguntas.$inferSelect;

// Evaluaciones guardadas
export const evaluaciones = mysqlTable("evaluaciones", {
  id: int("id").autoincrement().primaryKey(),
  evaluadorNombre: varchar("evaluador_nombre", { length: 255 }).notNull(),
  evaluadorCedula: varchar("evaluador_cedula", { length: 50 }).notNull(),
  proveedorId: int("proveedor_id").notNull(),
  respuestas: text("respuestas").notNull(), // JSON: { preguntaId: valor }
  puntajeFinal: decimal("puntaje_final", { precision: 6, scale: 2 }).notNull(),
  concepto: mysqlEnum("concepto", [
    "EXCELENTE",
    "APROBADO",
    "ACEPTABLE",
    "REQUIERE_PLAN_MEJORA",
  ]).notNull(),
  observaciones: text("observaciones"),
  fechaEvaluacion: timestamp("fecha_evaluacion").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Evaluacion = typeof evaluaciones.$inferSelect;
export type InsertEvaluacion = typeof evaluaciones.$inferInsert;
