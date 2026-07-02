import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function generarPDF(evaluacion: any) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;
  let yPos = margin;

  // Color gris personalizado RGB(190, 196, 71)
  const grayColor: [number, number, number] = [190, 196, 71];
  const darkGray: [number, number, number] = [100, 100, 50];

  // Header
  doc.setFillColor(...grayColor);
  doc.rect(0, 0, pageWidth, 25, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("PARQUE COMERCIAL EL TESORO", margin, 12);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("EVALUACIÓN DE PROVEEDORES", margin, 18);

  yPos = 35;

  // Title
  doc.setTextColor(...darkGray);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Reporte de Evaluación", margin, yPos);
  yPos += 8;

  // Fecha
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  doc.text(`Fecha: ${new Date(evaluacion.fechaEvaluacion).toLocaleDateString("es-CO")}`, margin, yPos);
  yPos += 8;

  // Proveedor info
  doc.setFont("helvetica", "bold");
  doc.text("Proveedor Evaluado", margin, yPos);
  yPos += 5;
  doc.setFont("helvetica", "normal");
  doc.text(`Nombre: ${evaluacion.proveedorNombre}`, margin, yPos);
  yPos += 5;
  doc.text(`Área: ${evaluacion.proveedorArea}`, margin, yPos);
  yPos += 10;

  // Score box
  doc.setFillColor(...grayColor);
  doc.rect(margin, yPos, contentWidth, 20, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("PUNTAJE FINAL", margin + 5, yPos + 7);
  doc.setFontSize(16);
  doc.text(`${parseFloat(evaluacion.puntajeFinal).toFixed(1)} / 100`, margin + 5, yPos + 15);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  const conceptoMap: Record<string, string> = {
    EXCELENTE: "EXCELENTE",
    APROBADO: "APROBADO",
    ACEPTABLE: "ACEPTABLE",
    REQUIERE_PLAN_MEJORA: "REQUIERE PLAN DE MEJORA",
  };
  const conceptoLabel = conceptoMap[evaluacion.concepto] || evaluacion.concepto;
  doc.text(conceptoLabel, margin + contentWidth - 40, yPos + 15);

  yPos += 30;

  // Respuestas por criterio
  const opciones: Record<number, string> = {
    5: "Excelente",
    4: "Bueno",
    3: "Aceptable",
    2: "Deficiente",
    1: "Inaceptable",
  };

  for (const criterio of evaluacion.criterios) {
    const pregsCriterio = evaluacion.preguntas.filter(
      (p: any) => p.criterioId === criterio.id
    );

    // Criterio header
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPos, contentWidth, 8, "F");
    doc.setTextColor(...darkGray);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`${criterio.nombre} (Peso: ${criterio.peso}%)`, margin + 2, yPos + 5);
    yPos += 10;

    // Preguntas
    const tableData: any[] = [];
    for (const preg of pregsCriterio) {
      const respuesta = evaluacion.respuestas[preg.id];
      const respuestaLabel = respuesta ? opciones[respuesta] : "—";
      tableData.push([preg.texto, respuestaLabel, respuesta || "—"]);
    }

    autoTable(doc, {
      startY: yPos,
      head: [["Pregunta", "Respuesta", "Valor"]],
      body: tableData,
      margin: margin,
      theme: "grid",
      headStyles: {
        fillColor: grayColor as [number, number, number],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 9,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [80, 80, 80],
      },
      columnStyles: {
        0: { cellWidth: contentWidth - 30 },
        1: { cellWidth: 20, halign: "center" },
        2: { cellWidth: 10, halign: "center" },
      },
    });

    yPos = (doc as any).lastAutoTable.finalY + 8;

    // Check if we need a new page
    if (yPos > pageHeight - 30) {
      doc.addPage();
      yPos = margin;
    }
  }

  // Observaciones
  if (evaluacion.observaciones) {
    yPos += 5;
    doc.setTextColor(...darkGray);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Observaciones:", margin, yPos);
    yPos += 5;

    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(9);
    const obsLines = doc.splitTextToSize(evaluacion.observaciones, contentWidth);
    doc.text(obsLines, margin, yPos);
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Página ${i} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
    doc.text(
      `Generado el ${new Date().toLocaleString("es-CO")}`,
      pageWidth / 2,
      pageHeight - 5,
      { align: "center" }
    );
  }

  doc.save(
    `Evaluacion_${evaluacion.proveedorNombre.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf`
  );
}
