import type { ProductView } from "../types/inventory";
import type { PurchaseOrder, PurchaseOrderItem } from "../types/supplier";

type ExportInventoryRow = ProductView & {
	quantity?: number;
	product_name?: string;
	category?: string;
	price?: number;
	stock_status?: "in_stock" | "low" | "out";
};

export const buildInventoryPdfRows = (products: ExportInventoryRow[]) => {
	return products.map((product) => {
		const stocks = Number(product.stocks ?? product.quantity ?? 0);
		const status =
			product.stock_status ||
			(stocks === 0 ? "out" : stocks <= Number(product.stock_minimum ?? 5) ? "low" : "in_stock");
		const price = Number(product.price ?? 0);

		return [
			String(product.product_id ?? ""),
			String(product.product_name ?? "Unknown Product"),
			String(product.category ?? "Uncategorized"),
			String(stocks),
			String(status),
			(price / 100).toFixed(2),
		];
	});
};

export const exportService = {
	async exportInventoryToPDF(products: ExportInventoryRow[]) {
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
		const tableData = buildInventoryPdfRows(products);

		// Generate Table
		autoTable(doc, {
			startY: 65,
			head: [["ID", "Product Name", "Category", "Stocks", "Status", "Price"]],
			body: tableData,
		});

		// Save PDF
		doc.save(`inventory-report-${Date.now()}.pdf`);
	},

	async exportPurchaseOrderToPDF(
		purchaseOrder: PurchaseOrder,
		orderItems: PurchaseOrderItem[] = [],
	) {
		const { jsPDF } = await import("jspdf");
		const { default: autoTable } = await import("jspdf-autotable");

		const doc = new jsPDF();
		const pageWidth = doc.internal.pageSize.getWidth();
		const supplierName =
			purchaseOrder.supplier?.supplier_name || "Unknown Supplier";
		const warehouseName =
			purchaseOrder.destination_warehouse?.warehouse_name ||
			"Unknown Warehouse";

		doc.setFillColor(15, 23, 42);
		doc.rect(0, 0, pageWidth, 40, "F");

		doc.setTextColor(255, 255, 255);
		doc.setFont("helvetica", "bold");
		doc.setFontSize(22);
		doc.text("WARESENSE", 14, 22);

		doc.setFontSize(8);
		doc.setFont("helvetica", "normal");
		doc.text("PURCHASE ORDER DOCUMENT", 14, 30);
		doc.text(
			`PO ID: ${purchaseOrder.po_id}`,
			pageWidth - 60,
			22,
		);
		doc.text(
			`GENERATED: ${new Date().toLocaleString().toUpperCase()}`,
			pageWidth - 60,
			30,
		);

		doc.setTextColor(15, 23, 42);
		doc.setFontSize(16);
		doc.setFont("helvetica", "bold");
		doc.text("PURCHASE ORDER MANIFEST", 14, 55);
		doc.setDrawColor(226, 232, 240);
		doc.line(14, 58, pageWidth - 14, 58);

		doc.setFontSize(10);
		doc.setFont("helvetica", "bold");
		doc.text("Supplier", 14, 70);
		doc.text("Warehouse", 14, 78);
		doc.text("Status", 14, 86);
		doc.text("Created", 14, 94);

		doc.setFont("helvetica", "normal");
		doc.text(String(supplierName), 45, 70);
		doc.text(String(warehouseName), 45, 78);
		doc.text(String(purchaseOrder.status || "pending").toUpperCase(), 45, 86);
		doc.text(
			purchaseOrder.created_at
				? new Date(purchaseOrder.created_at).toLocaleString()
				: "N/A",
			45,
			94,
		);

		const lineItems =
			orderItems.length > 0
				? orderItems
				: purchaseOrder.order_items || [];

		const tableData = lineItems.map((item) => [
			String(item.product?.product_name || `Product #${item.product_id}`),
			String(item.quantity || 0),
			Number(item.unit_cost || 0).toLocaleString(),
			Number(item.total_cost || 0).toLocaleString(),
		]);

		autoTable(doc, {
			startY: 105,
			head: [["Product", "Quantity", "Unit Cost", "Total"]],
			body:
				tableData.length > 0
					? tableData
					: [["No line items on this purchase order.", "", "", ""]],
		});

		const totalCost = lineItems.reduce(
			(acc, item) => acc + Number(item.total_cost || 0),
			0,
		);
		const finalY = (doc as any).lastAutoTable?.finalY ?? 120;
		doc.setFont("helvetica", "bold");
		doc.text(
			`TOTAL COST: PHP ${totalCost.toLocaleString()}`,
			14,
			finalY + 12,
		);

		doc.save(`purchase-order-${purchaseOrder.po_id}.pdf`);
	},

	printPurchaseOrder(
		purchaseOrder: PurchaseOrder,
		orderItems: PurchaseOrderItem[] = [],
	) {
		if (typeof window === "undefined") return;

		const supplierName =
			purchaseOrder.supplier?.supplier_name || "Unknown Supplier";
		const warehouseName =
			purchaseOrder.destination_warehouse?.warehouse_name ||
			"Unknown Warehouse";
		const createdAt = purchaseOrder.created_at
			? new Date(purchaseOrder.created_at).toLocaleString()
			: "N/A";
		const lineItems =
			orderItems.length > 0 ? orderItems : purchaseOrder.order_items || [];
		const totalCost = lineItems.reduce(
			(acc, item) => acc + Number(item.total_cost || 0),
			0,
		);

		const rowsHtml =
			lineItems.length > 0
				? lineItems
						.map(
							(item) => `
								<tr>
									<td>${item.product?.product_name || `Product #${item.product_id}`}</td>
									<td>${item.quantity || 0}</td>
									<td>PHP ${Number(item.unit_cost || 0).toLocaleString()}</td>
									<td>PHP ${Number(item.total_cost || 0).toLocaleString()}</td>
								</tr>
							`,
						)
						.join("")
				: `
					<tr>
						<td colspan="4">No line items on this purchase order.</td>
					</tr>
				`;

		const printWindow = window.open("", "_blank", "width=900,height=700");
		if (!printWindow) {
			throw new Error("Unable to open print window");
		}

		printWindow.document.write(`
			<!doctype html>
			<html>
				<head>
					<title>Purchase Order ${purchaseOrder.po_id}</title>
					<style>
						body {
							font-family: Arial, sans-serif;
							margin: 32px;
							color: #0f172a;
						}
						.header {
							border-bottom: 2px solid #0f172a;
							padding-bottom: 16px;
							margin-bottom: 24px;
						}
						.header h1 {
							margin: 0 0 6px;
							font-size: 28px;
						}
						.header p,
						.meta p {
							margin: 4px 0;
							font-size: 14px;
						}
						.meta {
							display: grid;
							grid-template-columns: 1fr 1fr;
							gap: 16px;
							margin-bottom: 24px;
						}
						table {
							width: 100%;
							border-collapse: collapse;
							margin-top: 12px;
						}
						th,
						td {
							border: 1px solid #cbd5e1;
							padding: 10px 12px;
							text-align: left;
							font-size: 14px;
						}
						th {
							background: #f8fafc;
						}
						.total {
							margin-top: 20px;
							text-align: right;
							font-size: 18px;
							font-weight: 700;
						}
						@media print {
							body {
								margin: 20px;
							}
						}
					</style>
				</head>
				<body>
					<div class="header">
						<h1>Purchase Order</h1>
						<p>PO ID: ${purchaseOrder.po_id}</p>
					</div>
					<div class="meta">
						<div>
							<p><strong>Supplier:</strong> ${supplierName}</p>
							<p><strong>Warehouse:</strong> ${warehouseName}</p>
						</div>
						<div>
							<p><strong>Status:</strong> ${String(purchaseOrder.status || "pending").toUpperCase()}</p>
							<p><strong>Created:</strong> ${createdAt}</p>
						</div>
					</div>
					<table>
						<thead>
							<tr>
								<th>Product</th>
								<th>Quantity</th>
								<th>Unit Cost</th>
								<th>Total</th>
							</tr>
						</thead>
						<tbody>
							${rowsHtml}
						</tbody>
					</table>
					<div class="total">Total Cost: PHP ${totalCost.toLocaleString()}</div>
					<script>
						window.onload = function () {
							window.print();
						};
					</script>
				</body>
			</html>
		`);
		printWindow.document.close();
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
