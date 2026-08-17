import {
  StationeryItem,
  StaffMember,
  DistributionRecord,
  StockLog,
  LowStockAlert,
  RequisitionRequest,
  Supplier,
  DepartmentBudget,
  PurchaseOrder,
  CurrentUser
} from '../types';

export const INITIAL_STAFF_MEMBERS: StaffMember[] = [
  {
    id: 'staff-1',
    name: 'Mrs. Eleanor Vance',
    email: 'e.vance@oakridge-academy.edu',
    role: 'Head of Department',
    department: 'Mathematics',
    roomNumber: 'Room 204'
  },
  {
    id: 'staff-2',
    name: 'Dr. Marcus Brody',
    email: 'm.brody@oakridge-academy.edu',
    role: 'Teacher',
    department: 'Science & Labs',
    roomNumber: 'Lab 3'
  },
  {
    id: 'staff-3',
    name: 'Ms. Sarah Lin',
    email: 's.lin@oakridge-academy.edu',
    role: 'Teacher',
    department: 'Arts & Music',
    roomNumber: 'Studio B'
  },
  {
    id: 'staff-4',
    name: 'Mr. David Morales',
    email: 'd.morales@oakridge-academy.edu',
    role: 'Teacher',
    department: 'Primary & Early Years',
    roomNumber: 'Grade 3A'
  },
  {
    id: 'staff-5',
    name: 'Mrs. Patricia Higgins',
    email: 'p.higgins@oakridge-academy.edu',
    role: 'Head of Department',
    department: 'English & Humanities',
    roomNumber: 'Room 112'
  },
  {
    id: 'staff-6',
    name: 'Mr. James Fletcher',
    email: 'j.fletcher@oakridge-academy.edu',
    role: 'Lab Technician',
    department: 'Science & Labs',
    roomNumber: 'Prep Room 1'
  },
  {
    id: 'staff-7',
    name: 'Ms. Clara Thorne',
    email: 'bursar@oakridge-academy.edu',
    role: 'Bursar',
    department: 'Administration',
    roomNumber: 'Admin Office 10'
  },
  {
    id: 'staff-8',
    name: 'Coach Thomas Reyes',
    email: 't.reyes@oakridge-academy.edu',
    role: 'Teacher',
    department: 'Physical Ed',
    roomNumber: 'Gym Office'
  },
  {
    id: 'staff-9',
    name: 'Mrs. Rachel Green',
    email: 'r.green@oakridge-academy.edu',
    role: 'Teaching Assistant',
    department: 'Special Needs',
    roomNumber: 'Resource Room 5'
  }
];

