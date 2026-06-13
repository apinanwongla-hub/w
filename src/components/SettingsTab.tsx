import React, { useState } from 'react';
import { AppSettings } from '../types';
import { 
  Settings, 
  Save, 
  RotateCcw, 
  ShieldAlert, 
  MapPin, 
  Phone, 
  User,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface SettingsTabProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onResetAllData: () => void;
}

export default function SettingsTab({
  settings,
  onUpdateSettings,
  onResetAllData,
}: SettingsTabProps) {
  const [factoryName, setFactoryName] = useState(settings.factoryName);
  const [logoText, setLogoText] = useState(settings.logoText);
  const [logoSubtext, setLogoSubtext] = useState(settings.logoSubtext);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  
  const [adminName, setAdminName] = useState(settings.adminName);
  const [adminRole, setAdminRole] = useState(settings.adminRole);

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      factoryName,
      logoText,
      logoSubtext,
      phone,
      address,
      adminName,
      adminRole,
      version: settings.version
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  const handleResetConfirmation = () => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการรีเซ็ตข้อมูลทั้งระบบ? การกระทำนี้จะล้างข้อมูล รายรับ รายจ่าย สต็อก และลูกหนี้ที่เพิ่มใหม่ทั้งหมดกลับเป็นยอดเริ่มต้น')) {
      onResetAllData();
      alert('รีเซ็ตข้อมูลระบบเป็นค่าเริ่มต้นเรียบร้อยแล้ว');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Settings title board */}
      <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <Settings size={22} />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-800">ตั้งค่าระบบ & ประมวลผลโรงงาน</h2>
            <p className="text-[11px] text-gray-400">ควบคุมข้อมูลส่วนบุคคล ชื่อหน่วยงาน เลขที่ผู้เสียภาษี และการรีเซ็ตข้อมูล</p>
          </div>
        </div>
        <span className="bg-gray-100 text-gray-500 font-semibold px-2.5 py-1 rounded text-xs">
          v{settings.version}
        </span>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-lg text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle size={18} className="text-[#2e7d32]" />
          บันทึกข้อมูลและแก้ไขรายละเอียดการตั้งค่าเรียบร้อยแล้ว ระบบจะอ้างอิงชื่อตามที่เปลี่ยนแปลงใหม่ทันที!
        </div>
      )}

      {/* Main Settings form card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="p-4 bg-gray-50/50 border-b border-gray-150 flex items-center gap-2">
          <h3 className="text-xs font-black uppercase text-gray-700 tracking-wider">โปรไฟล์สถานประกอบการโรงน้ำดื่ม</h3>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-650 mb-1.5">ชื่อโรงงานน้ำดื่มวิทยาการ</label>
              <input 
                type="text" 
                value={factoryName}
                onChange={(e) => setFactoryName(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-gray-650 mb-1.5">โลโก้ (ส่วนหน้า)</label>
                <input 
                  type="text" 
                  value={logoText}
                  onChange={(e) => setLogoText(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-650 mb-1.5">คำขยายย่อย</label>
                <input 
                  type="text" 
                  value={logoSubtext}
                  onChange={(e) => setLogoSubtext(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                <MapPin size={13} className="text-gray-400" /> ที่ตั้งและที่อยู่จดทะเบียนโรงงาน
              </label>
              <input 
                type="text" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                <Phone size={13} className="text-gray-400" /> เบอร์โทรศัพท์ติดต่อร้านค้า
              </label>
              <input 
                type="text" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5 space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <User size={13} /> ผู้รับผิดชอบควบคุมการเบิกจ่าย (แอดมินระบบ)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-650 mb-1.5">ชื่อแอดมิน / ผู้รับผิดชอบหลัก</label>
                <input 
                  type="text" 
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-650 mb-1.5">บทบาทหรือหน้าที่การทำงาน</label>
                <input 
                  type="text" 
                  value={adminRole}
                  onChange={(e) => setAdminRole(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <button 
              type="submit"
              className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Save size={15} /> บันทึกการตั้งค่า
            </button>
          </div>
        </form>
      </div>

      {/* Database control administration card */}
      <div className="bg-red-50/20 rounded-xl border border-red-200 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-red-100 text-red-650 rounded-lg">
            <ShieldAlert size={22} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-red-800">โซนอันตราย (เคมีภัณฑ์และการกู้คืนข้อมูล)</h3>
            <p className="text-xs text-red-600 leading-normal">
              กู้คืนประวัติและยอดเริ่มต้นที่ผู้พัฒนาได้เซ็ตติ้งไว้ การคลิกที่ปุ่มด้านล่างจะกวาดล้างข้อมูลประวัติและจำนวนสินค้าของคุณกลับเป็นค่าเริ่มต้นตามแบบภาพร่างต้นฉบับ
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-red-200/40">
          <button 
            type="button"
            onClick={handleResetConfirmation}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw size={15} /> รีเซ็ตฐานข้อมูลตัวอย่างทั้งหมด
          </button>
        </div>
      </div>
    </div>
  );
}
