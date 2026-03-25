'use client';

import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import 'leaflet/dist/leaflet.css';

// 📌 1. จำลองข้อมูลจาก Database (Mock Data) ระดับจังหวัด
const mockProvincesData = [
  {
    id: 1,
    name: 'เชียงใหม่',
    position: [18.7883, 98.9853], // พิกัดเชียงใหม่
    riskPercentage: 85,
    color: '#ef4444', // สีแดง
    topTrends: ['หลอกโอนเงินซื้อของ', 'ที่พัก/พลูวิลล่าทิพย์', 'บัตรคอนเสิร์ต'],
    liveFeed: [
      { type: 'เบอร์โทร', data: '0819991234', time: '2 นาทีที่แล้ว' },
      { type: 'บัญชี', data: '1234567890', time: '15 นาทีที่แล้ว' }
    ]
  },
  {
    id: 2,
    name: 'กรุงเทพมหานคร',
    position: [13.7563, 100.5018], // พิกัด กทม.
    riskPercentage: 92,
    color: '#b91c1c', // สีแดงเข้ม
    topTrends: ['แก๊งคอลเซ็นเตอร์', 'หลอกลงทุนออนไลน์', 'ลิงก์ดูดเงิน'],
    liveFeed: [
      { type: 'เบอร์โทร', data: '0987654321', time: 'เพิ่งรายงาน' },
      { type: 'บัญชี', data: '0981112222', time: '5 นาทีที่แล้ว' }
    ]
  },
  {
    id: 3,
    name: 'ชลบุรี',
    position: [13.3611, 100.9847], // พิกัดชลบุรี
    riskPercentage: 65,
    color: '#ea580c', // สีส้ม
    topTrends: ['หลอกทำงานออนไลน์', 'หลอกขายไอเทมเกม', 'หลอกกู้เงิน'],
    liveFeed: [
      { type: 'บัญชี', data: '5556667777', time: '1 ชั่วโมงที่แล้ว' }
    ]
  }
];

export default function RiskMap() {
  const [mounted, setMounted] = useState(false);
  // จำลองสถานะ Login (ถ้าเป็น true จะเห็นเลขเต็ม ถ้า false จะเซ็นเซอร์)
  const [isLoggedIn, setIsLoggedIn] = useState(false); 

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="text-center text-gray-500 flex items-center justify-center h-full">กำลังโหลดแผนที่ระบบ SKAD...</div>;

  // 🛡️ 2. Logic การทำ PDPA (เซ็นเซอร์ข้อมูลถ้ายังไม่ Login)
  const maskData = (text: string, type: string) => {
    if (isLoggedIn) return text; // ถ้า Login แล้ว โชว์เต็ม!
    
    if (type === 'เบอร์โทร') return `${text.slice(0, 3)}-xxx-${text.slice(-4)}`; // 081-xxx-1234
    if (type === 'บัญชี') return `${text.slice(0, 3)}-x-xxxxx-${text.slice(-1)}`; // 123-x-xxxxx-0
    return text;
  };

  return (
    <div className="h-full w-full rounded-3xl overflow-hidden relative" style={{ minHeight: '450px' }}>
      
      {/* ปุ่มจำลองการ Login เพื่อให้กรรมการดูระบบเซ็นเซอร์ */}
      <div className="absolute top-4 right-4 z-[400] bg-white p-2 rounded-xl shadow-md border border-gray-100 flex items-center gap-2 text-sm">
        <span className="font-medium text-gray-600">สถานะผู้ใช้:</span>
        <button 
          onClick={() => setIsLoggedIn(!isLoggedIn)}
          className={`px-3 py-1 rounded-lg font-bold transition-all ${isLoggedIn ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}
        >
          {isLoggedIn ? '✅ ยืนยันตัวตนแล้ว' : '❌ บุคคลทั่วไป'}
        </button>
      </div>

      <MapContainer center={[16.0, 100.0]} zoom={6} scrollWheelZoom={false} className="h-full w-full z-10">
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {/* 📍 3. วนลูปสร้างจุดจังหวัดบนแผนที่ */}
        {mockProvincesData.map(province => (
          <CircleMarker 
            key={province.id}
            center={province.position as [number, number]}
            radius={province.riskPercentage / 3} // ยิ่งเสี่ยงเยอะ วงยิ่งใหญ่
            pathOptions={{ fillColor: province.color, color: province.color, fillOpacity: 0.6, weight: 2 }}
          >
            {/* 📋 4. Popup ดึงข้อมูลเชิงลึก (Side Panel สไตล์) */}
            <Popup className="custom-popup" minWidth={280}>
              <div className="p-1 font-sans">
                
                {/* Header: ชื่อจังหวัด & เปอร์เซ็นต์ */}
                <div className="flex justify-between items-center border-b pb-2 mb-3">
                  <h3 className="font-extrabold text-lg text-gray-800">📍 จ.{province.name}</h3>
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-gray-500 font-medium">ความเสี่ยงรวม</span>
                    <span className="font-black text-xl" style={{ color: province.color }}>{province.riskPercentage}%</span>
                  </div>
                </div>

                {/* Section 1: Top 3 Scam Trends */}
                <div className="mb-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">🔥 Top 3 รูปแบบที่ระบาด</p>
                  <ul className="space-y-1">
                    {province.topTrends.map((trend, idx) => (
                      <li key={idx} className="text-sm text-gray-700 flex items-center gap-2">
                        <span className="bg-orange-100 text-orange-600 text-[10px] px-1.5 py-0.5 rounded font-bold">{idx + 1}</span> 
                        {trend}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Section 2: Live Feed & PDPA */}
                <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">🔴 Live Feed ล่าสุด</p>
                    {!isLoggedIn && <span className="text-[9px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded flex items-center gap-1">🔒 PDPA</span>}
                  </div>
                  
                  <div className="space-y-2">
                    {province.liveFeed.map((feed, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white p-1.5 rounded border border-gray-100 shadow-sm">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400">{feed.type}</span>
                          {/* ✨ โชว์ข้อมูลที่ผ่านการเซ็นเซอร์แล้ว */}
                          <span className={`text-sm font-mono ${!isLoggedIn ? 'text-gray-400 blur-[1px]' : 'text-gray-800 font-bold'}`}>
                            {maskData(feed.data, feed.type)}
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-400">{feed.time}</span>
                      </div>
                    ))}
                  </div>

                  {/* ปุ่มชวน Login */}
                  {!isLoggedIn && (
                    <div className="mt-2 text-center">
                      <Link href="/verify" className="text-[11px] text-violet-600 hover:text-violet-800 font-medium underline">
                        เข้าสู่ระบบเพื่อดูข้อมูลเต็ม
                      </Link>
                    </div>
                  )}
                </div>

              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}