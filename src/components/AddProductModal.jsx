import React, { useState, useEffect } from "react";
import { AlertTriangle, Sparkles } from "lucide-react";
import SearchableSelect from "./SearchableSelect";

export default function AddProductModal({
  isOpen,
  onClose,
  categories,
  onProductAdded,
}) {
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [color, setColor] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Automatically select the first category when categories load
  useEffect(() => {
    if (categories && categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [categories, isOpen, categoryId]);

  if (!isOpen) return null;

 const API_URL =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "https://inventory-backend-nvji.onrender.com"
    : "https://inventory-backend-nvji.onrender.com";


  // Find selected category to preview its auto-generated ID prefix
  const selectedCategory = categories?.find((cat) => cat.id === categoryId);
  const previewCode = selectedCategory?.code
    ? `${selectedCategory.code}-XXXX (Auto-generated)`
    : "Select a category first";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);

    if (!categories || categories.length === 0 || !categoryId) {
      setErrorMsg("You must create and select a Category first before adding a product.");
      setIsSubmitting(false);
      return;
    }

    const parsedStock = parseInt(stock, 10) || 0;

    try {
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          categoryId,
          name,
          color,
          description,
          price: parseFloat(price),
          quantityInStock: parsedStock,
          // SKU is intentionally omitted—backend generates sequential ID from category code
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Failed to register product asset."
        );
      }

      onProductAdded(data.product || data);

      setName("");
      setColor("");
      setDescription("");
      setPrice("");
      setStock("");
      setErrorMsg("");
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Add New Product Asset
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-medium text-sm"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Category First */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              1. Category Assignment (Required First)
            </label>
            {categories && categories.length > 0 ? (
              <SearchableSelect
                options={categories}
                placeholder="Search and select category..."
                value={categoryId}
                onChange={(val) => setCategoryId(val)}
                labelKey="name"
                valueKey="id"
              />
            ) : (
              <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium rounded-lg">
                No categories found. Please create a Category first before adding products.
              </div>
            )}
          </div>

          {/* Auto-Generated Product ID Preview (Read-only) */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-lg px-3 py-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-900 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              System Product ID:
            </span>
            <span className="text-xs font-mono font-bold text-indigo-700">
              {previewCode}
            </span>
          </div>

          {/* Detailed Product Title & Color */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Product Title
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder="e.g. Logitech MX Master 3S"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Color
              </label>
              <input
                type="text"
                required
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder="e.g. Black"
              />
            </div>
          </div>

          {/* Detailed Product Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Detailed Product Description
            </label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 h-20 resize-none"
              placeholder="Include model specs, size, material, or key features..."
            />
          </div>

          {/* Price & Initial Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Unit Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Initial Stock
              </label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder="0"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !categories || categories.length === 0}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? "Registering..." : "Register Asset"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
