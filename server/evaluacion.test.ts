import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("evaluacion router", () => {
  it("getAreas returns list of areas", async () => {
    const caller = appRouter.createCaller({} as any);
    const areas = await caller.evaluacion.getAreas();
    expect(Array.isArray(areas)).toBe(true);
    expect(areas.length).toBeGreaterThan(0);
  });

  it("getAllProveedores returns list of proveedores", async () => {
    const caller = appRouter.createCaller({} as any);
    const proveedores = await caller.evaluacion.getAllProveedores();
    expect(Array.isArray(proveedores)).toBe(true);
    expect(proveedores.length).toBeGreaterThan(0);
  });

  it("getCriterios returns 4 criterios", async () => {
    const caller = appRouter.createCaller({} as any);
    const criterios = await caller.evaluacion.getCriterios();
    expect(Array.isArray(criterios)).toBe(true);
    expect(criterios.length).toBe(4);
  });

  it("getPreguntas returns 12 preguntas", async () => {
    const caller = appRouter.createCaller({} as any);
    const preguntas = await caller.evaluacion.getPreguntas();
    expect(Array.isArray(preguntas)).toBe(true);
    expect(preguntas.length).toBe(12);
  });

  it("guardarEvaluacion saves evaluation", async () => {
    const caller = appRouter.createCaller({} as any);
    const respuestas = JSON.stringify({
      1: 5,
      2: 5,
      3: 5,
      4: 5,
      5: 5,
      6: 5,
      7: 5,
      8: 5,
      9: 5,
      10: 5,
      11: 5,
      12: 5,
    });

    const result = await caller.evaluacion.guardarEvaluacion({
      evaluadorNombre: "Test User",
      evaluadorCedula: "123456789",
      proveedorId: 1,
      respuestas,
      puntajeFinal: "100.00",
      concepto: "EXCELENTE",
      observaciones: "Test observation",
      fechaEvaluacion: new Date(),
    });

    expect(result.success).toBe(true);
  });

  it("getAllEvaluaciones returns list of evaluaciones", async () => {
    const caller = appRouter.createCaller({} as any);
    const evaluaciones = await caller.evaluacion.getAllEvaluaciones();
    expect(Array.isArray(evaluaciones)).toBe(true);
  });
});
