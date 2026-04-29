import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ExportConfig {
	title: string;
	subtitle?: string;
	filename: string;
	columns: string[];
	rows: any[][];
	orientation?: "portrait" | "landscape";
	tableOptions?: Record<string, any>;
	exporter?: {
		name: string;
		role: string;
	};
	signer?: {
		name: string;
		role: string;
	};
}

export const renderSignatures = (doc: any, config: any, sigY: number) => {
	const pageWidth = doc.internal.pageSize.getWidth();
	const margin = 15;
	const rightMargin = pageWidth - margin;

	// Signature Logic:
	// Right side: Always the Admin/Owner (either as the main exporter or the designated signer)
	// Left side: The Exporter (only if they are non-admin staff)

	const exporter = config.exporter;
	const signer = config.signer;
	
	const isExporterAdmin = exporter?.role?.toLowerCase() === "owner" || exporter?.role?.toLowerCase() === "admin";
	const sigWidth = 80;

	// 1. Render Left Signature (Non-admin Staff only)
	if (exporter && !isExporterAdmin) {
		doc.line(margin, sigY, margin + sigWidth, sigY);
		doc.text(exporter.name.toUpperCase(), margin, sigY + 5);
		doc.setFont("helvetica", "normal");
		doc.setFontSize(8);
		doc.text(exporter.role, margin, sigY + 10);
	}

	// 2. Render Right Signature (Admin/Owner)
	const adminSigner = isExporterAdmin ? exporter : signer;

	if (adminSigner) {
		doc.setFontSize(10);
		doc.setFont("helvetica", "bold");
		doc.line(rightMargin - sigWidth, sigY, rightMargin, sigY);
		
		const name = adminSigner.name.toUpperCase();
		const role = "Owner"; 
		
		doc.text(name, rightMargin - sigWidth, sigY + 5);
		doc.setFont("helvetica", "normal");
		doc.setFontSize(8);
		doc.text(role, rightMargin - sigWidth, sigY + 10);
	}
};

export const exportToPDF = async (config: ExportConfig) => {
	const doc = new jsPDF({
		orientation: config.orientation || "portrait",
		unit: "mm",
		format: "a4",
	}) as any;

	const pageWidth = doc.internal.pageSize.getWidth();
	const pageHeight = doc.internal.pageSize.getHeight();
	const margin = 15;
	const rightMargin = pageWidth - margin;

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
	doc.line(margin, 35, rightMargin, 35);

	// Title
	doc.setFontSize(18);
	doc.setTextColor(30, 41, 59); // slate-800
	doc.setFont("helvetica", "bold");
	doc.text(config.title, margin, 48);

	if (config.subtitle) {
		doc.setFontSize(11);
		doc.setTextColor(100, 116, 139);
		doc.setFont("helvetica", "normal");
		doc.text(config.subtitle, margin, 55);
	}

	// Exporter Metadata
	if (config.exporter) {
		doc.setFontSize(9);
		doc.setTextColor(71, 85, 105);
		doc.text(`Exporter: ${config.exporter.name}`, margin, 62);
		doc.text(
			`Date of Export: ${new Date().toLocaleString()}`,
			rightMargin,
			62,
			{
				align: "right",
			},
		);
	} else {
		// Date only if no exporter
		doc.setFontSize(9);
		doc.text(`Generated on: ${new Date().toLocaleString()}`, rightMargin, 48, {
			align: "right",
		});
	}

	// Table
	const tableOptions = config.tableOptions || {};

	autoTable(doc, {
		startY: config.exporter ? 70 : 65,
		head: [config.columns],
		body: config.rows,
		theme: "striped",
		alternateRowStyles: {
			fillColor: [248, 250, 252],
		},
		margin: { left: margin, right: margin },
		...tableOptions,
		headStyles: {
			fillColor: [15, 23, 42],
			textColor: [255, 255, 255],
			fontSize: 10,
			fontStyle: "bold",
			halign: "left",
			...(tableOptions.headStyles || {}),
		},
		bodyStyles: {
			fontSize: 8,
			textColor: [51, 65, 85],
			...(tableOptions.bodyStyles || {}),
		},
		styles: {
			font: "helvetica",
			cellPadding: 3,
			overflow: "linebreak",
			valign: "middle",
			...(tableOptions.styles || {}),
		},
	});

	// Signatures Section
	const finalY = (doc as any).lastAutoTable?.finalY || 100;

	// SPACE OPTIMIZATION:
	const threshold = pageHeight * 0.75;
	let sigY = finalY + 20;

	if (finalY > threshold) {
		doc.addPage();
		sigY = 30;
	}

	// Line styling
	doc.setDrawColor(0, 0, 0);
	doc.setLineWidth(0.4);

	doc.setFontSize(10);
	doc.setTextColor(15, 23, 42);
	doc.setFont("helvetica", "bold");

	renderSignatures(doc, config, sigY);

	// Footer
	const pageCount = (doc as any).internal.getNumberOfPages();
	for (let i = 1; i <= pageCount; i++) {
		doc.setPage(i);
		doc.setFontSize(8);
		doc.setTextColor(148, 163, 184);
		doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, {
			align: "center",
		});
		doc.text("© 2026 WareSense POS Terminal", margin, pageHeight - 10);
	}

	doc.save(`${config.filename}.pdf`);
};
