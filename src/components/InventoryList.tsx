import React, { useState, useMemo } from 'react';
import {
  Package,
  Search,
  Filter,
  Plus,
  Send,
  ArrowDownToLine,
  Edit2,
  Trash2,
  Clock,
  MapPin,
  Tag,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  LayoutGrid,
  List,
  Building,
  DollarSign,
  TrendingDown
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { StationeryItem, ItemCategory } from '../types';
import { ITEM_CATEGORIES } from '../data/initialData';

interface InventoryListProps {
  onOpenDistribute: (presetItemId?: string) => void;
  onOpenRestock: (presetItemId?: string) => void;
  onOpenNewItem: () => void;
  onOpenEditItem: (item: StationeryItem) => void;
  onViewItemHistory: (item: StationeryItem) => void;
}

export const InventoryList: React.FC<InventoryListProps> = ({
  onOpenDistribute,
  onOpenRestock,
  onOpenNewItem,
  onOpenEditItem,
  onViewItemHistory
}) => {
  const { items, deleteItem, stats } = useInventory();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Extract unique locations
  const locations = useMemo(() => {
    const locSet = new Set(items.map((i) => i.location));
    return Array.from(locSet);
  }, [items]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Search
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.supplier.toLowerCase().includes(searchQuery.toLowerCase());

      // Category
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      // Status
      const isZero = item.currentStock === 0;
      const isLow = item.currentStock > 0 && item.currentStock <= item.minThreshold;
      const isHealthy = item.currentStock > item.minThreshold;

      let matchesStatus = true;
      if (statusFilter === 'in_stock') matchesStatus = isHealthy;
      if (statusFilter === 'low_stock') matchesStatus = isLow;
      if (statusFilter === 'out_of_stock') matchesStatus = isZero;

      // Location
      const matchesLocation =
        selectedLocation === 'all' || item.location === selectedLocation;

      return matchesSearch && matchesCategory && matchesStatus && matchesLocation;
    });
  }, [items, searchQuery, selectedCategory, statusFilter, selectedLocation]);

  return (
    <div id="inventory-list-container" className="space-y-5">
      {/* Header Bar with Action & Counts */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Stationery & Supply Catalog</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage school supplies, track location bins, and check real-time stock thresholds
          </p>
        </div>

        <div className="flex items-center space-x-2.5 w-full md:w-auto">
          {/* View mode toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Add Item button */}
          <button
            id="inventory-add-item-btn"
            onClick={onOpenNewItem}
            className="flex-1 md:flex-none inline-flex items-center justify-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Stationery Item</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search bar (6 cols) */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by stationery name, SKU, location, or supplier..."
              className="w-full pl-9.5 pr-4 py-2 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Filter (3 cols) */}
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="all">All Stock Statuses ({items.length})</option>
              <option value="in_stock">In Stock / Healthy ({stats.inStockCount})</option>
              <option value="low_stock">Low Stock Alerts ({stats.lowStockCount})</option>
              <option value="out_of_stock">Out of Stock ({stats.outOfStockCount})</option>
            </select>
          </div>

          {/* Location Filter (3 cols) */}
          <div className="md:col-span-3">
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="all">All Storage Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none pt-1">
          {ITEM_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.value
                  ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No stationery items found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria, category filters, or add a new stationery item to the catalog.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setStatusFilter('all');
              setSelectedLocation('all');
            }}
            className="mt-4 px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const isZero = item.currentStock === 0;
            const isLow = item.currentStock > 0 && item.currentStock <= item.minThreshold;
            const targetRatio = Math.min(100, Math.round((item.currentStock / item.targetStock) * 100));

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: SKU & Status Badge */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {item.sku}
                    </span>

                    <div className="flex items-center space-x-1.5">
                      {isZero ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                          <ShieldAlert className="w-3 h-3" />
                          <span>Out of Stock</span>
                        </span>
                      ) : isLow ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Low Stock</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>In Stock</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Category */}
                  <h3 className="font-bold text-sm text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
                    {item.name}
                  </h3>
                  <span className="inline-block text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded mt-1.5">
                    {item.category}
                  </span>

                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Stock Level Display */}
                  <div className="mt-4 bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-semibold text-slate-500">Current Stock:</span>
                      <div>
                        <span
                          className={`text-lg font-bold ${
                            isZero ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-slate-900'
                          }`}
                        >
                          {item.currentStock}
                        </span>
                        <span className="text-xs font-medium text-slate-500 ml-1">{item.unit}</span>
                      </div>
                    </div>

                    {/* Stock Progress Bar */}
                    <div className="w-full bg-slate-200/80 rounded-full h-2 mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isZero
                            ? 'bg-red-500'
                            : isLow
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.max(4, targetRatio)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5">
                      <span>Threshold: {item.minThreshold} {item.unit}</span>
                      <span>Target: {item.targetStock} {item.unit}</span>
                    </div>
                  </div>

                  {/* Location & Supplier */}
                  <div className="mt-3 space-y-1 text-[11px] text-slate-500">
                    <div className="flex items-center space-x-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-400">Unit Cost: ${item.unitCost.toFixed(2)}</span>
                      <span className="text-slate-400 truncate max-w-[140px]">{item.supplier}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions Bar */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onViewItemHistory(item)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Item History & Logs"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onOpenEditItem(item)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Edit Item Details"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => onOpenRestock(item.id)}
                      className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg border border-emerald-200/80 transition-colors flex items-center space-x-1 cursor-pointer"
                      title="Restock"
                    >
                      <ArrowDownToLine className="w-3.5 h-3.5" />
                      <span>Restock</span>
                    </button>

                    <button
                      onClick={() => onOpenDistribute(item.id)}
                      disabled={isZero}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center space-x-1 ${
                        isZero
                          ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white border-transparent cursor-pointer'
                      }`}
                      title="Issue to Teacher"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Issue</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="py-3 px-4">SKU / Item</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-center">Stock Level</th>
                  <th className="py-3 px-4">Threshold</th>
                  <th className="py-3 px-4">Storage Location</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const isZero = item.currentStock === 0;
                  const isLow = item.currentStock > 0 && item.currentStock <= item.minThreshold;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono text-[10px] text-slate-400 block">{item.sku}</span>
                        <span className="font-bold text-slate-900">{item.name}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{item.category}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`font-bold text-sm ${
                            isZero ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-slate-900'
                          }`}
                        >
                          {item.currentStock}
                        </span>
                        <span className="text-slate-400 text-[11px] ml-1">{item.unit}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {item.minThreshold} {item.unit}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{item.location}</td>
                      <td className="py-3 px-4">
                        {isZero ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            Low Stock
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => onOpenDistribute(item.id)}
                            disabled={isZero}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-lg ${
                              isZero
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                            }`}
                          >
                            Issue
                          </button>
                          <button
                            onClick={() => onOpenRestock(item.id)}
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg border border-emerald-200 cursor-pointer"
                          >
                            Restock
                          </button>
                          <button
                            onClick={() => onOpenEditItem(item)}
                            className="p-1 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(item.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      )}

      {/* Delete Item Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2">Delete Stationery Item?</h3>
            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Are you sure you want to remove this item from the catalog? Existing distribution records will be preserved for audits.
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteItem(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="px-3.5 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
