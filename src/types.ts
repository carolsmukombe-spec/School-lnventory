export type ItemCategory =
  | 'Paper & Books'
  | 'Writing & Correction'
  | 'Art & Craft'
  | 'Math & Science'
  | 'Classroom Supplies'
  | 'Office & Admin';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface StationeryItem {
  id: string;
  sku: string;
  name: string;
  category: ItemCategory;
  description: string;
  currentStock: number;
  minThreshold: number;
  targetStock: number;
  unit: string; // e.g., 'packs', 'boxes', 'reams', 'pieces', 'rolls', 'sets'
  location: string; // e.g., 'Storage Cabinet 2 - Room 104', 'Main Staff Room Depot'
  unitCost: number; // in USD or currency
  supplier: string;
  supplierEmail?: string;
  lastRestockedAt: string;
  createdAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'Teacher' | 'Head of Department' | 'Lab Technician' | 'Admin Staff' | 'Teaching Assistant' | 'School Principal' | 'Bursar';
  department: 'Mathematics' | 'Science & Labs' | 'English & Humanities' | 'Arts & Music' | 'Primary & Early Years' | 'Physical Ed' | 'Administration' | 'Special Needs';
  roomNumber?: string;
}

export interface DistributionRecord {
  id: string;
  itemId: string;
  itemName: string;
  itemCategory: ItemCategory;
  quantityIssued: number;
  unit: string;
  recipientId?: string;
  recipientName: string;
  recipientRole: string;
  department: string;
  classroomOrPurpose: string;
  issuedAt: string;
  issuedBy: string; // store manager name
  term: string; // e.g. 'Term 1 - 2026', 'Term 2 - 2026'
  notes?: string;
}

export interface StockLog {
  id: string;
  itemId: string;
  itemName: string;
  changeType: 'intake' | 'distribution' | 'adjustment' | 'damage_writeoff';
  quantityChanged: number; // positive for intake, negative for distribution
  previousStock: number;
  newStock: number;
  date: string;
  performedBy: string;
  note: string;
  referenceId?: string;
}

export interface LowStockAlert {
  id: string;
  itemId: string;
  itemName: string;
  category: ItemCategory;
  currentStock: number;
  minThreshold: number;
  unit: string;
  location: string;
  triggeredAt: string;
  severity: 'critical' | 'warning'; // critical if 0 or < 25% threshold
  acknowledged: boolean;
  lastNotifiedAt?: string;
  notificationCount: number;
}

export interface NotificationLog {
  id: string;
  sentAt: string;
  senderName: string;
  recipientEmails: string[];
  recipientNames: string[];
  subject: string;
  itemsIncluded: {
    itemId: string;
    itemName: string;
    currentStock: number;
    minThreshold: number;
    unit: string;
    recommendedOrderQty: number;
  }[];
  urgency: 'high' | 'normal';
  customMessage?: string;
}

export interface RequisitionRequest {
  id: string;
  requestNumber: string;
  requestedBy: string;
  department: string;
  recipientEmail: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unit: string;
  priority: 'normal' | 'urgent' | 'start_of_term';
  purpose: string;
  neededByDate: string;
  status: 'pending' | 'approved_and_issued' | 'declined';
  requestedAt: string;
  processedAt?: string;
  adminComment?: string;
  hodApproved?: boolean;
  bursarApproved?: boolean;
}

export interface DepartmentBudget {
  id: string;
  department: string;
  term: string;
  allocatedBudget: number;
  spentAmount: number; // calculated from distributions & requisitions
  headOfDepartment: string;
  notes?: string;
  lastUpdated: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  categoriesSupplied: ItemCategory[];
  paymentTerms: string;
  leadTimeDays: number;
  active: boolean;
  rating: number;
  notes?: string;
}

export interface POLineItem {
  itemId: string;
  itemName: string;
  category: ItemCategory;
  quantityOrdered: number;
  quantityReceived: number;
  unit: string;
  unitCost: number;
  totalCost: number;
}

export type POStatus = 'draft' | 'ordered' | 'partially_received' | 'received' | 'cancelled';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  supplierEmail: string;
  status: POStatus;
  items: POLineItem[];
  subtotal: number;
  shippingAndTax: number;
  totalCost: number;
  createdAt: string;
  orderedAt?: string;
  expectedDeliveryDate?: string;
  receivedAt?: string;
  preparedBy: string;
  approvedBy?: string;
  term: string;
  notes?: string;
}

export type UserRole = 'storekeeper' | 'teacher' | 'bursar' | 'hod';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  department: string;
  avatarInitials: string;
}
