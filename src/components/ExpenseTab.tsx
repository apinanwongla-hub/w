import React, { useState } from 'react';
import { ExpenseItem } from '../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  TrendingDown, 
  Calendar, 
  X,
  FileSpreadsheet,
  AlertCircle,
  Filter
} from 'lucide-react';

interface ExpenseTabProps {
  expenses: ExpenseItem[];
  simulatedDate: string;
  onAddExpense: (item: Omit<ExpenseItem, 'id'>) => void;
  onUpdateExpense: (id: string, updated: Omit<ExpenseItem, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

export default function ExpenseTab({
  expenses,
  simulatedDate,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}: ExpenseTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ทั้งหมด');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExpenseItem | null>(null);

  // Form States
  const [category, setCategory] = useState('ค่าน้ำไฟ');
  const [details, setDetails] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(simulatedDate);

  // Constants
  const categoryOptions = [
    'ค่าน้ำไฟ',
    'ค่าน้ำมันรถ',
    'ค่าวัตถุดิบ',
    'ค่าแรงพนักงาน',
    'ค่าซ่อมบำรุง',
    'อื่นๆ'
  ];

  // Exclude historical elements for primary tables
  const currentMonthExpenses = expenses.filter(e => !e.id.startsWith('exp-h'));
  
  // Apply Search and Category Filters
  const filteredExpenses = currentMonthExpenses.filter(e => {
    const matchesSearch = e.details.toLowerCase().includes(searchTerm.toLowerCase()) || e.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'ทั้งหมด' || e.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalSum = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setCategory('ค่าน้ำไฟ');
    setDetails('');
    setAmount('');
    setDate(simulatedDate);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ExpenseItem) => {
    setEditingItem(item);
    setCategory(item.category);
    setDetails(item.details);
    setAmount(item.amount.toString());
    setDate(item.date);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim() || !amount) return;

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    const itemData = {
      category,
      details: details.trim(),
      amount: parsedAmount,
      date: date || simulatedDate
    };

    if (editingItem) {
      onUpdateExpense(editingItem.id, itemData);
    } else {
      onAddExpense(itemData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Banner Summary metrics */}
      <div className="bg-gradient-to-r from-red-650 to-[#5d1912] p-6 rounded-xl text-white shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <p className="text-red-100 text-xs font-semibold uppercase tracking-wider">ภาพรวมบัญชีรายจ่าย</p>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <TrendingDown size={24} className="text-red-300" /> ควบคุมและติดตามค่าใช้จ่ายฝ่ายผลิต
          </h2>
          <p className="text-red-50 text-xs">อนุมัติและปรับปรุงรายการค่าเบ็ดเตล็ด ค่าน้ำค่าไฟ ค่าน้ำมันเชื้อเพลิง และค่าจ้างแรงงาน</p>
        </div>
        <div className="bg-white/10 p-4 rounded-lg backdrop-blur-xs flex items-center gap-6 self-stretch md:self-auto justify-around">
          <div>
            <p className="text-[10px] text-red-200">รายจ่ายรวมในตาราง</p>
            <p className="text-xl font-black text-white">
              {totalSum.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-xs font-medium text-red-100">บาท</span>
            </p>
          </div>
          <div className="border-l border-white/20 pl-6">
            <p className="text-[10px] text-red-200">รายการค่าใช้จ่าย</p>
            <p className="text-xl font-black text-white">{filteredExpenses.length} <span className="text-xs font-medium text-red-100">รายการ</span></p>
          </div>
        </div>
      </div>

      {/* Control Area */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
        <div className="flex flex-col md:flex-row gap-2 flex-1">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input 
              type="text" 
              placeholder="ค้นหารายละเอียดค่าใช้จ่าย..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-50"
            />
          </div>
          
          {/* Category Selector Filter */}
          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-red-500 font-medium text-gray-700 min-w-[150px] appearance-none"
            >
              <option value="ทั้งหมด">หมวดหมู่ทั้งหมด</option>
              {categoryOptions.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 self-stretch md:self-auto">
          <button 
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-gray-650 hover:bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={16} /> พิมพ์รายงาน
          </button>
          <button 
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-[#d84315] hover:bg-[#b0300c] text-white rounded-lg text-sm font-bold flex items-center gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Plus size={16} /> บันทึกเบิกจ่ายใหม่ (เงินสดย่อย)
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-150 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-sm font-bold text-gray-800">บัญชีรายจายและค่าน้ำมันส่งน้ำ</h3>
          <span className="text-[11px] text-gray-400">อ้างอิงตามช่วงเวลาทำการ</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100">
              <tr>
                <th className="py-3 px-6 font-medium">วันที่บันทึก</th>
                <th className="py-3 px-6 font-medium">หมวดหมู่หลัก</th>
                <th className="py-3 px-6 font-medium">รายละเอียดเพิ่มเติม</th>
                <th className="py-3 px-6 font-medium text-right">ยอดเงินเบิกออก (บาท)</th>
                <th className="py-3 px-6 font-medium text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map(e => (
                  <tr key={e.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5 px-6 whitespace-nowrap text-xs text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-gray-400" /> {e.date}
                      </div>
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-gray-800 whitespace-nowrap">
                      <span className="bg-red-50 text-[#d84315] px-2 py-0.5 rounded text-[11px] font-semibold">
                        {e.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-gray-600 max-w-xs truncate">{e.details}</td>
                    <td className="py-3.5 px-6 text-right font-black text-red-650 font-mono whitespace-nowrap">
                      -{e.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-center whitespace-nowrap">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleOpenEdit(e)}
                          className="p-1 hover:bg-gray-100 text-gray-500 hover:text-blue-600 rounded transition-colors"
                          title="แก้ไขรายการ"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button 
                          onClick={() => onDeleteExpense(e.id)}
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
                      <p>ไม่พบรายการที่ตรงกับหมวดหมู่หรือคำค้นหา</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Total Summary Footer */}
        <div className="bg-red-50/40 p-4 border-t border-red-100 flex justify-between items-center text-red-600 font-black text-sm">
          <span>รวมยอดค่าใช้จ่ายสำหรับเงื่อนไขนี้ ({filteredExpenses.length} รายการ)</span>
          <span className="text-base">-{totalSum.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท</span>
        </div>
      </div>

      {/* Custom Clean Dialog modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-red-650 to-[#4e16ff]/0 p-4 text-white flex justify-between items-center" style={{ backgroundImage: 'linear-gradient(to right, #d84315, #8c260b)' }}>
              <h3 className="font-bold text-sm">
                {editingItem ? 'แก้ไขบันทึกรายจ่าย (เงินสดย่อย)' : 'บันทึกบิลรายจ่ายใหม่'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="hover:bg-white/10 p-1 rounded-full transition-colors focus:outline-none"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">หมวดหมู่ค่าใช้จ่าย</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg bg-white text-sm focus:outline-none focus:border-red-500"
                  >
                    {categoryOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">วันที่ทำรายการ</label>
                  <input 
                    type="text" 
                    placeholder="DD/MM/YYYY" 
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">รายละเอียดรายจ่าย (จัดส่ง/จัดซ่อม/บิลค่าไฟ)</label>
                <input 
                  type="text" 
                  required
                  placeholder="เช่น ค่าเติมน้ำมันรถกระบะบิล 3, ซื้อหัวเทียนเครื่องยนต์" 
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 font-mono">จำนวนเงินเบิกจ่าย (บาท)</label>
                <input 
                  type="number"
                  step="any"
                  required
                  placeholder="0.00" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-red-500 font-mono font-bold"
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
                  className="px-4 py-2 bg-[#d84315] hover:bg-[#b5340d] text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'ยืนยันทำเบิกเงิน'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
