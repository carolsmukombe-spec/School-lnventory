import React, { useState } from 'react';
import {
  X,
  Send,
  AlertTriangle,
  Mail,
  CheckCircle2,
  Users,
  Building,
  Sparkles,
  FileSpreadsheet
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useInventory } from '../context/InventoryContext';
import { StationeryItem } from '../types';

interface NotifyStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetItemIds?: string[];
}

export const NotifyStaffModal: React.FC<NotifyStaffModalProps> = ({
  isOpen,
  onClose,
  presetItemIds
}) => {
  const { items, staffMembers, alerts, sendLowStockNotifications } = useInventory();

  // Low stock items
  const lowStockItems = items.filter((i) => i.currentStock <= i.minThreshold);
  const itemsToChoose = lowStockItems.length > 0 ? lowStockItems : items;

  const [selectedItemIds, setSelectedItemIds] = useState<string[]>(() => {
    if (presetItemIds && presetItemIds.length > 0) return presetItemIds;
    return lowStockItems.map((i) => i.id);
  });

  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>(() => {
    // Default to Bursar & Dept Heads
    const keyStaff = staffMembers.filter(
      (s) => s.role === 'Bursar' || s.role === 'Head of Department'
    );
    return keyStaff.map((s) => s.id);
  });

  const [subject, setSubject] = useState(
    `[Urgent Restock Notice] School Stationery Supplies Low Stock Alert (${new Date().toLocaleDateString()})`
  );
  const [urgency, setUrgency] = useState<'high' | 'normal'>('high');
  const [customMessage, setCustomMessage] = useState(
    'Please review the attached low-stock stationery items that have reached or breached safety thresholds. A purchase requisition should be issued to prevent teaching disruptions.'
  );

  const [sentSuccess, setSentSuccess] = useState(false);

  if (!isOpen) return null;

  const handleToggleItem = (id: string) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleToggleStaff = (id: string) => {
    setSelectedStaffIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSelectAllStaff = () => {
    if (selectedStaffIds.length === staffMembers.length) {
      setSelectedStaffIds([]);
    } else {
      setSelectedStaffIds(staffMembers.map((s) => s.id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItemIds.length === 0 || selectedStaffIds.length === 0) return;

    const chosenStaff = staffMembers.filter((s) => selectedStaffIds.includes(s.id));
    const recipientEmails = chosenStaff.map((s) => s.email);
    const recipientNames = chosenStaff.map((s) => s.name);

    sendLowStockNotifications({
      itemIds: selectedItemIds,
      recipientEmails,
      recipientNames,
      subject,
      urgency,
      customMessage: customMessage.trim()
    });

    setSentSuccess(true);
    confetti({ particleCount: 40, spread: 60 });
    setTimeout(() => {
      setSentSuccess(false);
      onClose();
    }, 1600);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-b border-amber-200/80 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-600 text-white rounded-xl shadow-xs">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Send Low-Stock Supply Alert to Staff
              </h3>
              <p className="text-xs text-slate-500">
                Dispatch structured email notification to department heads, bursar, and teachers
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

        {sentSuccess ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Low-Stock Alert Dispatched!</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Notification sent to {selectedStaffIds.length} staff member(s) regarding {selectedItemIds.length} stationery items.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            {/* Step 1: Select Staff Recipients */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <span>1. Select Staff Recipients ({selectedStaffIds.length} selected)</span>
                </label>
                <button
                  type="button"
                  onClick={handleSelectAllStaff}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                >
                  {selectedStaffIds.length === staffMembers.length ? 'Deselect All' : 'Select All Staff'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                {staffMembers.map((staff) => {
                  const isChecked = selectedStaffIds.includes(staff.id);
                  return (
                    <label
                      key={staff.id}
                      className={`flex items-center space-x-2.5 p-2 rounded-lg cursor-pointer transition-colors text-xs border ${
                        isChecked
                          ? 'bg-indigo-50/80 border-indigo-200 text-indigo-900'
                          : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-100/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleStaff(staff.id)}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold truncate">{staff.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {staff.role} • {staff.department}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Items to Include in Notice */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>2. Stationery Items Under Alert ({selectedItemIds.length} included)</span>
                </label>
                <span className="text-[11px] text-slate-500">
                  {lowStockItems.length} items currently below minimum threshold
                </span>
              </div>

              <div className="space-y-1.5 max-h-40 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                {itemsToChoose.map((item) => {
                  const isChecked = selectedItemIds.includes(item.id);
                  const isLow = item.currentStock <= item.minThreshold;
                  return (
                    <label
                      key={item.id}
                      className={`flex items-center justify-between p-2 rounded-lg cursor-pointer text-xs border transition-colors ${
                        isChecked
                          ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                          : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-100/60'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleItem(item.id)}
                          className="rounded text-amber-600 focus:ring-amber-500"
                        />
                        <div className="truncate">
                          <span className="font-semibold">{item.name}</span>
                          <span className="text-[10px] text-slate-500 ml-2">({item.category})</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 ml-2">
                        <span className={`font-bold ${item.currentStock === 0 ? 'text-red-600' : 'text-amber-700'}`}>
                          {item.currentStock} {item.unit}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-1">/ Min: {item.minThreshold}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Notification Email Subject & Urgency */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Subject Header</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Alert Urgency</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as any)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                >
                  <option value="high">High / Urgent Notice</option>
                  <option value="normal">Normal Weekly Digest</option>
                </select>
              </div>
            </div>

            {/* Step 4: Custom Message */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Custom Message / Instructions to Staff
              </label>
              <textarea
                rows={3}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            {/* Simulated Email Preview Callout */}
            <div className="bg-slate-100/80 p-3 rounded-xl border border-slate-200 text-xs text-slate-600">
              <span className="font-bold text-slate-800 flex items-center space-x-1.5 mb-1">
                <Mail className="w-3.5 h-3.5 text-indigo-600" />
                <span>Notice Dispatch System Summary:</span>
              </span>
              <p className="text-[11px] leading-relaxed">
                Will dispatch an instant structured notification email containing a table of the{' '}
                <strong>{selectedItemIds.length} low-stock items</strong> with recommended reorder quantities to{' '}
                <strong>{selectedStaffIds.length} selected recipients</strong> and log the dispatch in the notification audit registry.
              </p>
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
                disabled={selectedItemIds.length === 0 || selectedStaffIds.length === 0}
                className={`px-5 py-2 text-xs font-semibold rounded-xl text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer ${
                  selectedItemIds.length === 0 || selectedStaffIds.length === 0
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Dispatch Low-Stock Notice</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
