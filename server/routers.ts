import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  getAreas,
  getProveedoresPorArea,
  getAllProveedores,
  getProveedorById,
  getCriterios,
  getPreguntas,
  guardarEvaluacion,
  getAllEvaluaciones,
} from "./db";

const evaluacionRouter = router({
  getAreas: publicProcedure.query(async () => {
    return getAreas();
  }),

  getProveedoresPorArea: publicProcedure
    .input(z.object({ area: z.string() }))
    .query(async ({ input }) => {
      return getProveedoresPorArea(input.area);
    }),

  getAllProveedores: publicProcedure.query(async () => {
    return getAllProveedores();
  }),

  getProveedor: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return getProveedorById(input.id);
    }),

  getCriterios: publicProcedure.query(async () => {
    return getCriterios();
  }),

  getPreguntas: publicProcedure.query(async () => {
    return getPreguntas();
  }),

  guardarEvaluacion: publicProcedure
    .input(
      z.object({
        evaluadorNombre: z.string().min(1),
        evaluadorCedula: z.string().min(1),
        proveedorId: z.number(),
        respuestas: z.string(), // JSON string
        puntajeFinal: z.string(),
        concepto: z.enum(["EXCELENTE", "APROBADO", "ACEPTABLE", "REQUIERE_PLAN_MEJORA"]),
        observaciones: z.string().optional(),
        fechaEvaluacion: z.date(),
      })
    )
    .mutation(async ({ input }) => {
      await guardarEvaluacion({
        evaluadorNombre: input.evaluadorNombre,
        evaluadorCedula: input.evaluadorCedula,
        proveedorId: input.proveedorId,
        respuestas: input.respuestas,
        puntajeFinal: input.puntajeFinal,
        concepto: input.concepto,
        observaciones: input.observaciones ?? null,
        fechaEvaluacion: input.fechaEvaluacion,
      });
      return { success: true };
    }),

  getAllEvaluaciones: publicProcedure.query(async () => {
    return getAllEvaluaciones();
  }),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  evaluacion: evaluacionRouter,
});

export type AppRouter = typeof appRouter;
