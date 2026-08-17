import React, { useState } from 'react';
import {
  FileText,
  Plus,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Send,
  User,
  Calendar,
  Sparkles,
  ShieldCheck,
  Building2,
  Filter,
  DollarSign
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useInventory } from '../context/InventoryContext';
import { SCHOOL_DEPARTMENTS } from '../data/initialData';

export const RequisitionPortal: React.FC = () => {
  const {
    requisitions,
    items,
    staffMembers,
    departmentBudgets,
    currentUser,
    createRequisition,
    approveRequisition,
    declineRequisition,
    endorseRequisition
  } = useInventory();

  const [showNewModal, setShowNewModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved_and_issued' | 'declined'>('all');
  const [filterDept, setFilterDept] = useState<string>('all');

  // Form state
  const [requestedBy, setRequestedBy] = useState(currentUser.name || staffMembers[0]?.name || '');
  const [recipientEmail, setRecipientEmail] = useState(currentUser.email || staffMembers[0]?.email || '');
  const [department, setDepartment] = useState(currentUser.department || staffMembers[0]?.department || 'Mathematics');
  const [itemId, setItemId] = useState(items[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(2);
  const [priority, setPriority] = useState<'normal' | 'urgent' | 'start_of_term'>('normal');
  const [purpose, setPurpose] = useState('');
  const [neededByDate, setNeededByDate] = useState(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [actionFeedback, setActionFeedback] = useState<{ id: string; msg: string; error?: boolean } | null>(null);

  const currentSelectedItem = items.find((i) => i.id === itemId);

  const handleStaffSelect = (staffName: string) => {
    setRequestedBy(staffName);
    const staff = staffMembers.find((s) => s.name === staffName);
    if (staff) {
      setRecipientEmail(staff.email);
      setDepartment(staff.department);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSelectedItem) return;

    createRequisition({
      requestedBy,
      recipientEmail,
      department,
      itemId: currentSelectedItem.id,
      itemName: currentSelectedItem.name,
      quantity,
      unit: currentSelectedItem.unit,
      priority,
      purpose: purpose.trim() || 'Classroom teaching supplies allocation',
      neededByDate
    });

    try {
      confetti({ particleCount: 30, spread: 50 });
    } catch (err) {}
    setShowNewModal(false);
    setPurpose('');
  };

  const handleApprove = (reqId: string) => {
    const res = approveRequisition(reqId);
    if (res.success) {
      try {
        confetti({ particleCount: 40, spread: 60 });
      } catch (err) {}
      setActionFeedback({ id: reqId, msg: res.message });
    } else {
      setActionFeedback({ id: reqId, msg: res.message, error: true });
    }
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleDecline = (reqId: string) => {
    declineRequisition(reqId, 'Unavailable or exceeds department term quota');
    setActionFeedback({ id: reqId, msg: 'Requisition marked as declined.' });
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleEndorse = (reqId: string) => {
    endorseRequisition(reqId, currentUser.name);
    setActionFeedback({ id: reqId, msg: `Endorsed by HOD ${currentUser.name}.` });
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const filteredRequisitions = requisitions.filter((r) => {
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchesDept = filterDept === 'all' || r.department === filterDept;
    return matchesStatus && matchesDept;
  });

  return (
    <div id="requisitions-portal" className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold text-slate-900">Teacher Requisition Desk</h2>
            <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-200">
              {requisitions.filter((r) => r.status === 'pending').length} Pending Review
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Staff supply request queue with instant inventory validation, HOD endorsements, and stock fulfillment
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Submit Supply Request</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-2">
        {/* Status Tabs */}
        <div className="flex space-x-2 overflow-x-auto">
          <button
            onClick={() => setFilterStatus('all')}
            className={`pb-2 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              filterStatus === 'all'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            All Requests ({requisitions.length})
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={`pb-2 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              filterStatus === 'pending'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Pending Approval ({requisitions.filter((r) => r.status === 'pending').length})
          </button>
          <button
            onClick={() => setFilterStatus('approved_and_issued')}
            className={`pb-2 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              filterStatus === 'approved_and_issued'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Approved & Issued ({requisitions.filter((r) => r.status === 'approved_and_issued').length})
          </button>
        </div>

        {/* Department Filter */}
        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-500">Dept:</span>
          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="all">All Departments</option>
            {SCHOOL_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Feedback banner if action occurred */}
      {actionFeedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${
            actionFeedback.error
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {actionFeedback.error ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{actionFeedback.msg}</span>
        </div>
      )}

      {/* Requisitions Grid / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRequisitions.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="font-semibold text-slate-700">No requisitions in this queue.</p>
          </div>
        ) : (
          filteredRequisitions.map((req) => {
            const item = items.find((i) => i.id === req.itemId);
            const isAvailable = item ? item.currentStock >= req.quantity : false;
            const deptBudget = departmentBudgets.find((b) => b.department === req.department);
            const estCost = (item?.unitCost || 0) * req.quantity;

            return (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all space-y-3"
              >
                <div>
                  {/* Top Bar: Req Number & Status */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {req.requestNumber}
                    </span>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        req.status === 'pending'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : req.status === 'approved_and_issued'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {req.status === 'pending'
                        ? 'Pending Review'
                        : req.status === 'approved_and_issued'
                        ? 'Approved & Issued'
                        : 'Declined'}
                    </span>
                  </div>

                  {/* Requested Item */}
                  <h3 className="font-bold text-sm text-slate-900 leading-snug">{req.itemName}</h3>
                  <div className="mt-1 flex items-baseline space-x-1.5">
                    <span className="text-lg font-black text-indigo-700">{req.quantity}</span>
                    <span className="text-xs font-semibold text-slate-500">{req.unit}</span>
                    {item && (
                      <span className={`text-[11px] ml-2 ${isAvailable ? 'text-emerald-700' : 'text-red-600 font-bold'}`}>
                        ({item.currentStock} currently in store)
                      </span>
                    )}
                  </div>

                  {/* Teacher and Department info */}
                  <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Requested by:</span>
                      <span className="font-semibold text-slate-800">{req.requestedBy}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Department:</span>
                      <span className="text-slate-700 font-semibold">{req.department}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Needed By:</span>
                      <span className="text-slate-700">{req.neededByDate}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/50">
                      <span className="text-slate-500">Estimated Cost:</span>
                      <span className="text-slate-900 font-mono font-bold">${estCost.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Purpose */}
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed bg-white p-2 border border-slate-100 rounded-lg">
                    <strong className="text-slate-700">Purpose:</strong> {req.purpose}
                  </p>

                  {/* HOD Endorsement indicator */}
                  {req.endorsedBy && (
                    <div className="mt-2 text-[11px] text-emerald-700 font-medium flex items-center space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Endorsed by HOD: {req.endorsedBy}</span>
                    </div>
                  )}
                </div>

                {/* Actions Bar */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    {new Date(req.requestedAt).toLocaleDateString()}
                  </span>

                  {req.status === 'pending' ? (
                    <div className="flex items-center space-x-1.5">
                      {/* HOD Endorsement Button */}
                      {currentUser.role === 'hod' && !req.endorsedBy && (
                        <button
                          onClick={() => handleEndorse(req.id)}
                          className="px-2 py-1 text-[11px] font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors cursor-pointer"
                        >
                          Endorse
                        </button>
                      )}

                      <button
                        onClick={() => handleDecline(req.id)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        Decline
                      </button>

                      <button
                        onClick={() => handleApprove(req.id)}
                        disabled={!isAvailable}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center space-x-1 ${
                          isAvailable
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                        title={!isAvailable ? 'Insufficient stock to fulfill' : 'Approve and disburse'}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Issue</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-500 font-medium">
                      {req.adminComment || 'Fulfillment logged'}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Requisition Modal */}
      {showNewModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-indigo-50/60 border-b border-indigo-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">Submit Stationery Requisition</h3>
              </div>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Staff Member Name</label>
                <select
                  value={requestedBy}
                  onChange={(e) => handleStaffSelect(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
                >
                  {staffMembers.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.role} - {s.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stationery Item Needed</label>
                <select
                  value={itemId}
                  onChange={(e) => setItemId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
                >
                  {items.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} (Stock: {i.currentStock} {i.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quantity ({currentSelectedItem?.unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Needed by Date</label>
                  <input
                    type="date"
                    value={neededByDate}
                    onChange={(e) => setNeededByDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Classroom Lesson / Project Purpose</label>
                <textarea
                  rows={2}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g., Geometry compasses for Grade 10 Trigonometry lessons"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer shadow-xs"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
