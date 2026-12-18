import { promises as fs } from "node:fs";
import path from "node:path";

export interface PayrollRecord {
  id: string;
  employeeName: string;
  roleTitle: string;
  contractType: "دائم" | "متعاقد" | "بالساعة";
  baseSalary: number;
  hoursWorked: number;
  hourlyRate: number;
  bonus: number;
  deductions: number;
  month: string;
  status: "مدفوع" | "معلق";
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  leaveType: "إجازة سنوية" | "إجازة مرضية" | "إذن غياب";
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: "قيد المراجعة" | "موافق عليها" | "مرفوضة";
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  phone: string;
  email: string;
  city: string;
  rating: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  itemSummary: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  orderDate: string;
  status: "مسودة" | "مؤكد" | "تم الاستلام";
}

export interface InvoiceItem {
  description: string;
  qty: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  clientName: string;
  clientType: "طالب" | "عميل FabLab" | "متجر";
  issuedAt: string;
  dueAt: string;
  items: InvoiceItem[];
  taxRate: number;
  discount: number;
  totalAmount: number;
  status: "مدفوعة" | "غير مدفوعة" | "متأخرة";
}

export interface FablabOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  service: "3dp" | "cnc" | "laser";
  material: string;
  infill: number;
  qty: number;
  dimensions: { x: number; y: number; z: number };
  fileName: string;
  estimatedPrice: number;
  createdAt: string;
  status: "قيد المراجعة" | "قيد التصنيع" | "جاهز للتسليم" | "مكتمل";
}

