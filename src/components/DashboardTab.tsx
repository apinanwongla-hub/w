import React, { useState } from 'react';
import { RevenueItem, ExpenseItem, StockItem, DebtorItem, SpareCashTransaction } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  AlertTriangle, 
  ChevronRight, 
  RefreshCw, 
  Info,
  Calendar,
  CheckCircle,
  Package,
  Coins
} from 'lucide-react';

interface DashboardTabProps {
  revenues: RevenueItem[];
  expenses: ExpenseItem[];
  stock: StockItem[];
  debtors: DebtorItem[];
  reserveTransactions: SpareCashTransaction[];
  simulatedDate: string;
  onNavigate: (tabId: string) => void;
  onRefreshData: () => void;
}

export default function DashboardTab({
  revenues,
  expenses,
  stock,
  debtors,
  reserveTransactions = [],
  simulatedDate,
  onNavigate,
  onRefreshData,
}: DashboardTabProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

  // Filter today's items
  const todayRevenues = revenues.filter(v => v.date === simulatedDate);
  const todayExpenses = expenses.filter(v => v.date === simulatedDate);

  // Summaries
  const revenueTotalToday = todayRevenues.reduce((acc, curr) => acc + curr.amount, 0);
  const expenseTotalToday = todayExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const profitToday = revenueTotalToday - expenseTotalToday;

  const totalRemainingDebt = debtors.reduce((acc, curr) => acc + curr.remainingDebt, 0);
  const lowStockCount = stock.filter(item => item.remaining <= item.min).length;

  // Cash Reserve Balance Calculation
  const reserveIn = reserveTransactions
    .filter(t => t.type === 'เติมเงิน')
    .reduce((sum, t) => sum + t.amount, 0);
  const reserveOut = reserveTransactions
    .filter(t => t.type === 'จ่ายออก')
    .reduce((sum, t) => sum + t.amount, 0);
  const currentReserveBalance = reserveIn - reserveOut;

  // Recent Tables Data
  const recentRevenues = todayRevenues.slice(0, 5);
  const recentExpenses = todayExpenses.slice(0, 5);
  const lowStockItems = stock.filter(item => item.remaining <= item.min).slice(0, 3);

  // Parse simulatedDate (DD/MM/YYYY)
  const dateParts = simulatedDate.split('/');
  const currentMonth = dateParts[1] || '06';
  const currentYear = dateParts[2] || '2026';

  const thaiMonths: { [key: string]: string } = {
    '01': 'ม.ค.', '02': 'ก.พ.', '03': 'มี.ค.', '04': 'เม.ย.',
    '05': 'พ.ค.', '06': 'มิ.ย.', '07': 'ก.ค.', '08': 'ส.ค.',
    '09': 'ก.ย.', '10': 'ต.ค.', '11': 'พ.ย.', '12': 'ธ.ค.'
  };

  // Chart Data preparation (12 Months dynamically accumulated from actual data for currentYear)
  const monthsMapping = [
    { key: 'Jan', name: 'ม.ค.', num: '01' },
    { key: 'Feb', name: 'ก.พ.', num: '02' },
    { key: 'Mar', name: 'มี.ค.', num: '03' },
    { key: 'Apr', name: 'เม.ย.', num: '04' },
    { key: 'May', name: 'พ.ค.', num: '05' },
    { key: 'Jun', name: 'มิ.ย.', num: '06' },
    { key: 'Jul', name: 'ก.ค.', num: '07' },
    { key: 'Aug', name: 'ส.ค.', num: '08' },
    { key: 'Sep', name: 'ก.ย.', num: '09' },
    { key: 'Oct', name: 'ต.ค.', num: '10' },
    { key: 'Nov', name: 'พ.ย.', num: '11' },
    { key: 'Dec', name: 'ธ.ค.', num: '12' },
  ];

  const processedMonths = monthsMapping.map(m => {
    const monthSuffix = `/${m.num}/${currentYear}`;
    const totalAllMonthRevenues = revenues
      .filter(r => r.date.endsWith(monthSuffix))
      .reduce((sum, r) => sum + r.amount, 0);
    const totalAllMonthExpenses = expenses
      .filter(e => e.date.endsWith(monthSuffix))
      .reduce((sum, e) => sum + e.amount, 0);

    return {
      key: m.key,
      name: m.name,
      rev: totalAllMonthRevenues,
      exp: totalAllMonthExpenses,
      profit: totalAllMonthRevenues - totalAllMonthExpenses
    };
  });

  const absoluteMaxAllTime = Math.max(...processedMonths.map(m => Math.max(m.rev, m.exp)), 0);
  const maxVal = absoluteMaxAllTime > 0 ? Math.ceil((absoluteMaxAllTime * 1.2) / 1000) * 1000 : 10000;

  // Donut Chart Category Expenses calculation
  const expenseCategories = [
    { label: 'ค่าน้ำไฟ', color: '#2196f3', defaultVal: 0 },
    { label: 'ค่าน้ำมันรถ', color: '#f06292', defaultVal: 0 },
    { label: 'ค่าวัตถุดิบ', color: '#ffb74d', defaultVal: 0 },
    { label: 'ค่าแรงพนักงาน', color: '#00c853', defaultVal: 0 },
    { label: 'ค่าซ่อมบำรุง', color: '#81d4fa', defaultVal: 0 },
    { label: 'อื่นๆ', color: '#e0e0e0', defaultVal: 0 }
  ];

  // Dynamic values based on active expenses
  const dynamicCategoryExpenses = expenseCategories.map(cat => {
    const totalForCategory = expenses
      .filter(e => e.date === simulatedDate && e.category === cat.label)
      .reduce((sum, e) => sum + e.amount, 0);

    return {
      ...cat,
      amount: totalForCategory
    };
  });

  const grandExpenseTotal = dynamicCategoryExpenses.reduce((sum, c) => sum + c.amount, 0);

  // Donut slices SVG generation helpers
  let cumulativePercent = 0;
  const donutSlices = dynamicCategoryExpenses.map(cat => {
    const percent = grandExpenseTotal > 0 ? cat.amount / grandExpenseTotal : 0;
    const startPercent = cumulativePercent;
    cumulativePercent += percent;

    // Slices for donut (using stroke-dasharray approach)
    const dashArray = `${percent * 251.2} 251.2`;
    const dashOffset = `${-startPercent * 251.2}`;

    return {
      ...cat,
      percent,
      dashArray,
      dashOffset
    };
  });

  // Calculate dynamic profit line coordinates
  const polylinePoints = processedMonths.map((m, idx) => {
    const x = 5 + (idx * 10);
    const ratio = maxVal > 0 ? m.profit / maxVal : 0;
    const clampedRatio = Math.max(-1, Math.min(1, ratio));
    // 60 is center. positive goes up (decrease y), negative goes down (increase y)
    const y = 60 - clampedRatio * 40;
    return { x, y };
  });

  const polylinePointsString = polylinePoints.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-6">
      {/* Top Stats Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Revenue Card */}
        <div 
          onClick={() => onNavigate('revenue')}
          className="bg-white p-4 rounded-xl shadow-xs border border-gray-100 hover:shadow-md hover:border-[#2e7d32]/20 transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="p-2 bg-[#e8f5e9] rounded-lg text-[#2e7d32] mt-0.5">
            <TrendingUp size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium truncate">รายรับวันนี้</p>
            <p className="text-lg font-bold text-[#2e7d32] truncate">
              {revenueTotalToday.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-gray-400 mt-1 truncate">จาก {todayRevenues.length} รายการ</p>
          </div>
        </div>

        {/* Expense Card */}
        <div 
          onClick={() => onNavigate('expense')}
          className="bg-white p-4 rounded-xl shadow-xs border border-gray-100 hover:shadow-md hover:border-[#d84315]/20 transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="p-2 bg-[#fbe9e7] rounded-lg text-[#d84315] mt-0.5">
            <TrendingDown size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium truncate">รายจ่ายวันนี้</p>
            <p className="text-lg font-bold text-[#d84315] truncate">
              {expenseTotalToday.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-gray-400 mt-1 truncate font-medium">จาก {todayExpenses.length} รายการ</p>
          </div>
        </div>

        {/* Profit Card */}
        <div className="bg-white p-4 rounded-xl shadow-xs border border-gray-100 flex items-start gap-3">
          <div className="p-2 bg-[#e3f2fd] rounded-lg text-[#1565c0] mt-0.5">
            <DollarSign size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium truncate">กำไรวันนี้</p>
            <p className={`text-lg font-bold truncate ${profitToday >= 0 ? 'text-[#1565c0]' : 'text-red-500'}`}>
              {profitToday.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-gray-400 mt-1 truncate">
               {profitToday >= 0 ? 'ผลรายวันเป็นบวก' : 'ผลรายจ่ายนำ'}
            </p>
          </div>
        </div>

        {/* AR Card (Debtor) */}
        <div 
          onClick={() => onNavigate('debtor')}
          className="bg-white p-4 rounded-xl shadow-xs border border-gray-100 hover:shadow-md hover:border-[#6a1b9a]/20 transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="p-2 bg-[#f3e5f5] rounded-lg text-[#6a1b9a] mt-0.5">
            <Users size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium truncate">ลูกหนี้คงเหลือ</p>
            <p className="text-lg font-bold text-[#6a1b9a] truncate">
              {totalRemainingDebt.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-gray-400 mt-1 truncate">จาก {debtors.length} ราย</p>
          </div>
        </div>

        {/* Spare Cash Card */}
        <div 
          onClick={() => onNavigate('reserve')}
          className="bg-white p-4 rounded-xl shadow-xs border border-gray-100 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 mt-0.5">
            <Coins size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium truncate">เงินสำรองกองกลาง</p>
            <p className="text-lg font-black text-indigo-700 truncate">
              {currentReserveBalance.toLocaleString('th-TH')}
            </p>
            <p className="text-[10px] text-[#2c387e] font-semibold mt-1 truncate">กดเบิกข้ามฝากเงิน</p>
          </div>
        </div>

        {/* Stock Alert Card */}
        <div 
          onClick={() => onNavigate('stock')}
          className={`bg-white p-4 rounded-xl shadow-xs border-l-4 transition-all cursor-pointer flex items-start gap-3 ${
            lowStockCount > 0 ? 'border-orange-500 bg-orange-50/10' : 'border-[#2e7d32]'
          }`}
        >
          <div className={`p-2 rounded-lg mt-0.5 ${lowStockCount > 0 ? 'bg-[#fff3e0] text-[#e65100]' : 'bg-[#e8f5e9] text-[#2e7d32]'}`}>
            <AlertTriangle size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium truncate">สต็อกใกล้หมด</p>
            <p className="text-lg font-bold text-[#e65100] truncate">
              {lowStockCount} <span className="text-[10px] font-normal text-gray-400">รายการ</span>
            </p>
            {lowStockCount > 0 ? (
              <p className="text-[10px] text-red-500 font-bold mt-1 truncate">ต้องสั่งด่วน</p>
            ) : (
              <p className="text-[10px] text-[#2e7d32] font-semibold mt-1 truncate">สต็อกพร้อม</p>
            )}
          </div>
        </div>
      </section>

      {/* Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Bar Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-gray-800">รายรับ - รายจ่าย 12 เดือนล่าสุด</h3>
            <div className="flex items-center gap-4 text-[10px]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#00c853] rounded-sm"></span> 
                <span className="text-gray-600">รายรับ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#ff5252] rounded-sm"></span> 
                <span className="text-gray-600">รายจ่าย</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-[2px] bg-[#1e88e5]"></span> 
                <span className="w-2 h-2 rounded-full bg-[#1e88e5] -ml-2.5"></span> 
                <span className="text-gray-600">กำไร</span>
              </div>
            </div>
          </div>

          {/* Interactive Custom SVG Chart */}
          <div className="relative h-64 w-full mt-4 flex items-end">
            {/* Y Axis Grid Labels */}
            <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-[10px] text-gray-400 select-none pb-5 border-r border-gray-100 z-10">
              <span>{maxVal.toLocaleString()}</span>
              <span>{(maxVal * 0.8).toLocaleString()}</span>
              <span>{(maxVal * 0.6).toLocaleString()}</span>
              <span>{(maxVal * 0.4).toLocaleString()}</span>
              <span>{(maxVal * 0.2).toLocaleString()}</span>
              <span>0</span>
            </div>

            {/* Grid Line Lines background */}
            <div className="absolute left-12 right-0 top-0 bottom-5 flex flex-col justify-between py-1.5 select-none pointer-events-none">
              <div className="border-b border-gray-100 w-full"></div>
              <div className="border-b border-gray-100 w-full"></div>
              <div className="border-b border-gray-100 w-full"></div>
              <div className="border-b border-gray-100 w-full"></div>
              <div className="border-b border-gray-100 w-full"></div>
              <div className="border-b border-gray-200 w-full"></div>
            </div>

            {/* Bars & Interactive Area */}
            <div className="flex-1 ml-12 h-full flex items-end justify-between px-2 relative">
              {processedMonths.map((m, idx) => {
                const revHeight = (m.rev / maxVal) * 80; // percent of parent
                const expHeight = (m.exp / maxVal) * 80;

                // Profit curve coordinates relative to layout
                const isHovered = hoveredMonth === m.key;

                return (
                  <div 
                    key={m.key} 
                    className="flex flex-col items-center flex-1 h-full justify-end relative group cursor-pointer"
                    onMouseEnter={() => setHoveredMonth(m.key)}
                    onMouseLeave={() => setHoveredMonth(null)}
                  >
                    {/* Double Bars Column */}
                    <div className="flex gap-1 items-end h-full w-full justify-center pb-5 relative">
                      {/* Revenue Bar */}
                      <div 
                        style={{ height: `${revHeight}%` }} 
                        className={`w-2 sm:w-3.5 bg-[#00c853] rounded-t-xs transition-all duration-300 ${
                          isHovered ? 'brightness-110 shadow-xs' : 'opacity-90'
                        }`}
                      ></div>
                      
                      {/* Expense Bar */}
                      <div 
                        style={{ height: `${expHeight}%` }} 
                        className={`w-2 sm:w-3.5 bg-[#ff5252] rounded-t-xs transition-all duration-300 ${
                          isHovered ? 'brightness-110 shadow-xs' : 'opacity-90'
                        }`}
                      ></div>
                    </div>

                    {/* Month Label */}
                    <span className={`text-[10px] absolute bottom-0 transition-colors ${
                      isHovered ? 'text-blue-600 font-bold' : 'text-gray-500'
                    }`}>
                      {m.name}
                    </span>

                    {/* Custom elegant popup tooltip */}
                    {isHovered && (
                      <div className="absolute bottom-24 bg-gray-900/95 text-white p-3 rounded-lg shadow-xl text-[10px] w-36 pointer-events-none z-50 animate-fade-in border border-gray-800">
                        <p className="font-bold border-b border-gray-700 pb-1 mb-1.5 text-center text-blue-400">
                          {m.name} 2026
                        </p>
                        <div className="space-y-1">
                          <p className="flex justify-between">
                            <span>รายรับ:</span>
                            <span className="font-semibold text-green-400">
                              {m.rev.toLocaleString()}
                            </span>
                          </p>
                          <p className="flex justify-between">
                            <span>รายจ่าย:</span>
                            <span className="font-semibold text-red-400">
                              {m.exp.toLocaleString()}
                            </span>
                          </p>
                          <p className="flex justify-between border-t border-gray-800 pt-1 mt-1 font-bold text-blue-300">
                            <span>กำไร:</span>
                            <span>{m.profit.toLocaleString()}</span>
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Profit Line Overlay (SVG Layer covering the bars container) */}
              <svg 
                className="absolute left-0 right-0 top-0 bottom-5 h-[calc(100%-20px)] w-full pointer-events-none" 
                preserveAspectRatio="none" 
                viewBox="0 0 120 100"
              >
                {/* Dynamically build line coordinates representing actual profits */}
                <polyline 
                  fill="none" 
                  points={polylinePointsString} 
                  stroke="#1e88e5" 
                  strokeDasharray="2 1.5" 
                  strokeWidth="1.5"
                />
                
                {/* Interactive Points on Line */}
                {polylinePoints.map((pt, idx) => (
                  <circle key={idx} cx={pt.x} cy={pt.y} fill="#1e88e5" r="1.5" />
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Donut Chart Card */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-800 mb-2">สัดส่วนรายจ่ายตามหมวดหมู่ (เดือนนี้)</h3>
            <p className="text-[11px] text-gray-500 mb-4">แสดงยอดสรุปรวมจำแนกประเภทรายจ่ายประจำวันที่ {simulatedDate}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 py-4 justify-around">
            {/* Donut SVG Ring representation */}
            <div className="relative w-40 h-40 flex-shrink-0">
              <svg 
                className="transform -rotate-90 w-full h-full" 
                viewBox="0 0 100 100"
              >
                {/* Dynamic Donut Segment Rings */}
                {grandExpenseTotal === 0 ? (
                  <circle
                    cx="50"
                    cy="50"
                    fill="transparent"
                    r="40"
                    stroke="#f3f4f6"
                    strokeWidth="14"
                  />
                ) : (
                  donutSlices.map((slice, i) => (
                    <circle
                      key={slice.label}
                      cx="50"
                      cy="50"
                      fill="transparent"
                      r="40"
                      stroke={slice.color}
                      strokeWidth="14"
                      strokeDasharray={slice.dashArray}
                      strokeDashoffset={slice.dashOffset}
                      className={`transition-all duration-300 cursor-pointer ${
                        hoveredSlice === slice.label ? 'stroke-[20]' : 'hover:stroke-[16]'
                      }`}
                      onMouseEnter={() => setHoveredSlice(slice.label)}
                      onMouseLeave={() => setHoveredSlice(null)}
                    />
                  ))
                )}
              </svg>

              {/* Central Text Panel */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[10px] text-gray-400 font-medium">
                  {hoveredSlice ? hoveredSlice : 'รวมรายจ่าย'}
                </span>
                <span className="text-md font-bold text-gray-800 leading-tight">
                  {(hoveredSlice 
                    ? dynamicCategoryExpenses.find(c => c.label === hoveredSlice)?.amount || 0 
                    : grandExpenseTotal
                  ).toLocaleString('th-TH', { maximumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-gray-400">บาท</span>
              </div>
            </div>

            {/* Legend Panel */}
            <div className="flex-1 space-y-2.5 w-full sm:w-auto">
              {donutSlices.map(slice => {
                const percentage = grandExpenseTotal > 0 ? (slice.amount / grandExpenseTotal) * 100 : 0;
                const isHovered = hoveredSlice === slice.label;

                return (
                  <div 
                    key={slice.label} 
                    className={`flex items-center justify-between p-1 rounded-md transition-all ${
                      isHovered ? 'bg-gray-50 font-bold scale-102' : 'hover:bg-gray-50/50'
                    }`}
                    onMouseEnter={() => setHoveredSlice(slice.label)}
                    onMouseLeave={() => setHoveredSlice(null)}
                  >
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: slice.color }}
                      ></span>
                      <span className="text-[11px] text-gray-600 line-clamp-1">{slice.label}</span>
                    </div>
                    <div className="text-[11px] font-bold text-right pl-3">
                      <span>{slice.amount.toLocaleString()}</span>
                      <span className="text-gray-400 font-normal text-[10px] ml-1.5 w-8 inline-block">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Tables Section */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Revenue Table */}
        <div className="xl:col-span-4 bg-white p-5 rounded-xl shadow-xs border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-gray-800">รายการรายรับล่าสุด</h3>
              <button 
                onClick={() => onNavigate('revenue')} 
                className="text-[11px] text-[#1e88e5] font-medium hover:underline flex items-center pr-1"
              >
                ดูทั้งหมด <ChevronRight size={12} className="ml-0.5" />
              </button>
            </div>
            
            <div className="overflow-x-auto min-h-[220px]">
              <table className="w-full text-left text-[11px]">
                <thead className="text-gray-400 border-b border-gray-100">
                  <tr>
                    <th className="pb-2 font-medium">วันที่</th>
                    <th className="pb-2 font-medium">ลูกค้า</th>
                    <th className="pb-2 font-medium">สินค้า</th>
                    <th className="pb-2 font-medium text-right">จำนวนเงิน</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 divide-y divide-gray-50">
                  {recentRevenues.length > 0 ? (
                    recentRevenues.map(r => (
                      <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-2.5 whitespace-nowrap">{r.date}</td>
                        <td className="py-2.5 font-medium text-gray-800 truncate max-w-[80px]">{r.customer}</td>
                        <td className="py-2.5 text-gray-500 truncate max-w-[90px]">{r.product}</td>
                        <td className="py-2.5 text-right font-medium text-gray-900">{r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-400">
                        ไม่มีข้อมูลรายรับสำหรับวันนี้
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-[#00c853] font-bold text-xs mt-3">
            <span>รวมวันนี้</span>
            <span>{revenueTotalToday.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* Recent Expense Table */}
        <div className="xl:col-span-4 bg-white p-5 rounded-xl shadow-xs border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-gray-800">รายการรายจ่ายล่าสุด</h3>
              <button 
                onClick={() => onNavigate('expense')} 
                className="text-[11px] text-[#1e88e5] font-medium hover:underline flex items-center pr-1"
              >
                ดูทั้งหมด <ChevronRight size={12} className="ml-0.5" />
              </button>
            </div>

            <div className="overflow-x-auto min-h-[220px]">
              <table className="w-full text-left text-[11px]">
                <thead className="text-gray-400 border-b border-gray-100">
                  <tr>
                    <th className="pb-2 font-medium">วันที่</th>
                    <th className="pb-2 font-medium">หมวดหมู่</th>
                    <th className="pb-2 font-medium">รายละเอียด</th>
                    <th className="pb-2 font-medium text-right">จำนวนเงิน</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 divide-y divide-gray-50">
                  {recentExpenses.length > 0 ? (
                    recentExpenses.map(e => (
                      <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-2.5 whitespace-nowrap">{e.date}</td>
                        <td className="py-2.5 font-medium text-gray-800 truncate max-w-[80px]">{e.category}</td>
                        <td className="py-2.5 text-gray-500 truncate max-w-[90px]">{e.details}</td>
                        <td className="py-2.5 text-right font-medium text-gray-900">{e.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-400">
                        ไม่มีข้อมูลรายจ่ายสำหรับวันนี้
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-[#ff5252] font-bold text-xs mt-3">
            <span>รวมวันนี้</span>
            <span>{expenseTotalToday.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* Low Stock Table */}
        <div className="xl:col-span-4 bg-white p-5 rounded-xl shadow-xs border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-gray-800">สต็อกใกล้หมด</h3>
              <button 
                onClick={() => onNavigate('stock')} 
                className="text-[11px] text-[#1e88e5] font-medium hover:underline flex items-center pr-1"
              >
                ดูทั้งหมด <ChevronRight size={12} className="ml-0.5" />
              </button>
            </div>

            <div className="overflow-x-auto min-h-[220px]">
              <table className="w-full text-left text-[11px]">
                <thead className="text-gray-400 border-b border-gray-100">
                  <tr>
                    <th className="pb-2 font-medium">สินค้า</th>
                    <th className="pb-2 font-medium text-center">คงเหลือ</th>
                    <th className="pb-2 font-medium text-center">ขั้นต่ำ</th>
                    <th className="pb-2 font-medium text-right">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 divide-y divide-gray-50">
                  {lowStockItems.length > 0 ? (
                    lowStockItems.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50/55 transition-colors">
                        <td className="py-3 font-medium text-gray-850">{item.name}</td>
                        <td className={`py-3 text-center font-bold ${item.remaining <= 20 ? 'text-red-600' : 'text-gray-700'}`}>
                          {item.remaining}
                        </td>
                        <td className="py-3 text-center text-gray-400">{item.min}</td>
                        <td className="py-3 text-right">
                          <span className="bg-red-50 text-red-500 border border-red-100 px-2 py-0.5 rounded text-[10px] font-bold">
                            ใกล้หมด
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[#2e7d32] font-semibold">
                        <CheckCircle className="inline-block mr-1" size={14} /> ทุกรายการปกติ ไม่มีของใกล้หมด
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 text-center mt-3 text-gray-400 text-[10px]">
            การจัดการระดับวัตถุดิบและบรรจุภัณฑ์ที่ดีลดการหยุดชะงักของโรงงาน
          </div>
        </div>
      </section>

      {/* Bottom Info Bar & Real-time Update Button */}
      <footer className="flex flex-col md:flex-row items-stretch md:items-center justify-between bg-[#e3f2fd] p-3.5 rounded-lg border border-[#bbdefb] gap-4">
        <div className="flex items-center gap-3 text-blue-800">
          <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
            i
          </div>
          <p className="text-[12px] font-medium leading-normal">
            Tip: ตรวจสอบสต็อกพลาสติก บรรจุภัณฑ์ และถังน้ำดื่มที่ใกล้หมดอย่างสม่ำเสมอ เพื่อให้โรงงานผลิตได้อย่างต่อเนื่องและบริหารความสัมพันธ์กับคู่ค้าอย่างฉับไว
          </p>
        </div>
        <div className="flex items-center justify-between md:justify-end gap-3 text-[11px] text-blue-600 font-medium whitespace-nowrap pl-2 border-t md:border-t-0 md:border-l border-blue-200 pt-2 md:pt-0">
          <p>อัพเดทจำลอง: {simulatedDate} 10:30:45</p>
          <button 
            onClick={onRefreshData}
            title="รีเซ็ตข้อมูลตัวอย่างกลับเป็นค่าเริ่มต้น"
            className="hover:text-blue-800 focus:outline-none p-1.5 hover:bg-blue-100 rounded-full transition-colors group"
          >
            <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
          </button>
        </div>
      </footer>
    </div>
  );
}
