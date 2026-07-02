import { eq, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  proveedores,
  criterios,
  preguntas,
  evaluaciones,
  InsertEvaluacion,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;

  for (const field of textFields) {
    const value = user[field];
    if (value === undefined) continue;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Proveedores ─────────────────────────────────────────────────────────────

export async function getAreas() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .selectDistinct({ area: proveedores.area })
    .from(proveedores)
    .orderBy(asc(proveedores.area));
  return rows.map((r) => r.area);
}

export async function getProveedoresPorArea(area: string) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(proveedores)
    .where(eq(proveedores.area, area))
    .orderBy(asc(proveedores.nombre));
}

export async function getAllProveedores() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(proveedores).orderBy(asc(proveedores.nombre));
}

export async function getProveedorById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(proveedores).where(eq(proveedores.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

// ─── Criterios y Preguntas ────────────────────────────────────────────────────

export async function getCriterios() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(criterios).orderBy(asc(criterios.orden));
}

export async function getPreguntas() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(preguntas).orderBy(asc(preguntas.orden));
}

// ─── Evaluaciones ─────────────────────────────────────────────────────────────

export async function guardarEvaluacion(data: InsertEvaluacion) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(evaluaciones).values(data);
  return result;
}

export async function getAllEvaluaciones() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(evaluaciones).orderBy(asc(evaluaciones.fechaEvaluacion));
}
