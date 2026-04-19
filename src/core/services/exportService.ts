import type { ProductView } from "../types/inventory";

export const exportService = {
  async exportInventoryToPDF(products: ProductView[]) {
    // Dynamically import jspdf and jspdf-autotable to keep the main bundle thin
    const { jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF();

    // Add Title
    doc.setFontSize(18);
    doc.text("Inventory Report", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    // Prepare Table Data
    const tableData = products.map((p) => [
      p.sku,
      p.product_name,
      p.category,
      p.stocks.toString(),
      p.status,
      (p.price / 100).toFixed(2),
    ]);

    // Generate Table
    autoTable(doc, {
      startY: 40,
      head: [["SKU", "Product Name", "Category", "Stocks", "Status", "Price"]],
      body: tableData,
    });

    // Save PDF
    doc.save(`inventory-report-${Date.now()}.pdf`);
  },

  async exportTransactionsToPDF(transactions: any[], period: string, totals: any) {
    const { jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text(`Transaction Report - ${period.toUpperCase()}`, 14, 22);
    
    doc.setFontSize(10);
    doc.text(`Total Transactions: ${totals.count}`, 14, 32);
    doc.text(`Total Amount: ${(totals.total / 100).toFixed(2)}`, 14, 38);

    const tableData = transactions.map(t => [
        t.order_id || t.id,
        t.order_type || t.type,
        new Date(t.date_time).toLocaleString(),
        ((t.total_amount || t.total) / 100).toFixed(2),
        t.is_void ? 'Void' : 'Active'
    ]);

    autoTable(doc, {
        startY: 45,
        head: [['ID', 'Type', 'Date', 'Amount', 'Status']],
        body: tableData,
    });

    doc.save(`transaction-report-${period}-${Date.now()}.pdf`);
  }
};
