"use strict";
/**
 * Workshop 4 - Refactoring
 * ข้อ 1: Refactor Monolithic (God Class) เป็น Component-Based
 *
 * 4-Step Refactoring:
 * 1) ระบุปัญหา: ReportService เดิมสร้าง dependency ด้วย new เอง (Tight Coupling)
 * 2) สร้าง Contract: IReportFormatter, IReportStorage, IReportNotifier
 * 3) แยก Implementation: Pdf/Csv, LocalDisk/Cloud, Email/LINE
 * 4) Dependency Injection: ส่ง component ผ่าน constructor
 */
// --------------------------------------------------
// Step 3: Implement Components
// --------------------------------------------------
class PdfFormatter {
    format(title, content) {
        console.log(`[PDF Formatter] กำลังสร้างไฟล์ PDF: "${title}"`);
        return `<<PDF>> ${title}\n${content} <</PDF>>`;
    }
}
class CsvFormatter {
    escapeCsv(value) {
        // ครอบค่าด้วยเครื่องหมายคำพูด และ escape เครื่องหมายคำพูดภายในข้อความ
        return `"${value.replace(/"/g, '""')}"`;
    }
    format(title, content) {
        console.log(`[CSV Formatter] กำลังสร้างไฟล์ CSV: "${title}"`);
        return `Title,Content\n${this.escapeCsv(title)},${this.escapeCsv(content)}`;
    }
}
class LocalDiskStorage {
    save(filename, data) {
        console.log(`[LocalStorage] บันทึกไฟล์ลงโฟลเดอร์ D:/reports/${filename}.pdf`);
    }
}
class CloudStorage {
    save(filename, data) {
        console.log(`[CloudStorage] อัปโหลดไฟล์ "${filename}" ไปยัง Cloud Storage สำเร็จ`);
    }
}
class EmailNotifier {
    send(recipient, data) {
        console.log(`[Email Sender] ส่งรายงานไปที่อีเมล: ${recipient}`);
    }
}
class LineNotifier {
    send(recipient, data) {
        console.log(`[LINE Notifier] ส่งรายงานไปยัง LINE ของ ${recipient} สำเร็จ`);
    }
}
// --------------------------------------------------
// Step 4: Apply Dependency Injection
// ReportService ไม่รู้จัก implementation ที่นำมาใช้จริง
// และไม่มีการ new component ภายในคลาสนี้
// --------------------------------------------------
class ReportService {
    constructor(formatter, storage, notifier) {
        this.formatter = formatter;
        this.storage = storage;
        this.notifier = notifier;
    }
    generateAndSend(title, content, recipient) {
        // 1. ตรวจสอบข้อมูล
        if (!title.trim() || !recipient.trim()) {
            console.log("❌ ข้อมูลไม่ครบถ้วน");
            return;
        }
        // 2. สร้างรายงานผ่าน Formatter ที่ถูกส่งเข้ามา
        const fileData = this.formatter.format(title, content);
        // 3. บันทึกผ่าน Storage ที่ถูกส่งเข้ามา
        this.storage.save(title, fileData);
        // 4. แจ้งเตือนผ่าน Notifier ที่ถูกส่งเข้ามา
        this.notifier.send(recipient, fileData);
        console.log("✅ ดำเนินการเสร็จสมบูรณ์");
    }
}
// --------------------------------------------------
// Test Swapability: สลับชุด Components ได้โดยไม่แก้ ReportService
// --------------------------------------------------
console.log("========== ชุดที่ 1: PDF + Local Disk + Email ==========");
const pdfReportService = new ReportService(new PdfFormatter(), new LocalDiskStorage(), new EmailNotifier());
pdfReportService.generateAndSend("Q1_Sales", "ยอดขายรวม 500,000 บาท", "boss@company.com");
console.log("\n========== ชุดที่ 2: CSV + Cloud + LINE ==========");
const csvReportService = new ReportService(new CsvFormatter(), new CloudStorage(), new LineNotifier());
csvReportService.generateAndSend("Q1_Sales", "ยอดขายรวม 500,000 บาท", "หัวหน้าฝ่ายขาย");