export const INITIAL_STATIONERY_ITEMS: StationeryItem[] = [
  {
    id: 'item-1',
    sku: 'STN-PPR-001',
    name: 'A4 White Printing Paper (80gsm)',
    category: 'Paper & Books',
    description: 'High-grade multi-purpose photocopy and printing paper. 500 sheets per ream.',
    currentStock: 18,
    minThreshold: 25, // Low stock!
    targetStock: 80,
    unit: 'reams',
    location: 'Main Store Room - Bay A1',
    unitCost: 4.50,
    supplier: 'Metro Academic Supplies Ltd.',
    supplierEmail: 'orders@metroacademic.com',
    lastRestockedAt: '2026-07-28',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-2',
    sku: 'STN-WRT-002',
    name: 'Dry Erase Whiteboard Markers (Assorted 4-Pack)',
    category: 'Writing & Correction',
    description: 'Chisel tip, low-odor ink in Black, Blue, Red, and Green.',
    currentStock: 6,
    minThreshold: 15, // Critical low!
    targetStock: 50,
    unit: 'packs',
    location: 'Supply Cabinet B - Shelf 2',
    unitCost: 3.20,
    supplier: 'Apex Stationery Wholesale',
    supplierEmail: 'support@apexstationery.com',
    lastRestockedAt: '2026-07-15',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-3',
    sku: 'STN-ART-003',
    name: 'Assorted Colored Construction Paper (500 Sheets)',
    category: 'Art & Craft',
    description: 'Heavyweight construction paper for classroom projects and art displays.',
    currentStock: 3,
    minThreshold: 8, // Low stock!
    targetStock: 25,
    unit: 'packs',
    location: 'Art Department Closet - Bay C',
    unitCost: 12.80,
    supplier: 'Creative Minds Educational',
    supplierEmail: 'sales@creativemindsedu.com',
    lastRestockedAt: '2026-06-20',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-4',
    sku: 'STN-WRT-004',
    name: 'HB Graphite Pencils (Box of 100)',
    category: 'Writing & Correction',
    description: 'Standard hexagonal wooden pencils pre-sharpened with eraser tips.',
    currentStock: 22,
    minThreshold: 10,
    targetStock: 40,
    unit: 'boxes',
    location: 'Main Store Room - Bay A3',
    unitCost: 8.50,
    supplier: 'Apex Stationery Wholesale',
    supplierEmail: 'support@apexstationery.com',
    lastRestockedAt: '2026-08-05',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-5',
    sku: 'STN-MTH-005',
    name: 'Classroom Geometry & Compass Set (30 Pcs)',
    category: 'Math & Science',
    description: 'Includes 180° protractors, 30cm rulers, set squares, and safety compasses.',
    currentStock: 2,
    minThreshold: 6, // Low stock!
    targetStock: 15,
    unit: 'sets',
    location: 'Math Resource Storage - Cabinet 1',
    unitCost: 24.00,
    supplier: 'Scientific & Math Tools Co.',
    supplierEmail: 'info@scimathtools.com',
    lastRestockedAt: '2026-05-14',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-6',
    sku: 'STN-CLS-006',
    name: 'Disappearing Purple Glue Sticks (Box of 30)',
    category: 'Classroom Supplies',
    description: 'Non-toxic, washable all-purpose glue sticks for elementary and middle school.',
    currentStock: 0,
    minThreshold: 10, // OUT OF STOCK
    targetStock: 35,
    unit: 'boxes',
    location: 'Supply Cabinet B - Shelf 1',
    unitCost: 14.50,
    supplier: 'Metro Academic Supplies Ltd.',
    supplierEmail: 'orders@metroacademic.com',
    lastRestockedAt: '2026-06-10',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-7',
    sku: 'STN-PPR-007',
    name: 'A4 Lined Exercise Notebooks (80 Pages, Pack of 20)',
    category: 'Paper & Books',
    description: 'Staple-bound ruled exercise books with margin for student assignments.',
    currentStock: 45,
    minThreshold: 20,
    targetStock: 70,
    unit: 'packs',
    location: 'Main Store Room - Bay A2',
    unitCost: 11.20,
    supplier: 'Metro Academic Supplies Ltd.',
    supplierEmail: 'orders@metroacademic.com',
    lastRestockedAt: '2026-08-01',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-8',
    sku: 'STN-OFF-008',
    name: 'Heavy Duty Desktop Stapler & 5000 Staples',
    category: 'Office & Admin',
    description: 'All-metal mechanism desktop stapler with box of 26/6 standard staples.',
    currentStock: 14,
    minThreshold: 5,
    targetStock: 20,
    unit: 'sets',
    location: 'Admin Depot - Cabinet 4',
    unitCost: 7.90,
    supplier: 'Apex Stationery Wholesale',
    supplierEmail: 'support@apexstationery.com',
    lastRestockedAt: '2026-07-22',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-9',
    sku: 'STN-ART-009',
    name: 'Classroom Watercolor Paint Discs (Set of 12 Colors)',
    category: 'Art & Craft',
    description: 'Washable watercolor cakes with included synthetic bristles paintbrush.',
    currentStock: 28,
    minThreshold: 12,
    targetStock: 45,
    unit: 'sets',
    location: 'Art Department Closet - Bay B',
    unitCost: 4.10,
    supplier: 'Creative Minds Educational',
    supplierEmail: 'sales@creativemindsedu.com',
    lastRestockedAt: '2026-08-08',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-10',
    sku: 'STN-CLS-010',
    name: 'Student Safety Scissors 5-inch (Pack of 12)',
    category: 'Classroom Supplies',
    description: 'Blunt-tip stainless steel blades with ambidextrous soft-grip handles.',
    currentStock: 16,
    minThreshold: 8,
    targetStock: 30,
    unit: 'packs',
    location: 'Supply Cabinet C - Shelf 3',
    unitCost: 9.60,
    supplier: 'Creative Minds Educational',
    supplierEmail: 'sales@creativemindsedu.com',
    lastRestockedAt: '2026-07-19',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-11',
    sku: 'STN-WRT-011',
    name: 'Chisel Tip Highlighter Set (6 Vibrant Colors)',
    category: 'Writing & Correction',
    description: 'Quick-drying, smear-proof fluorescent highlighters for grading & study notes.',
    currentStock: 32,
    minThreshold: 15,
    targetStock: 60,
    unit: 'packs',
    location: 'Supply Cabinet B - Shelf 3',
    unitCost: 3.80,
    supplier: 'Apex Stationery Wholesale',
    supplierEmail: 'support@apexstationery.com',
    lastRestockedAt: '2026-08-04',
    createdAt: '2026-01-10'
  },
  {
    id: 'item-12',
    sku: 'STN-OFF-012',
    name: 'Thermal Laminating Pouches A4 (Pack of 100)',
    category: 'Office & Admin',
    description: 'Gloss finish 150-micron protective film for classroom visual aids and certificates.',
    currentStock: 5,
    minThreshold: 10, // Low stock!
    targetStock: 25,
    unit: 'packs',
    location: 'Admin Depot - Cabinet 2',
    unitCost: 15.40,
    supplier: 'Metro Academic Supplies Ltd.',
    supplierEmail: 'orders@metroacademic.com',
    lastRestockedAt: '2026-07-02',
    createdAt: '2026-01-10'
  }
];

