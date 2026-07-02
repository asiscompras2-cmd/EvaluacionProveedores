import { useState, useEffect, useMemo } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, RotateCcw } from "lucide-react";
import { generarPDF } from "@/lib/pdfGenerator";

const OPCIONES = [
  { value: 5, label: "Excelente", short: "5" },
  { value: 4, label: "Bueno", short: "4" },
  { value: 3, label: "Aceptable", short: "3" },
  { value: 2, label: "Deficiente", short: "2" },
  { value: 1, label: "Inaceptable", short: "1" },
];

function getConcepto(puntaje: number): "EXCELENTE" | "APROBADO" | "ACEPTABLE" | "REQUIERE_PLAN_MEJORA" {
  if (puntaje >= 90) return "EXCELENTE";
  if (puntaje >= 75) return "APROBADO";
  if (puntaje >= 60) return "ACEPTABLE";
  return "REQUIERE_PLAN_MEJORA";
}

function getConceptoLabel(concepto: string) {
  const map: Record<string, string> = {
    EXCELENTE: "Excelente",
    APROBADO: "Aprobado",
    ACEPTABLE: "Aceptable",
    REQUIERE_PLAN_MEJORA: "Requiere Plan de Mejora",
  };
  return map[concepto] ?? concepto;
}

function getConceptoClass(concepto: string) {
  const map: Record<string, string> = {
    EXCELENTE: "badge-excelente",
    APROBADO: "badge-aprobado",
    ACEPTABLE: "badge-aceptable",
    REQUIERE_PLAN_MEJORA: "badge-requiere",
  };
  return map[concepto] ?? "";
}

