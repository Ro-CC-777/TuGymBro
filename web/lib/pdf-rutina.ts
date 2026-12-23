// Genera el PDF de una rutina con formato de cuadro (tipo Excel), en horizontal A4.
// Se ejecuta en el navegador; las librerías se cargan solo al descargar.
import type { jsPDF } from "jspdf";
import type { Rutina } from "./types";
import { fecha } from "./format";

export type SocioPDF = { nombres: string; apellidos: string; tipoDocumento: string; nroDocumento: string };

const NAVY: [number, number, number] = [2, 48, 71];
const AMBER: [number, number, number] = [255, 183, 3];
const SKY: [number, number, number] = [238, 246, 250];
const LINE: [number, number, number] = [185, 217, 232];

export async function generarRutinaPDF(r: Rutina, s: SocioPDF, gimnasio: string, logo?: string): Promise<jsPDF> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 14;
  const fin = () => (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  // Encabezado
  if (logo) doc.addImage(logo, "PNG", M, 10, 52, 19.1);
  else { doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(...NAVY); doc.text(gimnasio, M, 20); }
  doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.setTextColor(...NAVY);
  doc.text("RUTINA DE ENTRENAMIENTO", W - M, 18, { align: "right" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  doc.text(r.nombre, W - M, 25, { align: "right" });

  // Datos del socio y de la rutina
  autoTable(doc, {
    startY: 33, theme: "grid", margin: { left: M, right: M },
    styles: { font: "helvetica", fontSize: 9, cellPadding: 2, lineColor: LINE, lineWidth: 0.2, textColor: [24, 28, 33] },
    body: [
      ["Socio", `${s.apellidos}, ${s.nombres}`, "Documento", `${s.tipoDocumento} ${s.nroDocumento}`, "Objetivo", r.objetivo, "Nivel", r.nivel],
      ["Entrenador", r.entrenador, "Asignada", fecha(r.asignada), "Vigente hasta", fecha(r.vigenteHasta), "Duración", `${r.semanas} semanas`],
    ],
    columnStyles: Object.fromEntries([0, 2, 4, 6].map((i) => [i, { fillColor: SKY, fontStyle: "bold", cellWidth: 25 }])),
  });

  // Un cuadro por día
  const cols = ["#", "Ejercicio", "Series", "Reps", "Carga (kg)", "Descanso (s)", "Notas", "Sem 1", "Sem 2", "Sem 3", "Sem 4"];
  let y = fin() + 8;
  for (const d of r.dias) {
    if (y > H - 50) { doc.addPage(); y = M; }
    doc.setFillColor(...AMBER); doc.rect(M, y, W - 2 * M, 8, "F");
    doc.setTextColor(...NAVY); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(d.foco ? `${d.nombre}  -  ${d.foco}` : d.nombre, M + 3, y + 5.6);
    autoTable(doc, {
      startY: y + 8, theme: "grid", margin: { left: M, right: M }, showHead: "everyPage",
      head: [cols],
      body: d.filas.map((x, i) => [String(i + 1), x.ejercicio, x.series, x.reps, x.carga, x.descanso, x.nota, "", "", "", ""]),
      styles: { font: "helvetica", fontSize: 9, cellPadding: 2.2, lineColor: LINE, lineWidth: 0.2, textColor: [24, 28, 33], minCellHeight: 8, valign: "middle" },
      headStyles: { fillColor: NAVY, textColor: 255, halign: "center" },
      alternateRowStyles: { fillColor: SKY },
      columnStyles: {
        0: { cellWidth: 8, halign: "center" }, 1: { cellWidth: 62 }, 2: { cellWidth: 14, halign: "center" }, 3: { cellWidth: 14, halign: "center" },
        4: { cellWidth: 18, halign: "center" }, 5: { cellWidth: 20, halign: "center" }, 6: { cellWidth: 45 },
        7: { cellWidth: 22 }, 8: { cellWidth: 22 }, 9: { cellWidth: 22 }, 10: { cellWidth: 22 },
      },
    });
    y = fin() + 8;
  }

  // Observaciones
  if (r.observaciones?.trim()) {
    const lineas = doc.splitTextToSize(r.observaciones.trim(), W - 2 * M) as string[];
    if (y + 8 + lineas.length * 5 > H - 16) { doc.addPage(); y = M; }
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...NAVY); doc.text("Observaciones y precauciones", M, y + 4);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(24, 28, 33); doc.text(lineas, M, y + 10);
  }

  // Pie de página
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setDrawColor(...LINE); doc.line(M, H - 11, W - M, H - 11);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(90, 100, 110);
    doc.text(`${gimnasio}  |  Ante cualquier molestia o dolor, suspende el ejercicio y consulta a tu entrenador.`, M, H - 6.5);
    doc.text(`Página ${i} de ${n}`, W - M, H - 6.5, { align: "right" });
  }
  return doc;
}

async function cargarLogo(): Promise<string | undefined> {
  try {
    const blob = await (await fetch("/logo-banner.png")).blob();
    return await new Promise<string>((ok, no) => {
      const fr = new FileReader();
      fr.onload = () => ok(fr.result as string);
      fr.onerror = () => no(fr.error);
      fr.readAsDataURL(blob);
    });
  } catch { return undefined; }
}

const limpio = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");

export async function descargarRutina(r: Rutina, s: SocioPDF, gimnasio: string) {
  const doc = await generarRutinaPDF(r, s, gimnasio, await cargarLogo());
  doc.save(`Rutina_${limpio(`${s.apellidos} ${s.nombres}`)}_${r.asignada}.pdf`);
}