export const INITIAL_DISTRIBUTION_RECORDS: DistributionRecord[] = [
  {
    id: 'dist-101',
    itemId: 'item-1',
    itemName: 'A4 White Printing Paper (80gsm)',
    itemCategory: 'Paper & Books',
    quantityIssued: 4,
    unit: 'reams',
    recipientId: 'staff-1',
    recipientName: 'Mrs. Eleanor Vance',
    recipientRole: 'Head of Department',
    department: 'Mathematics',
    classroomOrPurpose: 'Mid-term Assessment Examination Papers',
    issuedAt: '2026-08-14T09:30:00Z',
    issuedBy: 'Storekeeper Davis',
    term: 'Term 2 - 2026',
    notes: 'Approved by academic office for math test booklets'
  },
  {
    id: 'dist-102',
    itemId: 'item-2',
    itemName: 'Dry Erase Whiteboard Markers (Assorted 4-Pack)',
    itemCategory: 'Writing & Correction',
    quantityIssued: 3,
    unit: 'packs',
    recipientId: 'staff-2',
    recipientName: 'Dr. Marcus Brody',
    recipientRole: 'Teacher',
    department: 'Science & Labs',
    classroomOrPurpose: 'Chemistry Lab 3 Instruction Board',
    issuedAt: '2026-08-13T14:15:00Z',
    issuedBy: 'Storekeeper Davis',
    term: 'Term 2 - 2026'
  },
  {
    id: 'dist-103',
    itemId: 'item-6',
    itemName: 'Disappearing Purple Glue Sticks (Box of 30)',
    itemCategory: 'Classroom Supplies',
    quantityIssued: 2,
    unit: 'boxes',
    recipientId: 'staff-4',
    recipientName: 'Mr. David Morales',
    recipientRole: 'Teacher',
    department: 'Primary & Early Years',
    classroomOrPurpose: 'Grade 3 Science Collage Project',
    issuedAt: '2026-08-12T11:00:00Z',
    issuedBy: 'Storekeeper Davis',
    term: 'Term 2 - 2026'
  },
  {
    id: 'dist-104',
    itemId: 'item-3',
    itemName: 'Assorted Colored Construction Paper (500 Sheets)',
    itemCategory: 'Art & Craft',
    quantityIssued: 3,
    unit: 'packs',
    recipientId: 'staff-3',
    recipientName: 'Ms. Sarah Lin',
    recipientRole: 'Teacher',
    department: 'Arts & Music',
    classroomOrPurpose: 'Annual School Art Exhibition Prep',
    issuedAt: '2026-08-10T16:20:00Z',
    issuedBy: 'Storekeeper Davis',
    term: 'Term 2 - 2026'
  },
  {
    id: 'dist-105',
    itemId: 'item-12',
    itemName: 'Thermal Laminating Pouches A4 (Pack of 100)',
    itemCategory: 'Office & Admin',
    quantityIssued: 2,
    unit: 'packs',
    recipientId: 'staff-7',
    recipientName: 'Ms. Clara Thorne',
    recipientRole: 'Bursar',
    department: 'Administration',
    classroomOrPurpose: 'Term Merit Badges and Hallway Safety Notices',
    issuedAt: '2026-08-08T10:45:00Z',
    issuedBy: 'Storekeeper Davis',
    term: 'Term 2 - 2026'
  }
];

