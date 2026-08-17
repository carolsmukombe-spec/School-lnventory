import React from 'react';
import {
  X,
  Printer,
  Copy,
  CheckCircle2,
  FileSpreadsheet,
  Building,
  Calendar,
  School
} from 'lucide-react';
import { StationeryItem } from '../types';

interface PrintRequisitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: StationeryItem[];
  term: string;
}

export const PrintRequisitionModal: React.FC<PrintRequisitionModalProps> = ({
  isOpen,
  onClose,
  items,
  term
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const lowStockItems = items.filter((i) => i.currentStock <= i.minThreshold);
  const itemsToPrint = lowStockItems.length > 0 ? lowStockItems : items;

  const totalEstimatedCost = itemsToPrint.reduce((acc, item) => {
    const recommendedQty = Math.max(item.targetStock - item.currentStock, item.minThreshold * 2);
    return acc + recommendedQty * item.unitCost;
  }, 0);

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    const lines = [
      `OAKRIDGE ACADEMY - STATIONERY PURCHASE REQUISITION`,
      `Date: ${new Date().toLocaleDateString()}`,
      `Academic Period: ${term}`,
      `Total Items: ${itemsToPrint.length}`,
      `Estimated Requisition Total: $${totalEstimatedCost.toFixed(2)}`,
      `--------------------------------------------------`,
      ...itemsToPrint.map((item, idx) => {
        const orderQty = Math.max(item.targetStock - item.currentStock, item.minThreshold * 2);
        return `${idx + 1}. [${item.sku}] ${item.name} | Current: ${item.currentStock} ${item.unit} | Order Qty: ${orderQty} ${item.unit} | Est. Cost: $${(orderQty * item.unitCost).toFixed(2)} | Supplier: ${item.supplier}`;
      })
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 print:shadow-none print:border-none print:my-0">
        {/* Modal Controls (Hidden in Print) */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-2">
            <School className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">Procurement & Restock Requisition Sheet</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopySummary}
              className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg flex items-center space-x-1.5"
            >
              {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Summary'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg flex items-center space-x-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Official Requisition</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 space-y-6 print:p-6">
          {/* Institution Letterhead */}
          <div className="flex justify-between items-start pb-6 border-b-2 border-slate-900">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">OAKRIDGE ACADEMY</h1>
              <p className="text-xs text-slate-600 font-medium">Stationery Store & Academic Inventory Management</p>
              <p className="text-[11px] text-slate-400 mt-1">Ref: STN-REQ-{new Date().getFullYear()}-{Math.floor(1000 + Math.random() * 9000)}</p>
            </div>
            <div className="text-right text-xs text-slate-600 space-y-1">
              <p><strong className="text-slate-900">Date:</strong> {new Date().toLocaleDateString()}</p>
              <p><strong className="text-slate-900">Period:</strong> {term}</p>
              <p><strong className="text-slate-900">Status:</strong> Low-Stock Replenishment Order</p>
            </div>
          </div>

          {/* Table of items */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              Stationery Supplies Required for Reorder ({itemsToPrint.length} Items)
            </h3>

            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Item SKU & Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-center">Current Stock</th>
                  <th className="py-2.5 px-3 text-center">Min Threshold</th>
                  <th className="py-2.5 px-3 text-center font-bold">Recommended Order</th>
                  <th className="py-2.5 px-3 text-right">Unit Cost</th>
                  <th className="py-2.5 px-3 text-right">Est. Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {itemsToPrint.map((item, idx) => {
                  const recommendedQty = Math.max(item.targetStock - item.currentStock, item.minThreshold * 2);
                  const subtotal = recommendedQty * item.unitCost;
                  return (
                    <tr key={item.id} className="text-slate-800">
                      <td className="py-2.5 px-3 text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-semibold">
                        <span className="font-mono text-[10px] text-slate-500 block">{item.sku}</span>
                        {item.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{item.category}</td>
                      <td className="py-2.5 px-3 text-center text-red-600 font-bold">
                        {item.currentStock} {item.unit}
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-500">
                        {item.minThreshold} {item.unit}
                      </td>
                      <td className="py-2.5 px-3 text-center font-extrabold text-slate-900 bg-slate-50">
                        {recommendedQty} {item.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">
                        ${item.unitCost.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        ${subtotal.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-900 bg-slate-50 font-bold text-xs">
                  <td colSpan={7} className="py-3 px-3 text-right text-slate-800 uppercase tracking-wide">
                    Estimated Total Procurement Cost:
                  </td>
                  <td className="py-3 px-3 text-right text-sm text-indigo-900 font-black">
                    ${totalEstimatedCost.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Authorization Signatures */}
          <div className="pt-8 grid grid-cols-3 gap-8 text-xs border-t border-slate-200">
            <div className="space-y-8">
              <p className="font-semibold text-slate-700">Prepared by:</p>
              <div className="border-t border-slate-400 pt-1 text-slate-500">
                Storekeeper / Inventory Officer
              </div>
            </div>

            <div className="space-y-8">
              <p className="font-semibold text-slate-700">Verified by:</p>
              <div className="border-t border-slate-400 pt-1 text-slate-500">
                Head of Academic Department
              </div>
            </div>

            <div className="space-y-8">
              <p className="font-semibold text-slate-700">Approved for Purchase:</p>
              <div className="border-t border-slate-400 pt-1 text-slate-500">
                School Bursar / Finance Director
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
