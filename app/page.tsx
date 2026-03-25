'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic'; // 🌟 1. นำเข้าคำสั่ง dynamic เพื่อกันแผนที่พัง

// 🌟 2. นำเข้าแผนที่ RiskMap แบบไม่ทำ SSR (สำคัญมากสำหรับ Next.js)
const RiskMap = dynamic(() => import('./RiskMap'), { ssr: false });

export default function Home() {
  const [chatText, setChatText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [aiData, setAiData] = useState<{ riskScore: number; analysis: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const analyzeData = async () => {
    if (!chatText && !imageBase64) return alert('กรุณาวางข้อความแชท หรือแนบรูปภาพก่อนครับ');
    setIsLoading(true);
    setAiData(null);
    
    try {
      const response = await fetch('/api/ai/analyze-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: chatText, imageBase64 }),
      });
      const data = await response.json();
      
      if(data.riskScore !== undefined) {
        setAiData(data);
      } else {
        setAiData({ riskScore: 0, analysis: data.error || '❌ ระบบขัดข้อง' });
      }
    } catch (error) {
      setAiData({ riskScore: 0, analysis: '❌ ระบบ AI ขัดข้องชั่วคราว' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-indigo-50 to-white text-gray-800 font-sans p-6 md:p-10">
      
      <nav className="max-w-7xl mx-auto flex justify-between items-center mb-16">
        <h1 className="text-3xl font-extrabold text-violet-800 tracking-wider">SKAD</h1>
        <Link href="/verify" className="bg-white text-violet-700 font-semibold py-2.5 px-6 rounded-full shadow-md hover:shadow-lg transition-all border border-violet-100">
          เข้าสู่ระบบ / ยืนยันตัวตน
        </Link>
      </nav>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* คอลัมน์ซ้าย: AI Assistant (ยังอยู่ครบ!) */}
        <div className="flex flex-col gap-10">
          <div className="mb-2">
            <h2 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">หยุด!</span> ก่อนโอน <br />
              <span className="text-violet-800">เช็คให้ชัวร์กับ SKAD</span>
            </h2>
            <p className="text-gray-600 max-w-lg">ฐานข้อมูลคนโกงและผู้ช่วย AI ตรวจสอบความเสี่ยงก่อนตัดสินใจทำธุรกรรม</p>
          </div>

          <div className="bg-white p-7 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.05)] border border-gray-50">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl text-violet-600">🤖</span>
              <h3 className="font-bold text-xl text-gray-800">SKAD AI Assistant</h3>
            </div>
            
            {imagePreview && (
              <div className="relative mb-4 inline-block">
                <img src={imagePreview} alt="Preview" className="h-32 object-cover rounded-xl border-2 border-violet-200 shadow-sm" />
                <button onClick={clearImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 shadow-md">✕</button>
              </div>
            )}

            <textarea 
              rows={4}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="วางข้อความแชทที่น่าสงสัยที่นี่..."
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 mb-5 focus:outline-none focus:ring-2 focus:ring-violet-300 transition-all resize-none text-gray-800"
            ></textarea>
            
            <div className="flex gap-4">
              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
              <button 
                onClick={() => fileInputRef.current?.click()} 
                className="flex-1 bg-white border-2 border-violet-100 text-violet-600 font-medium px-4 py-4 rounded-2xl hover:bg-gray-50 transition-all flex justify-center items-center gap-2"
              >
                📎 แนบรูปภาพ
              </button>
              
              <button 
                onClick={analyzeData}
                disabled={isLoading}
                className={`flex-[2] ${isLoading ? 'bg-violet-300' : 'bg-violet-700 hover:bg-violet-800'} text-white font-medium px-4 py-4 rounded-2xl shadow-md transition-all flex justify-center items-center gap-2`}
              >
                {isLoading ? <span className="animate-spin text-xl">⏳</span> : <span className="text-xl">✨</span>}
                {isLoading ? 'กำลังวิเคราะห์...' : 'ให้ AI ช่วยวิเคราะห์'}
              </button>
            </div>

            {aiData && (
              <div className={`mt-6 p-6 rounded-2xl border ${aiData.riskScore > 70 ? 'bg-red-50 border-red-100' : aiData.riskScore > 40 ? 'bg-orange-50 border-orange-100' : 'bg-green-50 border-green-100'}`}>
                <div className="mb-4">
                  <div className="flex justify-between text-sm font-bold mb-1">
                    <span className="text-gray-700">ระดับความเสี่ยง (Risk Meter)</span>
                    <span className={aiData.riskScore > 70 ? 'text-red-600' : aiData.riskScore > 40 ? 'text-orange-600' : 'text-green-600'}>{aiData.riskScore}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-1000 ${aiData.riskScore > 70 ? 'bg-gradient-to-r from-red-400 to-red-600' : aiData.riskScore > 40 ? 'bg-gradient-to-r from-orange-400 to-orange-500' : 'bg-gradient-to-r from-green-400 to-green-500'}`}
                      style={{ width: `${aiData.riskScore}%` }}
                    ></div>
                  </div>
                </div>
                <h4 className={`font-bold mb-2 flex items-center gap-2 ${aiData.riskScore > 70 ? 'text-red-800' : aiData.riskScore > 40 ? 'text-orange-800' : 'text-green-800'}`}>
                  <span>{aiData.riskScore > 70 ? '🚨' : aiData.riskScore > 40 ? '⚠️' : '✅'}</span> ผลการวิเคราะห์:
                </h4>
                <p className={`text-sm leading-relaxed whitespace-pre-wrap ${aiData.riskScore > 70 ? 'text-red-700' : aiData.riskScore > 40 ? 'text-orange-700' : 'text-green-700'}`}>
                  {aiData.analysis}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 🌟 3. คอลัมน์ขวา: ยัดแผนที่ RiskMap ลงไปตรงนี้! */}
        <div className="bg-white rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.05)] border border-gray-50 p-6 flex flex-col h-full min-h-[550px]">
          <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white text-sm font-medium py-3 px-5 rounded-xl mb-6 text-center shadow-md">
            🚨 อัปเดตล่าสุด: แก๊งคอลเซ็นเตอร์ระบาดหนัก | ระวัง! ลิงก์ปลอมดูดเงิน
          </div>
          
          <div className="flex-1 w-full relative z-0">
            <RiskMap />
          </div>
        </div>

      </main>
    </div>
  );
}