export const INITIAL_STOCK_LOGS: StockLog[] = [
  {
    id: 'log-1',
    itemId: 'item-1',
    itemName: 'A4 White Printing Paper (80gsm)',
    changeType: 'distribution',
    quantityChanged: -4,
    previousStock: 22,
    newStock: 18,
    date: '2026-08-14T09:30:00Z',
    performedBy: 'Storekeeper Davis',
    note: 'Issued to Mrs. Eleanor Vance (Mathematics)'
  },
  {
    id: 'log-2',
    itemId: 'item-2',
    itemName: 'Dry Erase Whiteboard Markers (Assorted 4-Pack)',
    changeType: 'distribution',
    quantityChanged: -3,
    previousStock: 9,
    newStock: 6,
    date: '2026-08-13T14:15:00Z',
    performedBy: 'Storekeeper Davis',
    note: 'Issued to Dr. Marcus Brody (Science & Labs)'
  },
  {
    id: 'log-3',
    itemId: 'item-6',
    itemName: 'Disappearing Purple Glue Sticks (Box of 30)',
    changeType: 'distribution',
    quantityChanged: -2,
    previousStock: 2,
    newStock: 0,
    date: '2026-08-12T11:00:00Z',
    performedBy: 'Storekeeper Davis',
    note: 'Issued to Mr. David Morales (Primary & Early Years) - Depleted stock'
  },
  {
    id: 'log-4',
    itemId: 'item-4',
    itemName: 'HB Graphite Pencils (Box of 100)',
    changeType: 'intake',
    quantityChanged: 15,
    previousStock: 7,
    newStock: 22,
    date: '2026-08-05T10:00:00Z',
    performedBy: 'Storekeeper Davis',
    note: 'Restock shipment received from Apex Stationery Wholesale (PO-8821)'
  }
];

export const INITIAL_REQUISITIONS: RequisitionRequest[] = [
  {
    id: 'req-201',
    requestNumber: 'REQ-2026-089',
    requestedBy: 'Dr. Marcus Brody',
    department: 'Science & Labs',
    recipientEmail: 'm.brody@oakridge-academy.edu',
    itemId: 'item-2',
    itemName: 'Dry Erase Whiteboard Markers (Assorted 4-Pack)',
    quantity: 4,
    unit: 'packs',
    priority: 'urgent',
    purpose: 'Senior Physics and Chemistry lesson walkthroughs; current markers dried out.',
    neededByDate: '2026-08-18',
    status: 'pending',
    requestedAt: '2026-08-15T08:20:00Z'
  },
  {
    id: 'req-202',
    requestNumber: 'REQ-2026-090',
    requestedBy: 'Mr. David Morales',
    department: 'Primary & Early Years',
    recipientEmail: 'd.morales@oakridge-academy.edu',
    itemId: 'item-6',
    itemName: 'Disappearing Purple Glue Sticks (Box of 30)',
    quantity: 3,
    unit: 'boxes',
    priority: 'urgent',
    purpose: 'Classroom craft activity scheduled for Thursday morning.',
    neededByDate: '2026-08-19',
    status: 'pending',
    requestedAt: '2026-08-15T11:45:00Z'
  },
  {
    id: 'req-203',
    requestNumber: 'REQ-2026-085',
    requestedBy: 'Mrs. Patricia Higgins',
    department: 'English & Humanities',
    recipientEmail: 'p.higgins@oakridge-academy.edu',
    itemId: 'item-11',
    itemName: 'Chisel Tip Highlighter Set (6 Vibrant Colors)',
    quantity: 5,
    unit: 'packs',
    priority: 'normal',
    purpose: 'Poetry annotation workshop for Grade 9 students.',
    neededByDate: '2026-08-22',
    status: 'approved_and_issued',
    requestedAt: '2026-08-11T13:00:00Z',
    processedAt: '2026-08-12T09:10:00Z',
    adminComment: 'Disbursed from central supply'
  }
];

