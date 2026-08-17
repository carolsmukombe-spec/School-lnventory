import React from 'react';
import {
  Package,
  AlertTriangle,
  Send,
  ArrowDownToLine,
  TrendingUp,
  CheckCircle2,
  Clock,
  Building2,
  ClipboardList,
  ChevronRight,
  ShieldAlert,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { StationeryItem } from '../types';

interface DashboardOverviewProps {
  onOpenDistribute: (presetItemId?: string) => void;
  onOpenRestock: (presetItemId?: string) => void;
  onOpenNotifyStaff: () => void;
  onSelectTab: (tab: 'overview' | 'inventory' | 'distribution' | 'alerts' | 'requisitions') => void;
  onViewItemHistory: (item: StationeryItem) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  onOpenDistribute,
  onOpenRestock,
  onOpenNotifyStaff,
  onSelectTab,
  onViewItemHistory
}) => {
  const {
    items,
    distributions,
    alerts,
    requisitions,
    stats,
    currentTerm
  } = useInventory();

  // Top low-stock items
  const lowStockItems = items
    .filter((item) => item.currentStock <= item.minThreshold)
    .sort((a, b) => a.currentStock / Math.max(1, a.minThreshold) - b.currentStock / Math.max(1, b.minThreshold));

  // Department distribution stats
  const deptDistributions: Record<string, number> = distributions.reduce((acc, dist) => {
    acc[dist.department] = (acc[dist.department] || 0) + dist.quantityIssued;
    return acc;
  }, {} as Record<string, number>);

  const sortedDepts: [string, number][] = (Object.entries(deptDistributions) as [string, number][]).sort(
    (a, b) => Number(b[1]) - Number(a[1])
  );
  const maxDeptQty = Math.max(...Object.values(deptDistributions).map(Number), 1);

  // Recent 6 distributions
  const recentDistributions = distributions.slice(0, 6);

  return (
    <div id="dashboard-overview" className="space-y-6">
      {/* Top Welcome & Notification Highlight Banner */}
      {lowStockItems.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-300/80 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-amber-500 text-white rounded-xl shadow-xs shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-amber-900">
                  {lowStockItems.length} Stationery {lowStockItems.length === 1 ? 'Item is' : 'Items are'} Running Below Minimum Threshold
                </h3>
                <span className="text-[11px] font-semibold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
                  Action Required
                </span>
              </div>
              <p className="text-xs text-amber-800/90 mt-1">
                Items such as{' '}
                <span className="font-semibold">{lowStockItems.slice(0, 2).map((i) => i.name).join(', ')}</span>
                {lowStockItems.length > 2 && ` and ${lowStockItems.length - 2} more`} require restocking to prevent classroom shortages.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 w-full md:w-auto shrink-0">
            <button
              id="dash-notify-btn"
              onClick={onOpenNotifyStaff}
              className="flex-1 md:flex-none inline-flex items-center justify-center space-x-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Notify Staff & Procurement</span>
            </button>
            <button
              onClick={() => onSelectTab('alerts')}
              className="flex-1 md:flex-none inline-flex items-center justify-center space-x-1 px-3.5 py-2 bg-white hover:bg-amber-50 text-amber-900 border border-amber-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <span>View Alerts</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {/* Total Catalog Items */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Catalogued Items</span>
            <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">{stats.totalItems}</span>
            <p className="text-[11px] text-slate-500 mt-0.5">{stats.totalStockUnits} total physical units</p>
          </div>
        </div>

        {/* Healthy Stock Items */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">In Healthy Stock</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold text-emerald-700">{stats.inStockCount}</span>
            <p className="text-[11px] text-emerald-600/90 mt-0.5">Sufficient for classrooms</p>
          </div>
        </div>

        {/* Low Stock Warning */}
        <div
          onClick={() => onSelectTab('alerts')}
          className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200 shadow-xs flex flex-col justify-between hover:border-amber-400 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Low Stock Alert</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold text-amber-600">{stats.lowStockCount}</span>
            <p className="text-[11px] text-amber-700 mt-0.5">Below threshold</p>
          </div>
        </div>

        {/* Out of Stock Critical */}
        <div
          onClick={() => onSelectTab('alerts')}
          className="bg-white p-4 sm:p-5 rounded-2xl border border-red-200 shadow-xs flex flex-col justify-between hover:border-red-400 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Out of Stock</span>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold text-red-600">{stats.outOfStockCount}</span>
            <p className="text-[11px] text-red-600 mt-0.5">Zero stock remaining</p>
          </div>
        </div>

        {/* Distributed this Term */}
        <div
          onClick={() => onSelectTab('distribution')}
          className="bg-white p-4 sm:p-5 rounded-2xl border border-indigo-200 shadow-xs flex flex-col justify-between hover:border-indigo-400 cursor-pointer transition-colors col-span-2 lg:col-span-1"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Distributed Units</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold text-indigo-700">{stats.totalDistributedThisTerm}</span>
            <p className="text-[11px] text-indigo-600 mt-0.5">Issued in {currentTerm}</p>
          </div>
        </div>
      </div>

      {/* Main Two-Column Grid: Low Stock Priority Checklist + Department Distribution Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Low Stock Items Requiring Restock (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                <h3 className="font-bold text-sm text-slate-900">Stationery Needing Reorder</h3>
              </div>
              <button
                onClick={() => onSelectTab('alerts')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
              >
                <span>Full Alert Center</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 mt-2">
              {lowStockItems.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                  <p className="font-semibold text-slate-700">All supplies are well stocked</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">No stationery currently breaches safety thresholds.</p>
                </div>
              ) : (
                lowStockItems.slice(0, 5).map((item) => {
                  const stockPercent = Math.min(100, Math.round((item.currentStock / item.minThreshold) * 100));
                  const isZero = item.currentStock === 0;

                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-xs text-slate-900 truncate">{item.name}</span>
                          <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                            {item.category}
                          </span>
                        </div>
                        <div className="flex items-center space-x-3 mt-1 text-[11px] text-slate-500">
                          <span>
                            Stock:{' '}
                            <strong className={isZero ? 'text-red-600' : 'text-amber-600'}>
                              {item.currentStock} {item.unit}
                            </strong>
                          </span>
                          <span>•</span>
                          <span>Min Threshold: {item.minThreshold} {item.unit}</span>
                          <span>•</span>
                          <span className="truncate">{item.location}</span>
                        </div>

                        {/* Progress meter */}
                        <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1.5 overflow-hidden max-w-xs">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isZero ? 'bg-red-500' : stockPercent < 40 ? 'bg-red-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${Math.max(4, stockPercent)}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          onClick={() => onOpenRestock(item.id)}
                          className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg border border-emerald-200 transition-colors flex items-center space-x-1 cursor-pointer"
                          title="Restock this item"
                        >
                          <ArrowDownToLine className="w-3 h-3" />
                          <span>Restock</span>
                        </button>
                        <button
                          onClick={() => onOpenDistribute(item.id)}
                          disabled={item.currentStock === 0}
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center space-x-1 ${
                            item.currentStock === 0
                              ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                              : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200 cursor-pointer'
                          }`}
                          title="Issue remaining stock"
                        >
                          <Send className="w-3 h-3" />
                          <span>Issue</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Need supplier purchase requisition?</span>
            <button
              onClick={onOpenNotifyStaff}
              className="text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center space-x-1"
            >
              <span>Dispatch Restock Request Notice</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right Column: Distribution by Department (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Building2 className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-900">Distribution by Department</h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">{currentTerm}</span>
            </div>

            <div className="mt-4 space-y-3.5">
              {sortedDepts.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No stationery distributions recorded yet.</p>
              ) : (
                sortedDepts.map(([dept, qty]) => {
                  const percentage = Math.round((qty / maxDeptQty) * 100);
                  return (
                    <div key={dept} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{dept}</span>
                        <span className="font-bold text-slate-900">{qty} units</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(5, percentage)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">Logged {distributions.length} issuance events</span>
            <button
              onClick={() => onSelectTab('distribution')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View Full Ledger →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Distributions Log + Quick Action Launchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Distributions Table (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <ClipboardList className="w-4 h-4 text-slate-700" />
              <h3 className="font-bold text-sm text-slate-900">Recent Stationery Distributions</h3>
            </div>
            <button
              onClick={() => onSelectTab('distribution')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
            >
              <span>View All History</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                  <th className="py-2.5 px-3">Item Name</th>
                  <th className="py-2.5 px-3">Issued To</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3 text-right">Quantity</th>
                  <th className="py-2.5 px-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentDistributions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400">
                      No distribution entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentDistributions.map((dist) => (
                    <tr key={dist.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-slate-800">{dist.itemName}</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{dist.recipientName}</td>
                      <td className="py-2.5 px-3 text-slate-500">{dist.department}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-indigo-700">
                        {dist.quantityIssued} {dist.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-400 whitespace-nowrap">
                        {new Date(dist.issuedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Launchpad & Pending Requisitions (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Quick Action Tiles */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-xs">
            <h4 className="font-bold text-sm mb-1 flex items-center space-x-1.5">
              <span>Quick Stationery Actions</span>
            </h4>
            <p className="text-xs text-slate-300 mb-4">Fast routines for school inventory managers</p>

            <div className="space-y-2">
              <button
                onClick={() => onOpenDistribute()}
                className="w-full text-left bg-white/10 hover:bg-white/20 p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center space-x-2">
                  <Send className="w-3.5 h-3.5 text-indigo-300" />
                  <span>Issue Stationery to Staff</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => onOpenRestock()}
                className="w-full text-left bg-white/10 hover:bg-white/20 p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center space-x-2">
                  <ArrowDownToLine className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Log Restock Delivery</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={onOpenNotifyStaff}
                className="w-full text-left bg-white/10 hover:bg-white/20 p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                  <span>Send Low-Stock Notice Email</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Pending Teacher Requisitions Callout */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-900">Teacher Requisitions</span>
              <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                {requisitions.filter((r) => r.status === 'pending').length} Pending
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-3">
              Review and disburse teacher supply requests submitted for upcoming classroom sessions.
            </p>
            <button
              onClick={() => onSelectTab('requisitions')}
              className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-xl border border-indigo-200 transition-colors text-center cursor-pointer"
            >
              Manage Requisitions Desk →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
