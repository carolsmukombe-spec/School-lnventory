import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  AlertTriangle,
  CheckCircle2,
  Building,
  User,
  Package,
  Plus,
  Trash2,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useInventory } from '../context/InventoryContext';
import { StationeryItem } from '../types';
import { SCHOOL_DEPARTMENTS } from '../data/initialData';

interface DistributeModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetItemId?: string;
}

export const DistributeModal: React.FC<DistributeModalProps> = ({
  isOpen,
  onClose,
  presetItemId
}) => {
  const { items, staffMembers, distributeItem, batchDistribute } = useInventory();

  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [selectedItemId, setSelectedItemId] = useState<string>(presetItemId || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [recipientType, setRecipientType] = useState<'directory' | 'custom'>('directory');
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  const [customName, setCustomName] = useState('');
  const [customRole, setCustomRole] = useState('Teacher');
  const [department, setDepartment] = useState<string>('Mathematics');
  const [classroomOrPurpose, setClassroomOrPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Batch mode items state
  const [batchRows, setBatchRows] = useState<{ itemId: string; quantity: number }[]>([
    { itemId: items[0]?.id || '', quantity: 1 }
  ]);

  useEffect(() => {
    if (presetItemId) {
      setSelectedItemId(presetItemId);
    } else if (items.length > 0 && !selectedItemId) {
      // Find first in-stock item
      const inStock = items.find((i) => i.currentStock > 0);
      if (inStock) setSelectedItemId(inStock.id);
    }
  }, [presetItemId, items]);

  useEffect(() => {
    if (staffMembers.length > 0 && !selectedStaffId) {
      setSelectedStaffId(staffMembers[0].id);
      setDepartment(staffMembers[0].department);
    }
  }, [staffMembers]);

  // Handle staff dropdown selection
  const handleStaffChange = (staffId: string) => {
    setSelectedStaffId(staffId);
    const staff = staffMembers.find((s) => s.id === staffId);
    if (staff) {
      setDepartment(staff.department);
      if (staff.roomNumber) {
        setClassroomOrPurpose((prev) => (prev ? prev : `Lesson supplies for ${staff.roomNumber}`));
      }
    }
  };

  if (!isOpen) return null;

  const currentItem = items.find((i) => i.id === selectedItemId);
  const remainingStock = currentItem ? currentItem.currentStock - quantity : 0;
  const willBreachThreshold = currentItem ? remainingStock <= currentItem.minThreshold : false;
  const isZeroStock = currentItem ? currentItem.currentStock === 0 : true;

  const handleSubmitSingle = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!currentItem) {
      setErrorMsg('Please select a stationery item.');
      return;
    }

    if (quantity <= 0) {
      setErrorMsg('Quantity must be at least 1.');
      return;
    }

    if (quantity > currentItem.currentStock) {
      setErrorMsg(`Cannot issue ${quantity} ${currentItem.unit}. Only ${currentItem.currentStock} available in stock.`);
      return;
    }

    let recipientName = '';
    let recipientRole = 'Teacher';

    if (recipientType === 'directory') {
      const staff = staffMembers.find((s) => s.id === selectedStaffId);
      if (!staff) {
        setErrorMsg('Please select a staff member.');
        return;
      }
      recipientName = staff.name;
      recipientRole = staff.role;
    } else {
      if (!customName.trim()) {
        setErrorMsg('Please enter the recipient staff name.');
        return;
      }
      recipientName = customName.trim();
      recipientRole = customRole;
    }

    const purpose = classroomOrPurpose.trim() || 'General classroom stationery issuance';

    const res = distributeItem({
      itemId: currentItem.id,
      quantity,
      recipientName,
      recipientRole,
      department,
      classroomOrPurpose: purpose,
      notes: notes.trim(),
      recipientId: recipientType === 'directory' ? selectedStaffId : undefined
    });

    if (res.success) {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleAddBatchRow = () => {
    const availableItem = items.find((i) => !batchRows.some((r) => r.itemId === i.id) && i.currentStock > 0);
    if (availableItem) {
      setBatchRows((prev) => [...prev, { itemId: availableItem.id, quantity: 1 }]);
    }
  };

  const handleRemoveBatchRow = (index: number) => {
    if (batchRows.length > 1) {
      setBatchRows((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmitBatch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    let recipientName = '';
    let recipientRole = 'Teacher';

    if (recipientType === 'directory') {
      const staff = staffMembers.find((s) => s.id === selectedStaffId);
      if (!staff) {
        setErrorMsg('Please select a staff member.');
        return;
      }
      recipientName = staff.name;
      recipientRole = staff.role;
    } else {
      if (!customName.trim()) {
        setErrorMsg('Please enter recipient staff name.');
        return;
      }
      recipientName = customName.trim();
      recipientRole = customRole;
    }

    const purpose = classroomOrPurpose.trim() || 'Term supply bundle distribution';

    // Validate all items in batch
    for (const row of batchRows) {
      const it = items.find((i) => i.id === row.itemId);
      if (!it) {
        setErrorMsg('Invalid item in batch.');
        return;
      }
      if (row.quantity <= 0) {
        setErrorMsg(`Quantity for ${it.name} must be greater than 0.`);
        return;
      }
      if (row.quantity > it.currentStock) {
        setErrorMsg(`Insufficient stock for ${it.name}. (Requested: ${row.quantity}, Stock: ${it.currentStock})`);
        return;
      }
    }

    const records = batchRows.map((row) => ({
      itemId: row.itemId,
      quantity: row.quantity,
      recipientName,
      recipientRole,
      department,
      classroomOrPurpose: purpose,
      notes: notes.trim()
    }));

    const res = batchDistribute(records);
    if (res.success) {
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
      onClose();
    } else {
      setErrorMsg('Failed to complete batch distribution.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-indigo-600 text-white rounded-xl">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Issue Stationery to Staff</h3>
              <p className="text-xs text-slate-500">Record classroom supplies distribution & update stock levels</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch: Single Item vs Batch Classroom Pack */}
        <div className="flex border-b border-slate-200 px-6 pt-2 bg-slate-50/50">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              mode === 'single'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Single Item Issuance
          </button>
          <button
            type="button"
            onClick={() => setMode('batch')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              mode === 'batch'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Classroom Supply Bundle (Batch)
          </button>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={mode === 'single' ? handleSubmitSingle : handleSubmitBatch} className="p-6 space-y-4">
          {/* Recipient Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <User className="w-3.5 h-3.5 text-indigo-600" />
                <span>Recipient (Staff Member)</span>
              </span>

              {/* Toggle directory vs custom */}
              <div className="flex items-center space-x-1 bg-white p-0.5 rounded-lg border border-slate-200 text-[11px]">
                <button
                  type="button"
                  onClick={() => setRecipientType('directory')}
                  className={`px-2 py-0.5 rounded font-medium ${
                    recipientType === 'directory' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500'
                  }`}
                >
                  School Directory
                </button>
                <button
                  type="button"
                  onClick={() => setRecipientType('custom')}
                  className={`px-2 py-0.5 rounded font-medium ${
                    recipientType === 'custom' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500'
                  }`}
                >
                  Custom Name
                </button>
              </div>
            </div>

            {recipientType === 'directory' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Select Staff Member</label>
                  <select
                    value={selectedStaffId}
                    onChange={(e) => handleStaffChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    {staffMembers.map((staff) => (
                      <option key={staff.id} value={staff.id}>
                        {staff.name} — {staff.role} ({staff.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Assigned Department</label>
                  <input
                    type="text"
                    value={department}
                    readOnly
                    className="w-full px-3 py-2 bg-slate-100/70 border border-slate-200 rounded-lg text-xs text-slate-700 cursor-not-allowed"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Staff Full Name *</label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g., Mr. Henderson"
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Role</label>
                  <select
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
                  >
                    <option value="Teacher">Teacher</option>
                    <option value="Head of Department">Head of Department</option>
                    <option value="Teaching Assistant">Teaching Assistant</option>
                    <option value="Lab Technician">Lab Technician</option>
                    <option value="Admin Staff">Admin Staff</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
                  >
                    {SCHOOL_DEPARTMENTS.filter((d) => d !== 'All Departments').map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* SINGLE ITEM MODE */}
          {mode === 'single' && currentItem && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center space-x-1.5">
                  <Package className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Select Stationery Item</span>
                </label>
                <select
                  value={selectedItemId}
                  onChange={(e) => {
                    setSelectedItemId(e.target.value);
                    setQuantity(1);
                  }}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  {items.map((item) => (
                    <option key={item.id} value={item.id} disabled={item.currentStock === 0}>
                      {item.name} — Current Stock: {item.currentStock} {item.unit} {item.currentStock === 0 ? '(OUT OF STOCK)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Live stock & quantity selector */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quantity to Issue ({currentItem.unit})
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min={1}
                      max={currentItem.currentStock}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      disabled={isZeroStock}
                      className="w-24 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                    <span className="text-xs font-medium text-slate-500">
                      of {currentItem.currentStock} available
                    </span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Stock:</span>
                    <span className="font-semibold text-slate-800">{currentItem.currentStock} {currentItem.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">After Distribution:</span>
                    <span className={`font-bold ${remainingStock < 0 ? 'text-red-600' : remainingStock <= currentItem.minThreshold ? 'text-amber-600' : 'text-emerald-700'}`}>
                      {remainingStock} {currentItem.unit}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Low Stock Min:</span>
                    <span className="text-slate-600">{currentItem.minThreshold} {currentItem.unit}</span>
                  </div>
                </div>
              </div>

              {/* Threshold warning notice */}
              {willBreachThreshold && !isZeroStock && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-2 text-xs text-amber-800">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold">Automated Low Stock Alert Will Trigger:</strong>
                    <p className="mt-0.5 text-[11px] text-amber-700">
                      Issuing {quantity} {currentItem.unit} will bring stock to {remainingStock} (below minimum threshold of {currentItem.minThreshold}).
                      An alert will be automatically added to the Alert Center.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* BATCH MODE */}
          {mode === 'batch' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800">Bundle Items</label>
                <button
                  type="button"
                  onClick={handleAddBatchRow}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Item</span>
                </button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {batchRows.map((row, idx) => {
                  const it = items.find((i) => i.id === row.itemId);
                  return (
                    <div key={idx} className="flex items-center space-x-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <select
                        value={row.itemId}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBatchRows((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, itemId: val } : r))
                          );
                        }}
                        className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
                      >
                        {items.map((item) => (
                          <option key={item.id} value={item.id} disabled={item.currentStock === 0}>
                            {item.name} ({item.currentStock} in stock)
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center space-x-1">
                        <input
                          type="number"
                          min={1}
                          max={it?.currentStock || 1}
                          value={row.quantity}
                          onChange={(e) => {
                            const val = Math.max(1, parseInt(e.target.value) || 1);
                            setBatchRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, quantity: val } : r))
                            );
                          }}
                          className="w-16 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-center"
                        />
                        <span className="text-[11px] text-slate-500 w-12">{it?.unit}</span>
                      </div>

                      {batchRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveBatchRow(idx)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Purpose & Classroom Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Classroom or Purpose
              </label>
              <input
                type="text"
                value={classroomOrPurpose}
                onChange={(e) => setClassroomOrPurpose(e.target.value)}
                placeholder="e.g., Grade 4 Math Test Papers / Room 204"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Additional Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Mid-term special exam allocation"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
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
              disabled={mode === 'single' && isZeroStock}
              className={`px-5 py-2 text-xs font-semibold rounded-xl text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer ${
                mode === 'single' && isZeroStock
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Confirm & Issue Supplies</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