export const SCHOOL_DEPARTMENTS = [
  'All Departments',
  'Mathematics',
  'Science & Labs',
  'English & Humanities',
  'Arts & Music',
  'Primary & Early Years',
  'Physical Ed',
  'Administration',
  'Special Needs'
] as const;

export const ITEM_CATEGORIES: { label: string; value: string; icon: string }[] = [
  { label: 'All Categories', value: 'All', icon: 'LayoutGrid' },
  { label: 'Paper & Books', value: 'Paper & Books', icon: 'BookOpen' },
  { label: 'Writing & Correction', value: 'Writing & Correction', icon: 'PenTool' },
  { label: 'Art & Craft', value: 'Art & Craft', icon: 'Palette' },
  { label: 'Math & Science', value: 'Math & Science', icon: 'Compass' },
  { label: 'Classroom Supplies', value: 'Classroom Supplies', icon: 'Sparkles' },
  { label: 'Office & Admin', value: 'Office & Admin', icon: 'Briefcase' }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'supp-1',
    name: 'Metro Academic Supplies Ltd.',
    contactPerson: 'Arthur Pendelton',
    email: 'orders@metroacademic.com',
    phone: '+1 (555) 342-8800',
    address: '144 Industrial Parkway, Suite 300, Metro City',
    categoriesSupplied: ['Paper & Books', 'Classroom Supplies', 'Office & Admin'],
    paymentTerms: 'Net 30 Days',
    leadTimeDays: 3,
    active: true,
    rating: 5,
    notes: 'Primary paper & notebook vendor with discounted bulk shipping for schools.'
  },
  {
    id: 'supp-2',
    name: 'Apex Stationery Wholesale',
    contactPerson: 'Claire Bennett',
    email: 'support@apexstationery.com',
    phone: '+1 (555) 789-2244',
    address: '88 Logistics Blvd, Distribution Center 4',
    categoriesSupplied: ['Writing & Correction', 'Office & Admin'],
    paymentTerms: 'Net 15 Days',
    leadTimeDays: 2,
    active: true,
    rating: 4,
    notes: 'Fast turnaround on dry-erase markers, pencils, and desk accessories.'
  },
  {
    id: 'supp-3',
    name: 'Creative Minds Educational',
    contactPerson: 'Julian Ross',
    email: 'sales@creativemindsedu.com',
    phone: '+1 (555) 601-9988',
    address: '22 Artisan Way, Studio District',
    categoriesSupplied: ['Art & Craft', 'Classroom Supplies'],
    paymentTerms: 'Net 30 Days',
    leadTimeDays: 4,
    active: true,
    rating: 5,
    notes: 'Specialist provider for student safety tools, paint sets, and construction paper.'
  },
  {
    id: 'supp-4',
    name: 'Scientific & Math Tools Co.',
    contactPerson: 'Dr. Evelyn Grant',
    email: 'info@scimathtools.com',
    phone: '+1 (555) 431-7711',
    address: '500 Tech Hub Blvd, Bldg 2',
    categoriesSupplied: ['Math & Science'],
    paymentTerms: 'Net 30 Days',
    leadTimeDays: 5,
    active: true,
    rating: 4,
    notes: 'Precision geometry sets, scientific calculators, lab paper, and measurement tools.'
  }
];

