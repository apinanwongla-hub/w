import React, { useState } from 'react';
import { DebtorItem } from '../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Users, 
  DollarSign, 
  X,
  FileSpreadsheet,
  AlertCircle,
  Coins,
  History,
  Phone
} from 'lucide-react';

interface DebtorTabProps {
  debtors: DebtorItem[];
  simulatedDate: string;
  onAddDebtor: (item: Omit<DebtorItem, 'id' | 'lastUpdated'>) => void;
  onUpdateDebtor: (id: string, updated: Omit<DebtorItem, 'id' | 'lastUpdated'>) => void;
  onDeleteDebtor: (id: string) => void;
  onRepayDebt: (id: string, amount: number) => void;
}

export default function DebtorTab({
  debtors,
  simulatedDate,
  onAddDebtor,
  onUpdateDebtor,
  onDeleteDebtor,
  onRepayDebt,
}: DebtorTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DebtorItem | null>(null);

  // Repayment form popup states
  const [repayDebtorId, setRepayDebtorId] = useState<string | null>(null);
  const [repayAmt, setRepayAmt] = useState('');

  // Form States for Debtor register
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [totalDebt, setTotalDebt] = useState('');
  const [remainingDebt, setRemainingDebt] = useState('');

  const filteredDebtors = debtors.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (d.phone && d.phone.includes(searchTerm))
  );

  const totalOutstandingDebt = debtors.reduce((acc, curr) => acc + curr.remainingDebt, 0);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setPhone('');
    setTotalDebt('');
    setRemainingDebt('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: DebtorItem) => {
    setEditingItem(item);
    setName(item.name);
    setPhone(item.phone || '');
    setTotalDebt(item.totalDebt.toString());
    setRemainingDebt(item.remainingDebt.toString());
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !totalDebt || !remainingDebt) return;

    const parsedTotal = parseFloat(totalDebt);
    const parsedRemaining = parseFloat(remainingDebt);
    if (isNaN(parsedTotal) || isNaN(parsedRemaining)) return;

    const itemData = {
      name: name.trim(),
      phone: phone.trim() || undefined,
      totalDebt: parsedTotal,
      remainingDebt: parsedRemaining
    };

    if (editingItem) {
      onUpdateDebtor(editingItem.id, itemData);
    } else {
      onAddDebtor(itemData);
    }
    setIsModalOpen(false);
  };

  const handleRepaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayDebtorId || !repayAmt) return;

    const amt = parseFloat(repayAmt);
    if (isNaN(amt) || amt <= 0) return;

    onRepayDebt(repayDebtorId, amt);
    setRepayDebtorId(null);
    setRepayAmt('');
  };

  return (
    <div className="space-y-6">
      {/* Banner Summary metrics */}
      <div className="bg-gradient-to-r from-purple-700 to-[#3c1354] p-6 rounded-xl text-white shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <p className="text-purple-100 text-xs font-semibold uppercase tracking-wider">บัญชีค้างชำระ & ลูกหนี้โรงน้ำดื่ม</p>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Users size={24} className="text-purple-300" /> ควบคุมวงเงินเครดิตและติดตามลูกหนี้การค้า
          </h2>
          <p className="text-purple-50 text-xs">ตรวจสอบวงเงินติดค้างของร้านค้าปลีก ตัวแทนจำหน่าย และเจ้าของร้านขายของฝาก</p>
        </div>
        <div className="bg-white/10 p-4 rounded-lg backdrop-blur-xs flex items-center gap-6 self-stretch md:self-auto justify-around">
          <div>
            <p className="text-[10px] text-purple-200 font-medium">ลูกหนี้ค้างชำระทั้งหมด</p>
            <p className="text-xl font-black text-white">
              {totalOutstandingDebt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} <span className="text-xs font-medium text-purple-100">บาท</span>
            </p>
          </div>
          <div className="border-l border-white/20 pl-6">
            <p className="text-[10px] text-purple-200 font-medium">จำนวนลูกหนี้ที่ต้องติดตาม</p>
            <p className="text-xl font-black text-white">{debtors.length} <span className="text-xs font-medium text-purple-100">ราย</span></p>
          </div>
        </div>
      </div>

      {/* Control Area */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
          <input 
            type="text" 
            placeholder="ค้นหาชื่อลูกหนี้ หรือเบอร์โทรศัพท์..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-50"
          />
        </div>

        <div className="flex gap-2">
          <button 
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-gray-650 hover:bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={16} /> พิมพ์ใบรายการทวงถาม
          </button>
          <button 
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-purple-700 hover:bg-[#5b1f8c] text-white rounded-lg text-sm font-bold flex items-center gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Plus size={16} /> เพิ่มชื่อลูกหนี้รายใหม่ (เปิดเครดิต)
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-150 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-sm font-bold text-gray-800">รายการสรุปบัญชีเครดิตคงเหลือ</h3>
          <span className="text-[11px] text-gray-400">ข้อมูลอัพเดทสม่ำเสมอเพื่อสุขภาพทางการเงินที่ดี</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100">
              <tr>
                <th className="py-3 px-6 font-medium">ชื่อเจ้าหนี้การค้า / ร้านค้า</th>
                <th className="py-3 px-6 font-medium">เบอร์โทรศัพท์</th>
                <th className="py-3 px-6 font-medium text-right">เครดิตตั้งต้น (บาท)</th>
                <th className="py-3 px-6 font-medium text-right">หนี้ที่ติดคั่งคงเหลือ (บาท)</th>
                <th className="py-3 px-6 font-medium text-center">อัพเดตล่าสุดวันที่</th>
                <th className="py-3 px-6 font-medium text-center">การชำระเงิน</th>
                <th className="py-3 px-6 font-medium text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {filteredDebtors.length > 0 ? (
                filteredDebtors.map(d => (
                  <tr key={d.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5 px-6 font-bold text-gray-800 whitespace-nowrap">{d.name}</td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      {d.phone ? (
                        <span className="text-xs text-gray-500 font-medium inline-flex items-center gap-1">
                          <Phone size={12} className="text-gray-400" /> {d.phone}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300 italic">ไม่มีข้อมูล</span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-right font-semibold text-gray-500 font-mono">
                      {d.totalDebt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-right font-black text-purple-700 font-mono">
                      {d.remainingDebt > 0 ? (
                        <span>{d.remainingDebt.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      ) : (
                        <span className="text-gray-400">ชำระหมดแล้ว</span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-center text-xs text-gray-400 whitespace-nowrap">{d.lastUpdated}</td>
                    <td className="py-3.5 px-6 text-center whitespace-nowrap">
                      {d.remainingDebt > 0 ? (
                        <button
                          onClick={() => {
                            setRepayDebtorId(d.id);
                            setRepayAmt('');
                          }}
                          className="text-xs bg-purple-50 text-purple-700 hover:bg-purple-100 hover:text-purple-800 border border-purple-100 px-3 py-1 rounded inline-flex items-center gap-1 font-bold transition-all"
                        >
                          <Coins size={12} /> รับชำระคืน
                        </button>
                      ) : (
                        <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded text-xs font-bold inline-flex items-center gap-1.5 border border-emerald-100">
                          ✓ ชำระครบแล้ว
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <div className="flex justify-center gap-1.5">
                        <button 
                          onClick={() => handleOpenEdit(d)}
                          className="p-1 hover:bg-gray-100 text-gray-400 hover:text-blue-600 rounded transition-colors"
                          title="แก้ไขประวัติลูกหนี้"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button 
                          onClick={() => onDeleteDebtor(d.id)}
                          className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded transition-colors"
                          title="ลบรายชื่อลูกหนี้"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle size={24} className="text-gray-300" />
                      <p>ไม่พบรายชื่อลูกหนี้ค้างชำระตามที่ระบุดังกล่าว</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Repay Money Drawer overlay form */}
      {repayDebtorId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full overflow-hidden border border-gray-100">
            <div className="bg-purple-700 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm block">รับชำระส่วนลดหนี้ค้างชำระ</h3>
              <button 
                onClick={() => setRepayDebtorId(null)}
                className="hover:bg-white/10 p-1.5 rounded-full"
              >
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleRepaySubmit} className="p-5 space-y-4">
              <div>
                <p className="text-xs text-gray-500">
                  ลูกหนี้: <span className="font-bold text-gray-900">{debtors.find(d => d.id === repayDebtorId)?.name}</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  หนี้ค้างทั้งหมด: <span className="font-bold text-red-500">{debtors.find(d => d.id === repayDebtorId)?.remainingDebt.toLocaleString()} บาท</span>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">จำนวนเงินรับชำระคืน (บาท)</label>
                <input 
                  type="number"
                  step="any"
                  required
                  placeholder="0.00" 
                  value={repayAmt}
                  onChange={(e) => setRepayAmt(e.target.value)}
                  max={debtors.find(d => d.id === repayDebtorId)?.remainingDebt}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-purple-500 font-mono font-black text-gray-900"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
                <button 
                  type="button"
                  onClick={() => setRepayDebtorId(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 hover:bg-gray-55 rounded-lg text-xs"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold"
                >
                  บันทึกรับเงินชำระ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Debtor form popup */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-purple-700 to-fuchsia-800 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm">
                {editingItem ? 'แก้ไขรายละเอียดตัวเลือกบัญชีเครดิต' : 'เปิดรหัสบัญชีเครดิตการค้าใหม่'}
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
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">ชื่อลูกค้าหรือร้านค้าหลัก</label>
                <input 
                  type="text" 
                  required
                  placeholder="เช่น พิกัดส่งร้านเซเว่น สี่แยกป่าซาง" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">เบอร์โทรศัพท์ติดต่อลูกหนี้</label>
                <input 
                  type="text" 
                  placeholder="08X-XXX-XXXX" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">ยอดอนุมัติเครดิตสูงสุด</label>
                  <input 
                    type="number"
                    required
                    placeholder="เช่น 10000" 
                    value={totalDebt}
                    onChange={(e) => setTotalDebt(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5 font-mono">ค้างชำระปัจจุบัน</label>
                  <input 
                    type="number"
                    required
                    placeholder="เช่น 5000" 
                    value={remainingDebt}
                    onChange={(e) => setRemainingDebt(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>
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
                  className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'ยืนยันลงทะเบียนทะเบียนบัญชี'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
