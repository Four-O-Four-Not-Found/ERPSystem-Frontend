import type { ProductView } from "../types/inventory";
import type { PurchaseOrder, PurchaseOrderItem } from "../types/supplier";
import { exportToPDF } from "../utils/pdfExport";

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
			(stocks === 0
				? "out"
				: stocks <= Number(product.stock_minimum ?? 5)
					? "low"
					: "in_stock");
		const price = Number(product.price ?? 0);

		return [
			String(product.product_id ?? ""),
			String(product.product_name ?? "Unknown Product"),
			String(product.category ?? "Uncategorized"),
			String(stocks),
			String(status),
			price.toFixed(2),
		];
	});
};

const formatPdfStatus = (value: any, fallback = "Pending") =>
	String(value || fallback)
		.replace(/_/g, " ")
		.toUpperCase();

const formatPdfDate = (value: any) => {
	if (!value) return "N/A";
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString();
};

const formatPdfAmount = (value: any) =>
	Number(value || 0).toLocaleString(undefined, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});

export const exportService = {
	exportInventoryToPDF: (data: any[], exporter?: any, signer?: any) => {
		exportToPDF({
			title: "Inventory Status Report",
			subtitle: `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`,
			filename: `Inventory_Report_${new Date().toISOString().split("T")[0]}`,
			columns: [
				"Product ID",
				"Product Name",
				"Warehouse",
				"Stock Level",
				"Status",
				"Valuation (₱)",
			],
			rows: data.map((item) => [
				item.product_id,
				item.product_name,
				item.warehouse_name,
				`${item.quantity} ${item.unit_of_measure || "pcs"}`,
				item.stock_status.toUpperCase(),
				(item.price || 0).toLocaleString(),
			]),
			exporter,
			signer,
		});
	},

	exportStaffToPDF: (data: any[], exporter?: any, signer?: any) => {
		exportToPDF({
			title: "Staff Personnel Registry",
			subtitle: `Total Personnel: ${data.length} | Generated on ${new Date().toLocaleDateString()}`,
			filename: `Staff_Registry_${new Date().toISOString().split("T")[0]}`,
			columns: ["Staff ID", "Full Name", "Role", "Email", "Phone", "Status"],
			rows: data.map((item) => [
				item.id,
				item.name || item.fullname,
				item.role,
				item.email,
				item.phone || "N/A",
				item.status || "Active",
			]),
			exporter,
			signer,
		});
	},

	exportAttendanceToPDF: (
		data: any[],
		dateFilter?: string,
		exporter?: any,
		signer?: any,
	) => {
		exportToPDF({
			title: "Attendance & Shift Log",
			subtitle: dateFilter ? `Period: ${dateFilter}` : "Full Operational Log",
			filename: `Attendance_Log_${new Date().toISOString().split("T")[0]}`,
			columns: ["Timestamp", "Activity", "Staff ID", "Status", "Source"],
			rows: data.map((item) => [
				new Date(item.timestamp).toLocaleString(),
				item.activity,
				item.staffId,
				item.status,
				item.source,
			]),
			exporter,
			signer,
		});
	},

	exportSuppliersToPDF: (data: any[], exporter?: any, signer?: any) => {
		exportToPDF({
			title: "Supplier & Vendor Directory",
			subtitle: `Active Vendors: ${data.length}`,
			filename: `Suppliers_Export_${new Date().toISOString().split("T")[0]}`,
			columns: [
				"Supplier ID",
				"Supplier Name",
				"Contact Person",
				"Email",
				"Phone",
				"Category",
			],
			rows: data.map((item) => [
				item.supplier_id,
				item.supplier_name,
				item.contact_person,
				item.email,
				item.phone,
				item.category || "General",
			]),
			exporter,
			signer,
		});
	},

	exportReceivablesToPDF: (data: any[], exporter?: any, signer?: any) => {
		exportToPDF({
			title: "Accounts Receivable Ledger",
			subtitle: `Total Outstanding: ₱ ${data.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}`,
			filename: `Receivables_Report_${new Date().toISOString().split("T")[0]}`,
			columns: ["Counterparty", "Due Date", "Principal Owed (₱)", "Status"],
			rows: data.map((item) => [
				item.customer,
				item.due_date,
				item.amount.toLocaleString(),
				item.status.toUpperCase(),
			]),
			exporter,
			signer,
		});
	},

	exportPayablesToPDF: (data: any[], exporter?: any, signer?: any) => {
		exportToPDF({
			title: "Accounts Payable Ledger",
			subtitle: `Total Liabilities: ₱ ${data.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}`,
			filename: `Payables_Report_${new Date().toISOString().split("T")[0]}`,
			columns: ["Source", "Due Date", "Amount (₱)", "Description", "Status"],
			rows: data.map((item) => [
				item.source,
				item.due_date,
				item.amount.toLocaleString(),
				item.description,
				item.status.toUpperCase(),
			]),
			exporter,
			signer,
		});
	},

	exportDeliveriesToPDF: (
		data: any[],
		title: string = "Logistics Fulfillment Report",
		exporter?: any,
		signer?: any,
	) => {
		exportToPDF({
			title,
			subtitle: `Generated on ${new Date().toLocaleString()}`,
			filename: `Logistics_Export_${new Date().toISOString().split("T")[0]}`,
			columns: [
				"Delivery ID",
				"Order ID",
				"Recipient",
				"Drop-off",
				"Driver",
				"Status",
				"Scheduled",
				"Fee (PHP)",
			],
			rows: data.map((item) => [
				item.delivery_info_id || item.id || "N/A",
				item.order_id || item.orderId || "N/A",
				item.recipient || item.recipient_name || "N/A",
				[item.location || item.address, item.barangay, item.purok]
					.filter(Boolean)
					.join(", ") || "N/A",
				item.driver_name || item.driverName || item.driver || "Unassigned",
				formatPdfStatus(item.delivery_status || item.status),
				formatPdfDate(
					item.scheduled_date || item.preferred_time || item.created_at,
				),
				formatPdfAmount(item.delivery_fee || item.fee || 0),
			]),
			orientation: "landscape",
			tableOptions: {
				headStyles: { fontSize: 8 },
				bodyStyles: { fontSize: 7.5 },
				styles: {
					cellPadding: 2,
					minCellHeight: 7,
				},
				columnStyles: {
					0: { cellWidth: 22 },
					1: { cellWidth: 25 },
					2: { cellWidth: 36 },
					3: { cellWidth: 72 },
					4: { cellWidth: 34 },
					5: { cellWidth: 25 },
					6: { cellWidth: 24 },
					7: { cellWidth: 22, halign: "right" },
				},
			},
			exporter,
			signer,
		});
	},

	exportPOSHistoryToPDF: (
		data: any[],
		dateRange?: string,
		exporter?: any,
		signer?: any,
	) => {
		exportToPDF({
			title: "Sales Transaction History",
			subtitle: dateRange ? `Period: ${dateRange}` : "Complete Transaction Log",
			filename: `Sales_History_${new Date().toISOString().split("T")[0]}`,
			columns: [
				"Order ID",
				"Timestamp",
				"Type",
				"Amount (₱)",
				"Status",
				"Cashier",
			],
			rows: data.map((t: any) => [
				t.id,
				new Date(t.created_at).toLocaleString(),
				t.order_type.toUpperCase(),
				t.total_amount.toLocaleString(undefined, {
					minimumFractionDigits: 2,
				}),
				t.is_void ? "VOIDED" : "ACTIVE",
				t.cashier_id || "SYSTEM",
			]),
			exporter,
			signer,
		});
	},

	exportAllPurchaseOrdersToPDF: (data: any[], exporter?: any, signer?: any) => {
		exportToPDF({
			title: "Purchase Order Fulfillment Directory",
			subtitle: `Total Orders: ${data.length} | Generated: ${new Date().toLocaleString()}`,
			filename: `Purchase_Orders_Export_${new Date().toISOString().split("T")[0]}`,
			columns: [
				"PO ID",
				"Restock Req",
				"Supplier",
				"Warehouse",
				"Status",
				"Qty Received",
				"Received Date",
				"Total (PHP)",
			],
			rows: data.map((po: any) => [
				po.po_id || "N/A",
				po.restock_request_id || "N/A",
				po.supplier?.supplier_name ||
					po.supplier_name ||
					po.supplierName ||
					"Unknown Supplier",
				po.destination_warehouse?.warehouse_name ||
					po.warehouse_name ||
					po.warehouseName ||
					po.warehouse_id ||
					"N/A",
				formatPdfStatus(po.status),
				po.actual_quantity_received ?? po.actualQuantityReceived ?? "Pending",
				formatPdfDate(po.received_date || po.receivedDate),
				formatPdfAmount(po.total_amount || po.totalAmount || po.total_cost || 0),
			]),
			orientation: "landscape",
			tableOptions: {
				headStyles: { fontSize: 8 },
				bodyStyles: { fontSize: 7.5 },
				styles: {
					cellPadding: 2,
					minCellHeight: 7,
				},
				columnStyles: {
					0: { cellWidth: 24 },
					1: { cellWidth: 32 },
					2: { cellWidth: 48 },
					3: { cellWidth: 44 },
					4: { cellWidth: 25 },
					5: { cellWidth: 26 },
					6: { cellWidth: 27 },
					7: { cellWidth: 24, halign: "right" },
				},
			},
			exporter,
			signer,
		});
	},

	async exportPurchaseOrderToPDF(
		purchaseOrder: PurchaseOrder,
		orderItems: PurchaseOrderItem[] = [],
		exporter?: any,
		signer?: any,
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
		doc.text(`PO ID: ${purchaseOrder.po_id}`, pageWidth - 60, 22);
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
			orderItems.length > 0 ? orderItems : purchaseOrder.order_items || [];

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
		doc.text(`TOTAL COST: ₱ ${totalCost.toLocaleString()}`, 14, finalY + 12);

		// Signatures logic integration
		const sigY = finalY + 30;
		doc.setDrawColor(0, 0, 0);
		doc.setLineWidth(0.4);
		
		import("../utils/pdfExport").then(m => {
			m.renderSignatures(doc, { exporter, signer }, sigY);
			doc.save(`purchase-order-${purchaseOrder.po_id}.pdf`);
		});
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
									<td>₱ ${Number(item.unit_cost || 0).toLocaleString()}</td>
									<td>₱ ${Number(item.total_cost || 0).toLocaleString()}</td>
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
					<div class="total">Total Cost: ₱ ${totalCost.toLocaleString()}</div>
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
		exporter?: any,
		signer?: any,
	) {
		const tableData = transactions.map((t) => [
			t.order_id || t.id,
			t.order_type || t.type,
			new Date(t.date_time || t.date).toLocaleString(),
			["CASH", "CARD", "ONLINE"][t.payment_method] || "CASH",
			(t.amount_given || 0).toFixed(2),
			(t.change_amount || 0).toFixed(2),
			(t.total_amount || t.total).toFixed(2),
			t.is_void ? "Void" : "Active",
		]);

		await exportToPDF({
			title: `Financial Ledger - ${period.toUpperCase()}`,
			subtitle: `Total Count: ${totals.count} | Value: ₱ ${(totals.total || 0).toLocaleString()}`,
			filename: `transaction-report-${period}-${Date.now()}`,
			columns: [
				"ID",
				"Type",
				"Date",
				"Method",
				"Given",
				"Change",
				"Total",
				"Status",
			],
			rows: tableData,
			exporter,
			signer,
		});
	},
};

