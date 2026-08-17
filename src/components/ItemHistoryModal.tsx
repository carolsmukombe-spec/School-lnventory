import React from 'react';
import {
  X,
  Clock,
  Send,
  ArrowDownToLine,
  Package,
  Calendar,
  User,
  Building,
  FileText
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { StationeryItem } from '../types';

interface ItemHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: StationeryItem | null;
}

export const ItemHistoryModal: React.FC<ItemHistoryModalProps> = ({
  isOpen,
  onClose,
  item
}) => {
  const { stockLogs, distributions } = useInventory();

  if (!isOpen || !item) return null;

  // Filter logs and distributions for this item
  const itemLogs = stockLogs.filter((l) => l.itemId === item.id);
  const itemDistributions = distributions.filter((d) => d.itemId === item.id);

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-indigo-600 text-white rounded-xl">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{item.name}</h3>
              <p className="text-xs text-slate-500 font-mono">
                {item.sku} • {item.category} • Location: {item.location}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-center">
            <div>
              <span className="text-[11px] text-slate-500 block">Current Stock</span>
              <span className="text-lg font-bold text-slate-900">
                {item.currentStock} {item.unit}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-amber-700 block">Min Threshold</span>
              <span className="text-lg font-bold text-amber-800">
                {item.minThreshold} {item.unit}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-indigo-700 block">Total Issued</span>
              <span className="text-lg font-bold text-indigo-700">
                {itemDistributions.reduce((acc, d) => acc + d.quantityIssued, 0)} {item.unit}
              </span>
            </div>
          </div>

          {/* Section: Stock Movement History */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center space-x-1.5">
              <Package className="w-4 h-4 text-indigo-600" />
              <span>Stock Transactions Audit Trail ({itemLogs.length})</span>
            </h4>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {itemLogs.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No stock logs recorded yet for this item.
                </div>
              ) : (
                itemLogs.map((log) => {
                  const isPositive = log.quantityChanged > 0;
                  return (
                    <div key={log.id} className="p-3 bg-white hover:bg-slate-50/80 transition-colors flex items-start justify-between text-xs">
                      <div className="flex items-start space-x-2.5">
                        <div
                          className={`p-1.5 rounded-lg shrink-0 ${
                            isPositive
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {isPositive ? (
                            <ArrowDownToLine className="w-3.5 h-3.5" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{log.note}</p>
                          <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5">
                            <span>By {log.performedBy}</span>
                            <span>•</span>
                            <span>{new Date(log.date).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`font-bold font-mono text-xs ${
                            isPositive ? 'text-emerald-700' : 'text-indigo-700'
                          }`}
                        >
                          {isPositive ? `+${log.quantityChanged}` : log.quantityChanged} {item.unit}
                        </span>
                        <span className="block text-[10px] text-slate-400 mt-0.5">
                          {log.previousStock} → {log.newStock}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Section: Classroom Distributions for this Item */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center space-x-1.5">
              <Building className="w-4 h-4 text-slate-700" />
              <span>Classroom & Staff Disbursements ({itemDistributions.length})</span>
            </h4>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {itemDistributions.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No distributions recorded yet for this item.
                </div>
              ) : (
                itemDistributions.map((dist) => (
                  <div key={dist.id} className="p-3 bg-white hover:bg-slate-50/80 transition-colors flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800">{dist.recipientName}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-medium">
                          {dist.department}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Purpose: <span className="text-slate-700">{dist.classroomOrPurpose}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-bold text-indigo-700 text-xs">
                        {dist.quantityIssued} {dist.unit}
                      </span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">
                        {new Date(dist.issuedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
