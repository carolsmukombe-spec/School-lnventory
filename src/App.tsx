import React, { useState } from 'react';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import { Header, AppTabType } from './components/Header';
import { DashboardOverview } from './components/DashboardOverview';
import { InventoryList } from './components/InventoryList';
import { DistributionHistory } from './components/DistributionHistory';
import { LowStockNotificationCenter } from './components/LowStockNotificationCenter';
import { RequisitionPortal } from './components/RequisitionPortal';
import { BudgetManager } from './components/BudgetManager';
import { PurchaseOrderHub } from './components/PurchaseOrderHub';
import { TeacherPortal } from './components/TeacherPortal';
import { DistributeModal } from './components/DistributeModal';
import { RestockModal } from './components/RestockModal';
import { NewItemModal } from './components/NewItemModal';
import { EditItemModal } from './components/EditItemModal';
import { ItemHistoryModal } from './components/ItemHistoryModal';
import { NotifyStaffModal } from './components/NotifyStaffModal';
import { PrintRequisitionModal } from './components/PrintRequisitionModal';
import { StationeryItem } from './types';

function MainApp() {
  const { items, currentTerm, currentUser } = useInventory();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState<AppTabType>('overview');

  // Modal states
  const [isDistributeOpen, setIsDistributeOpen] = useState(false);
  const [distributePresetId, setDistributePresetId] = useState<string | undefined>(undefined);

  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [restockPresetId, setRestockPresetId] = useState<string | undefined>(undefined);

  const [isNewItemOpen, setIsNewItemOpen] = useState(false);

  const [isEditItemOpen, setIsEditItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StationeryItem | null>(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyItem, setHistoryItem] = useState<StationeryItem | null>(null);

  const [isNotifyStaffOpen, setIsNotifyStaffOpen] = useState(false);
  const [notifyPresetIds, setNotifyPresetIds] = useState<string[] | undefined>(undefined);

  const [isPrintReqOpen, setIsPrintReqOpen] = useState(false);

  // Modal Handlers
  const handleOpenDistribute = (presetItemId?: string) => {
    setDistributePresetId(presetItemId);
    setIsDistributeOpen(true);
  };

  const handleOpenRestock = (presetItemId?: string) => {
    setRestockPresetId(presetItemId);
    setIsRestockOpen(true);
  };

  const handleOpenEditItem = (item: StationeryItem) => {
    setEditingItem(item);
    setIsEditItemOpen(true);
  };

  const handleViewItemHistory = (item: StationeryItem) => {
    setHistoryItem(item);
    setIsHistoryOpen(true);
  };

  const handleOpenNotifyStaff = (presetItemIds?: string[]) => {
    setNotifyPresetIds(presetItemIds);
    setIsNotifyStaffOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased">
      {/* Institutional Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDistribute={() => handleOpenDistribute()}
        onOpenRestock={() => handleOpenRestock()}
        onOpenNewItem={() => setIsNewItemOpen(true)}
        onOpenNotifyStaff={() => handleOpenNotifyStaff()}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <DashboardOverview
            onOpenDistribute={handleOpenDistribute}
            onOpenRestock={handleOpenRestock}
            onOpenNotifyStaff={handleOpenNotifyStaff}
            onSelectTab={(tab) => setActiveTab(tab as AppTabType)}
            onViewItemHistory={handleViewItemHistory}
          />
        )}

        {activeTab === 'teacher_desk' && <TeacherPortal />}

        {activeTab === 'inventory' && (
          <InventoryList
            onOpenDistribute={handleOpenDistribute}
            onOpenRestock={handleOpenRestock}
            onOpenNewItem={() => setIsNewItemOpen(true)}
            onOpenEditItem={handleOpenEditItem}
            onViewItemHistory={handleViewItemHistory}
          />
        )}

        {activeTab === 'distribution' && (
          <DistributionHistory onOpenDistribute={() => handleOpenDistribute()} />
        )}

        {activeTab === 'budgets' && <BudgetManager />}

        {activeTab === 'procurement' && <PurchaseOrderHub />}

        {activeTab === 'requisitions' && <RequisitionPortal />}

        {activeTab === 'alerts' && (
          <LowStockNotificationCenter
            onOpenNotifyStaff={handleOpenNotifyStaff}
            onOpenRestock={handleOpenRestock}
            onOpenPrintRequisition={() => setIsPrintReqOpen(true)}
            onOpenDistribute={handleOpenDistribute}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-700">Oakridge Academy</span>
            <span>•</span>
            <span>Stationery Inventory, Department Budgeting & Procurement System</span>
          </div>
          <div className="flex items-center space-x-3">
            <span>Logged in as: <strong className="text-slate-800">{currentUser.name}</strong> ({currentUser.roleTitle})</span>
            <span>•</span>
            <span>Active Term: <strong className="text-slate-700">{currentTerm}</strong></span>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <DistributeModal
        isOpen={isDistributeOpen}
        onClose={() => setIsDistributeOpen(false)}
        presetItemId={distributePresetId}
      />

      <RestockModal
        isOpen={isRestockOpen}
        onClose={() => setIsRestockOpen(false)}
        presetItemId={restockPresetId}
      />

      <NewItemModal
        isOpen={isNewItemOpen}
        onClose={() => setIsNewItemOpen(false)}
      />

      <EditItemModal
        isOpen={isEditItemOpen}
        onClose={() => {
          setIsEditItemOpen(false);
          setEditingItem(null);
        }}
        item={editingItem}
      />

      <ItemHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => {
          setIsHistoryOpen(false);
          setHistoryItem(null);
        }}
        item={historyItem}
      />

      <NotifyStaffModal
        isOpen={isNotifyStaffOpen}
        onClose={() => {
          setIsNotifyStaffOpen(false);
          setNotifyPresetIds(undefined);
        }}
        presetItemIds={notifyPresetIds}
      />

      <PrintRequisitionModal
        isOpen={isPrintReqOpen}
        onClose={() => setIsPrintReqOpen(false)}
        items={items}
        term={currentTerm}
      />
    </div>
  );
}

export default function App() {
  return (
    <InventoryProvider>
      <MainApp />
    </InventoryProvider>
  );
}