export interface ErpNotification {
  id: string;
  title: string;
  message: string;
  type: "warning" | "info" | "success" | "alert";
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface ErpSettings {
  centerName: string;
  academicYear: string;
  currency: string;
  taxRate: number;
  phone: string;
  email: string;
  address: string;
  autoDeductMaterials: boolean;
  enablePublicShop: boolean;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  role: string;
  action: string;
  module: string;
  details: string;
  timestamp: string;
}

export interface MachineTelemetry {
  id: string;
  name: string;
  type: "طابعة 3D" | "آلة CNC" | "قاصة ليزر";
  hoursSinceMaintenance: number;
  maintenanceIntervalHours: number;
  totalLifetimeHours: number;
  temperature: string;
  status: "يعمل" | "متاح" | "يحتاج صيانة";
  lastMaintenance: string;
}

export interface ErpDatabase {
  payroll: PayrollRecord[];
  leaves: LeaveRequest[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  invoices: Invoice[];
  fablabOrders: FablabOrder[];
  notifications: ErpNotification[];
  settings: ErpSettings;
  auditLogs: AuditLogEntry[];
  machines?: MachineTelemetry[];
}

const INITIAL_DB: ErpDatabase = {
  payroll: [
    {
      id: "PAY-2026-01",
      employeeName: "أ. لمين تواتي",
      roleTitle: "أستاذ الروبوتيك والذكاء الاصطناعي",
      contractType: "دائم",
      baseSalary: 65000,
      hoursWorked: 12,
      hourlyRate: 1200,
      bonus: 5000,
      deductions: 0,
      month: "يونيو 2026",
      status: "مدفوع",
    },
    {
      id: "PAY-2026-02",
      employeeName: "د. مريم بيلا",
      roleTitle: "مشرفة مختبر التصنيع FabLab",
      contractType: "دائم",
      baseSalary: 72000,
      hoursWorked: 8,
      hourlyRate: 1500,
      bonus: 0,
      deductions: 2000,
      month: "يونيو 2026",
      status: "مدفوع",
    },
    {
      id: "PAY-2026-03",
      employeeName: "م. جمال جاود",
      roleTitle: "أستاذ الإلكترونيات وإنترنت الأشياء",
      contractType: "متعاقد",
      baseSalary: 45000,
      hoursWorked: 20,
      hourlyRate: 1000,
      bonus: 3000,
      deductions: 0,
      month: "يونيو 2026",
      status: "معلق",
    },
  ],
  leaves: [
    {
      id: "LVE-001",
      employeeName: "أ. لمين تواتي",
      leaveType: "إجازة سنوية",
      startDate: "2026-07-05",
      endDate: "2026-07-12",
      days: 7,
      reason: "عطلة صيفية عائلية",
      status: "قيد المراجعة",
    },
    {
      id: "LVE-002",
      employeeName: "م. جمال جاود",
      leaveType: "إذن غياب",
      startDate: "2026-06-22",
      endDate: "2026-06-22",
      days: 1,
      reason: "مرافقة فريق في مسابقة جهوية",
      status: "موافق عليها",
    },
  ],
  suppliers: [
    {
      id: "SUP-01",
      name: "شركة النور للتجهيزات الإلكترونية",
      category: "قطع إلكترونية ومتحكمات",
      phone: "0550 12 34 56",
      email: "sales@alnour-elec.dz",
      city: "الجزائر العاصمة",
      rating: 4.8,
    },
    {
      id: "SUP-02",
      name: "DZ 3D Filaments",
      category: "خيوط الطباعة ثلاثية الأبعاد",
      phone: "0661 44 88 20",
      email: "orders@dz3d.dz",
      city: "وهران",
      rating: 4.6,
    },
    {
      id: "SUP-03",
      name: "مؤسسة الأفق للأكريليك والخشب",
      category: "مواد خام CNC والليزر",
      phone: "0770 91 22 10",
      email: "contact@alofoq-cnc.dz",
      city: "قسنطينة",
      rating: 4.5,
    },
  ],
  purchaseOrders: [
    {
      id: "PO-2026-001",
      supplierId: "SUP-02",
      supplierName: "DZ 3D Filaments",
      itemSummary: "خيوط PLA+ أسود وأزرق (1 كغ)",
      quantity: 20,
      unitPrice: 3200,
      totalAmount: 64000,
      orderDate: "2026-06-15",
      status: "تم الاستلام",
    },
    {
      id: "PO-2026-002",
      supplierId: "SUP-01",
      supplierName: "شركة النور للتجهيزات الإلكترونية",
      itemSummary: "حقائب Arduino Uno + حساسات",
      quantity: 15,
      unitPrice: 4500,
      totalAmount: 67500,
      orderDate: "2026-06-18",
      status: "مؤكد",
    },
  ],
  invoices: [
    {
      id: "INV-2026-101",
      clientName: "أمين بوعزيز",
      clientType: "طالب",
      issuedAt: "2026-06-01",
      dueAt: "2026-06-15",
      items: [
        { description: "رسوم دورة الروبوتيك المتقدمة - الفصل الصيفي", qty: 1, unitPrice: 15000 },
        { description: "حقيبة مكونات إلكترونية", qty: 1, unitPrice: 3500 },
      ],
      taxRate: 0,
      discount: 1000,
      totalAmount: 17500,
      status: "مدفوعة",
    },
    {
      id: "INV-2026-102",
      clientName: "شركة المدار الذكي",
      clientType: "عميل FabLab",
      issuedAt: "2026-06-16",
      dueAt: "2026-06-30",
      items: [
        { description: "طباعة ثلاثية الأبعاد 3D لهياكل حساسات (PLA)", qty: 10, unitPrice: 1800 },
        { description: "قص لوحات أكريليك بالليزر", qty: 5, unitPrice: 1200 },
      ],
      taxRate: 19,
      discount: 0,
      totalAmount: 28560,
      status: "غير مدفوعة",
    },
  ],
  fablabOrders: [
    {
      id: "FAB-2026-001",
      customerName: "ياسين بن علي",
      customerPhone: "0552 88 19 04",
      service: "3dp",
      material: "PLA Plastic",
      infill: 40,
      qty: 3,
      dimensions: { x: 120, y: 80, z: 45 },
      fileName: "robot_chassis_v2.stl",
      estimatedPrice: 5400,
      createdAt: "2026-06-17",
      status: "قيد التصنيع",
    },
    {
      id: "FAB-2026-002",
      customerName: "سارة مرابط",
      customerPhone: "0663 11 45 92",
      service: "laser",
      material: "Acrylic 3mm",
      infill: 100,
      qty: 5,
      dimensions: { x: 200, y: 150, z: 3 },
      fileName: "enclosure_panel.dxf",
      estimatedPrice: 3250,
      createdAt: "2026-06-18",
      status: "قيد المراجعة",
    },
  ],
  notifications: [
    {
      id: "NTF-01",
      title: "نقص في خيوط الطباعة 3D",
      message: "الكمية المتوفرة من PLA الأبيض أقل من الحد الأدنى (3 لفات فقط).",
      type: "warning",
      createdAt: "منذ 15 دقيقة",
      read: false,
      link: "/admin/inventory",
    },
    {
      id: "NTF-02",
      title: "طلب تصنيع FabLab جديد",
      message: "تم استلام طلب قص بالليزر جديد (FAB-2026-002) من سارة مرابط.",
      type: "info",
      createdAt: "منذ ساعة",
      read: false,
      link: "/admin/fablab-orders",
    },
    {
      id: "NTF-03",
      title: "راتب معلق للمراجعة",
      message: "راتب م. جمال جاود لشهر يونيو 2026 بانتظار الاعتماد.",
      type: "alert",
      createdAt: "منذ 3 ساعات",
      read: false,
      link: "/admin/hr",
    },
  ],
  settings: {
    centerName: "TechForge Robotics & FabLab",
    academicYear: "2025 - 2026",
    currency: "DZD",
    taxRate: 19,
    phone: "+213 550 00 11 22",
    email: "contact@techforge.dz",
    address: "الجزائر العاصمة - القطب التكنولوجي",
    autoDeductMaterials: true,
    enablePublicShop: true,
  },
  auditLogs: [
    {
      id: "AUD-001",
      actor: "مدير مركز TechForge",
      role: "admin",
      action: "اعتماد أمر شراء",
      module: "المشتريات والموردون",
      details: "تم تأكيد أمر الشراء PO-2026-002 بقيمة 67,500 دج",
      timestamp: "2026-06-18 10:15",
    },
    {
      id: "AUD-002",
      actor: "مدير مركز TechForge",
      role: "admin",
      action: "إصدار فاتورة",
      module: "الفوترة والمحاسبة",
      details: "إصدار الفاتورة INV-2026-102 لـ شركة المدار الذكي",
      timestamp: "2026-06-16 14:30",
    },
  ],
  machines: [
    {
      id: "MCH-3DP-01",
      name: "Bambu Lab X1 Carbon #1",
      type: "طابعة 3D",
      hoursSinceMaintenance: 145,
      maintenanceIntervalHours: 200,
      totalLifetimeHours: 890,
      temperature: "215°C / 60°C",
      status: "يعمل",
      lastMaintenance: "2026-05-10",
    },
    {
      id: "MCH-3DP-02",
      name: "Creality Ender-3 Pro #2",
      type: "طابعة 3D",
      hoursSinceMaintenance: 196,
      maintenanceIntervalHours: 200,
      totalLifetimeHours: 1420,
      temperature: "24°C / 24°C",
      status: "يحتاج صيانة",
      lastMaintenance: "2026-04-02",
    },
    {
      id: "MCH-CNC-01",
      name: "CNC 3018 Pro Router",
      type: "آلة CNC",
      hoursSinceMaintenance: 82,
      maintenanceIntervalHours: 150,
      totalLifetimeHours: 510,
      temperature: "38°C",
      status: "متاح",
      lastMaintenance: "2026-05-28",
    },
    {
      id: "MCH-LSR-01",
      name: "CO2 Laser Cutter 60W",
      type: "قاصة ليزر",
      hoursSinceMaintenance: 118,
      maintenanceIntervalHours: 120,
      totalLifetimeHours: 640,
      temperature: "21°C (تبريد مائي)",
      status: "يحتاج صيانة",
      lastMaintenance: "2026-04-18",
    },
  ],
};

const DB_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DB_DIR, "erp-db.json");

let memoryDb: ErpDatabase | null = null;

export async function readErpDb(): Promise<ErpDatabase> {
  if (memoryDb) return memoryDb;

  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as ErpDatabase;
    if (!parsed.machines) {
      parsed.machines = structuredClone(INITIAL_DB.machines);
    }
    memoryDb = parsed;
    return memoryDb;
  } catch {
    memoryDb = structuredClone(INITIAL_DB);
    try {
      await fs.mkdir(DB_DIR, { recursive: true });
      await fs.writeFile(DB_FILE, JSON.stringify(memoryDb, null, 2), "utf8");
    } catch {
      // Fallback to memory-only if filesystem is read-only
    }
    return memoryDb;
  }
}

export async function writeErpDb(nextDb: ErpDatabase): Promise<ErpDatabase> {
  memoryDb = nextDb;
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(nextDb, null, 2), "utf8");
  } catch {
    // Ignore disk write failure in read-only environments
  }
  return nextDb;
}

export async function appendAuditLog(
  entry: Omit<AuditLogEntry, "id" | "timestamp">
): Promise<void> {
  const db = await readErpDb();
  const now = new Date();
  const timestamp = `${now.toISOString().slice(0, 10)} ${now
    .toTimeString()
    .slice(0, 5)}`;

  db.auditLogs.unshift({
    id: `AUD-${Date.now().toString().slice(-5)}`,
    timestamp,
    ...entry,
  });

  if (db.auditLogs.length > 200) {
    db.auditLogs = db.auditLogs.slice(0, 200);
  }
  await writeErpDb(db);
}
