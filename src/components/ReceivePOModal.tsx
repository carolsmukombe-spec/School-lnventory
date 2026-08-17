import React, { useState } from 'react';
import { PurchaseOrder } from '../types';
import { useInventory } from '../context/InventoryContext';
import { X, CheckCircle, PackageCheck, AlertCircle, Truck, ArrowDownToLine } from 'lucide-react';

interface ReceivePOModalProps {
  po: PurchaseOrder;
  onClose: () => void;
}

export const ReceivePOModal: React.FC<ReceivePOModalProps> = ({ po, onClose }) => {
  const { receivePOLineItems } = useInventory();
  
  // Track quantity being received now for each line
  const [quantitiesToReceive, setQuantitiesToReceive] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    po.items.forEach((item) => {
      const remaining = Math.max(0, item.quantityOrdered - item.quantityReceived);
      initial[item.itemId] = remaining; // default to remaining
    });
    return initial;
  });

  const [deliveryRef, setDeliveryRef] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleQtyChange = (itemId: string, maxRemaining: number, value: string) => {
    const parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed < 0) {
      setQuantitiesToReceive((prev) => ({ ...prev, [itemId]: 0 }));
    } else {
      setQuantitiesToReceive((prev) => ({
        ...prev,
        [itemId]: Math.min(parsed, maxRemaining)
      }));
    }
  };

  const handleFillAllRemaining = () => {
    const updated: Record<string, number> = {};
    po.items.forEach((item) => {
      const remaining = Math.max(0, item.quantityOrdered - item.quantityReceived);
      updated[item.itemId] = remaining;
    });
    setQuantitiesToReceive(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const itemsToProcess = (Object.entries(quantitiesToReceive) as [string, number][])
      .map(([itemId, qty]) => ({ itemId, quantityReceivedNow: qty }))
      .filter((i) => i.quantityReceivedNow > 0);

    if (itemsToProcess.length === 0) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter at least 1 unit to receive across the line items.'
      });
      return;
    }

    setIsSubmitting(true);
    const result = receivePOLineItems(po.id, itemsToProcess);

    if (result.success) {
      setStatusMessage({ type: 'success', text: result.message });
      setTimeout(() => {
        onClose();
      }, 1200);
    } else {
      setStatusMessage({ type: 'error', text: result.message });
      setIsSubmitting(false);
    }
  };

  const totalUnitsReceiving = (Object.values(quantitiesToReceive) as number[]).reduce((a, b) => a + b, 0);

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Goods Received Note (GRN) — Intake</h3>
              <p className="text-xs text-slate-400">Match incoming delivery items against {po.poNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {/* Supplier Info Bar */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Vendor / Supplier</span>
              <span className="font-bold text-slate-900 text-sm">{po.supplierName}</span>
            </div>
            <div className="flex items-center space-x-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Order Status</span>
                <span className="font-semibold text-indigo-700 capitalize">{po.status.replace('_', ' ')}</span>
              </div>
              <button
                type="button"
                onClick={handleFillAllRemaining}
                className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg border border-indigo-200 text-xs transition-colors cursor-pointer"
              >
                Auto-Fill Remaining
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`p-3 rounded-xl flex items-center space-x-2 text-xs ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Line Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3 text-center">Ordered</th>
                  <th className="py-2.5 px-3 text-center">Prev. Received</th>
                  <th className="py-2.5 px-3 text-right">Receive Now</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {po.items.map((item) => {
                  const remaining = Math.max(0, item.quantityOrdered - item.quantityReceived);
                  const isDone = remaining === 0;

                  return (
                    <tr key={item.itemId} className={isDone ? 'bg-slate-50/70 text-slate-400' : 'hover:bg-slate-50/50'}>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-900">{item.itemName}</p>
                        <p className="text-[11px] text-slate-500">Unit: {item.unit} • ${item.unitCost.toFixed(2)}/ea</p>
                      </td>
                      <td className="py-3 px-3 text-center font-semibold text-slate-700">
                        {item.quantityOrdered}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`font-semibold ${item.quantityReceived > 0 ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {item.quantityReceived}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {isDone ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            Completed
                          </span>
                        ) : (
                          <div className="flex items-center justify-end space-x-1">
                            <input
                              type="number"
                              min="0"
                              max={remaining}
                              value={quantitiesToReceive[item.itemId] ?? 0}
                              onChange={(e) => handleQtyChange(item.itemId, remaining, e.target.value)}
                              className="w-20 px-2 py-1 border border-slate-300 rounded-lg text-right font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            />
                            <span className="text-[11px] text-slate-500">/ {remaining}</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Delivery Note & Waybill info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Vendor Delivery Note / Waybill # (Optional)
              </label>
              <input
                type="text"
                value={deliveryRef}
                onChange={(e) => setDeliveryRef(e.target.value)}
                placeholder="e.g., DN-99481 or Packing Slip #104"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Receiving Notes & Condition
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Checked packaging, undamaged condition"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs"
              />
            </div>
          </div>

          {/* Info Banner */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 flex items-start space-x-2 text-[11px] text-emerald-800">
            <ArrowDownToLine className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              Confirming this intake will <strong>automatically increase warehouse inventory stock levels</strong> for all received items and generate immutable stock transaction logs.
            </p>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-700">
              Total to Receive Now: <span className="font-bold text-emerald-700 text-sm">{totalUnitsReceiving} units</span>
            </span>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || totalUnitsReceiving === 0}
                className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg transition-colors flex items-center space-x-1.5 shadow-xs cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Confirm Delivery Intake</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
