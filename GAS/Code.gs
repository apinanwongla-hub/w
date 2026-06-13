/**
 * Google Apps Script for Water Factory Management App
 * ระบบจัดการโรงงานน้ำดื่ม - เชื่อมโยงข้อมูลกับ Google Sheets เป็น Database
 * 
 * วิธีใช้งาน:
 * 1. สร้าง Google Sheet ใหม่
 * 2. ไปที่ ส่วนขยาย (Extensions) > Apps Script
 * 3. ลบโค้ดเดิมออกทั้งหมด แล้ววางโค้ดไฟล์นี้ลงไป
 * 4. คลิกปุ่ม 'เลือกฟังก์ชัน' ด้านบน เลือก 'initializeDatabase' แล้วกดปุ่ม 'เรียกใช้' (Run)
 * 5. กด บันทึก และกดปุ่ม 'ทำให้ใช้งานได้' (Deploy) > 'การทำให้ใช้งานได้ใหม่' (New Deployment)
 * 6. เลือกประเภทเป็น 'เว็บแอป' (Web App)
 * 7. ตั้งค่า:
 *    - อธิบาย: ระบบโรงน้ำดื่ม
 *    - ผู้มีสิทธิ์เข้าถึง: ทุกคน (Anyone)
 *    - ทำงานในฐานะ: ตัวคุณ (Me)
 * 8. คัดลอก URL ของเว็บแอปที่ได้ ไปใช้งานแชร์เป็นเว็บแอป หรือใช้สำหรับเชื่อมต่อ Sync ข้อมูล!
 */

// ชื่อแท็บใน Google Sheets
const SHEETS = {
  REVENUES: 'Revenues_รายรับ',
  EXPENSES: 'Expenses_รายจ่าย',
  STOCK: 'Stock_คลังสินค้า',
  DEBTORS: 'Debtors_ลูกหนี้',
  RESERVE: 'Reserve_เงินสำรอง',
  SETTINGS: 'Settings_ตั้งค่า'
};

/**
 * ฟังก์ชันสร้างแผ่นงานเริ่มต้น หากยังไม่มี
 * จะถูกเรียกใช้อัตโนมัติในครั้งแรกเพื่อตั้งค่าโครงสร้างแถวข้อมูลแผ่นงาน
 */
function initializeDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. ตารางรายรับ
  setupSheet(ss, SHEETS.REVENUES, [
    'ID (รหัส)', 'Date (วันที่)', 'Customer (ลูกค้า)', 'Product (สินค้า)', 'Amount (จำนวนเงิน)'
  ], '#4CAF50');
  
  // 2. ตารางรายจ่าย
  setupSheet(ss, SHEETS.EXPENSES, [
    'ID (รหัส)', 'Date (วันที่)', 'Category (หมวดหมู่)', 'Details (รายละเอียด)', 'Amount (จำนวนเงิน)'
  ], '#F44336');
  
  // 3. ตารางคลังสินค้า
  setupSheet(ss, SHEETS.STOCK, [
    'ID (รหัส)', 'Name (ชื่อคลัง)', 'Remaining (คงเหลือ)', 'Min (ขั้นต่ำ)', 'Unit (หน่วย)', 'Status (สถานะ)'
  ], '#FF9800');
  
  // 4. ตารางลูกหนี้
  setupSheet(ss, SHEETS.DEBTORS, [
    'ID (รหัส)', 'Name (ชื่อ)', 'Phone (เบอร์โทร)', 'TotalDebt (หนี้ทั้งหมด)', 'RemainingDebt (หนี้เหลือ)', 'LastUpdated (อัปเดตล่าสุด)', 'HistoryJSON (ประวัติชำระ)'
  ], '#9C27B0');
  
  // 5. ตารางเงินหมุนเวียนสำรอง
  setupSheet(ss, SHEETS.RESERVE, [
    'ID (รหัส)', 'Date (วันที่)', 'Type (ประเภท)', 'Amount (จำนวน)', 'Details (รายละเอียด)', 'Category (หมวดหมู่)', 'RefExpenseId (อ้างอิงรายจ่าย)'
  ], '#00BCD4');
  
  // 6. ตารางตั้งค่าระบบ
  setupSheet(ss, SHEETS.SETTINGS, [
    'Key (คีย์)', 'Value (ค่าคอนฟิก)'
  ], '#607D8B');
  
  // เติมข้อมูลเริ่มต้นสำหรับการตั้งค่า หากหน้าว่างเปล่า
  const settingsSheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (settingsSheet.getLastRow() <= 1) {
    const defaultSettings = [
      ['factoryName', 'โรงน้ำดื่มชุมชน สุขภาพดี'],
      ['version', '1.2.0'],
      ['logoText', 'สระแก้ว วอเตอร์'],
      ['logoSubtext', 'โรงงานผลิตน้ำดื่มสะอาดคุณภาพระดับพรีเมียม'],
      ['address', '999 หมู่ 1 ต.ท่าเกษม อ.เมือง จ.สระแก้ว 27000'],
      ['phone', '081-234-5678'],
      ['adminName', 'ผอ. สมศักดิ์ รักดี'],
      ['adminRole', 'ผู้จัดการสูงสุด']
    ];
    settingsSheet.getRange(2, 1, defaultSettings.length, 2).setValues(defaultSettings);
  }
  
  Logger.log('สร้างและรีเซ็ตโครงสร้างฐานข้อมูลตารางสำหรับโรงผลิตน้ำดื่มเสร็จสมบูรณ์เรียบร้อยแล้ว!');
}

