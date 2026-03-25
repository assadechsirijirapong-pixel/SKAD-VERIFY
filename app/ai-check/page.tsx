"use client";

import { useState } from "react";
import { Bot, ShieldAlert, ShieldCheck, AlertTriangle, Loader2 } from "lucide-react";

export default function AiCheckPage() {
  const [chatLog, setChatLog] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ isScam: boolean; riskLevel: number; reason: string } | null>(null);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!chatLog.trim()) {
      setError("กรุณาวางข้อความแชทก่อนให้ AI วิเคราะห์ครับ");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatLog }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "เกิดข้อผิดพลาดในการวิเคราะห์");

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* หัวข้อ */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Bot size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">SKAD AI Assistant</h1>
          <p className="text-slate-500">ผู้ช่วย AI วิเคราะห์แชท จับโป๊ะมิจฉาชีพอัตโนมัติ</p>
        </div>

        {/* กล่องใส่ข้อความ */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            วางข้อความแชทที่น่าสงสัยลงที่นี่
          </label>
          <textarea
            rows={6}
            className="w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none bg-slate-50"
            placeholder="ตัวอย่าง: สนใจรับของสมนาคุณฟรีไหมคะ เพียงแค่โอนเงินค่าส่ง 50 บาท..."
            value={chatLog}
            onChange={(e) => setChatLog(e.target.value)}
          />
          
          {error && <p className="text-red-500 text-sm mt-2 flex items-center gap-1"><AlertTriangle size={16}/> {error}</p>}

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full mt-4 py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-blue-600 transition-all shadow-lg flex justify-center items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Bot size={20} />}
            {loading ? "AI กำลังวิเคราะห์รูปประโยค..." : "ให้ AI ตรวจสอบแชท"}
          </button>
        </div>

        {/* กล่องแสดงผลลัพธ์ */}
        {result && (
          <div className={`p-6 rounded-3xl shadow-sm border animate-in slide-in-from-bottom-4 duration-500 ${
            result.isScam ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"
          }`}>
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-full mt-1 ${result.isScam ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                {result.isScam ? <ShieldAlert size={28} /> : <ShieldCheck size={28} />}
              </div>
              <div className="flex-1 space-y-2">
                <h3 className={`text-xl font-bold ${result.isScam ? "text-red-700" : "text-green-700"}`}>
                  {result.isScam ? "ระวัง! มีความเสี่ยงเป็นมิจฉาชีพสูง" : "ดูเหมือนจะปลอดภัย"}
                </h3>
                
                {/* แถบเปอร์เซ็นต์ความเสี่ยง */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm font-medium text-slate-600">
                    <span>ระดับความเสี่ยง</span>
                    <span>{result.riskLevel}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className={`h-2.5 rounded-full ${result.riskLevel > 70 ? 'bg-red-500' : result.riskLevel > 30 ? 'bg-orange-400' : 'bg-green-500'}`} 
                      style={{ width: `${result.riskLevel}%`, transition: 'width 1s ease-in-out' }}
                    ></div>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-white/60 rounded-xl border border-white">
                  <p className="text-slate-700 leading-relaxed">
                    <span className="font-semibold">ข้อสรุปจาก AI:</span> {result.reason}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}