import { useState } from "react";
import { Button } from "./ui/button";
import { Download, FileText, FileSpreadsheet, Image as ImageIcon, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import * as XLSX from "xlsx";
import { toast } from "sonner@2.0.3";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ExportOptionsProps {
  data: any[];
  fileName: string;
  columns: string[];
  stats: any[];
  chartRef?: React.RefObject<HTMLDivElement>;
}

export function ExportOptions({ data, fileName, columns, stats, chartRef }: ExportOptionsProps) {
  const [exporting, setExporting] = useState(false);

  const exportToCSV = () => {
    try {
      setExporting(true);
      const csv = [
        columns.join(","),
        ...data.map((row) =>
          columns.map((col) => JSON.stringify(row[col] || "")).join(",")
        ),
      ].join("\n");

      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileName.replace(/\.[^/.]+$/, "")}_export.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Data exported to CSV successfully!");
    } catch (error) {
      console.error("CSV export error:", error);
      toast.error("Failed to export to CSV");
    } finally {
      setExporting(false);
    }
  };

  const exportToExcel = () => {
    try {
      setExporting(true);
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

      // Add statistics sheet
      if (stats.length > 0) {
        const statsSheet = XLSX.utils.json_to_sheet(stats);
        XLSX.utils.book_append_sheet(workbook, statsSheet, "Statistics");
      }

      XLSX.writeFile(workbook, `${fileName.replace(/\.[^/.]+$/, "")}_export.xlsx`);
      toast.success("Data exported to Excel successfully!");
    } catch (error) {
      console.error("Excel export error:", error);
      toast.error("Failed to export to Excel");
    } finally {
      setExporting(false);
    }
  };

  const exportToPDF = async () => {
    try {
      setExporting(true);
      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(18);
      doc.text("Insight Pro - Data Analytics Report", 14, 20);
      
      doc.setFontSize(12);
      doc.text(`Dataset: ${fileName}`, 14, 30);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 37);
      doc.text(`Total Rows: ${data.length}`, 14, 44);
      
      let yPosition = 55;

      // Add statistics summary
      if (stats.length > 0) {
        doc.setFontSize(14);
        doc.text("Statistical Summary", 14, yPosition);
        yPosition += 5;
        
        autoTable(doc, {
          startY: yPosition,
          head: [["Column", "Count", "Sum", "Average", "Min", "Max"]],
          body: stats.map((stat) => [
            stat.column,
            stat.count,
            stat.sum.toFixed(2),
            stat.avg.toFixed(2),
            stat.min.toFixed(2),
            stat.max.toFixed(2),
          ]),
          theme: "striped",
          headStyles: { fillColor: [25, 38, 55] },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 15;
      }

      // Add data preview (first 100 rows)
      doc.setFontSize(14);
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text("Data Preview", 14, yPosition);
      yPosition += 5;

      const previewData = data.slice(0, 100);
      autoTable(doc, {
        startY: yPosition,
        head: [columns],
        body: previewData.map((row) =>
          columns.map((col) => String(row[col] || ""))
        ),
        theme: "striped",
        headStyles: { fillColor: [25, 38, 55] },
        styles: { fontSize: 8 },
      });

      doc.save(`${fileName.replace(/\.[^/.]+$/, "")}_report.pdf`);
      toast.success("Report exported to PDF successfully!");
    } catch (error) {
      console.error("PDF export error:", error);
      toast.error("Failed to export to PDF");
    } finally {
      setExporting(false);
    }
  };

  const exportChart = async () => {
    if (!chartRef?.current) {
      toast.error("No chart available to export");
      return;
    }

    try {
      setExporting(true);
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(chartRef.current, {
        cacheBust: true,
        backgroundColor: "#192637",
        pixelRatio: 2,
      });

      const link = document.createElement("a");
      link.download = `${fileName}_chart.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Chart exported successfully!");
    } catch (error) {
      console.error("Chart export error:", error);
      toast.error("Failed to export chart");
    } finally {
      setExporting(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={exporting}>
          {exporting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="w-4 h-4 mr-2" />
              Export
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={exportToCSV}>
          <FileText className="w-4 h-4 mr-2" />
          Export to CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToExcel}>
          <FileSpreadsheet className="w-4 h-4 mr-2" />
          Export to Excel
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToPDF}>
          <FileText className="w-4 h-4 mr-2" />
          Export PDF Report
        </DropdownMenuItem>
        {chartRef && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={exportChart}>
              <ImageIcon className="w-4 h-4 mr-2" />
              Export Chart as PNG
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
