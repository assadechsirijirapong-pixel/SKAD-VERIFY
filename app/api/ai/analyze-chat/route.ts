import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, imageBase64 } = body;

    if (!text && !imageBase64) {
      return NextResponse.json({ error: 'กรุณาส่งข้อความหรือรูปภาพมาด้วย' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'ไม่พบ API Key' }, { status: 500 });

  const genAI = new GoogleGenerativeAI(apiKey);
// ✨ เปลี่ยนตรงนี้เป็น gemini-1.5-pro
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    // ✨ สั่งให้ AI ตอบกลับมาเป็นโครงสร้าง JSON เพื่อให้เราดึงคะแนนไปทำหลอดความเสี่ยงได้
    const prompt = `
      คุณคือ SKAD AI ผู้เชี่ยวชาญด้านการตรวจสอบมิจฉาชีพ สลิปปลอม และข้อความหลอกลวง
      จงวิเคราะห์ข้อมูลที่ส่งมา (ข้อความแชท หรือ รูปภาพ)
      
      ให้ตอบกลับมาเป็นรูปแบบ JSON เท่านั้น โดยมีโครงสร้างดังนี้ (ห้ามมี \`\`\`json ครอบ):
      {
        "riskScore": ตัวเลข 0 ถึง 100 (ความเสี่ยงสูงให้คะแนนสูง โกงแน่นอนให้ 90-100),
        "analysis": "คำอธิบายการวิเคราะห์ของคุณ สั้นๆ กระชับ มีอีโมจิประกอบ"
      }
      ${text ? `ข้อความที่ต้องวิเคราะห์: "${text}"` : ''}
    `;

    let result;
    if (imageBase64) {
      // 🖼️ ถ้ามีการแนบรูปภาพมาด้วย
      const base64Data = imageBase64.split(',')[1];
      const mimeType = imageBase64.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
      
      const imageParts = [{ inlineData: { data: base64Data, mimeType } }];
      result = await model.generateContent([prompt, ...imageParts]);
    } else {
      // 💬 ถ้ามีแค่ข้อความ
      result = await model.generateContent(prompt);
    }

    const response = await result.response;
    let aiText = response.text();
    
    // ทำความสะอาดข้อความเผื่อ AI ส่ง markdown มา
    aiText = aiText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedData = JSON.parse(aiText);

    return NextResponse.json(parsedData);

  } catch (error) {
    console.error('AI Error:', error);
    return NextResponse.json({ riskScore: 0, analysis: '❌ ระบบ AI ขัดข้องชั่วคราว หรือรูปแบบสลิปไม่รองรับ' }, { status: 500 });
  }
}