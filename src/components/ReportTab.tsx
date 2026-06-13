import React, { useState } from 'react';
import { RevenueItem, ExpenseItem, StockItem, DebtorItem } from '../types';
import { 
  FileText, 
  Printer, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  CheckSquare, 
  Sliders,
  Award,
  BookOpen
} from 'lucide-react';

interface ReportTabProps {
  revenues: RevenueItem[];
  expenses: ExpenseItem[];
  stock: StockItem[];
  debtors: DebtorItem[];
  simulatedDate: string;
}

export default function ReportTab({
  revenues,
  expenses,
  stock,
  debtors,
  simulatedDate,
}: ReportTabProps) {
  const [reportSpan, setReportSpan] = useState<'day' | 'month' | 'year'>('day');

  // Parse simulatedDate (DD/MM/YYYY)
  const dateParts = simulatedDate.split('/');
  const currentMonth = dateParts[1] || '06';
  const currentYear = dateParts[2] || '2026';
  const monthYearSuffix = `/${currentMonth}/${currentYear}`;

  const thaiMonths: { [key: string]: string } = {
    '01': 'ม.ค.', '02': 'ก.พ.', '03': 'มี.ค.', '04': 'เม.ย.',
    '05': 'พ.ค.', '06': 'มิ.ย.', '07': 'ก.ค.', '08': 'ส.ค.',
    '09': 'ก.ย.', '10': 'ต.ค.', '11': 'พ.ย.', '12': 'ธ.ค.'
  };

  const thaiFullMonths: { [key: string]: string } = {
    '01': 'มกราคม', '02': 'กุมภาพันธ์', '03': 'มีนาคม', '04': 'เมษายน',
    '05': 'พฤษภาคม', '06': 'มิถุนายน', '07': 'กรกฎาคม', '08': 'สิงหาคม',
    '09': 'กันยายน', '10': 'ตุลาคม', '11': 'พฤศจิกายน', '12': 'ธันวาคม'
  };

  const currentMonthThaiAbbr = thaiMonths[currentMonth] || 'มิ.ย.';
  const currentMonthThaiFull = thaiFullMonths[currentMonth] || 'มิถุนายน';
  const currentYearThaiBE = parseInt(currentYear) + 543;

  // Today
  const dayRevenues = revenues.filter(r => r.date === simulatedDate);
  const dayExpenses = expenses.filter(e => e.date === simulatedDate);

  // Month (Dynamic matching)
  const monthRevenues = revenues.filter(r => r.date.endsWith(monthYearSuffix));
  const monthExpenses = expenses.filter(e => e.date.endsWith(monthYearSuffix));

  // Year (Total data in system inclusive of historical elements)
  const yearRevenues = revenues;
  const yearExpenses = expenses;

  // Select active values based on filter span
  const activeRevenues = reportSpan === 'day' ? dayRevenues : reportSpan === 'month' ? monthRevenues : yearRevenues;
  const activeExpenses = reportSpan === 'day' ? dayExpenses : reportSpan === 'month' ? monthExpenses : yearExpenses;

  const totalRevSum = activeRevenues.reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpSum = activeExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const netProfit = totalRevSum - totalExpSum;
  const profitMarginPercent = totalRevSum > 0 ? (netProfit / totalRevSum) * 100 : 0;

  // Breakdown of active expenses by categories
  const categoriesList = ['ค่าน้ำไฟ', 'ค่าน้ำมันรถ', 'ค่าวัตถุดิบ', 'ค่าแรงพนักงาน', 'ค่าซ่อมบำรุง', 'อื่นๆ'];
  const categoryBreakdown = categoriesList.map(cat => {
    const sum = activeExpenses
      .filter(e => e.category === cat)
      .reduce((acc, curr) => acc + curr.amount, 0);
    const pct = totalExpSum > 0 ? (sum / totalExpSum) * 100 : 0;
    return { name: cat, sum, pct };
  }).sort((a, b) => b.sum - a.sum);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Settings Selector */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2.5">
          <Sliders size={20} className="text-blue-600" />
          <div>
            <h3 className="text-sm font-bold text-gray-800">ช่วงเวลาออกงบรายงานแสดงยอดขาย</h3>
            <p className="text-[11px] text-gray-400">เลือกช่วงเวลาเพื่อประมวลผลกำไรต้นทุน</p>
          </div>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg gap-1">
          <button
            onClick={() => setReportSpan('day')}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold select-none transition-all ${
              reportSpan === 'day' ? 'bg-white text-blue-700 shadow-xs' : 'text-gray-500 hover:text-gray-805'
            }`}
          >
            รายวันวันนี้
          </button>
          <button
            onClick={() => setReportSpan('month')}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold select-none transition-all ${
              reportSpan === 'month' ? 'bg-white text-blue-700 shadow-xs' : 'text-gray-500 hover:text-gray-805'
            }`}
          >
            รายเดือนนี้ ({currentMonthThaiAbbr})
          </button>
          <button
            onClick={() => setReportSpan('year')}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold select-none transition-all ${
              reportSpan === 'year' ? 'bg-white text-blue-700 shadow-xs' : 'text-gray-500 hover:text-gray-808'
            }`}
          >
            เปรียบเทียบทั้งปี {currentYearThaiBE}
          </button>
        </div>
      </div>

      {/* Main Print Ready Paper */}
      <div className="bg-white rounded-xl border border-gray-150 shadow-md p-8 max-w-4xl mx-auto space-y-8 relative overflow-hidden" id="report-print-paper">
        {/* Subtle Watermark brand */}
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-48 h-48 bg-blue-50/40 rounded-full flex items-center justify-center text-blue-100 pointer-events-none">
          <FileText size={72} />
        </div>

        {/* Paper Header */}
        <div className="border-b border-gray-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">โรงน้ำดื่มรุ่งเรือง</p>
            <h2 className="text-2xl font-black text-gray-800">งบแสดงฐานะทางการเงินและยอดกำไรสะสม</h2>
            <p className="text-xs text-gray-400">
               ช่วงเวลา: {
                reportSpan === 'day' ? `ประจำวันวันนี้ (${simulatedDate})` : 
                reportSpan === 'month' ? `สรุปผลประจำเดือน ${currentMonthThaiFull} พ.ศ. ${currentYearThaiBE}` : 
                `สรุปเปรียบเทียบรายได้เชิงโครงสร้างวิเคราะห์พายชาร์ตในรอบปี พ.ศ. ${currentYearThaiBE}`
               }
            </p>
          </div>
          <button 
            onClick={handlePrint}
            className="bg-gray-800 hover:bg-gray-950 text-white rounded-lg px-4 py-2 text-xs font-bold leading-none flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Printer size={14} /> สั่งพิมพ์หน้านี้ (Print PDF)
          </button>
        </div>

        {/* Triple Numeric Summary Panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Revenue Box */}
          <div className="bg-emerald-50 rounded-lg p-5 border border-emerald-100/50 flex justify-between items-center">
            <div className="space-y-0.5">
              <span className="text-[10px] text-emerald-600 font-bold">รายรับแสดงตามเกณฑ์</span>
              <p className="text-2xl font-black text-emerald-700">
                +{totalRevSum.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <span className="text-[10px] text-gray-400">บิลขายสด & โอนชำระ</span>
            </div>
            <div className="text-emerald-500 font-bold bg-white p-2.5 rounded-full shadow-xs">
              <TrendingUp size={20} />
            </div>
          </div>

          {/* Expense Box */}
          <div className="bg-red-50 rounded-lg p-5 border border-red-100/55 flex justify-between items-center">
            <div className="space-y-0.5">
              <span className="text-[10px] text-red-500 font-bold">รายจ่ายและต้นทุนผันแปร</span>
              <p className="text-2xl font-black text-red-700">
                -{totalExpSum.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <span className="text-[10px] text-gray-400">ค่าวัตถุดิบ & ค่าน้ำไฟ</span>
            </div>
            <div className="text-red-500 font-bold bg-white p-2.5 rounded-full shadow-xs">
              <TrendingDown size={20} />
            </div>
          </div>

          {/* Net Profit Box */}
          <div className="bg-blue-50/80 rounded-lg p-5 border border-blue-100 flex justify-between items-center">
            <div className="space-y-0.5">
              <span className="text-[10px] text-blue-700 font-bold">กำไรสะสมสุทธิประจำรอบ</span>
              <p className="text-2xl font-black text-blue-800">
                {netProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <span className="text-[10px] text-gray-500">อัตรากำไรเฉลี่ย: {profitMarginPercent.toFixed(1)}%</span>
            </div>
            <div className="text-blue-600 font-bold bg-white p-2.5 rounded-full shadow-xs">
              <DollarSign size={20} />
            </div>
          </div>
        </div>

        {/* Split analysis details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          {/* Expenses Categorization breakdown */}
          <div className="space-y-4">
            <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen size={16} className="text-blue-600" /> สรุปงบจำแนกประเภทรายจ่าย
            </h4>
            <div className="space-y-3">
              {categoryBreakdown.map(cat => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-600 font-medium">{cat.name}</span>
                    <span className="font-bold text-gray-800">
                      {cat.sum.toLocaleString()} บาท <span className="text-[10px] text-gray-400 font-normal">({cat.pct.toFixed(1)}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${cat.pct}%` }} 
                      className="bg-blue-600 h-full rounded-full"
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Business Insights recommendations list */}
          <div className="bg-gray-50 rounded-lg p-5 border border-gray-150 space-y-4">
            <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <Award size={16} className="text-blue-600" /> บทวิเคราะห์และสุขภาพธุรกิจเชิงกลยุทธ์
            </h4>
            <div className="space-y-2.5 text-xs text-gray-600 leading-relaxed">
              <p className="flex items-start gap-1.5">
                <span className="text-emerald-500 font-bold flex-shrink-0 mt-0.5">✓</span>
                <span>
                   <strong>กระแสเงินสดแข็งแรง:</strong> โรงงานมีสัดส่วนอัตรากำไรสะสมสุทธิเทียบเท่า{' '}
                  <span className="text-blue-700 font-extrabold">{profitMarginPercent.toFixed(1)}%</span> ซึ่งอยู่ในระดับดีเยี่ยมตามมาตรฐานอุตสาหกรรมในพะเยา
                </span>
              </p>
              <p className="flex items-start gap-1.5">
                <span className="text-[#d84315] font-bold flex-shrink-0 mt-0.5">⚠️</span>
                <span>
                  <strong>การไหลออกของเงิน:</strong> {categoryBreakdown[0]?.name ? `หมวดหมู่ค้ารองหลักคือ "${categoryBreakdown[0].name}"` : 'ค่าวัตถุดิบและอุปกรณ์'} มีสัดส่วนเบิกออกมากที่สุด ควรกำกับดูแลสิทธิการใช้งานระดับหัวหน้าเขต
                </span>
              </p>
              <p className="flex items-start gap-1.5">
                <span className="text-blue-500 font-bold flex-shrink-0 mt-0.5">ℹ</span>
                <span>
                  <strong>มาตรการติดตามหนี้:</strong> ยอดลูกหนี้ค้างชำระมีปริมาณตามรอบการสั่งซื้อ ควรจำกัดเครดิตไม่เกิน 15,000 บาท ต่อร้านชำรุดเพื่อสุขภาพดอกเบี้ยที่ดี
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Paper Footer with fields for signatures */}
        <div className="border-t border-gray-200 pt-8 flex justify-between items-center text-xs text-gray-500">
          <div className="space-y-4 text-center">
            <div className="w-32 border-b border-gray-300 mx-auto pt-4"></div>
            <p>ผู้ทำบัญชี / ตรวจสอบสต็อก</p>
          </div>
          <div className="space-y-4 text-center">
            <div className="w-32 border-b border-gray-300 mx-auto pt-4"></div>
            <p>ผู้จัดการฝ่ายการเงินโรงน้ำดื่ม</p>
          </div>
        </div>
      </div>
    </div>
  );
}
