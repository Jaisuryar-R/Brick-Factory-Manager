import { jsPDF } from "jspdf";
import "jspdf-autotable";

/**
 * Generates and downloads a PDF report.
 * @param {Object} options
 * @param {string} options.title - Report title
 * @param {Array<string>} options.headers - Table headers
 * @param {Array<Array<any>>} options.rows - Table rows
 * @param {string} options.filename - Download filename
 * @param {string} options.factoryName - Factory Name for header
 * @param {Array<string>} [options.notes] - Optional summary footer text
 */
export const downloadPDF = ({
  title,
  headers,
  rows,
  filename,
  factoryName = "Brick Factory",
  notes = []
}) => {
  const doc = new jsPDF();
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  // Header Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(234, 88, 12); // Orange Primary (#ea580c)
  doc.text(factoryName.toUpperCase(), 14, 20);

  // Subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text(title, 14, 28);

  // Date
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(`Report Generated: ${dateStr}`, 14, 34);

  // Divider Line
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.5);
  doc.line(14, 37, 196, 37);

  // Generate Table
  doc.autoTable({
    startY: 42,
    head: [headers],
    body: rows,
    theme: "striped",
    headStyles: { 
      fillColor: [234, 88, 12], // Orange-600
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: "bold"
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 41, 59] // slate-800
    },
    alternateRowStyles: {
      fillColor: [254, 243, 199] // light warm yellow/amber-50 alternate rows
    },
    styles: {
      cellPadding: 4,
      valign: "middle"
    },
    margin: { left: 14, right: 14 }
  });

  // Add notes / summary totals at the bottom if provided
  if (notes && notes.length) {
    const finalY = doc.lastAutoTable.finalY + 12;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42); // slate-900
    
    let currentY = finalY;
    notes.forEach((note) => {
      // Check if page overflow
      if (currentY > 275) {
        doc.addPage();
        currentY = 20;
      }
      doc.text(note, 14, currentY);
      currentY += 6;
    });
  }

  // Save the PDF
  doc.save(`${filename}_${new Date().toISOString().split("T")[0]}.pdf`);
};
