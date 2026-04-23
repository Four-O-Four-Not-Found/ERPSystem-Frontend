import type { ProductView } from "../types/inventory";

export const exportService = {
	async exportInventoryToPDF(products: ProductView[]) {
		// Dynamically import jspdf and jspdf-autotable to keep the main bundle thin
		const { jsPDF } = await import("jspdf");
		const { default: autoTable } = await import("jspdf-autotable");
		const doc = new jsPDF();
		const pageWidth = doc.internal.pageSize.getWidth();

		// -- CORPORATE HEADER --
		doc.setFillColor(15, 23, 42); // slate-900
		doc.rect(0, 0, pageWidth, 40, "F");

		doc.setTextColor(255, 255, 255);
		doc.setFont("helvetica", "bold");
		doc.setFontSize(22);
		doc.text("WARESENSE", 14, 22);

		doc.setFontSize(8);
		doc.setFont("helvetica", "normal");
		doc.text("ENTERPRISE RESOURCE MANAGEMENT SYSTEM", 14, 30);

		doc.setFontSize(8);
		doc.text(
			`REPORT_ID: INV-${Date.now().toString().slice(-6)}`,
			pageWidth - 60,
			22,
		);
		doc.text(
			`GENERATED: ${new Date().toLocaleString().toUpperCase()}`,
			pageWidth - 60,
			30,
		);

		// Add Body Title
		doc.setTextColor(15, 23, 42);
		doc.setFontSize(16);
		doc.text("INVENTORY MASTER REGISTRY", 14, 55);
		doc.setDrawColor(226, 232, 240); // slate-200
		doc.line(14, 58, pageWidth - 14, 58);

		// Prepare Table Data
		const tableData = products.map((p) => [
			p.product_id,
			p.product_name,
			p.category,
			p.stocks.toString(),
			p.status,
			(p.price / 100).toFixed(2),
		]);

		// Generate Table
		autoTable(doc, {
			startY: 65,
			head: [["ID", "Product Name", "Category", "Stocks", "Status", "Price"]],
			body: tableData,
		});

		// Save PDF
		doc.save(`inventory-report-${Date.now()}.pdf`);
	},

	async exportTransactionsToPDF(
		transactions: any[],
		period: string,
		totals: any,
	) {
		const { jsPDF } = await import("jspdf");
		const { default: autoTable } = await import("jspdf-autotable");

		const doc = new jsPDF();
		const pageWidth = doc.internal.pageSize.getWidth();

		// -- CORPORATE HEADER --
		doc.setFillColor(15, 23, 42); // slate-900
		doc.rect(0, 0, pageWidth, 40, "F");

		doc.setTextColor(255, 255, 255);
		doc.setFont("helvetica", "bold");
		doc.setFontSize(22);
		doc.text("WARESENSE", 14, 22);

		doc.setFontSize(8);
		doc.setFont("helvetica", "normal");
		doc.text("ENTERPRISE RESOURCE MANAGEMENT SYSTEM", 14, 30);

		doc.setFontSize(8);
		doc.text(
			`REPORT_ID: TXN-${Date.now().toString().slice(-6)}`,
			pageWidth - 60,
			22,
		);
		doc.text(
			`GENERATED: ${new Date().toLocaleString().toUpperCase()}`,
			pageWidth - 60,
			30,
		);

		// Add Body Title
		doc.setTextColor(15, 23, 42);
		doc.setFontSize(16);
		doc.text(`FINANCIAL LEDGER - ${period.toUpperCase()}`, 14, 55);
		doc.setDrawColor(226, 232, 240); // slate-200
		doc.line(14, 58, pageWidth - 14, 58);

		doc.setFontSize(10);
		doc.setFont("helvetica", "bold");
		doc.text(`Aggregation Metrics`, 14, 68);
		doc.setFont("helvetica", "normal");
		doc.text(`Total Count: ${totals.count}`, 14, 76);
		doc.text(
			`Calculated Value: ₱${(totals.total || 0).toLocaleString()}`,
			14,
			84,
		);

		const tableData = transactions.map((t) => [
			t.order_id || t.id,
			t.order_type || t.type,
			new Date(t.date_time || t.date).toLocaleString(),
			(["CASH", "CARD", "ONLINE"][t.payment_method] || "CASH"),
			(t.amount_given || 0).toFixed(2),
			(t.change_amount || 0).toFixed(2),
			((t.total_amount || t.total) / 100).toFixed(2),
			t.is_void ? "Void" : "Active",
		]);

		autoTable(doc, {
			startY: 95,
			head: [["ID", "Type", "Date", "Method", "Given", "Change", "Total", "Status"]],
			body: tableData,
		});

		doc.save(`transaction-report-${period}-${Date.now()}.pdf`);
	},
};
