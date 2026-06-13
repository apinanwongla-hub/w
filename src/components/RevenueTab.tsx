import React, { useState } from 'react';
import { RevenueItem } from '../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  TrendingUp, 
  Calendar, 
  X,
  FileSpreadsheet,
  AlertCircle
} from 'lucide-react';

interface RevenueTabProps {
  revenues: RevenueItem[];
  simulatedDate: string;
  onAddRevenue: (item: Omit<RevenueItem, 'id'>) => void;
  onUpdateRevenue: (id: string, updated: Omit<RevenueItem, 'id'>) => void;
  onDeleteRevenue: (id: string) => void;
}

export default function RevenueTab({
  revenues,
  simulatedDate,
  onAddRevenue,
  onUpdateRevenue,
  onDeleteRevenue,
}: RevenueTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RevenueItem | null>(null);

  // Form States
  const [customer, setCustomer] = useState('');
  const [product, setProduct] = useState('น้ำถัง 18.9 ลิตร');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(simulatedDate);

  // Search and filter (exclude historical data so user focuses on June 2026/Simulated Day)
  const currentMonthRevenues = revenues.filter(r => !r.id.startsWith('rev-h'));
  const filteredRevenues = currentMonthRevenues.filter(r => 
    r.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.product.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalSum = filteredRevenues.reduce((acc, curr) => acc + curr.amount, 0);

  const productOptions = [
    'น้ำถัง 18.9 ลิตร',
    'น้ำขวด 600 ml',
    'น้ำขวด 1500 ml',
    'น้ำแก้ว 220 ml',
    'ถังเปล่า',
    'บริการล้างถัง',
    'เปิดนับเงินในตู้กด'
  ];

  const handleOpenAdd = () => {
    setEditingItem(null);
    setCustomer('');
    setProduct('น้ำถัง 18.9 ลิตร');
    setAmount('');
    setDate(simulatedDate);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: RevenueItem) => {
    setEditingItem(item);
    setCustomer(item.customer);
    setProduct(item.product);
    setAmount(item.amount.toString());
    setDate(item.date);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.trim() || !amount) return;

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    const itemData = {
      customer: customer.trim(),
      product,
      amount: parsedAmount,
      date: date || simulatedDate
    };

    if (editingItem) {
      onUpdateRevenue(editingItem.id, itemData);
    } else {
      onAddRevenue(itemData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Banner Summary metrics */}
      <div className="bg-gradient-to-r from-emerald-600 to-[#124d27] p-6 rounded-xl text-white shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <p className="text-emerald-100 text-xs font-semibold uppercase tracking-wider">ภาพรวมบัญชีรายรับ</p>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp size={24} className="text-emerald-300" /> บันทึกและจัดเก็บยอดขายน้ำดื่ม
          </h2>
          <p className="text-emerald-50 text-xs">จัดการรายการขายสดและเค้าร่างการรับเงินจากตัวแทนจัดส่งและลูกค้ารายย่อย</p>
        </div>
        <div className="bg-white/10 p-4 rounded-lg backdrop-blur-xs flex items-center gap-6 self-stretch md:self-auto justify-around">
          <div>
            <p className="text-[10px] text-emerald-200">รายรับรวมในตาราง</p>
            <p className="text-xl font-black text-white">
              {totalSum.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-xs font-medium text-emerald-100">บาท</span>
            </p>
          </div>
          <div className="border-l border-white/20 pl-6">
            <p className="text-[10px] text-emerald-200">รายการรับเงิน</p>
            <p className="text-xl font-black text-white">{filteredRevenues.length} <span className="text-xs font-medium text-emerald-100">รายการ</span></p>
          </div>
        </div>
      </div>

      {/* Control Area */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
          <input 
            type="text" 
            placeholder="ค้นหาชื่อลูกค้า, รายละเอียดสินค้า..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#2e7d32] focus:ring-2 focus:ring-[#e8f5e9]"
          />
        </div>
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-gray-600 hover:bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={16} /> พิมพ์รายงาน
          </button>
          <button 
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-[#2e7d32] hover:bg-[#205d24] text-white rounded-lg text-sm font-bold flex items-center gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Plus size={16} /> เพิ่มรายการบิลรายรับ
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-150 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-sm font-bold text-gray-800">รายการเดินบัญชีรายรับ</h3>
          <span className="text-[11px] text-gray-400">อ้างอิงตามโรงงานน้ำดื่มรุ่งเรือง</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100">
              <tr>
                <th className="py-3 px-6 font-medium">วันที่</th>
                <th className="py-3 px-6 font-medium">ชื่อลูกค้า / ร้านค้า</th>
                <th className="py-3 px-6 font-medium">รายการสินค้าหลัก</th>
                <th className="py-3 px-6 font-medium text-right">ยอดรับสุทธิ (บาท)</th>
                <th className="py-3 px-6 font-medium text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {filteredRevenues.length > 0 ? (
                filteredRevenues.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5 px-6 whitespace-nowrap text-xs text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-gray-400" /> {r.date}
                      </div>
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-gray-800 whitespace-nowrap">{r.customer}</td>
                    <td className="py-3.5 px-6 text-gray-600">
                      <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[11px] font-medium">
                        {r.product}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right font-black text-green-700 font-mono whitespace-nowrap">
                      +{r.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-center whitespace-nowrap">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleOpenEdit(r)}
                          className="p-1 hover:bg-gray-100 text-gray-500 hover:text-blue-600 rounded transition-colors"
                          title="แก้ไขรายการ"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button 
                          onClick={() => onDeleteRevenue(r.id)}
                          className="p-1 hover:bg-red-50 text-gray-500 hover:text-red-500 rounded transition-colors"
                          title="ลบรายการ"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle size={24} className="text-gray-300" />
                      <p>ไม่พบรายการที่ตรงกับคำค้นหาของคุณ</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Total Summary Footer */}
        <div className="bg-emerald-50/40 p-4 border-t border-emerald-100 flex justify-between items-center text-[#2e7d32] font-black text-sm">
          <span>รวมยอดขายวันนี้ ({filteredRevenues.length} รายการ)</span>
          <span className="text-base">+{totalSum.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท</span>
        </div>
      </div>

      {/* Custom Clean Dialog modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-emerald-600 to-[#1e582e] p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm">
                {editingItem ? 'แก้ไขบันทึกบิลรายรับ' : 'เพิ่มบันทึกบิลรายรับใหม่'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="hover:bg-white/10 p-1 rounded-full transition-colors focus:outline-none"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">ชื่อลูกค้า / ร้านค้าหลัก</label>
                <input 
                  type="text" 
                  required
                  placeholder="เช่น ร้านสะดวกซื้อป้าต้อย, บจก. พลังงาน" 
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">รายการน้ำดื่ม / งานบริการ</label>
                  <select 
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg bg-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    {productOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">วันที่บันทึกรายการ</label>
                  <input 
                    type="text" 
                    placeholder="DD/MM/YYYY" 
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">ยอดรับเงินสุทธิ (บาท)</label>
                <input 
                  type="number"
                  step="any"
                  required
                  placeholder="0.00" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 font-mono font-bold"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 hover:bg-gray-50 rounded-lg text-xs font-medium cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[#2e7d32] hover:bg-[#1a4a1f] text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกรายการบิล'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
