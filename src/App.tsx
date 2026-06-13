import React, { useState, useEffect } from 'react';
import { 
  initialRevenues, 
  initialExpenses, 
  initialStock, 
  initialDebtors, 
  initialSettings,
  initialSpareCashTransactions,
  CURRENT_SIMULATED_DATE 
} from './initialData';
import { RevenueItem, ExpenseItem, StockItem, DebtorItem, AppSettings, SpareCashTransaction } from './types';
import DashboardTab from './components/DashboardTab';
import RevenueTab from './components/RevenueTab';
import ExpenseTab from './components/ExpenseTab';
import StockTab from './components/StockTab';
import DebtorTab from './components/DebtorTab';
import ReportTab from './components/ReportTab';
import SettingsTab from './components/SettingsTab';
import ReserveTab from './components/ReserveTab';
import { 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownRight, 
  Boxes, 
  Users, 
  FilePieChart, 
  Settings, 
  LogOut,
  Menu,
  Calendar,
  ChevronDown,
  Droplet,
  Globe,
  Bell,
  RotateCcw,
  Coins
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  
  // App States synchronized with localStorage
  const [revenues, setRevenues] = useState<RevenueItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [debtors, setDebtors] = useState<DebtorItem[]>([]);
  const [reserveTransactions, setReserveTransactions] = useState<SpareCashTransaction[]>([]);
  const [settings, setSettings] = useState<AppSettings>(initialSettings);

  // Dynamic simulated year selector: can select only year, month is derived from today
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const cached = localStorage.getItem('water_factory_selected_year');
    if (cached) return parseInt(cached);
    const parts = CURRENT_SIMULATED_DATE.split('/');
    return parseInt(parts[2] || '2026');
  });

  // Extract unique years from revenues, expenses and current simulated date
  const allAvailableYears = React.useMemo(() => {
    const years = new Set<number>();
    const todayYear = parseInt(CURRENT_SIMULATED_DATE.split('/')[2] || '2026');
    years.add(todayYear);
    
    // Add default years surrounding 2026
    years.add(2024);
    years.add(2025);
    years.add(2026);
    years.add(2027);
    years.add(2028);
    years.add(2029);
    years.add(2030);

    revenues.forEach(r => {
      if (r.date) {
        const parts = r.date.split('/');
        const y = parseInt(parts[2] || '');
        if (!isNaN(y)) years.add(y);
      }
    });

    expenses.forEach(e => {
      if (e.date) {
        const parts = e.date.split('/');
        const y = parseInt(parts[2] || '');
        if (!isNaN(y)) years.add(y);
      }
    });

    return Array.from(years).sort((a, b) => b - a);
  }, [revenues, expenses]);

  const simulatedDate = `${CURRENT_SIMULATED_DATE.split('/').slice(0, 2).join('/')}/${selectedYear}`;

  const dateParts = simulatedDate.split('/');
  const currentDay = dateParts[0] || '13';
  const currentMonth = dateParts[1] || '06';
  const currentYear = dateParts[2] || '2026';

  const thaiFullMonths: { [key: string]: string } = {
    '01': 'มกราคม', '02': 'กุมภาพันธ์', '03': 'มีนาคม', '04': 'เมษายน',
    '05': 'พฤษภาคม', '06': 'มิถุนายน', '07': 'กรกฎาคม', '08': 'สิงหาคม',
    '09': 'กันยายน', '10': 'ตุลาคม', '11': 'พฤศจิกายน', '12': 'ธันวาคม'
  };

  // Load from localStorage on mount
  useEffect(() => {
    const cachedRevenues = localStorage.getItem('water_factory_revenues');
    const cachedExpenses = localStorage.getItem('water_factory_expenses');
    const cachedStock = localStorage.getItem('water_factory_stock');
    const cachedDebtors = localStorage.getItem('water_factory_debtors');
    const cachedReserve = localStorage.getItem('water_factory_reserve_transactions');
    const cachedSettings = localStorage.getItem('water_factory_settings');

    if (cachedRevenues) setRevenues(JSON.parse(cachedRevenues));
    else setRevenues(initialRevenues);

    if (cachedExpenses) setExpenses(JSON.parse(cachedExpenses));
    else setExpenses(initialExpenses);

    if (cachedStock) setStock(JSON.parse(cachedStock));
    else setStock(initialStock);

    if (cachedDebtors) setDebtors(JSON.parse(cachedDebtors));
    else setDebtors(initialDebtors);

    if (cachedReserve) setReserveTransactions(JSON.parse(cachedReserve));
    else setReserveTransactions(initialSpareCashTransactions);

    if (cachedSettings) setSettings(JSON.parse(cachedSettings));
    else setSettings(initialSettings);
  }, []);

  // Update helper functions that also write to local storage
  const updateRevenuesState = (newRev: RevenueItem[]) => {
    setRevenues(newRev);
    localStorage.setItem('water_factory_revenues', JSON.stringify(newRev));
  };

  const updateExpensesState = (newExp: ExpenseItem[]) => {
    setExpenses(newExp);
    localStorage.setItem('water_factory_expenses', JSON.stringify(newExp));
  };

  const updateStockState = (newStock: StockItem[]) => {
    setStock(newStock);
    localStorage.setItem('water_factory_stock', JSON.stringify(newStock));
  };

  const updateDebtorsState = (newDebtors: DebtorItem[]) => {
    setDebtors(newDebtors);
    localStorage.setItem('water_factory_debtors', JSON.stringify(newDebtors));
  };

  const updateReserveTransactionsState = (newTxs: SpareCashTransaction[]) => {
    setReserveTransactions(newTxs);
    localStorage.setItem('water_factory_reserve_transactions', JSON.stringify(newTxs));
  };

  const updateSettingsState = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('water_factory_settings', JSON.stringify(newSettings));
  };

  // State actions
  const handleAddRevenue = (item: Omit<RevenueItem, 'id'>) => {
    const newItem: RevenueItem = {
      id: `rev-${Date.now()}`,
      ...item
    };
    updateRevenuesState([newItem, ...revenues]);
    if (item.date) {
      const yr = parseInt(item.date.split('/')[2] || '');
      if (!isNaN(yr)) {
        setSelectedYear(yr);
        localStorage.setItem('water_factory_selected_year', yr.toString());
      }
    }
  };

  const handleUpdateRevenue = (id: string, updated: Omit<RevenueItem, 'id'>) => {
    const next = revenues.map(r => r.id === id ? { ...r, ...updated } : r);
    updateRevenuesState(next);
    if (updated.date) {
      const yr = parseInt(updated.date.split('/')[2] || '');
      if (!isNaN(yr)) {
        setSelectedYear(yr);
        localStorage.setItem('water_factory_selected_year', yr.toString());
      }
    }
  };

  const handleDeleteRevenue = (id: string) => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการรายรับนี้ออก?')) {
      const next = revenues.filter(r => r.id !== id);
      updateRevenuesState(next);
    }
  };

  const handleAddExpense = (item: Omit<ExpenseItem, 'id'>) => {
    const newItem: ExpenseItem = {
      id: `exp-${Date.now()}`,
      ...item
    };
    updateExpensesState([newItem, ...expenses]);
    if (item.date) {
      const yr = parseInt(item.date.split('/')[2] || '');
      if (!isNaN(yr)) {
        setSelectedYear(yr);
        localStorage.setItem('water_factory_selected_year', yr.toString());
      }
    }
  };

  const handleUpdateExpense = (id: string, updated: Omit<ExpenseItem, 'id'>) => {
    const next = expenses.map(e => e.id === id ? { ...e, ...updated } : e);
    updateExpensesState(next);
    if (updated.date) {
      const yr = parseInt(updated.date.split('/')[2] || '');
      if (!isNaN(yr)) {
        setSelectedYear(yr);
        localStorage.setItem('water_factory_selected_year', yr.toString());
      }
    }
  };

  const handleDeleteExpense = (id: string) => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการรายจ่ายนี้ออก?')) {
      const next = expenses.filter(e => e.id !== id);
      updateExpensesState(next);
    }
  };

  const handleAddStockItem = (item: Omit<StockItem, 'id' | 'status'>) => {
    const newItem: StockItem = {
      id: `st-${Date.now()}`,
      ...item,
      status: item.remaining <= item.min ? 'ใกล้หมด' : 'ปกติ'
    };
    updateStockState([...stock, newItem]);
  };

  const handleUpdateStockItem = (id: string, updated: Omit<StockItem, 'id' | 'status'>) => {
    const next = stock.map(s => s.id === id ? { 
      ...s, 
      ...updated, 
      status: updated.remaining <= updated.min ? ('ใกล้หมด' as const) : ('ปกติ' as const)
    } : s);
    updateStockState(next);
  };

  const handleDeleteStockItem = (id: string) => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบพัสดุชิ้นนี้ออกจากสต็อกคลัง?')) {
      const next = stock.filter(s => s.id !== id);
      updateStockState(next);
    }
  };

  const handleQuickAdjustStock = (id: string, newAmt: number) => {
    // newAmt can be positive or negative shift
    const next = stock.map(s => {
      if (s.id === id) {
        const finalRemaining = Math.max(0, s.remaining + newAmt);
        return {
          ...s,
          remaining: finalRemaining,
          status: finalRemaining <= s.min ? ('ใกล้หมด' as const) : ('ปกติ' as const)
        };
      }
      return s;
    });
    updateStockState(next);
  };

  const handleAddDebtor = (item: Omit<DebtorItem, 'id' | 'lastUpdated'>) => {
    const newItem: DebtorItem = {
      id: `debt-${Date.now()}`,
      ...item,
      lastUpdated: simulatedDate
    };
    updateDebtorsState([newItem, ...debtors]);
  };

  const handleUpdateDebtor = (id: string, updated: Omit<DebtorItem, 'id' | 'lastUpdated'>) => {
    const next = debtors.map(d => d.id === id ? { 
      ...d, 
      ...updated, 
      lastUpdated: simulatedDate 
    } : d);
    updateDebtorsState(next);
  };

  const handleDeleteDebtor = (id: string) => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบประวัติลูกหนี้นี้ออกจากรายงาน?')) {
      const next = debtors.filter(d => d.id !== id);
      updateDebtorsState(next);
    }
  };

  const handleRepayDebt = (id: string, reqAmt: number) => {
    const next = debtors.map(d => {
      if (d.id === id) {
        const finalRemaining = Math.max(0, d.remainingDebt - reqAmt);
        return {
          ...d,
          remainingDebt: finalRemaining,
          lastUpdated: simulatedDate
        };
      }
      return d;
    });
    updateDebtorsState(next);
  };

  const handleAddReserveTransaction = (item: Omit<SpareCashTransaction, 'id'>, syncToMainExpenses: boolean) => {
    const txId = `sc-${Date.now()}`;
    let refId = '';

    if (syncToMainExpenses && item.type === 'จ่ายออก') {
      const expId = `exp-sc-${Date.now()}`;
      refId = expId;
      
      const newExp: ExpenseItem = {
        id: expId,
        date: item.date,
        category: item.category || 'อื่นๆ',
        details: `${item.details} (จ่ายผ่านกองสำรองเงินสด)`,
        amount: item.amount
      };
      updateExpensesState([newExp, ...expenses]);
    }

    const newItem: SpareCashTransaction = {
      id: txId,
      ...item,
      refExpenseId: refId || undefined
    };
    updateReserveTransactionsState([newItem, ...reserveTransactions]);
  };

  const handleDeleteReserveTransaction = (id: string) => {
    const next = reserveTransactions.filter(t => t.id !== id);
    updateReserveTransactionsState(next);
  };

  const handleResetAllData = () => {
    localStorage.removeItem('water_factory_revenues');
    localStorage.removeItem('water_factory_expenses');
    localStorage.removeItem('water_factory_stock');
    localStorage.removeItem('water_factory_debtors');
    localStorage.removeItem('water_factory_reserve_transactions');
    localStorage.removeItem('water_factory_settings');

    setRevenues(initialRevenues);
    setExpenses(initialExpenses);
    setStock(initialStock);
    setDebtors(initialDebtors);
    setReserveTransactions(initialSpareCashTransactions);
    setSettings(initialSettings);
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'revenue', label: 'รายรับ', icon: ArrowUpRight },
    { id: 'expense', label: 'รายจ่าย', icon: ArrowDownRight },
    { id: 'reserve', label: 'สำรองเงินสด', icon: Coins },
    { id: 'stock', label: 'สต็อกสินค้า', icon: Boxes },
    { id: 'debtor', label: 'ลูกหนี้', icon: Users },
    { id: 'report', label: 'รายงาน', icon: FilePieChart },
    { id: 'settings', label: 'ตั้งค่า', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#f3f6f9] text-gray-800 overflow-hidden font-sans">
      {/* 1. Left Sidebar Navigation Panel */}
      <AnimatePresence initial={false}>
        {isSidebarOpen && (
          <motion.aside 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="bg-[#0c3161] text-white flex flex-col flex-shrink-0 z-40 overflow-hidden shadow-xl"
          >
            {/* Logo details block */}
            <div className="p-6 flex items-center gap-3 border-b border-white/5 select-none">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/10 shadow-inner">
                <Droplet className="w-6 h-6 text-blue-300 animate-pulse fill-blue-300/30" />
              </div>
              <div className="truncate">
                <h1 className="text-sm font-black leading-tight tracking-wider">{settings.logoText}</h1>
                <p className="text-[10px] opacity-75 tracking-widest font-bold text-blue-200">{settings.logoSubtext}</p>
              </div>
            </div>

            {/* Menu options navigation */}
            <nav className="flex-1 px-3 py-5 space-y-1.5 custom-scrollbar overflow-y-auto">
              {menuItems.map(item => {
                const isActive = activeTab === item.id;
                const IconComp = item.icon;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all select-none focus:outline-none focus:ring-1 focus:ring-blue-300/40 ${
                      isActive 
                        ? 'bg-[#1e88e5] text-white shadow-lg shadow-blue-900/40 scale-102 font-bold' 
                        : 'text-blue-100/80 hover:bg-white/10 hover:text-white hover:pl-5'
                    }`}
                  >
                    <IconComp size={18} className={isActive ? 'text-white' : 'text-blue-200/70'} />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                onClick={() => {
                  if (window.confirm('คุณต้องการออกจากระบบบริหารจัดการจริงหรือไม่?')) {
                    alert('ออกจากระบบสำเร็จ กลับไปหน้าต่างเข้าสู่ระบบจำลอง');
                  }
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-100/85 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-sm font-semibold select-none focus:outline-none mt-8 transition-all"
              >
                <LogOut size={18} className="text-red-300/50" />
                <span>ออกจากระบบ</span>
              </button>
            </nav>

            {/* Sidebar bottom signature card */}
            <div className="p-6 text-center bg-black/15 border-t border-white/5">
              <div className="mb-2">
                <div className="w-10 h-10 mx-auto opacity-30 bg-white/20 rounded-lg flex items-center justify-center p-2">
                  <div className="border-t-4 border-white w-full h-1"></div>
                </div>
              </div>
              <p className="text-xs font-black text-gray-200">{settings.factoryName}</p>
              <p className="text-[10px] opacity-60 mt-1 font-bold">เวอร์ชัน {settings.version}</p>
              <p className="text-[9px] opacity-40 mt-4 leading-relaxed font-mono">© 2026 Water Factory System</p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* 2. Main Content Right Panel Wrapper */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top App Bar Header widget */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0 z-30 shadow-xs select-none">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              title="ย่อ/ขยาย เมนูด้านซ้าย"
              className="text-gray-500 hover:text-gray-800 p-1.5 hover:bg-gray-100 rounded-md transition-colors focus:outline-none cursor-pointer"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 className="text-md sm:text-lg font-black text-gray-800 flex items-center gap-2">
                {activeTab === 'dashboard' ? 'Dashboard' : menuItems.find(m => m.id === activeTab)?.label}
                <span className="text-xs font-normal text-gray-400 hidden sm:inline-block border-l border-gray-200 pl-2">
                  {activeTab === 'dashboard' ? 'ภาพรวมกิจการน้ำดื่มครบวงจร' : `ระบบบันทึกจัดการ${menuItems.find(m => m.id === activeTab)?.label}`}
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            {/* Year selection indicator */}
            <div className="flex items-center gap-2 text-gray-600 font-semibold text-xs border border-gray-200 py-1 px-3 sm:py-1.5 sm:px-4 rounded-full bg-gray-50/50 hover:bg-gray-100/70 transition-all select-none">
              <Calendar size={14} className="text-blue-600 shrink-0" />
              <div className="flex items-center gap-1 text-[11px] sm:text-xs">
                <span className="text-gray-400 font-medium hidden md:inline">ปีงบประมาณสรุปรายงาน:</span>
                <select 
                  value={selectedYear}
                  onChange={(e) => {
                    const yr = parseInt(e.target.value);
                    setSelectedYear(yr);
                    localStorage.setItem('water_factory_selected_year', yr.toString());
                  }}
                  className="bg-transparent text-blue-700 font-extrabold focus:outline-none cursor-pointer border-b border-dashed border-blue-400 hover:border-blue-700 transition-colors px-0.5 sm:px-1"
                  title="เลือกปีสำหรับใช้สรุปฐานะการเงินและรายงาน"
                >
                  {allAvailableYears.map(yr => {
                    const thaiBE = yr + 543;
                    const isCurrentYear = yr === parseInt(CURRENT_SIMULATED_DATE.split('/')[2] || '2026');
                    return (
                      <option key={yr} value={yr}>
                        พ.ศ. {thaiBE} ({yr}){isCurrentYear ? ' (ปีปัจจุบัน)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Profile trigger widget dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2.5 pl-4 border-l border-gray-200 focus:outline-none text-left cursor-pointer group"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-black text-gray-800 group-hover:text-blue-600 transition-colors">{settings.adminName}</p>
                  <p className="text-[10px] text-gray-400 font-semibold">{settings.adminRole}</p>
                </div>
                <div className="w-10 h-10 bg-blue-10/10 rounded-full flex items-center justify-center text-gray-650 overflow-hidden ring-2 ring-gray-100 group-hover:ring-blue-100 transition-all border border-blue-600/20">
                  <span className="text-blue-700 font-black text-xs font-mono select-none">AD</span>
                </div>
                <ChevronDown size={14} className="text-gray-400 group-hover:text-gray-700" />
              </button>

              {/* Minimalist drop menu panel */}
              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)}></div>
                  <div className="absolute right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-150 py-1.5 w-44 z-50 text-xs text-gray-700 animate-fade-in">
                    <p className="px-4 py-1.5 text-[10px] text-gray-400 pb-1 border-b uppercase font-bold tracking-wider">แอดมินระบบ</p>
                    <button 
                      onClick={() => { setActiveTab('settings'); setIsProfileOpen(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 font-medium flex items-center gap-2 text-gray-650"
                    >
                      <Settings size={13} className="text-gray-400" /> ตั้งค่าโรงงาน
                    </button>
                    <button 
                      onClick={() => { handleResetAllData(); setIsProfileOpen(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-red-50 font-semibold text-red-650 flex items-center gap-2"
                    >
                      <RotateCcw size={13} className="text-red-400" /> รีเซ็ตข้อมูลตาราง
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* 3. Main Scrollable Container Box */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#f3f6f9] custom-scrollbar-dark pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardTab 
                  revenues={revenues}
                  expenses={expenses}
                  stock={stock}
                  debtors={debtors}
                  reserveTransactions={reserveTransactions}
                  simulatedDate={simulatedDate}
                  onNavigate={(tab) => setActiveTab(tab)}
                  onRefreshData={handleResetAllData}
                />
              )}

              {activeTab === 'revenue' && (
                <RevenueTab 
                  revenues={revenues}
                  simulatedDate={simulatedDate}
                  onAddRevenue={handleAddRevenue}
                  onUpdateRevenue={handleUpdateRevenue}
                  onDeleteRevenue={handleDeleteRevenue}
                />
              )}

              {activeTab === 'expense' && (
                <ExpenseTab 
                  expenses={expenses}
                  simulatedDate={simulatedDate}
                  onAddExpense={handleAddExpense}
                  onUpdateExpense={handleUpdateExpense}
                  onDeleteExpense={handleDeleteExpense}
                />
              )}

              {activeTab === 'stock' && (
                <StockTab 
                  stock={stock}
                  onAddStockItem={handleAddStockItem}
                  onUpdateStockItem={handleUpdateStockItem}
                  onDeleteStockItem={handleDeleteStockItem}
                  onQuickAdjust={handleQuickAdjustStock}
                />
              )}

              {activeTab === 'debtor' && (
                <DebtorTab 
                  debtors={debtors}
                  simulatedDate={simulatedDate}
                  onAddDebtor={handleAddDebtor}
                  onUpdateDebtor={handleUpdateDebtor}
                  onDeleteDebtor={handleDeleteDebtor}
                  onRepayDebt={handleRepayDebt}
                />
              )}

              {activeTab === 'reserve' && (
                <ReserveTab 
                  transactions={reserveTransactions}
                  simulatedDate={simulatedDate}
                  onAddTransaction={handleAddReserveTransaction}
                  onDeleteTransaction={handleDeleteReserveTransaction}
                />
              )}

              {activeTab === 'report' && (
                <ReportTab 
                  revenues={revenues}
                  expenses={expenses}
                  stock={stock}
                  debtors={debtors}
                  simulatedDate={simulatedDate}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsTab 
                  settings={settings}
                  onUpdateSettings={updateSettingsState}
                  onResetAllData={handleResetAllData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
