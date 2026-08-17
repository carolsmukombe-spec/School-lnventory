import React, { useState } from 'react';
import {
  AlertTriangle,
  Send,
  Printer,
  CheckCircle2,
  ShieldAlert,
  ArrowDownToLine,
  Mail,
  Users,
  Clock,
  ChevronRight,
  FileSpreadsheet,
  BellRing,
  Info
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { LowStockAlert, StationeryItem } from '../types';

interface LowStockNotificationCenterProps {
  onOpenNotifyStaff: (presetItemIds?: string[]) => void;
  onOpenRestock: (presetItemId?: string) => void;
  onOpenPrintRequisition: () => void;
  onOpenDistribute: (presetItemId?: string) => void;
}

export const LowStockNotificationCenter: React.FC<LowStockNotificationCenterProps> = ({
  onOpenNotifyStaff,
  onOpenRestock,
  onOpenPrintRequisition,
  onOpenDistribute
}) => {
  const { alerts, items, notifications, acknowledgeAlert, stats } = useInventory();
  const [selectedAlertIds, setSelectedAlertIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'active_alerts' | 'dispatch_history'>('active_alerts');
  const [expandedNotifId, setExpandedNotifId] = useState<string | null>(null);

  const criticalAlerts = alerts.filter((a) => a.severity === 'critical');
  const warningAlerts = alerts.filter((a) => a.severity === 'warning');

  const handleToggleSelect = (id: string) => {
    setSelectedAlertIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedAlertIds.length === alerts.length) {
      setSelectedAlertIds([]);
    } else {
      setSelectedAlertIds(alerts.map((a) => a.itemId));
    }
  };

  return (
    <div id="low-stock-notification-center" className="space-y-6">
      {/* Top Banner with Action Buttons */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="p-3 bg-amber-500 text-white rounded-xl shadow-xs shrink-0">
            <BellRing className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-900">Low-Stock & Notification Alert Hub</h2>
              <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                {alerts.length} Supplies Under Alert
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated stock threshold monitoring and staff email notification dispatcher
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <button
            onClick={onOpenPrintRequisition}
            className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Generate Requisition Sheet</span>
          </button>

          <button
            id="center-notify-staff-btn"
            onClick={() => onOpenNotifyStaff(selectedAlertIds.length > 0 ? selectedAlertIds : undefined)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Dispatch Low-Stock Notice to Staff</span>
          </button>
        </div>
      </div>

      {/* Tabs: Active Alerts vs Notification Dispatch History */}
      <div className="flex border-b border-slate-200 space-x-4 px-2">
        <button
          onClick={() => setActiveTab('active_alerts')}
          className={`pb-3 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'active_alerts'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>Active Low-Stock Supplies ({alerts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('dispatch_history')}
          className={`pb-3 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'dispatch_history'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Mail className="w-4 h-4 text-indigo-600" />
          <span>Notice Dispatch Ledger ({notifications.length})</span>
        </button>
      </div>

      {activeTab === 'active_alerts' ? (
        <div className="space-y-4">
          {/* How automated alerts work card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-start space-x-3 text-xs text-slate-600">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-semibold text-slate-800">Automated School Stock Monitoring:</span> Whenever teacher distributions decrease an item's remaining quantity to or below its customized <strong>Min Threshold</strong>, the system triggers an alert here. Click <strong>Dispatch Low-Stock Notice</strong> to immediately alert heads of departments and the school bursar with recommended order quantities.
            </div>
          </div>

          {alerts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800">All Stationery Stock Healthy</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No school supplies are currently below their minimum safety thresholds.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  {criticalAlerts.length} Critical (Zero/Very Low) • {warningAlerts.length} Warning
                </span>
                <button
                  onClick={handleSelectAll}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  {selectedAlertIds.length === alerts.length ? 'Deselect All' : 'Select All for Notice'}
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {alerts.map((alert) => {
                  const isZero = alert.currentStock === 0;
                  const item = items.find((i) => i.id === alert.itemId);
                  const isSelected = selectedAlertIds.includes(alert.itemId);

                  return (
                    <div
                      key={alert.id}
                      className={`p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isSelected ? 'bg-amber-50/40' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <div className="flex items-start space-x-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(alert.itemId)}
                          className="mt-1 rounded text-amber-600 focus:ring-amber-500"
                        />
                        <div>
                          <div className="flex items-center space-x-2 flex-wrap">
                            <span className="font-bold text-xs text-slate-900">{alert.itemName}</span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                alert.severity === 'critical'
                                  ? 'bg-red-100 text-red-700 border border-red-200'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {isZero ? 'OUT OF STOCK' : 'LOW STOCK ALERT'}
                            </span>
                            <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded font-medium">
                              {alert.category}
                            </span>
                          </div>

                          <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1.5 flex-wrap gap-y-1">
                            <span>
                              Current Stock:{' '}
                              <strong className={isZero ? 'text-red-600' : 'text-amber-700'}>
                                {alert.currentStock} {alert.unit}
                              </strong>
                            </span>
                            <span>•</span>
                            <span>Minimum Safety Level: {alert.minThreshold} {alert.unit}</span>
                            <span>•</span>
                            <span>Location: {alert.location}</span>
                            {alert.lastNotifiedAt && (
                              <>
                                <span>•</span>
                                <span className="text-indigo-600 font-medium">
                                  Notified {new Date(alert.lastNotifiedAt).toLocaleDateString()}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                        {!alert.acknowledged && (
                          <button
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
                            title="Acknowledge Alert"
                          >
                            Acknowledge
                          </button>
                        )}

                        <button
                          onClick={() => onOpenNotifyStaff([alert.itemId])}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg border border-amber-200 transition-colors flex items-center space-x-1 cursor-pointer"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Email Staff</span>
                        </button>

                        <button
                          onClick={() => onOpenRestock(alert.itemId)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center space-x-1 cursor-pointer"
                        >
                          <ArrowDownToLine className="w-3 h-3" />
                          <span>Restock</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* DISPATCH HISTORY LEDGER */
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900">Low-Stock Alert Email Dispatch Registry</h3>
                <p className="text-[11px] text-slate-500">Record of email alerts sent to academic staff & bursar</p>
              </div>
              <button
                onClick={() => onOpenNotifyStaff()}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg flex items-center space-x-1"
              >
                <Send className="w-3 h-3" />
                <span>Send New Notice</span>
              </button>
            </div>

            {notifications.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                <Mail className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">No email notices dispatched yet.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Use the "Dispatch Low-Stock Notice to Staff" button to alert teachers and department heads.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map((notif) => {
                  const isExpanded = expandedNotifId === notif.id;
                  return (
                    <div key={notif.id} className="p-4 hover:bg-slate-50/60 transition-colors">
                      <div
                        onClick={() => setExpandedNotifId(isExpanded ? null : notif.id)}
                        className="flex items-start justify-between cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-xs text-slate-900">{notif.subject}</span>
                            <span
                              className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded ${
                                notif.urgency === 'high'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-indigo-100 text-indigo-700'
                              }`}
                            >
                              {notif.urgency} Urgency
                            </span>
                          </div>

                          <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                            <span>To: <strong className="text-slate-700">{notif.recipientNames.join(', ')}</strong></span>
                            <span>•</span>
                            <span>{notif.itemsIncluded.length} items flagged</span>
                            <span>•</span>
                            <span>{new Date(notif.sentAt).toLocaleString()}</span>
                          </div>
                        </div>

                        <button className="text-xs text-indigo-600 font-semibold flex items-center space-x-0.5">
                          <span>{isExpanded ? 'Hide Details' : 'View Message'}</span>
                          <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                        </button>
                      </div>

                      {/* Expanded Email Payload */}
                      {isExpanded && (
                        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-3 animate-in fade-in">
                          <div>
                            <span className="font-semibold text-slate-700">Recipients List:</span>
                            <p className="text-[11px] text-slate-600 mt-0.5">{notif.recipientEmails.join(', ')}</p>
                          </div>

                          {notif.customMessage && (
                            <div>
                              <span className="font-semibold text-slate-700">Message Body:</span>
                              <p className="text-slate-800 bg-white p-3 rounded-lg border border-slate-200 mt-1 leading-relaxed">
                                {notif.customMessage}
                              </p>
                            </div>
                          )}

                          <div>
                            <span className="font-semibold text-slate-700 mb-1.5 block">Items Flagged in this Notice:</span>
                            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                              <table className="w-full text-left text-xs">
                                <thead className="bg-slate-100 text-slate-700 font-semibold">
                                  <tr>
                                    <th className="py-2 px-3">Item</th>
                                    <th className="py-2 px-3 text-center">Current Stock</th>
                                    <th className="py-2 px-3 text-center">Safety Threshold</th>
                                    <th className="py-2 px-3 text-right">Recommended Reorder</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {notif.itemsIncluded.map((it) => (
                                    <tr key={it.itemId}>
                                      <td className="py-2 px-3 font-medium text-slate-900">{it.itemName}</td>
                                      <td className="py-2 px-3 text-center font-bold text-red-600">
                                        {it.currentStock} {it.unit}
                                      </td>
                                      <td className="py-2 px-3 text-center text-slate-500">
                                        {it.minThreshold} {it.unit}
                                      </td>
                                      <td className="py-2 px-3 text-right font-bold text-emerald-700">
                                        +{it.recommendedOrderQty} {it.unit}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
