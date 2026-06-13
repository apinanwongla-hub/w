import { RevenueItem, ExpenseItem, StockItem, DebtorItem, AppSettings, SpareCashTransaction } from './types';

// Dynamically compute today's date in Thai DD/MM/YYYY format
const getTodayThaiDate = () => {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

export const CURRENT_SIMULATED_DATE = getTodayThaiDate();

// Production ready empty/clean structures
export const initialRevenues: RevenueItem[] = [];

export const initialExpenses: ExpenseItem[] = [];

// Keep essential pre-defined item structures but with 0 stock, allowing instant fast-edit adjustment
export const initialStock: StockItem[] = [
  { id: 'st-1', name: 'น้ำถัง 18.9 ลิตร (สำเร็จรูป)', remaining: 0, min: 50, unit: 'ถัง', status: 'ใกล้หมด' },
  { id: 'st-2', name: 'น้ำขวด 600 ml (แพ็ค 12)', remaining: 0, min: 100, unit: 'แพ็ค', status: 'ใกล้หมด' },
  { id: 'st-3', name: 'น้ำขวด 1500 ml (แพ็ค 6)', remaining: 0, min: 80, unit: 'แพ็ค', status: 'ใกล้หมด' },
  { id: 'st-4', name: 'ถังเปล่า', remaining: 0, min: 20, unit: 'ถัง', status: 'ใกล้หมด' },
  { id: 'st-5', name: 'ฝาขวด', remaining: 0, min: 500, unit: 'ชิ้น', status: 'ใกล้หมด' },
  { id: 'st-6', name: 'ฉลาก', remaining: 0, min: 200, unit: 'ชิ้น', status: 'ใกล้หมด' },
  { id: 'st-7', name: 'ขวดเปล่า 600 ml', remaining: 0, min: 800, unit: 'ขวด', status: 'ใกล้หมด' },
  { id: 'st-8', name: 'ขวดเปล่า 1500 ml', remaining: 0, min: 500, unit: 'ขวด', status: 'ใกล้หมด' }
];

export const initialDebtors: DebtorItem[] = [];

export const initialSettings: AppSettings = {
  factoryName: 'โรงน้ำดื่มรุ่งเรือง',
  version: '2.0',
  logoText: 'WATER FACTORY',
  logoSubtext: 'SYSTEM',
  address: 'เลขที่ 999 หมู่ 3 ต.ในเมือง อ.เมือง จ.พะเยา 56000',
  phone: '054-484-999',
  adminName: 'Admin',
  adminRole: 'ผู้ดูแลระบบ'
};

export const initialSpareCashTransactions: SpareCashTransaction[] = [];
