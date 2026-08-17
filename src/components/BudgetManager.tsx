import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { DepartmentBudget } from '../types';
import {
  PieChart,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Calendar,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  Search,
  Filter,
  Receipt,
  User
} from 'lucide-react';

export const BudgetManager: React.FC = () => {
  const {
    departmentBudgets,
    distributions,
    items,
    currentTerm,
    setCurrentTerm,
    adjustBudgetAmount,
    currentUser
  } = useInventory();

  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [editingBudget, setEditingBudget] = useState<DepartmentBudget | null>(null);
  const [newAllocationAmount, setNewAllocationAmount] = useState<number>(0);
  const [adjustmentNotes, setAdjustmentNotes] = useState<string>('');

  const [searchQuery, setSearchQuery] = useState<string>('');

  // Item cost lookup
  const itemCostMap = new Map<string, number>();
  items.forEach((it) => itemCostMap.set(it.id, it.unitCost));

  // Overall totals
  const totalAllocated = departmentBudgets.reduce((acc, b) => acc + b.allocatedBudget, 0);
  const totalSpent = departmentBudgets.reduce((acc, b) => acc + b.spentAmount, 0);
  const totalRemaining = totalAllocated - totalSpent;
  const overallBurnPct = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;

  // Filtered department list
  const filteredBudgets = departmentBudgets.filter((b) =>
    b.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.headOfDepartment.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Department itemized distributions
  const departmentDistributions = selectedDepartment
    ? distributions.filter(
        (d) => d.department === selectedDepartment && d.term === currentTerm
      )
    : [];

  const handleOpenEditModal = (bgt: DepartmentBudget) => {
    setEditingBudget(bgt);
    setNewAllocationAmount(bgt.allocatedBudget);
    setAdjustmentNotes(bgt.notes || '');
  };

  const handleSaveBudgetAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBudget) return;

    adjustBudgetAmount(
      editingBudget.department,
      editingBudget.term,
      newAllocationAmount,
      adjustmentNotes
    );

    setEditingBudget(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Budget Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Allocated Budget</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2 font-mono">
            ${totalAllocated.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Across 8 Academic Departments</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Stationery Disbursed</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2 font-mono">
            ${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <div className="flex items-center space-x-1.5 mt-1">
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  overallBurnPct > 90
                    ? 'bg-red-500'
                    : overallBurnPct > 75
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(overallBurnPct, 100)}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-700 shrink-0 font-mono">
              {overallBurnPct}%
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Available Budget Reserve</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-blue-900 mt-2 font-mono">
            ${totalRemaining.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Uncommitted funds remaining for term</p>
        </div>

        {/* Metric 4: Quota Status */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Department Status</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          {(() => {
            const highBurnCount = departmentBudgets.filter(
              (b) => b.spentAmount / b.allocatedBudget >= 0.8
            ).length;

            return (
              <>
                <p className="text-2xl font-black text-slate-900 mt-2">
                  {highBurnCount > 0 ? (
                    <span className="text-amber-600">{highBurnCount} Near Quota</span>
                  ) : (
                    <span className="text-emerald-600">All Healthy</span>
                  )}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {highBurnCount > 0
                    ? 'Departments exceeding 80% allowance'
                    : 'All departments operating within limits'}
                </p>
              </>
            );
          })()}
        </div>
      </div>

      {/* Main Budget Grid & List */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Department Budget Allowances & Spend</h3>
            <p className="text-xs text-slate-500">
              Termly stationery allowances, real-time burn-down calculations, and item cost tracking
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search department..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Department Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Department & Lead</th>
                <th className="py-3 px-4 text-right">Budget Limit</th>
                <th className="py-3 px-4 text-right">Disbursed Spend</th>
                <th className="py-3 px-4 text-right">Remaining Balance</th>
                <th className="py-3 px-4">Burn-down Progress</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBudgets.map((bgt) => {
                const spentPct =
                  bgt.allocatedBudget > 0
                    ? Math.round((bgt.spentAmount / bgt.allocatedBudget) * 100)
                    : 0;
                const remaining = bgt.allocatedBudget - bgt.spentAmount;
                const isOver = spentPct >= 100;
                const isWarning = spentPct >= 80 && spentPct < 100;

                const isSelected = selectedDepartment === bgt.department;

                return (
                  <tr
                    key={bgt.id}
                    onClick={() =>
                      setSelectedDepartment(isSelected ? null : bgt.department)
                    }
                    className={`hover:bg-indigo-50/40 cursor-pointer transition-colors ${
                      isSelected ? 'bg-indigo-50/60' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{bgt.department}</p>
                      <p className="text-[11px] text-slate-500 flex items-center space-x-1">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{bgt.headOfDepartment}</span>
                      </p>
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-800">
                      ${bgt.allocatedBudget.toFixed(2)}
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      ${bgt.spentAmount.toFixed(2)}
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-bold">
                      <span className={remaining < 0 ? 'text-red-600' : 'text-emerald-700'}>
                        ${remaining.toFixed(2)}
                      </span>
                    </td>

                    <td className="py-3 px-4 w-48">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-semibold text-slate-600">
                          <span>{spentPct}% utilized</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isOver
                                ? 'bg-red-600'
                                : isWarning
                                ? 'bg-amber-500'
                                : 'bg-indigo-600'
                            }`}
                            style={{ width: `${Math.min(spentPct, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {isOver ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200">
                          <ShieldAlert className="w-3 h-3" />
                          <span>Exceeded</span>
                        </span>
                      ) : isWarning ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          <span>80%+ Near Limit</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Normal</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditModal(bgt);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors flex items-center space-x-1 text-[11px] cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Adjust</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Itemized Spend Breakdown Drawer / Card for selected department */}
      {selectedDepartment && (
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-indigo-200 animate-in fade-in slide-in-from-top-2 duration-150 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Receipt className="w-5 h-5 text-indigo-600" />
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Itemized Supplies Disbursed: {selectedDepartment}
                </h3>
                <p className="text-xs text-slate-500">
                  Detailed distribution log and item cost audit for {currentTerm}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedDepartment(null)}
              className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
            >
              Close Breakdown
            </button>
          </div>

          {departmentDistributions.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No supplies have been disbursed to {selectedDepartment} in {currentTerm} yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Recipient Staff</th>
                    <th className="py-2.5 px-3">Stationery Item</th>
                    <th className="py-2.5 px-3">Purpose / Room</th>
                    <th className="py-2.5 px-3 text-right">Qty Issued</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-right">Total Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {departmentDistributions.map((d) => {
                    const unitCost = itemCostMap.get(d.itemId) || 0;
                    const lineCost = unitCost * d.quantityIssued;

                    return (
                      <tr key={d.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 text-slate-500">
                          {new Date(d.issuedAt).toLocaleDateString()}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">
                          {d.recipientName}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900">{d.itemName}</p>
                          <span className="text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded font-medium">
                            {d.itemCategory}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{d.classroomOrPurpose}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-800">
                          {d.quantityIssued} {d.unit}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-600 font-mono">
                          ${unitCost.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                          ${lineCost.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal: Adjust Department Budget */}
      {editingBudget && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 space-y-4">
            <h3 className="font-bold text-sm text-slate-900">
              Adjust Budget Limit — {editingBudget.department}
            </h3>

            <form onSubmit={handleSaveBudgetAdjustment} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Academic Period
                </label>
                <input
                  type="text"
                  disabled
                  value={editingBudget.term}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-xs font-semibold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Department Head / Lead
                </label>
                <input
                  type="text"
                  disabled
                  value={editingBudget.headOfDepartment}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-xs font-semibold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  New Allocated Budget Amount ($ USD)
                </label>
                <input
                  type="number"
                  step="10"
                  min="0"
                  required
                  value={newAllocationAmount}
                  onChange={(e) => setNewAllocationAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Current spend: <strong className="text-slate-800">${editingBudget.spentAmount.toFixed(2)}</strong>
                </p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Adjustment Rationale & Budget Notes
                </label>
                <textarea
                  rows={3}
                  value={adjustmentNotes}
                  onChange={(e) => setAdjustmentNotes(e.target.value)}
                  placeholder="e.g. Approved $300 supplemental budget for grade 10 exam printing and science lab supplies."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingBudget(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer shadow-xs"
                >
                  Save Budget Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
