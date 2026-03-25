import { NextResponse } from "next/server";
import prisma from "@/lib/prisma"; // ดึง Prisma ที่เราเซ็ตอัปไว้มาใช้

export async function POST(request: Request) {
  try {
    // 1. รับข้อมูลที่ส่งมาจากหน้าเว็บ
    const body = await request.json();
    const { citizenId, firstName, lastName } = body;

    if (!citizenId || !firstName || !lastName) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบถ้วน" }, { status: 400 });
    }

    // 2. เช็คว่าเคยมีคนนี้ในระบบหรือยัง? ถ้าไม่มีให้สร้าง User ใหม่
    let user = await prisma.user.findUnique({
      where: { citizenId: citizenId },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          citizenId,
          firstName,
          lastName,
          trustScore: 100, // ให้คะแนนเริ่มต้นที่ 100
        },
      });
    }

    // 3. สุ่มยอดเงินทศนิยม (เช่น 1.01 - 1.99 บาท) เพื่อใช้ยืนยันตัวตน
    const randomAmount = Number((Math.random() * (1.99 - 1.01) + 1.01).toFixed(2));

    // 4. สร้างบิลรอยืนยันตัวตน (VerificationFlow)
    const verification = await prisma.verificationFlow.create({
      data: {
        userId: user.id,
        randomAmount: randomAmount,
        status: "PENDING", // สถานะ: รอโอนเงิน
      },
    });

    // 5. ส่งยอดเงินที่ต้องโอนกลับไปให้หน้าเว็บแสดงผล
    return NextResponse.json({
      message: "สร้างรายการสำเร็จ",
      verificationId: verification.id,
      randomAmount: randomAmount,
    });

  } catch (error) {
    console.error("Database Error:", error);
    return NextResponse.json({ error: "บันทึกข้อมูลไม่สำเร็จ" }, { status: 500 });
  }
}