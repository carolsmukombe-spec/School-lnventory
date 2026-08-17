import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { StationeryItem, ItemCategory } from '../types';
import {
  GraduationCap,
  Send,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BookOpen,
  Search,
  Filter,
  Layers,
  FileSpreadsheet,
  Plus,
  Compass,
  Briefcase,
  PenTool,
  Palette,
  LayoutGrid
} from 'lucide-react';

export const TeacherPortal: React.FC = () => {
  const {
    items,
    requisitions,
    distributions,
    departmentBudgets,
    currentTerm,
    currentUser,
    createRequisition
  } = useInventory();

  const [activeTab, setActiveTab] = useState<'catalog' | 'my_requests' | 'my_history'>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Quick Request Modal State
  const [requestItem, setRequestItem] = useState<StationeryItem | null>(null);
  const [requestQty, setRequestQty] = useState<number>(1);
  const [requestPriority, setRequestPriority] = useState<'normal' | 'urgent' | 'start_of_term'>('normal');
  const [requestPurpose, setRequestPurpose] = useState<string>('');
  const [requestNeededBy, setRequestNeededBy] = useState<string>('');
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  // Filter items for teacher catalog
  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Teacher's own requisitions
  const myRequisitions = requisitions.filter(
    (r) =>
      r.requestedBy.toLowerCase().includes(currentUser.name.toLowerCase()) ||
      (currentUser.department && r.department === currentUser.department)
  );

  // Teacher's own past received distributions
  const myDistributions = distributions.filter(
    (d) =>
      d.recipientName.toLowerCase().includes(currentUser.name.toLowerCase()) ||
      (currentUser.department && d.department === currentUser.department)
  );

  // Teacher's department budget snapshot
  const myDeptBudget = departmentBudgets.find((b) => b.department === currentUser.department);

  const handleOpenRequest = (item: StationeryItem) => {
    setRequestItem(item);
    setRequestQty(1);
    setRequestPriority('normal');
    setRequestPurpose('');
    
    const d = new Date();
    d.setDate(d.getDate() + 3);
    setRequestNeededBy(d.toISOString().split('T')[0]);
    setSubmissionSuccess(false);
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestItem || requestQty <= 0) return;

    createRequisition({
      requestedBy: currentUser.name,
      department: currentUser.department || 'Science & Labs',
      recipientEmail: currentUser.email,
      itemId: requestItem.id,
      itemName: requestItem.name,
      quantity: requestQty,
      unit: requestItem.unit,
      priority: requestPriority,
      purpose: requestPurpose || `Classroom instructional use (${currentUser.roleTitle})`,
      neededByDate: requestNeededBy || new Date().toISOString().split('T')[0]
    });

    setSubmissionSuccess(true);
    setTimeout(() => {
      setRequestItem(null);
      setSubmissionSuccess(false);
      setActiveTab('my_requests');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Teacher Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold tracking-tight">{currentUser.name}</h2>
              <span className="bg-indigo-500/20 text-indigo-200 border border-indigo-400/20 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                {currentUser.roleTitle}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Academic Department: <strong className="text-white">{currentUser.department}</strong> • {currentTerm}
            </p>
          </div>
        </div>

        {/* Department Allowance Quick Card */}
        {myDeptBudget && (
          <div className="bg-white/10 backdrop-blur-xs border border-white/10 rounded-xl p-3.5 flex items-center space-x-4 text-xs">
            <div>
              <span className="text-[10px] text-slate-300 uppercase tracking-wider block">
                {currentUser.department} Budget
              </span>
              <span className="font-mono font-bold text-sm text-white">
                ${myDeptBudget.spentAmount.toFixed(2)} / ${myDeptBudget.allocatedBudget.toFixed(2)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-300 uppercase tracking-wider block">Remaining</span>
              <span className="font-mono font-bold text-sm text-emerald-400">
                ${(myDeptBudget.allocatedBudget - myDeptBudget.spentAmount).toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Teacher Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeTab === 'catalog'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Stationery Catalog & Request</span>
          </button>

          <button
            onClick={() => setActiveTab('my_requests')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeTab === 'my_requests'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>My Requisition Status ({myRequisitions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('my_history')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeTab === 'my_history'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>My Received Supplies ({myDistributions.length})</span>
          </button>
        </div>

        {activeTab === 'catalog' && (
          <div className="relative w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search supplies..."
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Tab 1: Catalog for 1-Click Request */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Category Chips */}
          <div className="flex space-x-1.5 overflow-x-auto pb-1 text-xs">
            {[
              'All',
              'Paper & Books',
              'Writing & Correction',
              'Art & Craft',
              'Math & Science',
              'Classroom Supplies',
              'Office & Admin'
            ].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const isOutOfStock = item.currentStock === 0;
              const isLowStock = item.currentStock <= item.minThreshold;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 flex flex-col justify-between hover:border-slate-300 transition-all space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        {item.category}
                      </span>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          isOutOfStock
                            ? 'bg-red-100 text-red-700'
                            : isLowStock
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isOutOfStock
                          ? 'Out of Stock'
                          : `${item.currentStock} ${item.unit} Available`}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{item.name}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.description}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Unit: <strong className="text-slate-800">{item.unit}</strong>
                    </span>

                    <button
                      onClick={() => handleOpenRequest(item)}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Request Supplies</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: My Requisition Status */}
      {activeTab === 'my_requests' && (
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">My Submitted Supply Requisitions</h3>
              <p className="text-xs text-slate-500">
                Track status updates from HOD approval, Bursar authorization, to Storekeeper fulfillment
              </p>
            </div>
            <button
              onClick={() => setActiveTab('catalog')}
              className="inline-flex items-center space-x-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Requisition</span>
            </button>
          </div>

          {myRequisitions.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500">
              <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p>You haven't submitted any supply requisitions yet this term.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myRequisitions.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-[11px]">
                        {req.requestNumber}
                      </span>
                      <h4 className="font-bold text-slate-900">{req.itemName}</h4>
                      <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                        Qty: {req.quantity} {req.unit}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">
                      <strong>Purpose:</strong> {req.purpose}
                    </p>
                    <p className="text-slate-400 text-[10px]">
                      Requested on {new Date(req.requestedAt).toLocaleDateString()} • Needed by {req.neededByDate}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                        req.status === 'approved_and_issued'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'declined'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.status === 'approved_and_issued'
                        ? 'Supplies Issued'
                        : req.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: My Past Received Supplies */}
      {activeTab === 'my_history' && (
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200 space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Stationery Received This Term</h3>
            <p className="text-xs text-slate-500">
              Audit log of stationery supplies and items disbursed to your classroom desk
            </p>
          </div>

          {myDistributions.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500">
              <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p>No supplies recorded as issued to your name yet in {currentTerm}.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Date Disbursed</th>
                    <th className="py-2.5 px-3">Item Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Classroom / Purpose</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3">Disbursed By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myDistributions.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 text-slate-500">
                        {new Date(d.issuedAt).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{d.itemName}</td>
                      <td className="py-2.5 px-3 text-slate-600">{d.itemCategory}</td>
                      <td className="py-2.5 px-3 text-slate-600">{d.classroomOrPurpose}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-800">
                        {d.quantityIssued} {d.unit}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{d.issuedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal: 1-Click Supply Request */}
      {requestItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 space-y-4 text-xs">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Request Stationery Supplies</h3>
                <p className="text-xs text-slate-500">Fast classroom requisition for {currentUser.name}</p>
              </div>
            </div>

            {submissionSuccess ? (
              <div className="py-8 text-center space-y-2 bg-emerald-50 rounded-xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-emerald-900 text-sm">Requisition Submitted!</h4>
                <p className="text-xs text-emerald-700">
                  Your request has been forwarded to the Central Storekeeper for fulfillment.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Item Requested</span>
                  <span className="font-bold text-slate-900 text-sm">{requestItem.name}</span>
                  <span className="text-slate-500 text-[11px] block mt-0.5">
                    Available in Store: {requestItem.currentStock} {requestItem.unit}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Quantity Needed ({requestItem.unit})
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={requestQty}
                      onChange={(e) => setRequestQty(parseInt(e.target.value, 10) || 1)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Needed By Date</label>
                    <input
                      type="date"
                      required
                      value={requestNeededBy}
                      onChange={(e) => setRequestNeededBy(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Urgency / Priority</label>
                  <select
                    value={requestPriority}
                    onChange={(e) => setRequestPriority(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="normal">Standard Routine Supply</option>
                    <option value="urgent">Urgent (Stock depleted in class)</option>
                    <option value="start_of_term">Start-of-Term Preparation</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Lesson Purpose / Classroom Activity
                  </label>
                  <input
                    type="text"
                    required
                    value={requestPurpose}
                    onChange={(e) => setRequestPurpose(e.target.value)}
                    placeholder="e.g., Grade 9 Science Lab exam worksheets"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setRequestItem(null)}
                    className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer shadow-xs"
                  >
                    Submit Requisition
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
