import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  StationeryItem,
  DistributionRecord,
  StockLog,
  LowStockAlert,
  NotificationLog,
  RequisitionRequest,
  StaffMember,
  DepartmentBudget,
  Supplier,
  PurchaseOrder,
  POLineItem,
  CurrentUser,
  UserRole
} from '../types';
import {
  INITIAL_STATIONERY_ITEMS,
  INITIAL_DISTRIBUTION_RECORDS,
  INITIAL_STOCK_LOGS,
  INITIAL_REQUISITIONS,
  INITIAL_STAFF_MEMBERS,
  INITIAL_SUPPLIERS,
  INITIAL_DEPARTMENT_BUDGETS,
  INITIAL_PURCHASE_ORDERS,
  DEMO_USERS
} from '../data/initialData';

interface InventoryContextType {
  items: StationeryItem[];
  distributions: DistributionRecord[];
  stockLogs: StockLog[];
  alerts: LowStockAlert[];
  notifications: NotificationLog[];
  requisitions: RequisitionRequest[];
  staffMembers: StaffMember[];
  suppliers: Supplier[];
  departmentBudgets: DepartmentBudget[];
  purchaseOrders: PurchaseOrder[];
  currentUser: CurrentUser;
  demoUsers: CurrentUser[];
  currentTerm: string;
  setCurrentTerm: (term: string) => void;
  setCurrentUser: (user: CurrentUser) => void;
  switchUserRole: (role: UserRole) => void;
  
  // Inventory operations
  addNewItem: (item: Omit<StationeryItem, 'id' | 'createdAt' | 'lastRestockedAt'>) => void;
  updateItem: (id: string, updates: Partial<StationeryItem>) => void;
  deleteItem: (id: string) => void;
  restockItem: (itemId: string, quantity: number, notes?: string, unitCost?: number, supplier?: string) => void;
  
  // Distribution operations
  distributeItem: (params: {
    itemId: string;
    quantity: number;
    recipientName: string;
    recipientRole: string;
    department: string;
    classroomOrPurpose: string;
    notes?: string;
    recipientId?: string;
  }) => { success: boolean; message: string; triggeredAlert?: boolean };

  batchDistribute: (records: {
    itemId: string;
    quantity: number;
    recipientName: string;
    recipientRole: string;
    department: string;
    classroomOrPurpose: string;
    notes?: string;
  }[]) => { success: boolean; count: number };
  
  // Alert & Notification operations
  acknowledgeAlert: (alertId: string) => void;
  sendLowStockNotifications: (params: {
    itemIds: string[];
    recipientEmails: string[];
    recipientNames: string[];
    subject: string;
    urgency: 'high' | 'normal';
    customMessage?: string;
  }) => { success: boolean; log: NotificationLog };

  // Requisitions
  createRequisition: (req: Omit<RequisitionRequest, 'id' | 'requestNumber' | 'status' | 'requestedAt'>) => void;
  approveRequisition: (reqId: string, adminComment?: string) => { success: boolean; message: string };
  declineRequisition: (reqId: string, reason?: string) => void;
  hodEndorseRequisition: (reqId: string) => { success: boolean; message: string };
  bursarApproveRequisition: (reqId: string) => { success: boolean; message: string };
  
  // Department Budgets
  updateDepartmentBudget: (id: string, updates: Partial<DepartmentBudget>) => void;
  adjustBudgetAmount: (department: string, term: string, newAllocation: number, notes?: string) => void;

  // Supplier Management
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  updateSupplier: (id: string, updates: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  // Purchase Order Operations
  createPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'poNumber' | 'createdAt'>) => PurchaseOrder;
  updatePurchaseOrder: (id: string, updates: Partial<PurchaseOrder>) => void;
  approvePurchaseOrder: (id: string, approvedBy: string) => void;
  receivePOLineItems: (poId: string, receivedItems: { itemId: string; quantityReceivedNow: number }[]) => { success: boolean; message: string };
  createPOFromLowStock: (supplierId: string, itemIds?: string[]) => PurchaseOrder | null;
  
  // Reset demo data
  resetToSampleData: () => void;
  
