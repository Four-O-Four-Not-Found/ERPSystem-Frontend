import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ExportConfig {
	title: string;
	subtitle?: string;
	filename: string;
	columns: string[];
	rows: any[][];
	exporter?: {
		name: string;
		role: string;
	};
	signer?: {
		name: string;
		role: string;
	};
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

	// Exporter Metadata
	if (config.exporter) {
		doc.setFontSize(9);
		doc.setTextColor(71, 85, 105);
		doc.text(`Exporter: ${config.exporter.name}`, 15, 62);
		doc.text(`Date of Export: ${new Date().toLocaleString()}`, 282, 62, {
			align: "right",
		});
	} else {
		// Date only if no exporter
		doc.setFontSize(9);
		doc.text(`Generated on: ${new Date().toLocaleString()}`, 282, 48, {
			align: "right",
		});
	}

	// Table
	autoTable(doc, {
		startY: config.exporter ? 70 : 65,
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

	// Signatures Section
	const finalY = (doc as any).lastAutoTable?.finalY || 100;
	const pageHeight = doc.internal.pageSize.getHeight();
	const pageWidth = doc.internal.pageSize.getWidth();

	// Check if signature fits on current page, else add new page
	let sigY = finalY + 30;
	if (sigY > pageHeight - 40) {
		doc.addPage();
		sigY = 40;
	}

	doc.setFontSize(10);
	doc.setTextColor(15, 23, 42);
	doc.setFont("helvetica", "bold");

	// Signature Logic:
	// If both exist: Exporter on Left, Signer on Right.
	// If only Exporter exists:
	//    - If Exporter is "Owner", put on Right.
	//    - Otherwise, put on Left.
	// If only Signer exists: put on Right.

	const isOwnerOnly = config.exporter?.role === "Owner" && !config.signer;

	// Left Signature (Current User / Exporter) - Only if not Owner-only
	if (config.exporter && !isOwnerOnly) {
		doc.line(15, sigY, 115, sigY);
		doc.text(config.exporter.name.toUpperCase(), 15, sigY + 5);
		doc.setFont("helvetica", "normal");
		doc.setFontSize(8);
		doc.text(config.exporter.role, 15, sigY + 10);
	}

	// Right Signature (Admin Signer or Owner-only Exporter)
	const rightSigner = config.signer || (isOwnerOnly ? config.exporter : null);

	if (rightSigner) {
		doc.setFontSize(10);
		doc.setFont("helvetica", "bold");
		doc.line(pageWidth - 115, sigY, pageWidth - 15, sigY);
		doc.text(rightSigner.name.toUpperCase(), pageWidth - 115, sigY + 5);
		doc.setFont("helvetica", "normal");
		doc.setFontSize(8);
		doc.text(rightSigner.role, pageWidth - 115, sigY + 10);
	}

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
			{ align: "center" },
		);
		doc.text(
			"© 2026 WareSense POS Terminal. Proprietary and Confidential.",
			15,
			doc.internal.pageSize.getHeight() - 10,
		);
	}

	doc.save(`${config.filename}.pdf`);
};
