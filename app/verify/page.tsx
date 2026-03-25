"use client";

import { useState } from "react";
import { ShieldCheck, CreditCard, QrCode, FileCheck } from "lucide-react";

import { useRouter } from 'next/navigation'; // 1. อย่าลืมนำเข้า useRouter ด้านบนสุดด้วยนะครับ (ถ้ายังไม่มี)

export default function VerifyPage() {
  const router = useRouter(); // 2. เพิ่มตัวแปร router สำหรับเปลี่ยนหน้า
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [verifyData, setVerifyData] = useState({ flowId: "", amount: 0 });
  const [formData, setFormData] = useState({ citizenId: "", firstName: "", lastName: "" });
  const [error, setError] = useState(''); // 3. เพิ่มตัวแปร error เพื่อเก็บข้อความแจ้งเตือน

  // 4. เปลี่ยนชื่อฟังก์ชันกลับเป็น handleStartVerify เพื่อให้ปุ่มด้านล่างหาเจอ
  const handleStartVerify = async (e: any) => {
    if (e && e.preventDefault) e.preventDefault(); 
    setLoading(true); // แก้กลับมาใช้ setLoading ให้ตรงกับบรรทัดที่ 8
    setError('');

    try {
      const res = await fetch('/api/verify/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        // ถ้าบันทึกสำเร็จ (200) ให้พาไปหน้าหลักทันที
        router.push('/'); 
      } else {
        const errData = await res.json();
        setError(errData.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }
    } catch (err) {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setLoading(false); // แก้กลับมาใช้ setLoading
    }
  };
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900">ยืนยันความโปร่งใส</h1>
          <p className="text-slate-500 mt-2">ทำตามขั้นตอนง่ายๆ เพื่อรับการ์ด Verified ของ SKAD</p>
        </div>

        {/* Stepper Bar */}
        <div className="flex justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -translate-y-1/2 z-0"></div>
          {[1, 2, 3].map((s) => (
            <div 
              key={s} 
              className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                step >= s ? "bg-blue-600 text-white scale-110 shadow-lg shadow-blue-200" : "bg-white text-slate-400 border-2 border-slate-200"
              }`}
            >
              {s}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          {step === 1 && (
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CreditCard size={40} />
              </div>
              <h2 className="text-xl font-bold mb-4 text-slate-800">ขั้นตอนที่ 1: ข้อมูลผู้ขาย</h2>
              
              <div className="space-y-4 mb-8 text-left">
                <div>
                  <label className="text-sm font-medium text-slate-700">เลขบัตรประชาชน (13 หลัก)</label>
                  <input 
                    type="text" 
                    maxLength={13}
                    placeholder="1234567890123"
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 font-semibold placeholder:text-gray-300 placeholder:font-normal"
                    onChange={(e) => setFormData({...formData, citizenId: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700">ชื่อจริง</label>
                    <input 
                      type="text" 
                      placeholder="สมชาย"
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 font-semibold placeholder:text-gray-300 placeholder:font-normal"
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">นามสกุล</label>
                    <input 
                      type="text" 
                      placeholder="ใจดี"
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 font-semibold placeholder:text-gray-300 placeholder:font-normalx"
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <button 
                onClick={handleStartVerify}
                disabled={loading}
                className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
              >
                {loading ? "กำลังบันทึกข้อมูล..." : "ไปขั้นตอนถัดไป"}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="text-center animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <QrCode size={40} />
              </div>
              <h2 className="text-xl font-bold mb-2 text-slate-800">ขั้นตอนที่ 2: โอนเงินยอดสุ่ม</h2>
              <p className="text-4xl font-black text-blue-600 my-4 tracking-wider">{verifyData.amount} บาท</p>
              <p className="text-sm text-slate-500 mb-8 bg-slate-50 p-4 rounded-lg border border-slate-100 italic">
                สำคัญ: ระบบตรวจสอบยอดจากเลขทศนิยม <br/>กรุณาโอนให้ตรงตามยอดที่ระบุเป๊ะๆ ครับ
              </p>
              <button 
                onClick={() => setStep(3)}
                className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all"
              >
                ฉันโอนเงินเรียบร้อยแล้ว
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="text-center animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <FileCheck size={40} />
              </div>
              <h2 className="text-xl font-bold mb-4">ขั้นตอนที่ 3: อัปโหลดสลิป</h2>
              <p className="text-slate-500 mb-8 text-sm">ระบบจะใช้เวลาตรวจสอบความถูกต้องของสลิปและชื่อบัญชี</p>
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 mb-8 hover:border-blue-400 transition-colors cursor-pointer group">
                <p className="text-slate-400 font-medium group-hover:text-blue-500">กดที่นี่เพื่ออัปโหลดสลิป</p>
              </div>
              <button className="w-full py-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100">
                ส่งข้อมูลเพื่อตรวจสอบ
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}