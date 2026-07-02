import { useState, useMemo } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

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

export default function Historial() {
  const [filtroArea, setFiltroArea] = useState("");
  const [filtroProveedor, setFiltroProveedor] = useState("");
  const [filtroConcepto, setFiltroConcepto] = useState("");

  const { data: areas = [] } = trpc.evaluacion.getAreas.useQuery();
  const { data: proveedores = [] } = trpc.evaluacion.getProveedoresPorArea.useQuery(
    { area: filtroArea },
    { enabled: !!filtroArea }
  );
  const { data: todosProveedores = [] } = trpc.evaluacion.getAllProveedores.useQuery();
  const { data: evaluaciones = [], isLoading } = trpc.evaluacion.getAllEvaluaciones.useQuery();

  // Filtrar evaluaciones
  const evaluacionesFiltradas = useMemo(() => {
    return evaluaciones.filter((ev) => {
      if (filtroArea && filtroArea !== "__all__") {
        const prov = todosProveedores.find((p) => p.id === ev.proveedorId);
        if (!prov || prov.area !== filtroArea) return false;
      }
      if (filtroProveedor && filtroProveedor !== "__all__" && ev.proveedorId !== parseInt(filtroProveedor)) return false;
      if (filtroConcepto && filtroConcepto !== "__all__" && ev.concepto !== filtroConcepto) return false;
      return true;
    });
  }, [evaluaciones, filtroArea, filtroProveedor, filtroConcepto, todosProveedores]);

  const handleExportarExcel = () => {
    if (evaluacionesFiltradas.length === 0) {
      toast.error("No hay evaluaciones para exportar");
      return;
    }

    const data = evaluacionesFiltradas.map((ev) => {
      const prov = todosProveedores.find((p) => p.id === ev.proveedorId);
      const respuestas = JSON.parse(ev.respuestas);
      return {
        "Fecha": new Date(ev.fechaEvaluacion).toLocaleDateString("es-CO"),
        "Evaluador": ev.evaluadorNombre,
        "Cédula": ev.evaluadorCedula,
        "Proveedor": prov?.nombre ?? "—",
        "Área": prov?.area ?? "—",
        "Puntaje": parseFloat(ev.puntajeFinal as string).toFixed(2),
        "Concepto": getConceptoLabel(ev.concepto),
        "Observaciones": ev.observaciones ?? "—",
      };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Evaluaciones");

    // Ajustar ancho de columnas
    const colWidths = [
      { wch: 12 },
      { wch: 20 },
      { wch: 15 },
      { wch: 25 },
      { wch: 20 },
      { wch: 10 },
      { wch: 18 },
      { wch: 30 },
    ];
    ws["!cols"] = colWidths;

    XLSX.writeFile(
      wb,
      `Evaluaciones_${new Date().toISOString().split("T")[0]}.xlsx`
    );
    toast.success("Archivo descargado exitosamente");
  };

  const limpiarFiltros = () => {
    setFiltroArea("__all__");
    setFiltroProveedor("__all__");
    setFiltroConcepto("__all__");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Decorative */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="shape-blob-blue absolute -top-32 -right-32 w-96 h-96" />
        <div className="shape-circle-rose absolute bottom-24 left-8 w-40 h-40" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-4 h-4" />
                Inicio
              </Button>
            </Link>
            <div className="h-4 w-px bg-border" />
            <span className="font-semibold text-foreground text-sm">Historial de Evaluaciones</span>
          </div>
          <Link href="/evaluacion">
            <Button size="sm">Nueva Evaluación</Button>
          </Link>
        </div>
      </nav>

      <div className="relative z-10 container max-w-6xl mx-auto py-10 px-4">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-2">
            Parque Comercial El Tesoro · 2026
          </p>
          <h1 className="text-4xl font-black text-foreground tracking-tight mb-2">
            Historial de Evaluaciones
          </h1>
          <p className="text-muted-foreground font-light">
            Consulta todas las evaluaciones realizadas con filtros avanzados.
          </p>
        </div>

        {/* Filtros */}
        <section className="bg-card border border-border rounded-2xl p-6 mb-8">
          <h2 className="text-sm font-bold text-muted-foreground tracking-widest uppercase mb-4">
            Filtros de Búsqueda
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Área
              </label>
              <Select value={filtroArea || "__all__"} onValueChange={setFiltroArea}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas las áreas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Todas las áreas</SelectItem>
                  {areas.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Proveedor
              </label>
              <Select
                value={filtroProveedor || "__all__"}
                onValueChange={setFiltroProveedor}
                disabled={!filtroArea || filtroArea === "__all__"}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={filtroArea && filtroArea !== "__all__" ? "Todos los proveedores" : "Seleccione área primero"}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Todos los proveedores</SelectItem>
                  {proveedores.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Concepto
              </label>
              <Select value={filtroConcepto || "__all__"} onValueChange={setFiltroConcepto}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos los conceptos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Todos los conceptos</SelectItem>
                  <SelectItem value="EXCELENTE">Excelente</SelectItem>
                  <SelectItem value="APROBADO">Aprobado</SelectItem>
                  <SelectItem value="ACEPTABLE">Aceptable</SelectItem>
                  <SelectItem value="REQUIERE_PLAN_MEJORA">Requiere Plan de Mejora</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button
                variant="outline"
                onClick={limpiarFiltros}
                className="w-full bg-card"
              >
                Limpiar Filtros
              </Button>
            </div>
          </div>
        </section>

        {/* Tabla de evaluaciones */}
        <section className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h2 className="text-sm font-bold text-muted-foreground tracking-widest uppercase">
                Evaluaciones ({evaluacionesFiltradas.length})
              </h2>
            </div>
            <Button
              onClick={handleExportarExcel}
              disabled={evaluacionesFiltradas.length === 0}
              className="gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Exportar Excel
            </Button>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">
              Cargando evaluaciones...
            </div>
          ) : evaluacionesFiltradas.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No hay evaluaciones que coincidan con los filtros seleccionados.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary border-b border-border">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-foreground">Fecha</th>
                    <th className="px-6 py-3 text-left font-semibold text-foreground">Evaluador</th>
                    <th className="px-6 py-3 text-left font-semibold text-foreground">Proveedor</th>
                    <th className="px-6 py-3 text-left font-semibold text-foreground">Área</th>
                    <th className="px-6 py-3 text-center font-semibold text-foreground">Puntaje</th>
                    <th className="px-6 py-3 text-center font-semibold text-foreground">Concepto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {evaluacionesFiltradas.map((ev) => {
                    const prov = todosProveedores.find((p) => p.id === ev.proveedorId);
                    return (
                      <tr key={ev.id} className="hover:bg-secondary/50 transition-colors">
                        <td className="px-6 py-4 text-muted-foreground">
                          {new Date(ev.fechaEvaluacion).toLocaleDateString("es-CO")}
                        </td>
                        <td className="px-6 py-4 text-foreground font-medium">
                          {ev.evaluadorNombre}
                        </td>
                        <td className="px-6 py-4 text-foreground">
                          {prov?.nombre ?? "—"}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground text-sm">
                          {prov?.area ?? "—"}
                        </td>
                        <td className="px-6 py-4 text-center font-bold text-foreground">
                          {parseFloat(ev.puntajeFinal as string).toFixed(1)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${getConceptoClass(ev.concepto)}`}>
                            {getConceptoLabel(ev.concepto)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
