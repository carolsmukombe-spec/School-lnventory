import React from 'react';
import { PurchaseOrder, Supplier } from '../types';
import { X, Printer, Download, Building2, CheckCircle2, ShieldCheck, Calendar, FileText } from 'lucide-react';

interface PrintPOModalProps {
  po: PurchaseOrder;
  supplier?: Supplier;
  onClose: () => void;
}

export const PrintPOModal: React.FC<PrintPOModalProps> = ({ po, supplier, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 flex flex-col max-h-[92vh]">
        {/* Modal Top Bar (Hidden on print) */}
        <div className="print:hidden px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-sm">Purchase Order Preview — {po.poNumber}</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Container */}
        <div id="printable-po-document" className="p-8 sm:p-10 overflow-y-auto bg-white text-slate-800 font-sans space-y-6">
          {/* Institution Letterhead */}
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-6">
            <div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-base">
                  OA
                </div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">Oakridge Academy</h1>
              </div>
              <p className="text-xs text-slate-500 mt-1">Central Stationery & Educational Supplies Procurement Office</p>
              <p className="text-xs text-slate-500">450 Academy Way, Academic District, MA 02138 • Tel: (555) 019-2830</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-slate-100 rounded text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Official Purchase Order
              </span>
              <h2 className="text-2xl font-black text-slate-900">{po.poNumber}</h2>
              <p className="text-xs text-slate-500">Date: {new Date(po.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>

          {/* Vendor & Delivery Metadata Grid */}
          <div className="grid grid-cols-2 gap-8 py-2 text-xs">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                Vendor / Supplier
              </span>
              <h4 className="font-bold text-slate-900 text-sm">{po.supplierName}</h4>
              <p className="text-slate-600 mt-0.5">{po.supplierEmail}</p>
              {supplier && (
                <>
                  <p className="text-slate-600">{supplier.phone}</p>
                  <p className="text-slate-500 text-[11px] mt-1">{supplier.address}</p>
                  <p className="text-indigo-700 font-medium text-[11px] mt-1">Terms: {supplier.paymentTerms}</p>
                </>
              )}
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                Ship To & Order Details
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Oakridge Academy — Main Receiving Dock</h4>
              <p className="text-slate-600 mt-0.5">Attn: Central Storekeeper (Davis Henderson)</p>
              <p className="text-slate-500 text-[11px]">Academic Period: <span className="font-semibold text-slate-800">{po.term}</span></p>
              <p className="text-slate-500 text-[11px]">Expected Delivery: <span className="font-semibold text-slate-800">{po.expectedDeliveryDate || 'Standard 3-5 business days'}</span></p>
              <p className="text-slate-500 text-[11px]">Status: <span className="font-bold uppercase text-indigo-700">{po.status.replace('_', ' ')}</span></p>
            </div>
          </div>

          {/* Itemized Table */}
          <div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-300 bg-slate-100 text-slate-700 font-semibold">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">Qty Ordered</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Total Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {po.items.map((item, idx) => (
                  <tr key={item.itemId || idx} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-slate-900">{item.itemName}</p>
                      <p className="text-[11px] text-slate-500">Unit: {item.unit}</p>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{item.category}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-800">
                      {item.quantityOrdered} {item.unit}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                      ${item.unitCost.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      ${item.totalCost.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary Totals & Notes */}
          <div className="flex items-start justify-between pt-2 border-t border-slate-200">
            <div className="max-w-md text-xs">
              <span className="font-bold text-slate-700 block mb-1">Purchasing Instructions & Notes:</span>
              <p className="text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px]">
                {po.notes || 'Please include the Purchase Order number on all packing slips, invoices, and shipping labels. Deliveries accepted Mon-Fri 8:00 AM - 3:30 PM.'}
              </p>
            </div>

            <div className="w-64 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100 text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-semibold">${po.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 text-slate-600">
                <span>Freight / Handling & Tax</span>
                <span className="font-mono font-semibold">${po.shippingAndTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-t-2 border-slate-900 text-slate-900 font-bold text-sm">
                <span>Total PO Amount</span>
                <span className="font-mono text-indigo-700 font-black">${po.totalCost.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Signatures & Authorizations */}
          <div className="grid grid-cols-2 gap-12 pt-8 border-t border-slate-200 text-xs">
            <div>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold mb-6">Prepared By:</p>
              <div className="border-b border-slate-400 pb-1">
                <span className="font-semibold text-slate-800">{po.preparedBy}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Inventory Officer / Central Store</p>
            </div>

            <div>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold mb-6">Financial Authorization:</p>
              <div className="border-b border-slate-400 pb-1 flex items-center justify-between">
                <span className="font-semibold text-slate-800">
                  {po.approvedBy || 'Ms. Clara Thorne (Bursar & Finance)'}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  ✓ Authorized
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">School Bursar / Finance Directorate</p>
            </div>
          </div>
        </div>

        {/* Modal Footer (Hidden on print) */}
        <div className="print:hidden px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            System generated document ID: <span className="font-mono">{po.id}</span>
          </p>
          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-1.5 shadow-xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print PO</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