  // Stats
  stats: {
    totalItems: number;
    totalStockUnits: number;
    inStockCount: number;
    lowStockCount: number;
    outOfStockCount: number;
    totalDistributedThisTerm: number;
    pendingRequisitionsCount: number;
    unacknowledgedAlertsCount: number;
    totalInventoryValue: number;
    totalBudgetAllocated: number;
    totalBudgetSpent: number;
    totalOpenPOCost: number;
    openPOCount: number;
  };
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

const STORAGE_KEYS = {
  ITEMS: 'school_stn_items_v2',
  DISTRIBUTIONS: 'school_stn_distributions_v2',
  STOCK_LOGS: 'school_stn_logs_v2',
  NOTIFICATIONS: 'school_stn_notifications_v2',
  REQUISITIONS: 'school_stn_requisitions_v2',
  STAFF: 'school_stn_staff_v2',
  TERM: 'school_stn_term_v2',
  SUPPLIERS: 'school_stn_suppliers_v2',
  BUDGETS: 'school_stn_budgets_v2',
  PURCHASE_ORDERS: 'school_stn_pos_v2',
  CURRENT_USER: 'school_stn_current_user_v2'
};

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<StationeryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ITEMS);
    return saved ? JSON.parse(saved) : INITIAL_STATIONERY_ITEMS;
  });

  const [distributions, setDistributions] = useState<DistributionRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DISTRIBUTIONS);
    return saved ? JSON.parse(saved) : INITIAL_DISTRIBUTION_RECORDS;
  });

  const [stockLogs, setStockLogs] = useState<StockLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STOCK_LOGS);
    return saved ? JSON.parse(saved) : INITIAL_STOCK_LOGS;
  });

  const [notifications, setNotifications] = useState<NotificationLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : [];
  });

  const [requisitions, setRequisitions] = useState<RequisitionRequest[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REQUISITIONS);
    return saved ? JSON.parse(saved) : INITIAL_REQUISITIONS;
  });

  const [staffMembers] = useState<StaffMember[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STAFF);
    return saved ? JSON.parse(saved) : INITIAL_STAFF_MEMBERS;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [departmentBudgets, setDepartmentBudgets] = useState<DepartmentBudget[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    return saved ? JSON.parse(saved) : INITIAL_DEPARTMENT_BUDGETS;
  });

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PURCHASE_ORDERS);
    return saved ? JSON.parse(saved) : INITIAL_PURCHASE_ORDERS;
  });

  const [currentTerm, setCurrentTerm] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.TERM) || 'Term 2 - 2026';
  });

  const [currentUser, setCurrentUser] = useState<CurrentUser>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return saved ? JSON.parse(saved) : DEMO_USERS[0];
  });

  const [acknowledgedAlertIds, setAcknowledgedAlertIds] = useState<string[]>([]);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISTRIBUTIONS, JSON.stringify(distributions));
  }, [distributions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STOCK_LOGS, JSON.stringify(stockLogs));
  }, [stockLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REQUISITIONS, JSON.stringify(requisitions));
  }, [requisitions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(departmentBudgets));
  }, [departmentBudgets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PURCHASE_ORDERS, JSON.stringify(purchaseOrders));
  }, [purchaseOrders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TERM, currentTerm);
  }, [currentTerm]);

  // Role Switcher helper
  const switchUserRole = useCallback((role: UserRole) => {
    const found = DEMO_USERS.find((u) => u.role === role);
    if (found) {
      setCurrentUser(found);
    }
  }, []);

  // Compute live department spends based on distributions and item unit costs
  const departmentSpendMap = useMemo(() => {
    const map: Record<string, number> = {};
    const itemCostMap = new Map<string, number>();
    items.forEach((it) => itemCostMap.set(it.id, it.unitCost));

    distributions
      .filter((d) => d.term === currentTerm)
      .forEach((d) => {
        const cost = (itemCostMap.get(d.itemId) || 0) * d.quantityIssued;
        map[d.department] = (map[d.department] || 0) + cost;
      });

    return map;
  }, [distributions, items, currentTerm]);

  // Enhanced dynamic Department Budgets with calculated live spend
  const liveDepartmentBudgets = useMemo(() => {
    return departmentBudgets.map((bgt) => {
      const calculatedSpend = departmentSpendMap[bgt.department] ?? bgt.spentAmount;
      return {
        ...bgt,
        spentAmount: Math.round(calculatedSpend * 100) / 100
      };
    });
  }, [departmentBudgets, departmentSpendMap]);

  // Derive dynamic Low Stock Alerts
  const alerts = useMemo<LowStockAlert[]>(() => {
    return items
      .filter((item) => item.currentStock <= item.minThreshold)
      .map((item) => {
        const severity: 'critical' | 'warning' =
          item.currentStock === 0 || item.currentStock <= item.minThreshold * 0.25
            ? 'critical'
            : 'warning';
        
        const notifs = notifications.filter((n) =>
          n.itemsIncluded.some((it) => it.itemId === item.id)
        );

        return {
          id: `alert-${item.id}`,
          itemId: item.id,
          itemName: item.name,
          category: item.category,
          currentStock: item.currentStock,
          minThreshold: item.minThreshold,
          unit: item.unit,
          location: item.location,
          triggeredAt: item.lastRestockedAt || new Date().toISOString(),
          severity,
          acknowledged: acknowledgedAlertIds.includes(`alert-${item.id}`),
          lastNotifiedAt: notifs[0]?.sentAt,
          notificationCount: notifs.length
        };
      });
  }, [items, acknowledgedAlertIds, notifications]);

  // Summary statistics
  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalStockUnits = items.reduce((acc, it) => acc + it.currentStock, 0);
    const outOfStockCount = items.filter((it) => it.currentStock === 0).length;
    const lowStockCount = items.filter(
      (it) => it.currentStock > 0 && it.currentStock <= it.minThreshold
    ).length;
    const inStockCount = items.filter((it) => it.currentStock > it.minThreshold).length;
    const totalDistributedThisTerm = distributions
      .filter((d) => d.term === currentTerm)
      .reduce((acc, d) => acc + d.quantityIssued, 0);
    const pendingRequisitionsCount = requisitions.filter((r) => r.status === 'pending').length;
    const unacknowledgedAlertsCount = alerts.filter((a) => !a.acknowledged).length;
    const totalInventoryValue = items.reduce((acc, it) => acc + (it.currentStock * it.unitCost), 0);
    const totalBudgetAllocated = liveDepartmentBudgets.reduce((acc, b) => acc + b.allocatedBudget, 0);
    const totalBudgetSpent = liveDepartmentBudgets.reduce((acc, b) => acc + b.spentAmount, 0);
    
    const openPOs = purchaseOrders.filter((po) => po.status === 'ordered' || po.status === 'partially_received');
    const totalOpenPOCost = openPOs.reduce((acc, po) => acc + po.totalCost, 0);
    const openPOCount = openPOs.length;

    return {
      totalItems,
      totalStockUnits,
      inStockCount,
      lowStockCount,
      outOfStockCount,
      totalDistributedThisTerm,
      pendingRequisitionsCount,
      unacknowledgedAlertsCount,
      totalInventoryValue,
      totalBudgetAllocated,
      totalBudgetSpent,
      totalOpenPOCost,
      openPOCount
    };
  }, [items, distributions, currentTerm, requisitions, alerts, liveDepartmentBudgets, purchaseOrders]);

  // Inventory operations
  const addNewItem = useCallback(
    (itemData: Omit<StationeryItem, 'id' | 'createdAt' | 'lastRestockedAt'>) => {
      const now = new Date().toISOString().split('T')[0];
      const newItem: StationeryItem = {
        ...itemData,
        id: `item-${Date.now()}`,
        createdAt: now,
        lastRestockedAt: now
      };

      setItems((prev) => [newItem, ...prev]);

      if (newItem.currentStock > 0) {
        const newLog: StockLog = {
          id: `log-${Date.now()}`,
          itemId: newItem.id,
          itemName: newItem.name,
          changeType: 'intake',
          quantityChanged: newItem.currentStock,
          previousStock: 0,
          newStock: newItem.currentStock,
          date: new Date().toISOString(),
          performedBy: currentUser.name,
          note: `Initial inventory registration for ${newItem.name}`
        };
        setStockLogs((prev) => [newLog, ...prev]);
      }
    },
    [currentUser.name]
  );

  const updateItem = useCallback((id: string, updates: Partial<StationeryItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const restockItem = useCallback(
    (itemId: string, quantity: number, notes?: string, unitCost?: number, supplier?: string) => {
      if (quantity <= 0) return;

      setItems((prev) =>
        prev.map((item) => {
          if (item.id === itemId) {
            const previousStock = item.currentStock;
            const newStock = previousStock + quantity;
            const now = new Date().toISOString().split('T')[0];

            const newLog: StockLog = {
              id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              itemId: item.id,
              itemName: item.name,
              changeType: 'intake',
              quantityChanged: quantity,
              previousStock,
              newStock,
              date: new Date().toISOString(),
              performedBy: currentUser.name,
              note: notes || `Restock replenishment (+${quantity} ${item.unit})`
            };
            setStockLogs((logs) => [newLog, ...logs]);

            return {
              ...item,
              currentStock: newStock,
              lastRestockedAt: now,
              unitCost: unitCost !== undefined ? unitCost : item.unitCost,
              supplier: supplier || item.supplier
            };
          }
          return item;
        })
      );
    },
    [currentUser.name]
  );

  const distributeItem = useCallback(
    (params: {
      itemId: string;
      quantity: number;
      recipientName: string;
      recipientRole: string;
      department: string;
      classroomOrPurpose: string;
      notes?: string;
      recipientId?: string;
    }) => {
      const item = items.find((i) => i.id === params.itemId);
      if (!item) {
        return { success: false, message: 'Item not found in inventory.' };
      }

      if (params.quantity <= 0) {
        return { success: false, message: 'Quantity must be greater than 0.' };
      }

      if (item.currentStock < params.quantity) {
        return {
          success: false,
          message: `Insufficient stock. Only ${item.currentStock} ${item.unit} currently available.`
        };
      }

      const previousStock = item.currentStock;
      const newStock = previousStock - params.quantity;
      const willTriggerAlert = newStock <= item.minThreshold;

      // Update item stock
      setItems((prev) =>
        prev.map((it) =>
          it.id === params.itemId ? { ...it, currentStock: newStock } : it
        )
      );

      // Create distribution record
      const newDistribution: DistributionRecord = {
        id: `dist-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        itemId: item.id,
        itemName: item.name,
        itemCategory: item.category,
        quantityIssued: params.quantity,
        unit: item.unit,
        recipientId: params.recipientId,
        recipientName: params.recipientName,
        recipientRole: params.recipientRole,
        department: params.department,
        classroomOrPurpose: params.classroomOrPurpose,
        issuedAt: new Date().toISOString(),
        issuedBy: currentUser.name,
        term: currentTerm,
        notes: params.notes
      };
      setDistributions((prev) => [newDistribution, ...prev]);

      // Create stock log
      const newLog: StockLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        itemId: item.id,
        itemName: item.name,
        changeType: 'distribution',
        quantityChanged: -params.quantity,
        previousStock,
        newStock,
        date: new Date().toISOString(),
        performedBy: currentUser.name,
        note: `Issued ${params.quantity} ${item.unit} to ${params.recipientName} (${params.department}) for ${params.classroomOrPurpose}`,
        referenceId: newDistribution.id
      };
      setStockLogs((prev) => [newLog, ...prev]);

      return {
        success: true,
        message: `Successfully issued ${params.quantity} ${item.unit} of ${item.name} to ${params.recipientName}.`,
        triggeredAlert: willTriggerAlert
      };
    },
    [items, currentTerm, currentUser.name]
  );

  const batchDistribute = useCallback(
    (records: {
      itemId: string;
      quantity: number;
      recipientName: string;
      recipientRole: string;
      department: string;
      classroomOrPurpose: string;
      notes?: string;
    }[]) => {
      let count = 0;
      records.forEach((rec) => {
        const res = distributeItem(rec);
        if (res.success) count++;
      });
      return { success: count > 0, count };
    },
    [distributeItem]
  );

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAcknowledgedAlertIds((prev) => [...prev, alertId]);
  }, []);

  const sendLowStockNotifications = useCallback(
    (params: {
      itemIds: string[];
      recipientEmails: string[];
      recipientNames: string[];
      subject: string;
      urgency: 'high' | 'normal';
      customMessage?: string;
    }) => {
      const targetItems = items.filter((it) => params.itemIds.includes(it.id));
      const itemsIncluded = targetItems.map((it) => ({
        itemId: it.id,
        itemName: it.name,
        currentStock: it.currentStock,
        minThreshold: it.minThreshold,
        unit: it.unit,
        recommendedOrderQty: Math.max(it.targetStock - it.currentStock, it.minThreshold * 2)
      }));

      const newLog: NotificationLog = {
        id: `notif-${Date.now()}`,
        sentAt: new Date().toISOString(),
        senderName: 'Oakridge Stationery Inventory System',
        recipientEmails: params.recipientEmails,
        recipientNames: params.recipientNames,
        subject: params.subject,
        itemsIncluded,
        urgency: params.urgency,
        customMessage: params.customMessage
      };

      setNotifications((prev) => [newLog, ...prev]);

      return { success: true, log: newLog };
    },
    [items]
  );

  const createRequisition = useCallback(
    (req: Omit<RequisitionRequest, 'id' | 'requestNumber' | 'status' | 'requestedAt'>) => {
      const requestNumber = `REQ-2026-${Math.floor(100 + Math.random() * 900)}`;
      const newReq: RequisitionRequest = {
        ...req,
        id: `req-${Date.now()}`,
        requestNumber,
        status: 'pending',
        requestedAt: new Date().toISOString(),
        hodApproved: currentUser.role === 'hod',
        bursarApproved: currentUser.role === 'bursar'
      };
      setRequisitions((prev) => [newReq, ...prev]);
    },
    [currentUser.role]
  );

  const approveRequisition = useCallback(
    (reqId: string, adminComment?: string) => {
      const req = requisitions.find((r) => r.id === reqId);
      if (!req) return { success: false, message: 'Requisition not found.' };

      const item = items.find((i) => i.id === req.itemId);
      if (!item) return { success: false, message: 'Item no longer exists in inventory.' };

      if (item.currentStock < req.quantity) {
        return {
          success: false,
          message: `Cannot disburse: Requested ${req.quantity} ${req.unit}, but only ${item.currentStock} ${req.unit} in stock.`
        };
      }

      // Disburse
      const res = distributeItem({
        itemId: req.itemId,
        quantity: req.quantity,
        recipientName: req.requestedBy,
        recipientRole: 'Teacher',
        department: req.department,
        classroomOrPurpose: req.purpose,
        notes: `Fulfilled requisition ${req.requestNumber}. ${adminComment || ''}`
      });

      if (res.success) {
        setRequisitions((prev) =>
          prev.map((r) =>
            r.id === reqId
              ? {
                  ...r,
                  status: 'approved_and_issued',
                  processedAt: new Date().toISOString(),
                  adminComment: adminComment || `Approved & disbursed by ${currentUser.name}`,
                  hodApproved: true,
                  bursarApproved: true
                }
              : r
          )
        );
        return { success: true, message: `Requisition ${req.requestNumber} approved and supplies issued!` };
      }

      return { success: false, message: res.message };
    },
    [requisitions, items, distributeItem, currentUser.name]
  );

  const declineRequisition = useCallback((reqId: string, reason?: string) => {
    setRequisitions((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'declined',
              processedAt: new Date().toISOString(),
              adminComment: reason || `Declined by ${currentUser.name}`
            }
          : r
      )
    );
  }, [currentUser.name]);

  const hodEndorseRequisition = useCallback((reqId: string) => {
    setRequisitions((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, hodApproved: true } : r))
    );
    return { success: true, message: 'Requisition endorsed by Head of Department.' };
  }, []);

  const bursarApproveRequisition = useCallback((reqId: string) => {
    setRequisitions((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, bursarApproved: true } : r))
    );
    return { success: true, message: 'Requisition budget authorized by School Bursar.' };
  }, []);

  // Department Budget Operations
  const updateDepartmentBudget = useCallback((id: string, updates: Partial<DepartmentBudget>) => {
    setDepartmentBudgets((prev) =>
      prev.map((bgt) =>
        bgt.id === id
          ? { ...bgt, ...updates, lastUpdated: new Date().toISOString().split('T')[0] }
          : bgt
      )
    );
  }, []);

  const adjustBudgetAmount = useCallback(
    (department: string, term: string, newAllocation: number, notes?: string) => {
      setDepartmentBudgets((prev) => {
        const existing = prev.find((b) => b.department === department && b.term === term);
        if (existing) {
          return prev.map((b) =>
            b.id === existing.id
              ? {
                  ...b,
                  allocatedBudget: newAllocation,
                  notes: notes || b.notes,
                  lastUpdated: new Date().toISOString().split('T')[0]
                }
              : b
          );
        } else {
          const newBudget: DepartmentBudget = {
            id: `bgt-${Date.now()}`,
            department,
            term,
            allocatedBudget: newAllocation,
            spentAmount: 0,
            headOfDepartment: `${department} Lead`,
            notes,
            lastUpdated: new Date().toISOString().split('T')[0]
          };
          return [...prev, newBudget];
        }
      });
    },
    []
  );

  // Supplier Management
  const addSupplier = useCallback((supplierData: Omit<Supplier, 'id'>) => {
    const newSupplier: Supplier = {
      ...supplierData,
      id: `supp-${Date.now()}`
    };
    setSuppliers((prev) => [newSupplier, ...prev]);
  }, []);

  const updateSupplier = useCallback((id: string, updates: Partial<Supplier>) => {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  }, []);

  const deleteSupplier = useCallback((id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // Purchase Order Operations
  const createPurchaseOrder = useCallback(
    (poData: Omit<PurchaseOrder, 'id' | 'poNumber' | 'createdAt'>) => {
      const poCount = purchaseOrders.length + 44;
      const poNumber = `PO-2026-${String(poCount).padStart(3, '0')}`;
      const newPO: PurchaseOrder = {
        ...poData,
        id: `po-${Date.now()}`,
        poNumber,
        createdAt: new Date().toISOString()
      };
      setPurchaseOrders((prev) => [newPO, ...prev]);
      return newPO;
    },
    [purchaseOrders.length]
  );

  const updatePurchaseOrder = useCallback((id: string, updates: Partial<PurchaseOrder>) => {
    setPurchaseOrders((prev) =>
      prev.map((po) => (po.id === id ? { ...po, ...updates } : po))
    );
  }, []);

  const approvePurchaseOrder = useCallback((id: string, approvedBy: string) => {
    setPurchaseOrders((prev) =>
      prev.map((po) =>
        po.id === id
          ? {
              ...po,
              status: po.status === 'draft' ? 'ordered' : po.status,
              orderedAt: po.orderedAt || new Date().toISOString(),
              approvedBy
            }
          : po
      )
    );
  }, []);

  const receivePOLineItems = useCallback(
    (poId: string, receivedItems: { itemId: string; quantityReceivedNow: number }[]) => {
      const targetPO = purchaseOrders.find((p) => p.id === poId);
      if (!targetPO) return { success: false, message: 'Purchase order not found.' };

      let totalNewIntake = 0;

      // Update PO items received counts
      const updatedLines: POLineItem[] = targetPO.items.map((line) => {
        const match = receivedItems.find((r) => r.itemId === line.itemId);
        if (match && match.quantityReceivedNow > 0) {
          const qty = match.quantityReceivedNow;
          totalNewIntake += qty;
          
          // Auto-restock inventory item
          restockItem(
            line.itemId,
            qty,
            `Goods Received Note from PO ${targetPO.poNumber} (${targetPO.supplierName})`,
            line.unitCost,
            targetPO.supplierName
          );

          return {
            ...line,
            quantityReceived: line.quantityReceived + qty
          };
        }
        return line;
      });

      // Determine overall PO status
      const allFullyReceived = updatedLines.every((l) => l.quantityReceived >= l.quantityOrdered);
      const anyReceived = updatedLines.some((l) => l.quantityReceived > 0);

      const newStatus = allFullyReceived
        ? 'received'
        : anyReceived
        ? 'partially_received'
        : targetPO.status;

      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === poId
            ? {
                ...po,
                items: updatedLines,
                status: newStatus,
                receivedAt: allFullyReceived ? new Date().toISOString() : po.receivedAt
              }
            : po
        )
      );

      return {
        success: true,
        message: `Successfully processed intake of ${totalNewIntake} units against PO ${targetPO.poNumber}. Inventory stock updated!`
      };
    },
    [purchaseOrders, restockItem]
  );

  const createPOFromLowStock = useCallback(
    (supplierId: string, itemIds?: string[]) => {
      const supplier = suppliers.find((s) => s.id === supplierId);
      if (!supplier) return null;

      const candidateItems = items.filter((it) => {
        const matchesSupplier = it.supplier.toLowerCase().includes(supplier.name.toLowerCase()) || supplier.categoriesSupplied.includes(it.category);
        const isTarget = itemIds ? itemIds.includes(it.id) : it.currentStock <= it.minThreshold;
        return matchesSupplier && isTarget;
      });

      if (candidateItems.length === 0) return null;

      const lines: POLineItem[] = candidateItems.map((it) => {
        const suggestedQty = Math.max(it.targetStock - it.currentStock, it.minThreshold * 2 || 10);
        return {
          itemId: it.id,
          itemName: it.name,
          category: it.category,
          quantityOrdered: suggestedQty,
          quantityReceived: 0,
          unit: it.unit,
          unitCost: it.unitCost,
          totalCost: Math.round(suggestedQty * it.unitCost * 100) / 100
        };
      });

      const subtotal = lines.reduce((acc, l) => acc + l.totalCost, 0);
      const shippingAndTax = Math.round(subtotal * 0.05 * 100) / 100;
      const totalCost = Math.round((subtotal + shippingAndTax) * 100) / 100;

      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() + (supplier.leadTimeDays || 3));

      const newPO: PurchaseOrder = {
        id: `po-${Date.now()}`,
        poNumber: `PO-2026-${String(purchaseOrders.length + 45).padStart(3, '0')}`,
        supplierId: supplier.id,
        supplierName: supplier.name,
        supplierEmail: supplier.email,
        status: 'draft',
        items: lines,
        subtotal,
        shippingAndTax,
        totalCost,
        createdAt: new Date().toISOString(),
        expectedDeliveryDate: expectedDate.toISOString().split('T')[0],
        preparedBy: currentUser.name,
        term: currentTerm,
        notes: `Automated replenishment PO generated for ${lines.length} low-stock item(s).`
      };

      setPurchaseOrders((prev) => [newPO, ...prev]);
      return newPO;
    },
    [suppliers, items, purchaseOrders.length, currentUser.name, currentTerm]
  );

  const resetToSampleData = useCallback(() => {
    setItems(INITIAL_STATIONERY_ITEMS);
    setDistributions(INITIAL_DISTRIBUTION_RECORDS);
    setStockLogs(INITIAL_STOCK_LOGS);
    setRequisitions(INITIAL_REQUISITIONS);
    setSuppliers(INITIAL_SUPPLIERS);
    setDepartmentBudgets(INITIAL_DEPARTMENT_BUDGETS);
    setPurchaseOrders(INITIAL_PURCHASE_ORDERS);
    setCurrentUser(DEMO_USERS[0]);
    setNotifications([]);
    setAcknowledgedAlertIds([]);
    localStorage.removeItem(STORAGE_KEYS.ITEMS);
    localStorage.removeItem(STORAGE_KEYS.DISTRIBUTIONS);
    localStorage.removeItem(STORAGE_KEYS.STOCK_LOGS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.REQUISITIONS);
    localStorage.removeItem(STORAGE_KEYS.SUPPLIERS);
    localStorage.removeItem(STORAGE_KEYS.BUDGETS);
    localStorage.removeItem(STORAGE_KEYS.PURCHASE_ORDERS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }, []);

  return (
    <InventoryContext.Provider
      value={{
        items,
        distributions,
        stockLogs,
        alerts,
        notifications,
        requisitions,
        staffMembers,
        suppliers,
        departmentBudgets: liveDepartmentBudgets,
        purchaseOrders,
        currentUser,
        demoUsers: DEMO_USERS,
        currentTerm,
        setCurrentTerm,
        setCurrentUser,
        switchUserRole,
        addNewItem,
        updateItem,
        deleteItem,
        restockItem,
        distributeItem,
        batchDistribute,
        acknowledgeAlert,
        sendLowStockNotifications,
        createRequisition,
        approveRequisition,
        declineRequisition,
        hodEndorseRequisition,
        bursarApproveRequisition,
        updateDepartmentBudget,
        adjustBudgetAmount,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        createPurchaseOrder,
        updatePurchaseOrder,
        approvePurchaseOrder,
        receivePOLineItems,
        createPOFromLowStock,
        resetToSampleData,
        stats
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
