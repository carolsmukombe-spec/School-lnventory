import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowDownToLine,
  Package,
  Truck,
  DollarSign,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useInventory } from '../context/InventoryContext';

interface RestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetItemId?: string;
}

export const RestockModal: React.FC<RestockModalProps> = ({
  isOpen,
  onClose,
  presetItemId
}) => {
  const { items, restockItem } = useInventory();

  const [selectedItemId, setSelectedItemId] = useState<string>(presetItemId || '');
  const [quantity, setQuantity] = useState<number>(10);
  const [supplier, setSupplier] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [unitCost, setUnitCost] = useState<number>(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (presetItemId) {
      setSelectedItemId(presetItemId);
    } else if (items.length > 0 && !selectedItemId) {
      setSelectedItemId(items[0].id);
    }
  }, [presetItemId, items]);

  const currentItem = items.find((i) => i.id === selectedItemId);

  useEffect(() => {
    if (currentItem) {
      setSupplier(currentItem.supplier || '');
      setUnitCost(currentItem.unitCost || 0);
    }
  }, [currentItem]);

  if (!isOpen || !currentItem) return null;

  const newStock = currentItem.currentStock + quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    const noteText = [
      invoiceNumber ? `Invoice/PO: ${invoiceNumber}` : '',
      notes ? notes.trim() : ''
    ]
      .filter(Boolean)
      .join(' — ');

    restockItem(
      currentItem.id,
      quantity,
      noteText || `Restocked +${quantity} ${currentItem.unit} from ${supplier}`,
      unitCost,
      supplier
    );

    confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-emerald-600 text-white rounded-xl">
              <ArrowDownToLine className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Restock Stationery Inventory</h3>
              <p className="text-xs text-slate-500">Record incoming supplier delivery & increase available stock</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Select Item */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center space-x-1.5">
              <Package className="w-3.5 h-3.5 text-emerald-600" />
              <span>Select Stationery Item to Replenish</span>
            </label>
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} (Current: {item.currentStock} {item.unit}) — {item.category}
                </option>
              ))}
            </select>
          </div>

          {/* Current Stock vs New Stock Preview */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quantity Received ({currentItem.unit}) *
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Current Stock:</span>
                <span className="font-semibold text-slate-800">{currentItem.currentStock} {currentItem.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">New Total Stock:</span>
                <span className="font-bold text-emerald-700 text-sm">{newStock} {currentItem.unit}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Target Level:</span>
                <span className="text-slate-600">{currentItem.targetStock} {currentItem.unit}</span>
              </div>
            </div>
          </div>

          {/* Supplier and PO info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Supplier Vendor
              </label>
              <input
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="e.g., Metro Academic Supplies Ltd."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Purchase Order / Invoice #
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="e.g., PO-2026-884"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Unit Cost and Batch Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Cost ($ USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={unitCost}
                onChange={(e) => setUnitCost(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Delivery Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Stored in Bay A1"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Confirm Restock (+{quantity} {currentItem.unit})</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
