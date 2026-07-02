import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, FileSpreadsheet, FileText, History } from "lucide-react";

export default function Home() {
  const criterios = [
    { nombre: "Tiempo de Respuesta", peso: "30%", color: "bg-blue-100 text-blue-800", desc: "Puntualidad y capacidad de reacción ante imprevistos" },
    { nombre: "Calidad", peso: "40%", color: "bg-emerald-100 text-emerald-800", desc: "Calidad y efectividad de productos y servicios" },
    { nombre: "Precio y Condiciones", peso: "20%", color: "bg-amber-100 text-amber-800", desc: "Competitividad y flexibilidad comercial" },
    { nombre: "SST y Requisitos Legales", peso: "10%", color: "bg-rose-100 text-rose-800", desc: "Cumplimiento normativo y documental" },
  ];

  const features = [
    { icon: BarChart3, title: "Evaluación Integral", desc: "12 preguntas en 4 criterios ponderados para una evaluación objetiva y completa" },
    { icon: FileSpreadsheet, title: "Exportación Excel", desc: "Descarga el historial completo en formato .xlsx para análisis externo" },
    { icon: FileText, title: "Reportes PDF", desc: "Genera reportes individuales profesionales por cada evaluación realizada" },
    { icon: History, title: "Historial Filtrable", desc: "Consulta evaluaciones pasadas filtrando por área, proveedor o concepto" },
  ];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Decorative shapes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="shape-blob-blue absolute -top-32 -right-32 w-96 h-96" />
        <div className="shape-blob-rose absolute top-1/2 -left-24 w-64 h-64" />
        <div className="shape-circle-blue absolute bottom-24 right-1/4 w-48 h-48" />
        <div className="shape-circle-rose absolute -bottom-16 -left-16 w-72 h-72" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground tracking-tight">ProveEvals</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/historial">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                Historial
              </Button>
            </Link>
            <Link href="/evaluacion">
              <Button size="sm">
                Nueva Evaluación
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 pt-24 pb-20 px-4">
        <div className="container max-w-4xl mx-auto text-center">
          <p className="text-sm font-medium text-muted-foreground tracking-widest uppercase mb-6">
            Parque Comercial El Tesoro · 2026
          </p>
          <h1 className="text-6xl md:text-7xl font-black text-foreground leading-[1.05] tracking-tight mb-6">
            Sistema Integral<br />
            <span className="text-muted-foreground font-light">de Evaluación</span>
          </h1>
          <p className="text-lg text-muted-foreground font-light max-w-xl mx-auto mb-12 leading-relaxed">
            Gestión profesional de proveedores con cálculo automático de puntajes, historial completo y generación de reportes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/evaluacion">
              <Button size="lg" className="text-base px-8 gap-2 group">
                Iniciar Evaluación
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/historial">
              <Button size="lg" variant="outline" className="text-base px-8 bg-card">
                Ver Historial
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 py-16 px-4">
        <div className="container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-card border border-border rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-foreground" />
                </div>
                <h3 className="font-bold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Criterios */}
      <section className="relative z-10 py-16 px-4">
        <div className="container">
          <div className="bg-card border border-border rounded-3xl p-8 md:p-12">
            <div className="mb-10">
              <p className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-2">Metodología</p>
              <h2 className="text-3xl font-black text-foreground tracking-tight">Criterios de Evaluación</h2>
              <p className="text-muted-foreground mt-2 font-light">Ponderación utilizada en todas las evaluaciones de proveedores</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {criterios.map((c) => (
                <div key={c.nombre} className="rounded-2xl border border-border p-6 bg-background">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mb-4 ${c.color}`}>
                    {c.peso}
                  </div>
                  <h4 className="font-bold text-foreground mb-2 text-sm">{c.nombre}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-16 px-4">
        <div className="container max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-black text-foreground mb-4 tracking-tight">¿Listo para evaluar?</h2>
          <p className="text-muted-foreground font-light mb-8">Accede al formulario y registra la evaluación del proveedor en minutos.</p>
          <Link href="/evaluacion">
            <Button size="lg" className="text-base px-10 gap-2 group">
              Ir a Evaluación
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-8 px-4">
        <div className="container text-center">
          <p className="text-sm text-muted-foreground">
            © 2026 Parque Comercial El Tesoro. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
