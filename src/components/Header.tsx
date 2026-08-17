import React, { useState } from 'react';
import {
  Package,
  Bell,
  Plus,
  Send,
  ArrowDownToLine,
  FileSpreadsheet,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  School,
  DollarSign,
  Truck,
  GraduationCap,
  Briefcase
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { RoleSwitcher } from './RoleSwitcher';

export type AppTabType =
  | 'overview'
  | 'inventory'
  | 'distribution'
  | 'alerts'
  | 'requisitions'
  | 'budgets'
  | 'procurement'
  | 'teacher_desk';

interface HeaderProps {
  activeTab: AppTabType;
  setActiveTab: (tab: AppTabType) => void;
  onOpenDistribute: () => void;
  onOpenRestock: () => void;
  onOpenNewItem: () => void;
  onOpenNotifyStaff: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenDistribute,
  onOpenRestock,
  onOpenNewItem,
  onOpenNotifyStaff
}) => {
  const { currentTerm, setCurrentTerm, stats, alerts, currentUser, departmentBudgets, resetToSampleData } = useInventory();
  const [showNotificationsPopover, setShowNotificationsPopover] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const urgentAlerts = alerts.filter((a) => a.severity === 'critical' || !a.acknowledged);

  // Check budget warnings
  const departmentsOverQuota = departmentBudgets.filter(
    (b) => b.spentAmount / b.allocatedBudget >= 0.8
  ).length;

  return (
    <header id="app-header" className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* Top Banner / School Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & School Info */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center text-white shadow-sm ring-1 ring-indigo-500/20">
              <School className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-900 text-lg tracking-tight">Oakridge Academy</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  Stationery Hub
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Inventory Tracking, Budgeting & Procurement System</p>
            </div>
          </div>

          {/* Center / Right controls */}
          <div className="flex items-center space-x-2.5">
            {/* Academic Term Selector */}
            <div className="hidden lg:flex items-center space-x-1.5 bg-slate-100/80 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700">
              <span className="text-slate-500">Period:</span>
              <select
                value={currentTerm}
                onChange={(e) => setCurrentTerm(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="Term 1 - 2026">Term 1 - 2026</option>
                <option value="Term 2 - 2026">Term 2 - 2026 (Active)</option>
                <option value="Term 3 - 2026">Term 3 - 2026</option>
                <option value="Annual Term - 2026">Full Year 2026</option>
              </select>
            </div>

            {/* Persona / Role Switcher */}
            <RoleSwitcher />

            {/* Low-Stock Notification Bell */}
            <div className="relative">
              <button
                id="header-notification-bell"
                onClick={() => setShowNotificationsPopover(!showNotificationsPopover)}
                className={`relative p-2 rounded-lg border transition-colors cursor-pointer ${
                  urgentAlerts.length > 0
                    ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
                title="Low Stock Alerts & Notifications"
              >
                <Bell className="w-5 h-5" />
                {urgentAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-xs animate-pulse">
                    {urgentAlerts.length}
                  </span>
                )}
              </button>

              {/* Notification Quick Popover */}
              {showNotificationsPopover && (
                <div
                  id="notifications-popover"
                  className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center space-x-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      <h4 className="font-semibold text-sm text-slate-900">Supply Level Alerts</h4>
                    </div>
                    <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      {alerts.length} Items Low
                    </span>
                  </div>

                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 my-2">
                    {alerts.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-500">
                        All stationery supplies are healthy above minimum thresholds!
                      </div>
                    ) : (
                      alerts.slice(0, 5).map((alert) => (
                        <div key={alert.id} className="py-2.5 flex items-start justify-between">
                          <div>
                            <p className="text-xs font-semibold text-slate-800">{alert.itemName}</p>
                            <p className="text-[11px] text-slate-500">
                              Stock: <span className="font-bold text-red-600">{alert.currentStock} {alert.unit}</span> (Min: {alert.minThreshold})
                            </p>
                          </div>
                          <span
                            className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                              alert.severity === 'critical'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {alert.currentStock === 0 ? 'Out of Stock' : 'Low Stock'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setShowNotificationsPopover(false);
                        setActiveTab('alerts');
                      }}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                    >
                      View All Alerts ({alerts.length}) →
                    </button>
                    <button
                      onClick={() => {
                        setShowNotificationsPopover(false);
                        onOpenNotifyStaff();
                      }}
                      className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-md flex items-center space-x-1"
                    >
                      <Send className="w-3 h-3" />
                      <span>Notify Staff</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Action: Distribute */}
            <button
              id="header-btn-distribute"
              onClick={onOpenDistribute}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Issue Supplies</span>
            </button>

            {/* Quick Action: Restock */}
            <button
              id="header-btn-restock"
              onClick={onOpenRestock}
              className="hidden md:inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>Restock</span>
            </button>

            {/* Reset / Demo data dropdown toggle */}
            <button
              onClick={() => setShowResetConfirm(true)}
              className="text-slate-400 hover:text-slate-600 p-2 rounded-lg hover:bg-slate-100 transition-colors"
              title="Reset Sample Data"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 overflow-x-auto scrollbar-none py-1 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            Dashboard
          </button>

          {/* Teacher Portal Tab */}
          <button
            onClick={() => setActiveTab('teacher_desk')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'teacher_desk'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 border border-indigo-200/60'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Teacher Desk</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'inventory'
                ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <span>Stationery Stock</span>
            <span className="bg-slate-200/70 text-slate-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {stats.totalItems}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('distribution')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'distribution'
                ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <span>Distribution Ledger</span>
          </button>

          {/* Department Budgets Tab */}
          <button
            onClick={() => setActiveTab('budgets')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'budgets'
                ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            <span>Department Budgets</span>
            {departmentsOverQuota > 0 && (
              <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold border border-amber-300">
                {departmentsOverQuota}
              </span>
            )}
          </button>

          {/* Procurement & Purchase Orders Tab */}
          <button
            onClick={() => setActiveTab('procurement')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'procurement'
                ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Procurement & POs</span>
            {stats.openPOCount > 0 && (
              <span className="bg-indigo-100 text-indigo-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {stats.openPOCount} Open
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('requisitions')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'requisitions'
                ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <span>Requisitions</span>
            {stats.pendingRequisitionsCount > 0 && (
              <span className="bg-indigo-100 text-indigo-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {stats.pendingRequisitionsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'alerts'
                ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <span>Alerts</span>
            {stats.lowStockCount + stats.outOfStockCount > 0 && (
              <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold border border-amber-300/60">
                {stats.lowStockCount + stats.outOfStockCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2">Reset to Demo Data?</h3>
            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              This will restore the school stationery inventory, department budgets, purchase orders, past distribution logs, and requisition requests back to standard demo state.
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetToSampleData();
                  setShowResetConfirm(false);
                }}
                className="px-3.5 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
