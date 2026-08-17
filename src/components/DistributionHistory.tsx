import React, { useState, useMemo } from 'react';
import {
  ClipboardList,
  Search,
  Download,
  Filter,
  Send,
  Calendar,
  Building,
  User,
  CheckCircle2,
  FileSpreadsheet,
  Layers
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { SCHOOL_DEPARTMENTS } from '../data/initialData';

interface DistributionHistoryProps {
  onOpenDistribute: () => void;
}

export const DistributionHistory: React.FC<DistributionHistoryProps> = ({ onOpenDistribute }) => {
  const { distributions, currentTerm } = useInventory();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
  const [selectedTerm, setSelectedTerm] = useState('All Terms');

  // Terms list
  const termsList = useMemo(() => {
    const set = new Set(distributions.map((d) => d.term));
    return ['All Terms', ...Array.from(set)];
  }, [distributions]);

  // Filtered list
  const filteredDistributions = useMemo(() => {
    return distributions.filter((dist) => {
      const matchesSearch =
        dist.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dist.recipientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dist.classroomOrPurpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dist.notes && dist.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDept =
        selectedDepartment === 'All Departments' || dist.department === selectedDepartment;

      const matchesTerm =
        selectedTerm === 'All Terms' || dist.term === selectedTerm;

      return matchesSearch && matchesDept && matchesTerm;
    });
  }, [distributions, searchQuery, selectedDepartment, selectedTerm]);

  // Total quantity issued in filtered set
  const totalFilteredQuantity = filteredDistributions.reduce((acc, d) => acc + d.quantityIssued, 0);

  // CSV Export handler
  const handleExportCSV = () => {
    const headers = [
      'Disbursement ID',
      'Item Name',
      'Category',
      'Quantity Issued',
      'Unit',
      'Recipient Name',
      'Role',
      'Department',
      'Classroom / Purpose',
      'Date Issued',
      'Issued By',
      'Academic Period',
      'Notes'
    ];

    const rows = filteredDistributions.map((d) => [
      d.id,
      `"${d.itemName}"`,
      d.itemCategory,
      d.quantityIssued,
      d.unit,
      `"${d.recipientName}"`,
      d.recipientRole,
      `"${d.department}"`,
      `"${d.classroomOrPurpose.replace(/"/g, '""')}"`,
      d.issuedAt,
      `"${d.issuedBy}"`,
      `"${d.term}"`,
      `"${(d.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Oakridge_Stationery_Distribution_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="distribution-history-ledger" className="space-y-5">
      {/* Header and Controls */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold text-slate-900">Stationery Distribution Ledger</h2>
            <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-200">
              {filteredDistributions.length} Records Logged
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Full classroom disbursement trail for school administration and academic audits
          </p>
        </div>

        <div className="flex items-center space-x-2.5 w-full md:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 md:flex-none inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV Report</span>
          </button>

          <button
            onClick={onOpenDistribute}
            className="flex-1 md:flex-none inline-flex items-center justify-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Issue Supplies</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search (6 cols) */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by teacher name, stationery item, classroom, purpose..."
              className="w-full pl-9.5 pr-4 py-2 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Department Filter (3 cols) */}
          <div className="md:col-span-3">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              {SCHOOL_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Academic Period Filter (3 cols) */}
          <div className="md:col-span-3">
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              {termsList.map((term) => (
                <option key={term} value={term}>
                  {term}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick summary strip */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span>
            Showing <strong>{filteredDistributions.length}</strong> distribution records
          </span>
          <span>
            Total Volume Disbursed: <strong className="text-indigo-700 font-bold">{totalFilteredQuantity} units</strong>
          </span>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="py-3 px-4">Date & ID</th>
                <th className="py-3 px-4">Stationery Item</th>
                <th className="py-3 px-4">Recipient (Staff Member)</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Classroom / Purpose</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4 text-center">Period</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDistributions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-50 text-slate-400" />
                    <p className="font-semibold text-slate-600">No distribution records match criteria.</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Issue stationery to populate this ledger.</p>
                  </td>
                </tr>
              ) : (
                filteredDistributions.map((dist) => (
                  <tr key={dist.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-medium text-slate-900 block">
                        {new Date(dist.issuedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{dist.id.split('-')[0]}-{dist.id.split('-')[1]}</span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 block">{dist.itemName}</span>
                      <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded font-medium inline-block mt-0.5">
                        {dist.itemCategory}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-800 block">{dist.recipientName}</span>
                      <span className="text-[10px] text-slate-500">{dist.recipientRole}</span>
                    </td>

                    <td className="py-3 px-4 text-slate-600">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                        {dist.department}
                      </span>
                    </td>

                    <td className="py-3 px-4 max-w-xs text-slate-700">
                      <p className="line-clamp-2 leading-relaxed">{dist.classroomOrPurpose}</p>
                      {dist.notes && (
                        <p className="text-[10px] text-slate-400 mt-0.5 italic">Note: {dist.notes}</p>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <span className="font-extrabold text-sm text-indigo-700">
                        {dist.quantityIssued}
                      </span>
                      <span className="text-slate-500 text-[11px] ml-1">{dist.unit}</span>
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap text-[11px] text-slate-500">
                      {dist.term}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
