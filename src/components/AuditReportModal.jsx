import React from "react";
import { Clock, Printer, Download, ShieldCheck, X } from "lucide-react";

export default function AuditReportModal({ isOpen, onClose, orders = [], singleOrder = null }) {
  if (!isOpen) return null;

  const reportItems = singleOrder ? [singleOrder] : orders;
  const generatedTimestamp = new Date().toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "medium",
  });

  const formatAuditTime = (dateVal) => {
    if (!dateVal) return "N/A";
    return new Date(dateVal).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "medium",
    });
  };

  const handleDownloadCSV = () => {
    const headers = [
      "Order ID",
      "Recorded Timestamp",
      "Last Updated Timestamp",
      "Customer Name",
      "Phone Number",
      "Email Address",
      "Delivery Address",
      "Product ID (SKU)",
      "Product Title",
      "Color",
      "Qty Sold",
      "Unit Price",
      "Total Invoice",
      "Report Generated At",
    ];

    const rows = reportItems.flatMap((order) =>
      (order.items || []).map((item) => [
        `#${order.id.slice(-6).toUpperCase()}`,
        `"${formatAuditTime(order.orderDate)}"`,
        `"${formatAuditTime(order.updatedAt)}"`,
        `"${order.customerNameLabel || order.customerName || "N/A"}"`,
        `"${order.customerPhoneLabel || "N/A"}"`,
        `"${order.customerEmailLabel || "N/A"}"`,
        `"${order.customerAddressLabel || "N/A"}"`,
        item.product?.sku || "N/A",
        `"${item.product?.name || "Unknown"}"`,
        item.product?.color || "N/A",
        item.quantitySold,
        item.unitPrice,
        order.totalAmount,
        `"${generatedTimestamp}"`,
      ])
    );

    const csv = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", `sales-audit-report-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 print:p-0 print:bg-white">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden print:max-h-none print:shadow-none print:border-none">
        
        {/* Modal Header + Audit Generation Timestamp */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0 print:bg-white print:text-slate-900 print:border-b print:border-slate-300">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400 print:text-slate-900" />
              <h2 className="text-lg font-bold">
                {singleOrder ? `Order Audit Receipt #${singleOrder.id.slice(-6).toUpperCase()}` : "Generated Sales & Inventory Audit Report"}
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5 print:text-slate-600">
              <Clock className="h-3.5 w-3.5 text-amber-400 print:text-slate-800" />
              <span>
                <strong>Report Generated Timestamp:</strong> {generatedTimestamp}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handleDownloadCSV}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Report Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {reportItems.map((order) => (
            <div key={order.id} className="border border-slate-200 rounded-lg p-4 space-y-4 bg-slate-50/40">
              
              {/* Top Row: Audit Trail Timestamps & Labeled Customer Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-slate-200 pb-3 text-xs">
                <div className="space-y-1">
                  <div className="font-bold uppercase tracking-wider text-slate-400">Audit Trail Timestamps</div>
                  <div><span className="font-semibold text-slate-700">Order Ref:</span> <span className="font-mono font-bold">#{order.id.slice(-6).toUpperCase()}</span></div>
                  <div><span className="font-semibold text-slate-700">Recorded At:</span> {formatAuditTime(order.orderDate)}</div>
                  <div><span className="font-semibold text-slate-700">Last Modified:</span> {formatAuditTime(order.updatedAt)}</div>
                  <div><span className="font-semibold text-slate-700">Status:</span> <span className="font-bold text-indigo-700">{order.status}</span></div>
                </div>

                <div className="space-y-1">
                  <div className="font-bold uppercase tracking-wider text-slate-400">Customer Details (Labeled)</div>
                  <div><span className="font-semibold text-slate-700">Customer Name:</span> <span className="font-bold text-slate-900">{order.customerNameLabel || order.customerName}</span></div>
                  <div><span className="font-semibold text-slate-700">Phone Number:</span> {order.customerPhoneLabel || "N/A"}</div>
                  <div><span className="font-semibold text-slate-700">Email Address:</span> {order.customerEmailLabel || "N/A"}</div>
                  <div><span className="font-semibold text-slate-700">Delivery Address:</span> {order.customerAddressLabel || "N/A"}</div>
                </div>
              </div>

              {/* Line Items Table */}
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase">
                    <th className="py-2">Product ID (SKU)</th>
                    <th className="py-2">Product Title & Color</th>
                    <th className="py-2 text-right">Qty</th>
                    <th className="py-2 text-right">Unit Price</th>
                    <th className="py-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items?.map((item, idx) => (
                    <tr key={item.id || idx}>
                      <td className="py-2 font-mono font-bold text-indigo-700">{item.product?.sku || "N/A"}</td>
                      <td className="py-2">
                        <span className="font-semibold text-slate-900">{item.product?.name}</span>
                        {item.product?.color && <span className="text-slate-500"> ({item.product.color})</span>}
                        {item.product?.description && <div className="text-slate-400 text-[11px]">{item.product.description}</div>}
                      </td>
                      <td className="py-2 text-right font-semibold">{item.quantitySold}</td>
                      <td className="py-2 text-right">₦{(item.unitPrice || 0).toFixed(2)}</td>
                      <td className="py-2 text-right font-bold">₦{((item.quantitySold || 0) * (item.unitPrice || 0)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="text-right font-mono font-bold text-sm text-slate-900 pt-2 border-t border-slate-200">
                Total Invoice: ₦{(order.totalAmount || 0).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