export const INITIAL_DEPARTMENT_BUDGETS: DepartmentBudget[] = [
  {
    id: 'bgt-1',
    department: 'Mathematics',
    term: 'Term 2 - 2026',
    allocatedBudget: 1200.00,
    spentAmount: 245.50,
    headOfDepartment: 'Mrs. Eleanor Vance',
    notes: 'Includes annual geometry sets & exam booklet print allocations.',
    lastUpdated: '2026-08-01'
  },
  {
    id: 'bgt-2',
    department: 'Science & Labs',
    term: 'Term 2 - 2026',
    allocatedBudget: 1800.00,
    spentAmount: 890.20,
    headOfDepartment: 'Dr. Marcus Brody',
    notes: 'Covers lab logbooks, specialized marker kits, and safety consumables.',
    lastUpdated: '2026-08-01'
  },
  {
    id: 'bgt-3',
    department: 'Arts & Music',
    term: 'Term 2 - 2026',
    allocatedBudget: 2200.00,
    spentAmount: 1450.80,
    headOfDepartment: 'Ms. Sarah Lin',
    notes: 'Annual art exhibition materials and watercolor palettes budget.',
    lastUpdated: '2026-08-01'
  },
  {
    id: 'bgt-4',
    department: 'Primary & Early Years',
    term: 'Term 2 - 2026',
    allocatedBudget: 1500.00,
    spentAmount: 720.00,
    headOfDepartment: 'Mr. David Morales',
    notes: 'High glue, construction paper, and safety scissors volume.',
    lastUpdated: '2026-08-01'
  },
  {
    id: 'bgt-5',
    department: 'English & Humanities',
    term: 'Term 2 - 2026',
    allocatedBudget: 1100.00,
    spentAmount: 380.40,
    headOfDepartment: 'Mrs. Patricia Higgins',
    notes: 'Highlighter packs, essay journals, and sticky notes.',
    lastUpdated: '2026-08-01'
  },
  {
    id: 'bgt-6',
    department: 'Physical Ed',
    term: 'Term 2 - 2026',
    allocatedBudget: 600.00,
    spentAmount: 115.00,
    headOfDepartment: 'Coach Thomas Reyes',
    notes: 'Clipboards, dry-erase scorecards, and whistles/markers.',
    lastUpdated: '2026-08-01'
  },
  {
    id: 'bgt-7',
    department: 'Administration',
    term: 'Term 2 - 2026',
    allocatedBudget: 2500.00,
    spentAmount: 1840.60,
    headOfDepartment: 'Ms. Clara Thorne (Bursar)',
    notes: 'Central photocopy reams, laminating pouches, letterheads, and toner.',
    lastUpdated: '2026-08-01'
  },
  {
    id: 'bgt-8',
    department: 'Special Needs',
    term: 'Term 2 - 2026',
    allocatedBudget: 900.00,
    spentAmount: 310.00,
    headOfDepartment: 'Mrs. Rachel Green',
    notes: 'Sensory supplies, ergonomic pencil grips, and colored overlays.',
    lastUpdated: '2026-08-01'
  }
];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'po-101',
    poNumber: 'PO-2026-041',
    supplierId: 'supp-2',
    supplierName: 'Apex Stationery Wholesale',
    supplierEmail: 'support@apexstationery.com',
    status: 'received',
    items: [
      {
        itemId: 'item-4',
        itemName: 'HB Graphite Pencils (Box of 100)',
        category: 'Writing & Correction',
        quantityOrdered: 15,
        quantityReceived: 15,
        unit: 'boxes',
        unitCost: 8.50,
        totalCost: 127.50
      },
      {
        itemId: 'item-11',
        itemName: 'Chisel Tip Highlighter Set (6 Vibrant Colors)',
        category: 'Writing & Correction',
        quantityOrdered: 20,
        quantityReceived: 20,
        unit: 'packs',
        unitCost: 3.80,
        totalCost: 76.00
      }
    ],
    subtotal: 203.50,
    shippingAndTax: 15.00,
    totalCost: 218.50,
    createdAt: '2026-08-01T10:00:00Z',
    orderedAt: '2026-08-02T09:00:00Z',
    expectedDeliveryDate: '2026-08-05',
    receivedAt: '2026-08-05T14:30:00Z',
    preparedBy: 'Storekeeper Davis',
    approvedBy: 'Ms. Clara Thorne (Bursar)',
    term: 'Term 2 - 2026',
    notes: 'Received in full. Stock automatically updated.'
  },
  {
    id: 'po-102',
    poNumber: 'PO-2026-042',
    supplierId: 'supp-1',
    supplierName: 'Metro Academic Supplies Ltd.',
    supplierEmail: 'orders@metroacademic.com',
    status: 'ordered',
    items: [
      {
        itemId: 'item-1',
        itemName: 'A4 White Printing Paper (80gsm)',
        category: 'Paper & Books',
        quantityOrdered: 50,
        quantityReceived: 0,
        unit: 'reams',
        unitCost: 4.50,
        totalCost: 225.00
      },
      {
        itemId: 'item-6',
        itemName: 'Disappearing Purple Glue Sticks (Box of 30)',
        category: 'Classroom Supplies',
        quantityOrdered: 30,
        quantityReceived: 0,
        unit: 'boxes',
        unitCost: 14.50,
        totalCost: 435.00
      }
    ],
    subtotal: 660.00,
    shippingAndTax: 25.00,
    totalCost: 685.00,
    createdAt: '2026-08-14T11:00:00Z',
    orderedAt: '2026-08-15T08:30:00Z',
    expectedDeliveryDate: '2026-08-19',
    preparedBy: 'Storekeeper Davis',
    approvedBy: 'Ms. Clara Thorne (Bursar)',
    term: 'Term 2 - 2026',
    notes: 'Urgent paper & glue replenishment dispatched to vendor.'
  },
  {
    id: 'po-103',
    poNumber: 'PO-2026-043',
    supplierId: 'supp-3',
    supplierName: 'Creative Minds Educational',
    supplierEmail: 'sales@creativemindsedu.com',
    status: 'draft',
    items: [
      {
        itemId: 'item-3',
        itemName: 'Assorted Colored Construction Paper (500 Sheets)',
        category: 'Art & Craft',
        quantityOrdered: 15,
        quantityReceived: 0,
        unit: 'packs',
        unitCost: 12.80,
        totalCost: 192.00
      },
      {
        itemId: 'item-10',
        itemName: 'Student Safety Scissors 5-inch (Pack of 12)',
        category: 'Classroom Supplies',
        quantityOrdered: 10,
        quantityReceived: 0,
        unit: 'packs',
        unitCost: 9.60,
        totalCost: 96.00
      }
    ],
    subtotal: 288.00,
    shippingAndTax: 20.00,
    totalCost: 308.00,
    createdAt: '2026-08-16T10:00:00Z',
    preparedBy: 'Storekeeper Davis',
    term: 'Term 2 - 2026',
    notes: 'Draft awaiting final Bursar sign-off before dispatch.'
  }
];

export const DEMO_USERS: CurrentUser[] = [
  {
    id: 'user-storekeeper',
    name: 'Davis Henderson',
    email: 'storekeeper@oakridge-academy.edu',
    role: 'storekeeper',
    roleTitle: 'Inventory & Store Officer',
    department: 'Central Store & Logistics',
    avatarInitials: 'DH'
  },
  {
    id: 'user-teacher',
    name: 'Dr. Marcus Brody',
    email: 'm.brody@oakridge-academy.edu',
    role: 'teacher',
    roleTitle: 'Senior Science Teacher',
    department: 'Science & Labs',
    avatarInitials: 'MB'
  },
  {
    id: 'user-bursar',
    name: 'Ms. Clara Thorne',
    email: 'bursar@oakridge-academy.edu',
    role: 'bursar',
    roleTitle: 'School Bursar & Finance Director',
    department: 'Administration',
    avatarInitials: 'CT'
  },
  {
    id: 'user-hod',
    name: 'Mrs. Eleanor Vance',
    email: 'e.vance@oakridge-academy.edu',
    role: 'hod',
    roleTitle: 'Head of Mathematics Department',
    department: 'Mathematics',
    avatarInitials: 'EV'
  }
];
