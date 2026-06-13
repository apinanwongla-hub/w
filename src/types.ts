export interface RevenueItem {
  id: string;
  date: string; // YYYY-MM-DD or DD/MM/YYYY style
  customer: string;
  product: string;
  amount: number;
}

export interface ExpenseItem {
  id: string;
  date: string;
  category: 'ค่าน้าไฟ' | 'ค่าน้ามันรถ' | 'ค่าวัตถุดิบ' | 'ค่าแรงพนักงาน' | 'ค่าซ่อมบำรุง' | 'อื่นๆ' | string;
  details: string;
  amount: number;
}

export interface StockItem {
  id: string;
  name: string;
  remaining: number;
  min: number;
  unit: string;
  status: 'ปกติ' | 'ใกล้หมด';
}

export interface DebtorItem {
  id: string;
  name: string;
  phone?: string;
  totalDebt: number;
  remainingDebt: number;
  lastUpdated: string;
  history?: {
    date: string;
    type: 'เพิ่มหนี้' | 'ชำระหนี้';
    amount: number;
    notes?: string;
  }[];
}

export interface SpareCashTransaction {
  id: string;
  date: string;
  type: 'เติมเงิน' | 'จ่ายออก';
  amount: number;
  details: string;
  category?: string;
  refExpenseId?: string;
}

export interface AppSettings {
  factoryName: string;
  version: string;
  logoText: string;
  logoSubtext: string;
  address: string;
  phone: string;
  adminName: string;
  adminRole: string;
}
