"use strict";
// --------------------------------------------------
// 1) Define Contracts (Interfaces)
// --------------------------------------------------
const systemClock = () => new Date();
// --------------------------------------------------
// 2) Implement Authentication Components
// --------------------------------------------------
class FingerprintAuth {
    constructor(enrolledStaffIds) {
        this.enrolledStaffIds = enrolledStaffIds;
    }
    verify(staffId) {
        const isVerified = this.enrolledStaffIds.includes(staffId);
        console.log(`[Fingerprint] ตรวจสอบ ${staffId}: ${isVerified ? "ผ่าน" : "ไม่ผ่าน"}`);
        return isVerified;
    }
}
class FaceScanAuth {
    constructor(enrolledStaffIds) {
        this.enrolledStaffIds = enrolledStaffIds;
    }
    verify(staffId) {
        const isVerified = this.enrolledStaffIds.includes(staffId);
        console.log(`[Face Scan] ตรวจสอบ ${staffId}: ${isVerified ? "ผ่าน" : "ไม่ผ่าน"}`);
        return isVerified;
    }
}
// --------------------------------------------------
// 3) Implement Attendance Repository Component
// --------------------------------------------------
class InMemoryAttendanceRepo {
    constructor() {
        this.records = [];
    }
    recordCheckIn(staffId, timestamp) {
        const record = `${staffId} | Check-in: ${timestamp.toISOString()}`;
        this.records.push(record);
        console.log(`[AttendanceRepo] บันทึกเวลาแล้ว: ${record}`);
    }
    getAllRecords() {
        // คืนสำเนาของ Array เพื่อไม่ให้โค้ดภายนอกแก้ไขข้อมูลภายในโดยตรง
        return [...this.records];
    }
}
// --------------------------------------------------
// 4) Main Component: AttendanceController
// รับ dependencies ผ่าน constructor และไม่สร้าง component เอง
// --------------------------------------------------
class AttendanceController {
    constructor(auth, repo, clock = systemClock) {
        this.auth = auth;
        this.repo = repo;
        this.clock = clock;
    }
    checkIn(staffId) {
        if (!staffId.trim()) {
            console.log("❌ กรุณาระบุรหัสพนักงาน");
            return;
        }
        // ต้องตรวจสอบตัวตนก่อนบันทึกเวลาเสมอ
        const isVerified = this.auth.verify(staffId);
        if (!isVerified) {
            console.log(`❌ ไม่สามารถบันทึกเวลาได้: ไม่พบพนักงาน ${staffId}`);
            return;
        }
        this.repo.recordCheckIn(staffId, this.clock());
        console.log(`✅ พนักงาน ${staffId} บันทึกเวลาเข้างานสำเร็จ`);
    }
}
// --------------------------------------------------
// 5) Assemble components และทดลองใช้งาน
// สามารถเปลี่ยนวิธีตรวจสอบตัวตนได้ โดยไม่แก้ AttendanceController
// --------------------------------------------------
// กำหนดเวลาตัวอย่างให้คงที่ เพื่อให้ผลการทดลองเหมือนเดิมทุกครั้ง
const demoClock = () => new Date("2026-12-28T02:00:00.000Z");
console.log("========== ตัวอย่างที่ 1: Fingerprint Authentication ==========");
const fingerprintRepo = new InMemoryAttendanceRepo();
const fingerprintController = new AttendanceController(new FingerprintAuth(["ST001", "ST002"]), fingerprintRepo, demoClock);
fingerprintController.checkIn("ST001");
fingerprintController.checkIn("ST999");
console.log("\nรายการบันทึกจาก Fingerprint:");
fingerprintRepo.getAllRecords().forEach((record) => console.log(record));
console.log("\n========== ตัวอย่างที่ 2: Face Scan Authentication ==========");
const faceScanRepo = new InMemoryAttendanceRepo();
const faceScanController = new AttendanceController(new FaceScanAuth(["ST002", "ST003"]), faceScanRepo, demoClock);
faceScanController.checkIn("ST002");
console.log("\nรายการบันทึกจาก Face Scan:");
faceScanRepo.getAllRecords().forEach((record) => console.log(record));