export default function EvaluacionForm() {
  const today = new Date().toISOString().split("T")[0];
  const [nombre, setNombre] = useState("");
  const [cedula, setCedula] = useState("");
  const [fecha, setFecha] = useState(today);
  const [area, setArea] = useState("");
  const [proveedorId, setProveedorId] = useState<number | null>(null);
  const [respuestas, setRespuestas] = useState<Record<number, number | null>>({});
  const [observaciones, setObservaciones] = useState("");
  const [guardado, setGuardado] = useState(false);
  const [evaluacionGuardada, setEvaluacionGuardada] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const { data: areas = [] } = trpc.evaluacion.getAreas.useQuery();
  const { data: proveedores = [] } = trpc.evaluacion.getProveedoresPorArea.useQuery(
    { area },
    { enabled: !!area }
  );
  const { data: proveedorData } = trpc.evaluacion.getProveedor.useQuery(
    { id: proveedorId! },
    { enabled: !!proveedorId }
  );
  const { data: criterios = [] } = trpc.evaluacion.getCriterios.useQuery();
  const { data: preguntas = [] } = trpc.evaluacion.getPreguntas.useQuery();
  const guardarMutation = trpc.evaluacion.guardarEvaluacion.useMutation();

  // Initialize respuestas when preguntas load
  useEffect(() => {
    if (preguntas.length > 0 && Object.keys(respuestas).length === 0) {
      const init: Record<number, number | null> = {};
      preguntas.forEach((p) => { init[p.id] = null; });
      setRespuestas(init);
    }
  }, [preguntas.length]);

  // Reset proveedor when area changes
  useEffect(() => {
    setProveedorId(null);
  }, [area]);

  // Calculate weighted score
  const puntaje = useMemo(() => {
    if (!criterios.length || !preguntas.length) return null;
    let total = 0;
    for (const criterio of criterios) {
      const pregsCriterio = preguntas.filter((p) => p.criterioId === criterio.id);
      let sumaPonderada = 0;
      for (const preg of pregsCriterio) {
        const val = respuestas[preg.id];
        if (val != null) {
          sumaPonderada += val * parseFloat(preg.valor as string);
        }
      }
      const maxPosible = 5 * pregsCriterio.reduce((acc, p) => acc + parseFloat(p.valor as string), 0);
      const contribucion = maxPosible > 0 ? (sumaPonderada / maxPosible) * parseFloat(criterio.peso as string) : 0;
      total += contribucion;
    }
    return total;
  }, [respuestas, criterios, preguntas]);

  const todasRespondidas = useMemo(() => {
    return preguntas.length > 0 && preguntas.every((p) => respuestas[p.id] != null);
  }, [respuestas, preguntas]);

  const concepto = puntaje !== null && todasRespondidas ? getConcepto(puntaje) : null;

  const handleGuardar = async () => {
    if (!nombre.trim()) { toast.error("Ingrese el nombre del evaluador"); return; }
    if (!cedula.trim()) { toast.error("Ingrese la cédula del evaluador"); return; }
    if (!proveedorId) { toast.error("Seleccione un proveedor"); return; }
    if (!todasRespondidas) { toast.error("Responda todas las preguntas"); return; }
    if (puntaje === null || concepto === null) { toast.error("Error al calcular el puntaje"); return; }

    setSaving(true);
    try {
      await guardarMutation.mutateAsync({
        evaluadorNombre: nombre,
        evaluadorCedula: cedula,
        proveedorId,
        respuestas: JSON.stringify(respuestas),
        puntajeFinal: puntaje.toFixed(2),
        concepto,
        observaciones: observaciones || undefined,
        fechaEvaluacion: new Date(fecha + "T12:00:00"),
      });
      toast.success("Evaluación guardada exitosamente");
      setEvaluacionGuardada({
        evaluadorNombre: nombre,
        evaluadorCedula: cedula,
        proveedorNombre: proveedorData?.nombre ?? "",
        proveedorArea: proveedorData?.area ?? area,
        respuestas,
        puntajeFinal: puntaje.toFixed(2),
        concepto,
        observaciones,
        fechaEvaluacion: fecha,
        criterios,
        preguntas,
      });
      setGuardado(true);
    } catch (err) {
      toast.error("Error al guardar la evaluación");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleLimpiar = () => {
    setNombre("");
    setCedula("");
    setFecha(today);
    setArea("");
    setProveedorId(null);
    const init: Record<number, number | null> = {};
    preguntas.forEach((p) => { init[p.id] = null; });
    setRespuestas(init);
    setObservaciones("");
    setGuardado(false);
    setEvaluacionGuardada(null);
  };

  const handleDescargarPDF = () => {
    if (evaluacionGuardada) {
      generarPDF(evaluacionGuardada);
    }
  };

  // Success screen
  if (guardado && evaluacionGuardada) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="shape-blob-blue absolute -top-32 -right-32 w-96 h-96" />
          <div className="shape-blob-rose absolute bottom-0 -left-24 w-64 h-64" />
        </div>
        <div className="relative z-10 bg-card border border-border rounded-3xl p-10 max-w-md w-full text-center shadow-lg">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-black text-foreground mb-2">¡Evaluación guardada!</h2>
          <p className="text-muted-foreground font-light mb-6">
            La evaluación de <strong className="text-foreground font-semibold">{evaluacionGuardada.proveedorNombre}</strong> ha sido registrada correctamente.
          </p>
          <div className="bg-background rounded-2xl border border-border p-5 mb-8">
            <div className="text-4xl font-black text-foreground mb-1">
              {parseFloat(evaluacionGuardada.puntajeFinal).toFixed(1)}
              <span className="text-xl font-light text-muted-foreground"> / 100</span>
            </div>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${getConceptoClass(evaluacionGuardada.concepto)}`}>
              {getConceptoLabel(evaluacionGuardada.concepto)}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <Button onClick={handleDescargarPDF} variant="outline" className="w-full bg-card gap-2">
              Descargar PDF
            </Button>
            <Button onClick={handleLimpiar} className="w-full gap-2">
              <RotateCcw className="w-4 h-4" />
              Nueva Evaluación
            </Button>
            <Link href="/historial">
              <Button variant="ghost" className="w-full text-muted-foreground">
                Ver Historial
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Decorative */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="shape-blob-blue absolute -top-32 -right-32 w-96 h-96" />
        <div className="shape-circle-rose absolute bottom-24 left-8 w-40 h-40" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="container flex items-center h-16 gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
              Inicio
            </Button>
          </Link>
          <div className="h-4 w-px bg-border" />
          <span className="font-semibold text-foreground text-sm">Formulario de Evaluación</span>
        </div>
      </nav>

      <div className="relative z-10 container max-w-3xl mx-auto py-10 px-4">
        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-2">
            Parque Comercial El Tesoro · 2026
          </p>
          <h1 className="text-4xl font-black text-foreground tracking-tight mb-2">
            Evaluación de Proveedores
          </h1>
          <p className="text-muted-foreground font-light">
            Complete todos los campos para registrar la evaluación del proveedor.
          </p>
        </div>

        {/* Datos del evaluador */}
        <section className="bg-card border border-border rounded-2xl p-6 mb-6">
          <h2 className="text-sm font-bold text-muted-foreground tracking-widest uppercase mb-5">
            Datos del Evaluador
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <Label htmlFor="nombre" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Nombre Completo *
              </Label>
              <Input
                id="nombre"
                placeholder="Ingrese su nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="cedula" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Cédula *
              </Label>
              <Input
                id="cedula"
                placeholder="Número de cédula"
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="fecha" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Fecha
              </Label>
              <Input
                id="fecha"
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Proveedor */}
        <section className="bg-card border border-border rounded-2xl p-6 mb-6">
          <h2 className="text-sm font-bold text-muted-foreground tracking-widest uppercase mb-5">
            Proveedor
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Área *
              </Label>
              <Select value={area} onValueChange={setArea}>
                <SelectTrigger id="area">
                  <SelectValue placeholder="Seleccione un área" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Proveedor *
              </Label>
              <Select
                value={proveedorId?.toString() ?? ""}
                onValueChange={(v) => setProveedorId(parseInt(v))}
                disabled={!area}
              >
                <SelectTrigger id="proveedor">
                  <SelectValue placeholder={area ? "Seleccione un proveedor" : "Primero seleccione un área"} />
                </SelectTrigger>
                <SelectContent>
                  {proveedores.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Preguntas por criterio */}
        {criterios.map((criterio, ci) => {
          const pregsCriterio = preguntas.filter((p) => p.criterioId === criterio.id);
          return (
            <section key={criterio.id} className="bg-card border border-border rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-black text-foreground text-base">
                    {ci + 1}. {criterio.nombre}
                  </h2>
                </div>
                <span className="text-xs font-bold bg-secondary text-secondary-foreground px-3 py-1 rounded-full">
                  Peso: {criterio.peso}%
                </span>
              </div>
              <div className="space-y-5">
                {pregsCriterio.map((preg, pi) => (
                  <div key={preg.id} className="border-t border-border pt-5 first:border-t-0 first:pt-0">
                    <p className="text-sm font-medium text-foreground mb-3">
                      <span className="text-muted-foreground font-normal mr-1">{preg.orden}.</span>
                      {preg.texto}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {OPCIONES.map((op) => (
                        <button
                          key={op.value}
                          type="button"
                          onClick={() =>
                            setRespuestas((prev) => ({ ...prev, [preg.id]: op.value }))
                          }
                          className={`radio-option ${respuestas[preg.id] === op.value ? "selected" : ""}`}
                        >
                          <span className="font-bold">{op.short}</span>
                          <span className="hidden sm:inline text-xs opacity-80">— {op.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {/* Score preview */}
        {puntaje !== null && (
          <section className={`border rounded-2xl p-6 mb-6 ${concepto ? getConceptoClass(concepto) : "bg-secondary"}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-1">Puntaje Calculado</p>
                <div className="text-4xl font-black">
                  {puntaje.toFixed(2)}
                  <span className="text-lg font-light opacity-60"> / 100</span>
                </div>
              </div>
              {concepto && (
                <div className="text-right">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-1">Concepto</p>
                  <p className="text-xl font-black">{getConceptoLabel(concepto)}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Observaciones */}
        <section className="bg-card border border-border rounded-2xl p-6 mb-8">
          <h2 className="text-sm font-bold text-muted-foreground tracking-widest uppercase mb-4">
            Observaciones
          </h2>
          <Textarea
            placeholder="Escriba aquí las observaciones adicionales..."
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            rows={4}
            className="resize-none"
          />
        </section>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={handleLimpiar} className="gap-2 bg-card">
            <RotateCcw className="w-4 h-4" />
            Limpiar
          </Button>
          <Button onClick={handleGuardar} disabled={saving} className="px-8 gap-2">
            {saving ? "Guardando..." : "Guardar Evaluación"}
          </Button>
        </div>
      </div>
    </div>
  );
}
