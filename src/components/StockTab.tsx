import React, { useState } from 'react';
import { StockItem } from '../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Package, 
  AlertTriangle, 
  CheckCircle,
  X,
  FileSpreadsheet,
  Gauge,
  ArrowUpDown
} from 'lucide-react';

interface StockTabProps {
  stock: StockItem[];
  onAddStockItem: (item: Omit<StockItem, 'id' | 'status'>) => void;
  onUpdateStockItem: (id: string, updated: Omit<StockItem, 'id' | 'status'>) => void;
  onDeleteStockItem: (id: string) => void;
  onQuickAdjust: (id: string, newAmt: number) => void;
}

export default function StockTab({
  stock,
  onAddStockItem,
  onUpdateStockItem,
  onDeleteStockItem,
  onQuickAdjust,
}: StockTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'low'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);

  // Quick adjust popover state
  const [quickAdjustId, setQuickAdjustId] = useState<string | null>(null);
  const [quickAdjustVal, setQuickAdjustVal] = useState('');

  // Form States
  const [name, setName] = useState('');
  const [remaining, setRemaining] = useState('');
  const [min, setMin] = useState('');
  const [unit, setUnit] = useState('ชิ้น');

  // Filter
  const filteredStock = stock.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || item.remaining <= item.min;
    return matchesSearch && matchesType;
  });

  const lowStockCount = stock.filter(item => item.remaining <= item.min).length;

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setRemaining('');
    setMin('');
    setUnit('ชิ้น');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: StockItem) => {
    setEditingItem(item);
    setName(item.name);
    setRemaining(item.remaining.toString());
    setMin(item.min.toString());
    setUnit(item.unit);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !remaining || !min) return;

    const parsedRemaining = parseInt(remaining);
    const parsedMin = parseInt(min);
    if (isNaN(parsedRemaining) || isNaN(parsedMin)) return;

    const itemData = {
      name: name.trim(),
      remaining: parsedRemaining,
      min: parsedMin,
      unit
    };

    if (editingItem) {
      onUpdateStockItem(editingItem.id, itemData);
    } else {
      onAddStockItem(itemData);
    }
    setIsModalOpen(false);
  };

  const handleQuickAdjustSubmit = (id: string) => {
    const amt = parseInt(quickAdjustVal);
    if (isNaN(amt)) return;
    onQuickAdjust(id, amt);
    setQuickAdjustId(null);
    setQuickAdjustVal('');
  };

  return (
    <div className="space-y-6">
      {/* Visual Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-700 to-blue-800 p-5 rounded-xl text-white shadow-xs flex justify-between items-center">
          <div>
            <p className="text-blue-100 text-xs">วัตถุดิบทั้งหมดในระบบ</p>
            <p className="text-3xl font-black mt-1">{stock.length} <span className="text-sm font-normal text-blue-200">ประเภท</span></p>
          </div>
          <div className="p-3 bg-white/10 rounded-lg">
            <Package size={28} />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-600 to-amber-700 p-5 rounded-xl text-white shadow-xs flex justify-between items-center">
          <div>
            <p className="text-orange-100 text-xs">วัตถุดิบใกล้หมด (ต้องสั่งด่วน)</p>
            <p className="text-3xl font-black mt-1">{lowStockCount} <span className="text-sm font-normal text-orange-200">ประเภท</span></p>
          </div>
          <div className="p-3 bg-white/10 rounded-lg">
            <AlertTriangle size={28} />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-green-700 p-5 rounded-xl text-white shadow-xs flex justify-between items-center">
          <div>
            <p className="text-emerald-100 text-xs">สถานะความพร้อมอุปกรณ์</p>
            <p className="text-3xl font-black mt-1">
              {((stock.length - lowStockCount) / stock.length * 100).toFixed(0)}%
            </p>
          </div>
          <div className="p-3 bg-white/10 rounded-lg">
            <Gauge size={28} />
          </div>
        </div>
      </div>

      {/* Control Area */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          {/* Search Box */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input 
              type="text" 
              placeholder="ค้นหาชื่อสินค้าหรือบรรจุภัณฑ์..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50"
            />
          </div>

          {/* Quick Filters */}
          <div className="bg-gray-100 p-1 rounded-lg flex items-center gap-1 self-start sm:self-auto">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                filterType === 'all' 
                  ? 'bg-white text-blue-700 shadow-xs' 
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              วัตถุดิบทั้งหมด ({stock.length})
            </button>
            <button
              onClick={() => setFilterType('low')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1 ${
                filterType === 'low' 
                  ? 'bg-[#ffebee] text-red-650 shadow-xs' 
                  : 'text-gray-500 hover:text-red-500'
              }`}
            >
              ใกล้หมด ({lowStockCount})
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-gray-650 hover:bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={16} /> ออกรายงานใบเบิก
          </button>
          <button 
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-sm font-bold flex items-center gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Plus size={16} /> บันทึกรหัสน้ำดื่ม/พลาสติกใหม่
          </button>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-150 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-sm font-bold text-gray-800">สต็อกคงคลังและขีดจำกัดขั้นต่ำ</h3>
          <span className="text-[11px] text-gray-400">หน่วยวัดสำหรับการเบิกใช้ตรวจสอบพัสดุ</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100">
              <tr>
                <th className="py-3.5 px-6 font-medium">ชื่อวัตถุดิบ / สินค้า</th>
                <th className="py-3.5 px-6 font-medium text-center">คงเหลือปัจจุบัน</th>
                <th className="py-3.5 px-6 font-medium text-center">มาตรฐานขั้นต่ำ</th>
                <th className="py-3.5 px-6 font-medium text-center">หน่วยนับ</th>
                <th className="py-3.5 px-6 font-medium text-center">สถานะสต็อก</th>
                <th className="py-3.5 px-6 font-medium text-center">ปรับจูนด่วน</th>
                <th className="py-3.5 px-6 font-medium text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-750">
              {filteredStock.length > 0 ? (
                filteredStock.map(item => {
                  const isLow = item.remaining <= item.min;
                  const percentOfMin = item.min > 0 ? (item.remaining / item.min) * 100 : 100;

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-3.5 px-6 font-bold text-gray-850">{item.name}</td>
                      <td className="py-3.5 px-6 text-center">
                        <div className="space-y-1">
                          <span className={`text-base font-black ${isLow ? 'text-red-500 font-mono font-black' : 'text-gray-800'}`}>
                            {item.remaining.toLocaleString()}
                          </span>
                          {/* Mini visual fill gauge line */}
                          <div className="w-24 mx-auto bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              style={{ width: `${Math.min(100, percentOfMin)}%` }}
                              className={`h-full ${isLow ? 'bg-red-500' : 'bg-green-500'}`}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-center text-gray-500 font-medium">{item.min}</td>
                      <td className="py-3.5 px-6 text-center">
                        <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-0.5 rounded font-medium">
                          {item.unit}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        {isLow ? (
                          <span className="bg-red-55 border border-red-100 text-red-500 px-2.5 py-0.5 rounded text-[11px] font-black inline-flex items-center gap-1">
                            <AlertTriangle size={11} className="text-red-500 animate-pulse" /> ต่ำกว่าเกณฑ์
                          </span>
                        ) : (
                          <span className="bg-emerald-50 border border-emerald-100 text-emerald-600 px-2.5 py-0.5 rounded text-[11px] font-bold inline-flex items-center gap-1">
                            <CheckCircle size={11} className="text-emerald-500" /> ปกติ
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-center whitespace-nowrap">
                        {quickAdjustId === item.id ? (
                          <div className="flex items-center gap-1 justify-center max-w-[124px] mx-auto">
                            <input 
                              type="number" 
                              placeholder="เช่น +50, -10"
                              value={quickAdjustVal}
                              onChange={(e) => setQuickAdjustVal(e.target.value)}
                              className="w-16 p-1 text-xs border border-blue-400 rounded focus:outline-none"
                              autoFocus
                            />
                            <button 
                              onClick={() => handleQuickAdjustSubmit(item.id)}
                              className="bg-blue-600 text-white rounded p-1 text-xs hover:bg-blue-700"
                            >
                              ตกลง
                            </button>
                            <button 
                              onClick={() => setQuickAdjustId(null)}
                              className="bg-gray-300 text-gray-700 rounded p-1 text-xs hover:bg-gray-400"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setQuickAdjustId(item.id);
                              setQuickAdjustVal('');
                            }}
                            className="text-xs text-blue-600 hover:text-blue-800 border border-blue-200 hover:border-blue-500 px-2.5 py-1 rounded inline-flex items-center gap-1 transition-all"
                          >
                            <ArrowUpDown size={11} /> เพิ่ม/ลดสต็อก
                          </button>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <div className="flex justify-center gap-1.5">
                          <button 
                            onClick={() => handleOpenEdit(item)}
                            className="p-1 hover:bg-gray-100 text-gray-400 hover:text-blue-600 rounded transition-colors"
                            title="แก้ไขรายละเอียดสต็อก"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button 
                            onClick={() => onDeleteStockItem(item.id)}
                            className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded transition-colors"
                            title="ลบรายการสินค้า"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    ไม่พบรายการพัสดุในคลังพัสดุ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Form Modal popup */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm">
                {editingItem ? 'แก้ไขรายละเอียดตัวเลือกวัตถุดิบ' : 'ลงทะเบียนสินค้า/วัตถุดิบเพิ่ม'}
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
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">ชื่อสินค้าหรือวัตถุดิบคลัง</label>
                <input 
                  type="text" 
                  required
                  placeholder="เช่น ม้วนพลาสติกซีล, น้ำขวด 350 ml" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">จำนวนคงเหลือตั้งต้น</label>
                  <input 
                    type="number"
                    required
                    placeholder="เช่น 100" 
                    value={remaining}
                    onChange={(e) => setRemaining(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">ขีดจำกัดเตือนขั้นต่ำ</label>
                  <input 
                    type="number"
                    required
                    placeholder="เช่น 20" 
                    value={min}
                    onChange={(e) => setMin(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">หน่วยนับ</label>
                <select 
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="ชิ้น">ชิ้น (เช่น ฝาขวด, ซอง, กล่อง)</option>
                  <option value="ถัง">ถัง (ถังเปล่า, ถังพลาสติก 18.9 ลิตร)</option>
                  <option value="แพ็ค">แพ็ค (แพ็คน้ำดื่ม 1.5 ลิตร)</option>
                  <option value="ขวด">ขวด (ขวดเปล่า 600 มล)</option>
                  <option value="กิโลกรัม">กิโลกรัม (เม็ดพลาสติก, สารกรองคลอรีน)</option>
                  <option value="ม้วน">ม้วน (ม้วนฝาฟอยล์, ซีลคอขวด)</option>
                </select>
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
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold cursor-pointer"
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
