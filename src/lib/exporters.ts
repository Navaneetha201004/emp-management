import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportToExcel(filename: string, rows: Record<string, unknown>[], sheet = "Sheet1") {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheet);
  XLSX.writeFile(wb, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
}

export function exportToPDF(filename: string, title: string, columns: string[], rows: (string | number)[][]) {
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(16);
  doc.text(title, 14, 16);
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(`Generated ${new Date().toLocaleString()}`, 14, 22);
  autoTable(doc, {
    startY: 28,
    head: [columns],
    body: rows,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [37, 99, 235] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  doc.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}

export function generatePayslipPDF(opts: {
  employeeName: string;
  employeeId: string;
  designation: string;
  department: string;
  month: string;
  basic: number;
  bonus: number;
  deductions: number;
  net: number;
}) {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235);
  doc.text("Worksphere HRMS", 14, 18);
  doc.setFontSize(12);
  doc.setTextColor(70);
  doc.text("Salary Payslip", 14, 26);
  doc.setDrawColor(220);
  doc.line(14, 30, 196, 30);

  doc.setFontSize(10);
  doc.setTextColor(40);
  const left = [
    ["Employee", opts.employeeName],
    ["Employee ID", opts.employeeId],
    ["Designation", opts.designation],
    ["Department", opts.department],
    ["Pay Period", opts.month],
  ];
  let y = 38;
  left.forEach(([k, v]) => { doc.setTextColor(120); doc.text(`${k}`, 14, y); doc.setTextColor(30); doc.text(`${v}`, 60, y); y += 7; });

  autoTable(doc, {
    startY: y + 4,
    head: [["Earnings", "Amount (INR)"]],
    body: [["Basic Salary", opts.basic.toLocaleString("en-IN")], ["Bonus", opts.bonus.toLocaleString("en-IN")]],
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 10 },
  });
  const after = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  autoTable(doc, {
    startY: after + 4,
    head: [["Deductions", "Amount (INR)"]],
    body: [["Tax & Other", opts.deductions.toLocaleString("en-IN")]],
    headStyles: { fillColor: [220, 38, 38] },
    styles: { fontSize: 10 },
  });
  const after2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  doc.setFontSize(12);
  doc.setTextColor(37, 99, 235);
  doc.text(`Net Pay: INR ${opts.net.toLocaleString("en-IN")}`, 14, after2 + 14);
  doc.setFontSize(9);
  doc.setTextColor(140);
  doc.text("This is a system generated payslip.", 14, after2 + 24);
  doc.save(`Payslip_${opts.employeeId}_${opts.month}.pdf`);
}
