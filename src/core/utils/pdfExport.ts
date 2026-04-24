import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ExportConfig {
	title: string;
	subtitle?: string;
	filename: string;
	columns: string[];
	rows: any[][];
}

export const exportToPDF = async (config: ExportConfig) => {
	const doc = new jsPDF({
		orientation: "landscape",
		unit: "mm",
		format: "a4",
	}) as any;

	const logoUrl = "/others/web-app-manifest-192x192.png";
	
	try {
		// Attempt to add logo
		const img = new Image();
		img.src = logoUrl;
		await new Promise((resolve) => {
			img.onload = resolve;
			img.onerror = resolve;
		});
		
		if (img.complete && img.naturalWidth > 0) {
			doc.addImage(img, "PNG", 15, 10, 20, 20);
		}
	} catch (e) {
		console.error("Failed to load logo for PDF", e);
	}

	// Header
	doc.setFontSize(22);
	doc.setTextColor(15, 23, 42); // slate-900
	doc.setFont("helvetica", "bold");
	doc.text("WareSense", 40, 18);

	doc.setFontSize(10);
	doc.setTextColor(100, 116, 139); // slate-500
	doc.setFont("helvetica", "normal");
	doc.text("INVENTORY & LOGISTICS MANAGEMENT SYSTEM", 40, 24);

	doc.setDrawColor(226, 232, 240); // slate-200
	doc.line(15, 35, 282, 35);

	// Title
	doc.setFontSize(18);
	doc.setTextColor(30, 41, 59); // slate-800
	doc.setFont("helvetica", "bold");
	doc.text(config.title, 15, 48);

	if (config.subtitle) {
		doc.setFontSize(11);
		doc.setTextColor(100, 116, 139);
		doc.setFont("helvetica", "normal");
		doc.text(config.subtitle, 15, 55);
	}

	// Date
	doc.setFontSize(9);
	doc.text(`Generated on: ${new Date().toLocaleString()}`, 282, 48, { align: "right" });

	// Table
	autoTable(doc, {
		startY: 65,
		head: [config.columns],
		body: config.rows,
		theme: "striped",
		headStyles: {
			fillColor: [15, 23, 42],
			textColor: [255, 255, 255],
			fontSize: 10,
			fontStyle: "bold",
			halign: "left",
		},
		bodyStyles: {
			fontSize: 9,
			textColor: [51, 65, 85],
		},
		alternateRowStyles: {
			fillColor: [248, 250, 252],
		},
		margin: { left: 15, right: 15 },
		styles: {
			font: "helvetica",
			cellPadding: 4,
		},
	});

	// Footer
	const pageCount = (doc as any).internal.getNumberOfPages();
	for (let i = 1; i <= pageCount; i++) {
		doc.setPage(i);
		doc.setFontSize(8);
		doc.setTextColor(148, 163, 184);
		doc.text(
			`Page ${i} of ${pageCount}`,
			doc.internal.pageSize.getWidth() / 2,
			doc.internal.pageSize.getHeight() - 10,
			{ align: "center" }
		);
		doc.text(
			"© 2026 WareSense POS Terminal. Proprietary and Confidential.",
			15,
			doc.internal.pageSize.getHeight() - 10
		);
	}

	doc.save(`${config.filename}.pdf`);
};
