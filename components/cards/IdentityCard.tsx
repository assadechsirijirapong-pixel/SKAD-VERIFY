import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

export default function IdentityCard({ isVerified = false }: { isVerified?: boolean }) {
  return (
    <div className="relative w-full max-w-md mx-auto aspect-[8/5] rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-slate-100 border border-slate-200 shadow-xl">
      
      {/* ลวดลายพื้นหลังของการ์ด */}
      <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-300 via-transparent to-transparent"></div>

      {/* เนื้อหาภายในการ์ด */}
      <div className="relative h-full flex flex-col justify-between p-6">
        
        {!isVerified ? (
          // ❌ สถานะ: ยังไม่ยืนยันตัวตน (เบลอข้อมูล)
          <div className="absolute inset-0 backdrop-blur-md bg-white/40 flex flex-col items-center justify-center z-10 transition-all duration-500 hover:backdrop-blur-sm">
            <div className="bg-white p-4 rounded-full shadow-lg mb-4">
              <Lock className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">ยังไม่ได้ยืนยันตัวตน</h3>
            <button className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-full hover:bg-blue-700 hover:scale-105 transition-all shadow-md active:scale-95">
              ยืนยันความโปร่งใสได้เลย
            </button>
          </div>
        ) : (
          // ✅ สถานะ: ยืนยันตัวตนแล้ว (โชว์ข้อมูลชัดเจนแบบ ThaiD)
          <>
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-blue-900 tracking-tight">SKAD VERIFY</h2>
                <p className="text-xs text-blue-600 font-medium">Verified Digital Identity</p>
              </div>
              <div className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold shadow-sm border border-green-200">
                <ShieldCheck className="w-4 h-4" /> ผ่านการตรวจสอบ
              </div>
            </div>

            <div className="mt-auto">
              <p className="text-sm text-slate-500 mb-1">ชื่อ-นามสกุล</p>
              {/* ข้อมูลสมมติไปก่อน เดี๋ยวเราค่อยดึงจาก Database มาใส่ */}
              <p className="text-lg font-bold text-slate-800">นาย สมชาย โปร่งใส</p> 
              <div className="mt-4 flex justify-between items-end border-t border-slate-200/60 pt-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">สถานะ Blacklist</p>
                  <p className="text-sm font-semibold text-emerald-600">ไม่พบประวัติอาชญากรรม</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}