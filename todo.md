# ProveEvals - TODO

## Base de Datos
- [x] Definir schema: proveedores, criterios, preguntas, evaluaciones
- [x] Generar migración SQL y aplicarla
- [x] Sembrar datos: 528 proveedores, 4 criterios, 12 preguntas

## Backend (tRPC)
- [x] Helpers de DB en server/db.ts
- [x] Router evaluacion: getAreas, getProveedoresPorArea, getProveedor, getCriterios, getPreguntas, guardarEvaluacion, getAllEvaluaciones, getAllProveedores

## Frontend
- [x] Estilo escandinavo en index.css (fuentes, colores, variables)
- [x] Página Home con CTA y descripción de criterios
- [x] Página EvaluacionForm: formulario completo con cálculo automático
- [x] Página Historial: tabla filtrable por área/proveedor/concepto
- [x] Exportación a Excel (.xlsx) desde historial
- [x] Generación de PDF individual por evaluación
- [x] Rutas en App.tsx

## Dependencias
- [x] Instalar xlsx (SheetJS) para exportación Excel
- [x] Instalar jspdf + jspdf-autotable para PDF

## Tests
- [x] Test del router evaluacion.guardarEvaluacion
- [x] Test del router evaluacion.getAllEvaluaciones

## Entrega
- [x] Verificar funcionamiento completo
- [x] Crear checkpoint final
