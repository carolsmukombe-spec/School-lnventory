import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { PurchaseOrder, Supplier, POLineItem, ItemCategory } from '../types';
import {
  FileText,
  Plus,
  Truck,
  Building2,
  PackageCheck,
  Printer,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Edit2,
  Trash2,
  DollarSign,
  X
} from 'lucide-react';
import { PrintPOModal } from './PrintPOModal';
import { ReceivePOModal } from './ReceivePOModal';

export const PurchaseOrderHub: React.FC = () => {
  const {
    purchaseOrders,
    suppliers,
    items,
    alerts,
    currentUser,
    createPurchaseOrder,
    updatePurchaseOrder,
    approvePurchaseOrder,
    createPOFromLowStock,
    addSupplier,
    updateSupplier,
    deleteSupplier
  } = useInventory();

  const [activeSubTab, setActiveSubTab] = useState<'pos' | 'suppliers'>('pos');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [showCreatePOModal, setShowCreatePOModal] = useState(false);
  const [showLowStockPOModal, setShowLowStockPOModal] = useState(false);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [selectedPOForPrint, setSelectedPOForPrint] = useState<PurchaseOrder | null>(null);
  const [selectedPOForReceive, setSelectedPOForReceive] = useState<PurchaseOrder | null>(null);

  // New PO form state
  const [poSupplierId, setPoSupplierId] = useState<string>(suppliers[0]?.id || '');
  const [poExpectedDate, setPoExpectedDate] = useState<string>('');
  const [poNotes, setPoNotes] = useState<string>('');
  const [poLines, setPoLines] = useState<
    { itemId: string; quantity: number; unitCost: number }[]
  >([{ itemId: items[0]?.id || '', quantity: 10, unitCost: items[0]?.unitCost || 5 }]);

  // Filtered POs
  const filteredPOs = purchaseOrders.filter((po) => {
    const matchesStatus = statusFilter === 'all' || po.status === statusFilter;
    const matchesSearch =
      po.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.supplierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.items.some((i) => i.itemName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  // Filtered Suppliers
  const filteredSuppliers = suppliers.filter((s) => {
    return (
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.categoriesSupplied.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const handleAddPOLine = () => {
    if (items.length > 0) {
      setPoLines((prev) => [
        ...prev,
        { itemId: items[0].id, quantity: 10, unitCost: items[0].unitCost }
      ]);
    }
  };

  const handleRemovePOLine = (index: number) => {
    setPoLines((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleLineChange = (index: number, field: 'itemId' | 'quantity' | 'unitCost', value: any) => {
    setPoLines((prev) =>
      prev.map((line, idx) => {
        if (idx !== index) return line;
        if (field === 'itemId') {
          const item = items.find((i) => i.id === value);
          return {
            ...line,
            itemId: value,
            unitCost: item ? item.unitCost : line.unitCost
          };
        }
        return { ...line, [field]: value };
      })
    );
  };

  const handleCreatePOSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = suppliers.find((s) => s.id === poSupplierId);
    if (!supplier || poLines.length === 0) return;

    const itemsFormatted: POLineItem[] = poLines
      .map((line) => {
        const item = items.find((i) => i.id === line.itemId);
        if (!item) return null;
        const total = Math.round(line.quantity * line.unitCost * 100) / 100;
        return {
          itemId: item.id,
          itemName: item.name,
          category: item.category,
          quantityOrdered: line.quantity,
          quantityReceived: 0,
          unit: item.unit,
          unitCost: line.unitCost,
          totalCost: total
        };
      })
      .filter(Boolean) as POLineItem[];

    const subtotal = itemsFormatted.reduce((acc, i) => acc + i.totalCost, 0);
    const shippingAndTax = Math.round(subtotal * 0.05 * 100) / 100;
    const totalCost = Math.round((subtotal + shippingAndTax) * 100) / 100;

    createPurchaseOrder({
      supplierId: supplier.id,
      supplierName: supplier.name,
      supplierEmail: supplier.email,
      status: 'draft',
      items: itemsFormatted,
      subtotal,
      shippingAndTax,
      totalCost,
      expectedDeliveryDate: poExpectedDate || undefined,
      preparedBy: currentUser.name,
      term: 'Term 2 - 2026',
      notes: poNotes
    });

    setShowCreatePOModal(false);
    setPoLines([{ itemId: items[0]?.id || '', quantity: 10, unitCost: items[0]?.unitCost || 5 }]);
    setPoNotes('');
  };

  // Supplier Form State
  const [supplierFormData, setSupplierFormData] = useState<Omit<Supplier, 'id'>>({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    categoriesSupplied: ['Writing & Correction'],
    paymentTerms: 'Net 30 Days',
    leadTimeDays: 3,
    active: true,
    rating: 5,
    notes: ''
  });

  const openNewSupplierModal = () => {
    setEditingSupplier(null);
    setSupplierFormData({
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      categoriesSupplied: ['Writing & Correction'],
      paymentTerms: 'Net 30 Days',
      leadTimeDays: 3,
      active: true,
      rating: 5,
      notes: ''
    });
    setShowSupplierModal(true);
  };

  const openEditSupplierModal = (s: Supplier) => {
    setEditingSupplier(s);
    setSupplierFormData({
      name: s.name,
      contactPerson: s.contactPerson,
      email: s.email,
      phone: s.phone,
      address: s.address,
      categoriesSupplied: s.categoriesSupplied,
      paymentTerms: s.paymentTerms,
      leadTimeDays: s.leadTimeDays,
      active: s.active,
      rating: s.rating,
      notes: s.notes || ''
    });
    setShowSupplierModal(true);
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierFormData.name || !supplierFormData.email) return;

    if (editingSupplier) {
      updateSupplier(editingSupplier.id, supplierFormData);
    } else {
      addSupplier(supplierFormData);
    }
    setShowSupplierModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Hub Controls */}
      <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Truck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Procurement & Purchase Orders</h2>
              <p className="text-xs text-slate-500">
                Official PO generation, vendor relations, and Goods Received Note (GRN) warehouse intake
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {alerts.length > 0 && (
            <button
              onClick={() => setShowLowStockPOModal(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300/80 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Auto-Generate PO from Low Stock ({alerts.length})</span>
            </button>
          )}

          <button
            onClick={() => setShowCreatePOModal(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Purchase Order</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs: POs vs Supplier Directory */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveSubTab('pos')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeSubTab === 'pos'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Purchase Orders ({purchaseOrders.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('suppliers')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeSubTab === 'suppliers'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Supplier Directory ({suppliers.length})</span>
          </button>
        </div>

        {/* Quick Search */}
        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={activeSubTab === 'pos' ? 'Search PO # or vendor...' : 'Search supplier name...'}
            className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Sub View 1: Purchase Orders List */}
      {activeSubTab === 'pos' && (
        <div className="space-y-4">
          {/* Status Filters */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {['all', 'draft', 'ordered', 'partially_received', 'received', 'cancelled'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'text-slate-500 hover:bg-slate-100 border border-transparent'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* PO Cards / Table */}
          {filteredPOs.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-slate-700 text-sm">No Purchase Orders Found</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                No orders match your current filter. Click "Create Purchase Order" or auto-generate from low stock.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredPOs.map((po) => {
                const supplier = suppliers.find((s) => s.id === po.supplierId);
                const totalUnits = po.items.reduce((acc, i) => acc + i.quantityOrdered, 0);
                const totalReceived = po.items.reduce((acc, i) => acc + i.quantityReceived, 0);
                const isFullyReceived = po.status === 'received';

                return (
                  <div
                    key={po.id}
                    className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 hover:border-slate-300 transition-all space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center space-x-3">
                        <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg text-xs border border-indigo-100">
                          {po.poNumber}
                        </span>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">{po.supplierName}</h3>
                          <p className="text-[11px] text-slate-500">
                            Created on {new Date(po.createdAt).toLocaleDateString()} by {po.preparedBy}
                          </p>
                        </div>
                      </div>

                      {/* Status & Actions */}
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider ${
                            po.status === 'received'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : po.status === 'partially_received'
                              ? 'bg-blue-100 text-blue-800 border border-blue-200'
                              : po.status === 'ordered'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : po.status === 'draft'
                              ? 'bg-slate-100 text-slate-700 border border-slate-200'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {po.status.replace('_', ' ')}
                        </span>

                        {/* Print PO */}
                        <button
                          onClick={() => setSelectedPOForPrint(po)}
                          className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Print / View Formal PO"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        {/* Receive Goods Button */}
                        {po.status !== 'received' && po.status !== 'cancelled' && (
                          <button
                            onClick={() => setSelectedPOForReceive(po)}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                          >
                            <PackageCheck className="w-3.5 h-3.5" />
                            <span>Receive Delivery (GRN)</span>
                          </button>
                        )}

                        {/* If draft, dispatch to vendor button */}
                        {po.status === 'draft' && (
                          <button
                            onClick={() =>
                              updatePurchaseOrder(po.id, {
                                status: 'ordered',
                                orderedAt: new Date().toISOString()
                              })
                            }
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Dispatch to Vendor</span>
                          </button>
                        )}

                        {/* Bursar Authorization */}
                        {currentUser.role === 'bursar' && !po.approvedBy && (
                          <button
                            onClick={() => approvePurchaseOrder(po.id, currentUser.name)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Authorize</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* PO Items Table preview */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 font-semibold border-y border-slate-100">
                          <tr>
                            <th className="py-2 px-3">Item Name</th>
                            <th className="py-2 px-3">Category</th>
                            <th className="py-2 px-3 text-right">Ordered</th>
                            <th className="py-2 px-3 text-right">Received</th>
                            <th className="py-2 px-3 text-right">Unit Price</th>
                            <th className="py-2 px-3 text-right">Line Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {po.items.map((line, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="py-2 px-3 font-semibold text-slate-800">
                                {line.itemName}
                              </td>
                              <td className="py-2 px-3 text-slate-500">{line.category}</td>
                              <td className="py-2 px-3 text-right font-medium text-slate-800">
                                {line.quantityOrdered} {line.unit}
                              </td>
                              <td className="py-2 px-3 text-right font-bold">
                                <span
                                  className={
                                    line.quantityReceived >= line.quantityOrdered
                                      ? 'text-emerald-600'
                                      : line.quantityReceived > 0
                                      ? 'text-amber-600'
                                      : 'text-slate-400'
                                  }
                                >
                                  {line.quantityReceived} / {line.quantityOrdered}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-right text-slate-600 font-mono">
                                ${line.unitCost.toFixed(2)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                ${line.totalCost.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Bottom Metadata & Financial Summary */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 gap-2">
                      <div className="flex items-center space-x-4">
                        <span>
                          Expected: <strong className="text-slate-700">{po.expectedDeliveryDate || 'N/A'}</strong>
                        </span>
                        {po.approvedBy && (
                          <span className="text-emerald-700 font-semibold flex items-center space-x-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Signed by: {po.approvedBy}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-4 font-semibold">
                        <span>Items: {po.items.length}</span>
                        <span>Total Units: {totalUnits}</span>
                        <span className="text-slate-900 font-bold text-sm bg-slate-100 px-2.5 py-1 rounded-lg font-mono">
                          Grand Total: ${po.totalCost.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sub View 2: Supplier Directory */}
      {activeSubTab === 'suppliers' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm">Approved Educational Vendors</h3>
            <button
              onClick={openNewSupplierModal}
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Supplier</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSuppliers.map((supp) => {
              const activePOs = purchaseOrders.filter(
                (po) => po.supplierId === supp.id && (po.status === 'ordered' || po.status === 'partially_received')
              );

              return (
                <div
                  key={supp.id}
                  className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 hover:border-slate-300 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-slate-900 text-sm">{supp.name}</h4>
                        {supp.active && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Active Vendor
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">Contact: <span className="font-semibold text-slate-700">{supp.contactPerson}</span></p>
                    </div>

                    <div className="flex space-x-1">
                      <button
                        onClick={() => openEditSupplierModal(supp)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteSupplier(supp.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                    <div className="flex items-center space-x-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <a href={`mailto:${supp.email}`} className="text-indigo-600 hover:underline">
                        {supp.email}
                      </a>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{supp.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{supp.address}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {supp.categoriesSupplied.map((cat, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md border border-indigo-100"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div>
                      <span>Terms: <strong className="text-slate-700">{supp.paymentTerms}</strong></span>
                      <span className="mx-2">•</span>
                      <span>Lead Time: <strong className="text-slate-700">{supp.leadTimeDays} days</strong></span>
                    </div>

                    {activePOs.length > 0 && (
                      <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        {activePOs.length} Active PO(s)
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal: Create Purchase Order */}
      {showCreatePOModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-sm">Create New Purchase Order</h3>
              </div>
              <button
                onClick={() => setShowCreatePOModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePOSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Select Supplier</label>
                  <select
                    value={poSupplierId}
                    onChange={(e) => setPoSupplierId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.paymentTerms})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expected Delivery Date</label>
                  <input
                    type="date"
                    value={poExpectedDate}
                    onChange={(e) => setPoExpectedDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Order Line Items */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="font-semibold text-slate-700">Order Items</label>
                  <button
                    type="button"
                    onClick={handleAddPOLine}
                    className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center space-x-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto p-1">
                  {poLines.map((line, index) => (
                    <div
                      key={index}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center space-x-3"
                    >
                      <div className="flex-1">
                        <select
                          value={line.itemId}
                          onChange={(e) => handleLineChange(index, 'itemId', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        >
                          {items.map((it) => (
                            <option key={it.id} value={it.id}>
                              {it.name} ({it.unit}) - Stock: {it.currentStock}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="w-24">
                        <label className="text-[10px] text-slate-500 block">Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={line.quantity}
                          onChange={(e) => handleLineChange(index, 'quantity', parseInt(e.target.value, 10) || 1)}
                          className="w-full px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs text-right font-bold"
                        />
                      </div>

                      <div className="w-24">
                        <label className="text-[10px] text-slate-500 block">Unit Cost ($)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.1"
                          value={line.unitCost}
                          onChange={(e) => handleLineChange(index, 'unitCost', parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs text-right font-mono"
                        />
                      </div>

                      {poLines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePOLine(index)}
                          className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 cursor-pointer mt-4"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Special Notes / PO Remarks</label>
                <textarea
                  rows={2}
                  value={poNotes}
                  onChange={(e) => setPoNotes(e.target.value)}
                  placeholder="e.g., Deliver before start of term examination week"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreatePOModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer shadow-xs"
                >
                  Generate Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Auto-Generate PO from Low Stock */}
      {showLowStockPOModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Auto-Replenish Low Stock</h3>
                <p className="text-xs text-slate-500">
                  Select a vendor to auto-bundle low stock stationery items into a ready-to-order PO.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {suppliers.map((supp) => {
                const matchingAlerts = alerts.filter(
                  (a) =>
                    items.find((i) => i.id === a.itemId)?.supplier.toLowerCase().includes(supp.name.toLowerCase()) ||
                    supp.categoriesSupplied.includes(a.category)
                );

                return (
                  <div
                    key={supp.id}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all flex items-center justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{supp.name}</h4>
                      <p className="text-[11px] text-slate-500">
                        {matchingAlerts.length} item(s) below threshold matching this vendor
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        const newPO = createPOFromLowStock(supp.id);
                        setShowLowStockPOModal(false);
                        if (newPO) setSelectedPOForPrint(newPO);
                      }}
                      disabled={matchingAlerts.length === 0}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Create PO ({matchingAlerts.length})
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowLowStockPOModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Supplier */}
      {showSupplierModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 space-y-4">
            <h3 className="font-bold text-sm text-slate-900">
              {editingSupplier ? 'Edit Supplier Details' : 'Add New Stationery Supplier'}
            </h3>

            <form onSubmit={handleSaveSupplier} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company / Vendor Name</label>
                <input
                  type="text"
                  required
                  value={supplierFormData.name}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, name: e.target.value })}
                  placeholder="e.g. National School Depot"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={supplierFormData.contactPerson}
                    onChange={(e) => setSupplierFormData({ ...supplierFormData, contactPerson: e.target.value })}
                    placeholder="e.g. Jane Doe"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={supplierFormData.phone}
                    onChange={(e) => setSupplierFormData({ ...supplierFormData, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={supplierFormData.email}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, email: e.target.value })}
                  placeholder="orders@vendor.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payment Terms</label>
                  <select
                    value={supplierFormData.paymentTerms}
                    onChange={(e) => setSupplierFormData({ ...supplierFormData, paymentTerms: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="Net 30 Days">Net 30 Days</option>
                    <option value="Net 15 Days">Net 15 Days</option>
                    <option value="Immediate / COD">Immediate / COD</option>
                    <option value="End of Month">End of Month</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Lead Time (Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={supplierFormData.leadTimeDays}
                    onChange={(e) =>
                      setSupplierFormData({
                        ...supplierFormData,
                        leadTimeDays: parseInt(e.target.value, 10) || 3
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Address / Warehouse</label>
                <input
                  type="text"
                  value={supplierFormData.address}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, address: e.target.value })}
                  placeholder="Street, City, State"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSupplierModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer shadow-xs"
                >
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Print PO Modal */}
      {selectedPOForPrint && (
        <PrintPOModal
          po={selectedPOForPrint}
          supplier={suppliers.find((s) => s.id === selectedPOForPrint.supplierId)}
          onClose={() => setSelectedPOForPrint(null)}
        />
      )}

      {/* Receive PO Modal */}
      {selectedPOForReceive && (
        <ReceivePOModal
          po={selectedPOForReceive}
          onClose={() => setSelectedPOForReceive(null)}
        />
      )}
    </div>
  );
};