/**
 * ฟังก์ชันช่วยสร้างแท็บและจัดแต่งหัวตารางแบบมืออาชีพ
 */
function setupSheet(ss, sheetName, headers, headerColor) {
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  
  // เติมหัวตารางหากตารางว่างเปล่า
  if (sheet.getLastRow() === 0 || sheet.getRange(1, 1).getValue() === '') {
    sheet.clear();
    const range = sheet.getRange(1, 1, 1, headers.length);
    range.setValues([headers]);
    range.setFontWeight('bold');
    range.setFontColor('#FFFFFF');
    range.setBackground(headerColor);
    range.setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
    
    // ตั้งขนาดคอลัมน์อัตโนมัติให้สวยงาม
    for (let i = 1; i <= headers.length; i++) {
      sheet.autoResizeColumn(i);
    }
  }
}

/**
 * การตอบสนองต่อคำขอแบบ GET (สำหรับดาวน์โหลดดึงข้อมูลทั้งหมด หรือรับหน้า HTML สำหรับแสดงผล)
 */
function doGet(e) {
  const action = e && e.parameter && e.parameter.action;
  
  // กรณีเรียกใช้ API ดึงฐานข้อมูลทั้งหมด
  if (action === 'getData' || action === 'fetchData') {
    return ContentService.createTextOutput(JSON.stringify(getAllData()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  // โดยดีฟอลต์ จะส่งกลับหน้าเว็บ HTML สตรีมมิ่งที่เรียบหรูและตอบสนองได้รวดเร็ว
  const template = HtmlService.createTemplateFromFile('Index');
  return template.evaluate()
    .setTitle('ระบบจัดการบัญชีและคลังสินค้าโรงงานน้ำดื่ม')
    .setSandboxMode(HtmlService.SandboxMode.IFRAME)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * การตอบสนองต่อคำขอแบบ POST (สำหรับบันทึก/แก้ไข/อัปเดตข้อมูลทั้งหมดจากตัวโปรแกรม)
 */
function doPost(e) {
  try {
    const postData = JSON.parse(e.postData.contents);
    const action = postData.action;
    
    if (action === 'saveData') {
      const db = postData.data;
      if (!db) {
        throw new Error('ไม่พบออบเจกต์ข้อมูล data');
      }
      
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      
      if (db.revenues) saveToSheet(ss, SHEETS.REVENUES, db.revenues, ['id', 'date', 'customer', 'product', 'amount']);
      if (db.expenses) saveToSheet(ss, SHEETS.EXPENSES, db.expenses, ['id', 'date', 'category', 'details', 'amount']);
      if (db.stock) saveToSheet(ss, SHEETS.STOCK, db.stock, ['id', 'name', 'remaining', 'min', 'unit', 'status']);
      if (db.debtors) saveToSheet(ss, SHEETS.DEBTORS, db.debtors, ['id', 'name', 'phone', 'totalDebt', 'remainingDebt', 'lastUpdated', 'history']);
      if (db.reserveTransactions) saveToSheet(ss, SHEETS.RESERVE, db.reserveTransactions, ['id', 'date', 'type', 'amount', 'details', 'category', 'refExpenseId']);
      if (db.settings) saveSettingsSheet(ss, db.settings);
      
      return ContentService.createTextOutput(JSON.stringify({ success: true, message: 'บันทึกฐานข้อมูลลง Google Sheet สำเร็จแล้ว' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: 'ไม่พบฟังก์ชันที่เรียกใช้งานที่ถูกต้อง' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * ดึงข้อมูลทั้งหมดจากทุกตารางชีทเพื่อส่งกลับไปให้แอปพลิเคชัน
 */
function getAllData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  return {
    revenues: readFromSheet(ss, SHEETS.REVENUES, ['id', 'date', 'customer', 'product', 'amount']),
    expenses: readFromSheet(ss, SHEETS.EXPENSES, ['id', 'date', 'category', 'details', 'amount']),
    stock: readFromSheet(ss, SHEETS.STOCK, ['id', 'name', 'remaining', 'min', 'unit', 'status']),
    debtors: readFromSheet(ss, SHEETS.DEBTORS, ['id', 'name', 'phone', 'totalDebt', 'remainingDebt', 'lastUpdated', 'history']),
    reserveTransactions: readFromSheet(ss, SHEETS.RESERVE, ['id', 'date', 'type', 'amount', 'details', 'category', 'refExpenseId']),
    settings: readSettingsSheet(ss)
  };
}

/**
 * ฟังก์ชันช่วยอ่านข้อมูลจากชีทมาแปลงเป็น JSON ออบเจกต์
 */
function readFromSheet(ss, sheetName, fields) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  
  const values = sheet.getRange(2, 1, lastRow - 1, fields.length).getValues();
  return values.map(row => {
    const item = {};
    fields.forEach((field, i) => {
      let val = row[i];
      // แปลงข้อมูลประเภท JSON string เป็น object เช่น ประวัติลูกหนี้
      if (field === 'history' && typeof val === 'string' && val !== '') {
        try {
          val = JSON.parse(val);
        } catch (e) {
          val = [];
        }
      }
      item[field] = val;
    });
    return item;
  });
}

/**
 * ฟังก์ชันช่วยเขียนข้อมูลทั้งหมดทับลงในชีท
 */
function saveToSheet(ss, sheetName, items, fields) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  
  // เคลียร์ข้อมูลเดิมทั้งหมด (เก็บหัวตารางบรรทัดแรกไว้)
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  
  if (items.length === 0) return;
  
  const values = items.map(item => {
    return fields.map(field => {
      let val = item[field];
      if (field === 'history') {
        val = JSON.stringify(val || []);
      }
      return val === undefined ? '' : val;
    });
  });
  
  sheet.getRange(2, 1, values.length, fields.length).setValues(values);
}

/**
 * ฟังก์ชันเฉพาะสำหรับอ่านการตั้งค่าระบบหน้ากำหนดการตั้งค่าแบบ Key-Value
 */
function readSettingsSheet(ss) {
  const sheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (!sheet) return {};
  
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return {};
  
  const values = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  const settings = {};
  values.forEach(row => {
    settings[row[0]] = row[1];
  });
  return settings;
}

/**
 * ฟังก์ชันเฉพาะสำหรับบันทึกการตั้งค่าระบบลงชีทแบบ Key-Value คีย์คู่
 */
function saveSettingsSheet(ss, settingsObj) {
  const sheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (!sheet) return;
  
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  
  const keys = Object.keys(settingsObj);
  if (keys.length === 0) return;
  
  const values = keys.map(key => [key, settingsObj[key]]);
  sheet.getRange(2, 1, values.length, 2).setValues(values);
}
