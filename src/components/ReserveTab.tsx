import React, { useState } from 'react';
import { SpareCashTransaction, ExpenseItem } from '../types';
import { 
  Coins, 
  PlusCircle, 
  MinusCircle, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Search, 
  Trash2, 
  Calendar, 
  Info,
  CheckCircle2,
  AlertCircle,
  PiggyBank
} from 'lucide-react';

interface ReserveTabProps {
  transactions: SpareCashTransaction[];
  simulatedDate: string;
  onAddTransaction: (tx: Omit<SpareCashTransaction, 'id'>, syncToMainExpenses: boolean) => void;
  onDeleteTransaction: (id: string) => void;
}

export default function ReserveTab({
  transactions,
  simulatedDate,
  onAddTransaction,
  onDeleteTransaction,
}: ReserveTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ทั้งหมด' | 'เติมเงิน' | 'จ่ายออก'>('ทั้งหมด');

  // Form states - Pay Out
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(simulatedDate);
  const [payDetails, setPayDetails] = useState('');
  const [payCategory, setPayCategory] = useState('อื่นๆ');
  const [syncToExpenses, setSyncToExpenses] = useState(true);

  // Form states - Fill In
  const [fillAmount, setFillAmount] = useState('');
  const [fillDate, setFillDate] = useState(simulatedDate);
  const [fillDetails, setFillDetails] = useState('');

  // Active sub-form tab toggler ("จ่ายออก" vs "เติมเงิน")
  const [actionType, setActionType] = useState<'pay' | 'fill'>('pay');

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const categoryOptions = [
    'ค่าน้ำไฟ',
    'ค่าน้ำมันรถ',
    'ค่าวัตถุดิบ',
    'ค่าแรงพนักงาน',
    'ค่าซ่อมบำรุง',
    'อื่นๆ'
  ];

  // Calculations
  const totalInflows = transactions
    .filter(t => t.type === 'เติมเงิน')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutflows = transactions
    .filter(t => t.type === 'จ่ายออก')
    .reduce((sum, t) => sum + t.amount, 0);

  const currentReserveBalance = totalInflows - totalOutflows;

  // Filter lists
  const filteredTxs = transactions.filter(t => {
    const matchesSearch = t.details.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (t.category && t.category.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'ทั้งหมด' || t.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(payAmount);
    if (isNaN(amt) || amt <= 0) {
      alert('กรุณาระบุจำนวนเงินเบิกจ่ายที่ถูกต้อง');
      return;
    }
    if (amt > currentReserveBalance) {
      if (!window.confirm(`⚠️ ยอดเงินสำรองในตู้คงเหลือไม่เพียงพอ (คงเหลือ ${currentReserveBalance.toLocaleString()} บาท แต่ขอบิก ${amt.toLocaleString()} บาท) ต้องการบันทึกยอดเบิกจ่ายติดลบหรือดำเนินงานต่อหรือไม่?`)) {
        return;
      }
    }
    if (!payDetails.trim()) {
      alert('กรุณากรอกรายละเอียดวัตถุประสงค์การใช้เงิน');
      return;
    }

    onAddTransaction({
      date: payDate || simulatedDate,
      type: 'จ่ายออก',
      amount: amt,
      details: payDetails.trim(),
      category: payCategory
    }, syncToExpenses);

    setPayAmount('');
    setPayDetails('');
    setNotification({
      message: `เบิกจ่ายเงินสำรองสำเร็จจำนวน ${amt.toLocaleString()} บาท ${syncToExpenses ? 'และบันทึกลงหน้ารายจ่ายหลักเรียบร้อย!' : ''}`,
      type: 'success'
    });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleFillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(fillAmount);
    if (isNaN(amt) || amt <= 0) {
      alert('กรุณาระบุจำนวนเงินสำหรับเข้าคลังที่ถูกต้อง');
      return;
    }
    if (!fillDetails.trim()) {
      alert('กรุณากรอกบันทึกช่วยจำการเติมเงินสด');
      return;
    }

    onAddTransaction({
      date: fillDate || simulatedDate,
      type: 'เติมเงิน',
      amount: amt,
      details: fillDetails.trim(),
      category: 'อื่นๆ'
    }, false); // replenishment is not logged to factory expense

    setFillAmount('');
    setFillDetails('');
    setNotification({
      message: `นำเข้าเงินฝากหมุนเวียนจำนวน ${amt.toLocaleString()} บาท เข้าสู่กล่องสำรองเรียบร้อย!`,
      type: 'success'
    });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบประวัติการเคลื่อนไหวของเงินสำรองนี้? (หากมีการบันทึกลงงบรายจ่ายหลัก ยอดรายจ่ายหลักจะไม่ถูกลบโดยอัตโนมัติเพื่อให้คุณปรับปรุงยอดด้วยความระมัดระวังทางการบัญชี)')) {
      onDeleteTransaction(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner Card */}
      <div className="bg-gradient-to-r from-blue-800 to-indigo-900 p-6 rounded-xl text-white shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <p className="text-blue-200 text-xs font-semibold uppercase tracking-wider">ระบบบริหารเงินสดย่อยในโรงงาน</p>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Coins size={24} className="text-blue-300" /> ช่องสำรองเงินสดหมุนเวียน (Cash Reserve)
          </h2>
          <p className="text-blue-50 text-xs">
            ใช้ในการจ่ายหมุนเวียนหน้างานทันที เช่น ค่าน้ำมันเร่งด่วน หรือบิลซ่อมอะไหล่เพื่อมิให้รบกวนกระแสบัญชีเงินฝากก้อนใหญ่ของโรงน้ำดื่ม
          </p>
        </div>
        <div className="bg-white/10 p-4 rounded-lg backdrop-blur-xs flex items-center gap-8 self-stretch md:self-auto justify-around">
          <div>
            <p className="text-[10px] text-blue-200 uppercase tracking-widest font-bold">เงินสดกองกลางคงเหลือ</p>
            <p className="text-2xl font-black text-amber-300">
              {currentReserveBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-xs font-medium text-white">บาท</span>
            </p>
          </div>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-lg text-xs font-bold flex items-center gap-2 animate-fade-in shadow-xs">
          <CheckCircle2 size={16} className="text-[#2e7d32]" />
          {notification.message}
        </div>
      )}

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Adding Transactions & Stats summary */}
        <div className="lg:col-span-5 space-y-6">
          {/* Reserve Health Statistics */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs grid grid-cols-2 gap-4">
            <div className="bg-emerald-50/50 p-4 rounded-lg border border-emerald-100/30">
              <div className="flex items-center gap-1.5 text-emerald-600 mb-1">
                <TrendingUp size={16} />
                <span className="text-[10px] uppercase font-black">ยอดสะสมนำเข้าคลัง</span>
              </div>
              <p className="text-lg font-black text-emerald-700">
                +{totalInflows.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <span className="text-[10px] text-gray-400">เงินก้นตู้ & เสริมสภาพ</span>
            </div>
            <div className="bg-orange-50/50 p-4 rounded-lg border border-orange-100/30">
              <div className="flex items-center gap-1.5 text-orange-600 mb-1">
                <TrendingDown size={16} />
                <span className="text-[10px] uppercase font-black">ยอดหมุนเวียนจ่ายสำรอง</span>
              </div>
              <p className="text-lg font-black text-orange-700">
                -{totalOutflows.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <span className="text-[10px] text-gray-400">ค่าน้ำมัน & อะไหล่สอยแคบ</span>
            </div>
          </div>

          {/* Form Action Box (Interactive pay or fill) */}
          <div className="bg-white rounded-xl border border-gray-150 shadow-xs overflow-hidden">
            {/* Headers switcher */}
            <div className="flex border-b border-gray-150 select-none">
              <button
                onClick={() => setActionType('pay')}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-colors ${
                  actionType === 'pay' 
                    ? 'border-indigo-600 text-indigo-700 bg-indigo-50/10' 
                    : 'border-transparent text-gray-500 hover:bg-gray-50'
                }`}
              >
                <MinusCircle size={15} className={actionType === 'pay' ? 'text-indigo-600' : 'text-gray-400'} />
                <span>1. ทำรายการเบิกจ่ายสำรอง</span>
              </button>
              <button
                onClick={() => setActionType('fill')}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-colors ${
                  actionType === 'fill' 
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/10' 
                    : 'border-transparent text-gray-500 hover:bg-gray-50'
                }`}
              >
                <PlusCircle size={15} className={actionType === 'fill' ? 'text-emerald-600' : 'text-gray-400'} />
                <span>2. เติมเงินสดกองกลาง</span>
              </button>
            </div>

            {/* Action Content panels */}
            <div className="p-5">
              {actionType === 'pay' ? (
                // Paying Out form
                <form onSubmit={handlePaySubmit} className="space-y-4">
                  <div className="bg-amber-50 rounded-lg p-3 border border-amber-200 flex items-start gap-2.5">
                    <Info size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] text-amber-700 leading-normal font-medium">
                      เหมาะสำหรับการจ่ายค่าใช้จ่ายหน้างานทันที ด้วยตู้เงินสด หมุนเวียนส่วนกลาง ปลายทางไม่ต้องลำบากโอนชำระ เหมาะเป็นกองทุนสำรองย่อย
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-650 mb-1">จำนวนเงินเบิกจ่าย (บาท)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">฿</span>
                      <input 
                        type="number" 
                        placeholder="0.00"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        required
                        min="0.01"
                        step="any"
                        className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-gray-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">ประเภทค่าใช้จ่าย</label>
                      <select
                        value={payCategory}
                        onChange={(e) => setPayCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-700 focus:outline-none focus:border-indigo-500"
                      >
                        {categoryOptions.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">วันที่ชำระ</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          value={payDate}
                          onChange={(e) => setPayDate(e.target.value)}
                          placeholder="วว/ดด/ปปปป"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-700 font-semibold focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-650 mb-1">รายละเอียดวัตถุประสงค์ (บันทึกผู้รับ / ร้านค้า)</label>
                    <textarea 
                      placeholder="เช่น ซื้อพลาสติกซีลปากขังสำรองจากร้านวัสดุหน้าอำเภอ"
                      value={payDetails}
                      onChange={(e) => setPayDetails(e.target.value)}
                      required
                      rows={2}
                      className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs leading-normal focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 font-medium"
                    />
                  </div>

                  {/* Sync checkbox toggle */}
                  <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-200 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-gray-700">ส่งข้อมูลเข้าตาราง "รายจ่ายหลัก"</span>
                      <span className="text-[9px] text-gray-400">บันทึกเป็นรายจ่ายธุรกิจประจำวันอัตโนมัติ</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={syncToExpenses}
                        onChange={(e) => setSyncToExpenses(e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shadow-indigo-600/20"
                  >
                    <MinusCircle size={14} /> ยืนยันการหักเงินสำรองจ่าย
                  </button>
                </form>
              ) : (
                // Filling In form
                <form onSubmit={handleFillSubmit} className="space-y-4">
                  <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200/50 flex items-start gap-2.5">
                    <PiggyBank size={18} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] text-emerald-800 leading-normal font-medium">
                      การวางเงินสดเพิ่มเติมในลิ้นชักใช้สำหรับตั้งยอดก้อนเริ่มเดือน หรือการนำเงินยอดเกิน ยอดตู้ถอน หรือเงินทุนสำรองของเจ้าของมาเติมลงตู้เพื่อสมทบทุนเบิกจ่าย
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-650 mb-1">จำนวนเงินนำมาฝากเพิ่ม (บาท)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#2e7d32]">฿</span>
                      <input 
                        type="number" 
                        placeholder="0.00"
                        value={fillAmount}
                        onChange={(e) => setFillAmount(e.target.value)}
                        required
                        min="0.01"
                        step="any"
                        className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-gray-800 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-650 mb-1">วันที่ฝากเงิน</label>
                    <input 
                      type="text" 
                      value={fillDate}
                      onChange={(e) => setFillDate(e.target.value)}
                      placeholder="วว/ดด/ปปปป"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs leading-normal text-gray-700 font-semibold focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-650 mb-1">รายละเอียดหรือที่มาของเงินทุน</label>
                    <textarea 
                      placeholder="เช่น เงินทุนสำรองส่วนตัวเจ้าของร้าน หรือ นำส่งธนาคารสำรองทอนเศษลูกค้า"
                      value={fillDetails}
                      onChange={(e) => setFillDetails(e.target.value)}
                      required
                      rows={2}
                      className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs leading-normal focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shadow-emerald-600/20"
                  >
                    <PlusCircle size={14} /> นำฝากเข้าลิ้นชักสำรองสด
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Log History Table */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-150 shadow-xs flex flex-col h-full min-h-[450px]">
          {/* Header block with search filter */}
          <div className="p-4 bg-gray-50/50 border-b border-gray-150 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <div>
              <h3 className="text-xs font-black uppercase text-gray-700 tracking-wider">บัญชีประวัติตามลำดับเงินสดหมุนเวียน</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">รวมการทำรายการนำฝากและตัดจ่ายเพื่อสะท้อนสถานการณ์ตู้เซฟ</p>
            </div>

            {/* Type selector filters */}
            <div className="flex bg-gray-200/60 p-0.5 rounded-lg gap-0.5">
              {(['ทั้งหมด', 'เติมเงิน', 'จ่ายออก'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setTypeFilter(f)}
                  className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${
                    typeFilter === f ? 'bg-white text-gray-800 shadow-xs font-bold' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Search keyword input bar */}
          <div className="p-3 border-b border-gray-100 bg-white relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input 
              type="text" 
              placeholder="ค้นหาตามวัตถุประสงค์การสั่งจ่าย หรือหมวดหมู่..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          {/* Table Container area */}
          <div className="flex-1 overflow-x-auto min-h-[300px]">
            {filteredTxs.length === 0 ? (
              <div className="p-12 text-center text-gray-400 space-y-2">
                <Coins size={36} className="mx-auto text-gray-300 stroke-1" />
                <p className="text-xs font-bold">ไม่พบประวัติการทำรายการหมุนเวียนเงินสำรอง</p>
                <p className="text-[10px] text-gray-400">กรุณาลองเปลี่ยนคำค้นหา หรือกรอกข้อมูลชุดใหม่ในแผงด้านซ้าย</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50/50 text-gray-500 font-bold uppercase tracking-wider text-[11px] border-b border-gray-150">
                    <th className="p-3.5 pl-4">วันที่ทำรายการ</th>
                    <th className="p-3.5">ประเภท</th>
                    <th className="p-3.5 w-1/2">รายละเอียดและบันทึกวัตถุประสงค์</th>
                    <th className="p-3.5 text-right">จำนวนเงิน (บาท)</th>
                    <th className="p-3.5 text-center pr-4">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTxs.map((t) => {
                    const isFill = t.type === 'เติมเงิน';
                    return (
                      <tr key={t.id} className="hover:bg-gray-50/30 transition-colors">
                        <td className="p-3.5 pl-4 font-semibold text-gray-600 flex items-center gap-1.5 whitespace-nowrap">
                          <Calendar size={12} className="text-gray-400" />
                          {t.date}
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                            isFill 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' 
                              : 'bg-indigo-50 text-indigo-700 border border-indigo-200/50'
                          }`}>
                            {t.type}
                          </span>
                        </td>
                        <td className="p-3.5 text-gray-700 font-medium leading-relaxed">
                          <p>{t.details}</p>
                          {t.category && !isFill && (
                            <span className="inline-block mt-1 text-[9px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.2 rounded">
                              หมวดหมู่: {t.category}
                            </span>
                          )}
                        </td>
                        <td className={`p-3.5 text-right font-black ${isFill ? 'text-emerald-600' : 'text-indigo-600'} whitespace-nowrap text-sm`}>
                          {isFill ? '+' : '-'}{t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td className="p-3.5 text-center pr-4">
                          <button 
                            onClick={() => handleDelete(t.id)}
                            title="ลบรายการบันทึกนี้"
                            className="p-1 hover:bg-red-50 text-red-500 hover:text-red-700 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Table Footer Summary Indicator with current stats */}
          <div className="p-4 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center text-[11px] text-gray-500 select-none">
            <span className="font-medium">แสดงทั้งหมด {filteredTxs.length} แถว</span>
            <span className="font-bold text-gray-600">
              ยอดคงเหลือในลิ้นชักปัจจุบัน: <span className="text-amber-600 font-black text-xs">{currentReserveBalance.toLocaleString()} บาท</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
