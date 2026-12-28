// --------------------------------------------------
// 1) Define Contracts (Interfaces)
// --------------------------------------------------

interface IAuthenticator {
  verify(staffId: string): boolean;
}

interface IAttendanceRepository {
  recordCheckIn(staffId: string, timestamp: Date): void;
  getAllRecords(): string[];
}

// ฟังก์ชันนาฬิกาถูกแยกออกมาเพื่อให้ทดสอบเวลาได้
// AttendanceController จึงไม่ต้องสร้าง object หรือ new class ใด ๆ ภายในตัวเอง
 type Clock = () => Date;
const systemClock: Clock = () => new Date();

// --------------------------------------------------
// 2) Implement Authentication Components
// --------------------------------------------------

class FingerprintAuth implements IAuthenticator {
  constructor(private readonly enrolledStaffIds: string[]) {}

  public verify(staffId: string): boolean {
    const isVerified = this.enrolledStaffIds.includes(staffId);
    console.log(
      `[Fingerprint] ตรวจสอบ ${staffId}: ${isVerified ? "ผ่าน" : "ไม่ผ่าน"}`
    );
    return isVerified;
  }
}

class FaceScanAuth implements IAuthenticator {
  constructor(private readonly enrolledStaffIds: string[]) {}

  public verify(staffId: string): boolean {
    const isVerified = this.enrolledStaffIds.includes(staffId);
    console.log(
      `[Face Scan] ตรวจสอบ ${staffId}: ${isVerified ? "ผ่าน" : "ไม่ผ่าน"}`
    );
    return isVerified;
  }
}

// --------------------------------------------------
// 3) Implement Attendance Repository Component
// --------------------------------------------------

class InMemoryAttendanceRepo implements IAttendanceRepository {
  private readonly records: string[] = [];

  public recordCheckIn(staffId: string, timestamp: Date): void {
    const record = `${staffId} | Check-in: ${timestamp.toISOString()}`;
    this.records.push(record);
    console.log(`[AttendanceRepo] บันทึกเวลาแล้ว: ${record}`);
  }

  public getAllRecords(): string[] {
    // คืนสำเนาของ Array เพื่อไม่ให้โค้ดภายนอกแก้ไขข้อมูลภายในโดยตรง
    return [...this.records];
  }
}

// --------------------------------------------------
// 4) Main Component: AttendanceController
// รับ dependencies ผ่าน constructor และไม่สร้าง component เอง
// --------------------------------------------------

class AttendanceController {
  constructor(
    private readonly auth: IAuthenticator,
    private readonly repo: IAttendanceRepository,
    private readonly clock: Clock = systemClock
  ) {}

  public checkIn(staffId: string): void {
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
const demoClock: Clock = () => new Date("2026-12-28T02:00:00.000Z");

console.log("========== ตัวอย่างที่ 1: Fingerprint Authentication ==========");
const fingerprintRepo = new InMemoryAttendanceRepo();
const fingerprintController = new AttendanceController(
  new FingerprintAuth(["ST001", "ST002"]),
  fingerprintRepo,
  demoClock
);

fingerprintController.checkIn("ST001");
fingerprintController.checkIn("ST999");

console.log("\nรายการบันทึกจาก Fingerprint:");
fingerprintRepo.getAllRecords().forEach((record) => console.log(record));

console.log("\n========== ตัวอย่างที่ 2: Face Scan Authentication ==========");
const faceScanRepo = new InMemoryAttendanceRepo();
const faceScanController = new AttendanceController(
  new FaceScanAuth(["ST002", "ST003"]),
  faceScanRepo,
  demoClock
);

faceScanController.checkIn("ST002");

console.log("\nรายการบันทึกจาก Face Scan:");
faceScanRepo.getAllRecords().forEach((record) => console.log(record));
