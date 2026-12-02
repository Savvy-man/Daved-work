import React, { useEffect, useState } from "react";
import { Clock, Printer, Download, ShieldCheck, RefreshCw } from "lucide-react";

export default function AuditReportView({ apiUrl }) {
  const [reportData, setReportData] = useState([]);
  const [generatedAt, setGeneratedAt] = useState("");
  const [loading, setLoading] = useState(true);

  const BASE_URL =
    apiUrl ||
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "https://inventory-backend-nvji.onrender.com"
      : "https://inventory-backend-nvji.onrender.com");

  const fetchAuditReport = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/sales/audit-report`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setReportData(data.report || []);
        setGeneratedAt(data.reportGeneratedAt || new Date().toLocaleString());
      }
    } catch (err) {
      console.error("Failed to fetch audit report:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditReport();
  }, []);

  const handleExportCSV = () => {
    const headers = [
      "Order ID",
      "Recorded Timestamp",
      "Last Modified Timestamp",
      "Customer Name",
      "Phone",
      "Email",
      "Address",
      "Category Code",
      "Product ID (SKU)",
      "Product Title",
      "Color",
      "Qty",
      "Unit Price",
      "Total Amount",
      "Report Generated At",
    ];

    const rows = reportData.flatMap((entry) =>
      entry.items.map((item) => [
        entry.auditTrail.orderId,
        `"${entry.auditTrail.recordedTimestamp}"`,
        `"${entry.auditTrail.lastModifiedTimestamp}"`,
        `"${entry.customerDetails["Customer Name"]}"`,
        `"${entry.customerDetails["Phone Number"]}"`,
        `"${entry.customerDetails["Email Address"]}"`,
        `"${entry.customerDetails["Delivery Address"]}"`,
        item.categoryCode,
        item.generatedProductId,
        `"${item.productTitle}"`,
        item.color,
        item.quantitySold,
        item.unitPrice,
        entry.totalAmount,
        `"${generatedAt}"`,
      ])
    );

    const csv =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", `audit-report-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mt-4 print:shadow-none print:border-none">
      {/* Report Header with Generation Timestamp */}
      <div className="px-6 py-5 border-b border-slate-200 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:bg-white print:text-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400 print:text-slate-900" />
            <h2 className="text-lg font-bold">Generated Inventory & Sales Audit Report</h2>
          </div>
          <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5 print:text-slate-600">
            <Clock className="h-3.5 w-3.5 text-amber-400 print:text-slate-700" />
            <span>
              <strong>Report Generated Timestamp:</strong> {generatedAt || "Loading..."}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={fetchAuditReport}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg border border-slate-700 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      {/* Report Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm font-medium">
            Loading audit report records...
          </div>
        ) : reportData.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm font-medium">
            No sales records found for audit reporting.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Audit Trail Timestamps</th>
                <th className="px-5 py-3.5">Customer Details (Labeled)</th>
                <th className="px-5 py-3.5">Category & Auto Product ID</th>
                <th className="px-5 py-3.5">Product Description & Color</th>
                <th className="px-5 py-3.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportData.map((entry) => (
                <tr key={entry.auditTrail.orderId} className="align-top hover:bg-slate-50/60">
                  <td className="px-5 py-4 space-y-1 whitespace-nowrap">
                    <div className="font-mono font-bold text-slate-800">
                      #{entry.auditTrail.orderId.slice(-6).toUpperCase()}
                    </div>
                    <div className="text-slate-600">
                      <span className="font-semibold text-slate-800">Recorded:</span>{" "}
                      {entry.auditTrail.recordedTimestamp}
                    </div>
                    <div className="text-slate-500">
                      <span className="font-semibold text-slate-700">Modified:</span>{" "}
                      {entry.auditTrail.lastModifiedTimestamp}
                    </div>
                  </td>

                  <td className="px-5 py-4 space-y-0.5">
                    <div>
                      <span className="font-semibold text-slate-700">Name:</span>{" "}
                      <span className="font-bold text-slate-900">
                        {entry.customerDetails["Customer Name"]}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Phone:</span>{" "}
                      {entry.customerDetails["Phone Number"]}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Email:</span>{" "}
                      {entry.customerDetails["Email Address"]}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Address:</span>{" "}
                      {entry.customerDetails["Delivery Address"]}
                    </div>
                  </td>

                  <td className="px-5 py-4 space-y-1.5">
                    {entry.items.map((item, idx) => (
                      <div key={idx} className="space-y-0.5">
                        <span className="inline-block font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded">
                          {item.generatedProductId}
                        </span>
                        <div className="text-slate-500">
                          Category: <strong className="text-slate-700">{item.categoryName}</strong> ({item.categoryCode})
                        </div>
                      </div>
                    ))}
                  </td>

                  <td className="px-5 py-4 space-y-1.5">
                    {entry.items.map((item, idx) => (
                      <div key={idx}>
                        <div className="font-bold text-slate-900">
                          {item.productTitle} — <span className="text-indigo-600">{item.color}</span>
                        </div>
                        {item.description && (
                          <div className="text-slate-500">{item.description}</div>
                        )}
                        <div className="text-slate-600 mt-0.5">
                          Qty: <strong>{item.quantitySold}</strong> × ₦{item.unitPrice.toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </td>

                  <td className="px-5 py-4 text-right font-mono font-bold text-sm text-slate-900 whitespace-nowrap">
                    ₦{entry.totalAmount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
