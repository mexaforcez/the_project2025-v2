import React, { useState } from 'react';
import './styles/AiAssistant.css';
import { downloadCaseFile, uploadPdfForAi } from './services/auth';

const AiAssistant: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [extraction, setExtraction] = useState<any>(null); // เก็บข้อมูลที่ AI สกัดได้

  const prompts = [
    "ร่าง อ.ก.4 ฉบับสมบูรณ์",
    "สรุปพฤติการณ์คดี (ข้อ 1)",
    "วิเคราะห์ประเด็นข้อกฎหมาย (ข้อ 2)",
    "ร่างความเห็นสั่งฟ้อง/ไม่ฟ้อง",
    "ตรวจสอบความครบถ้วนของสำนวน"
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setLoading(true);
      
      try {
        // เชื่อม API ทันทีที่อัปโหลด
        const result = await uploadPdfForAi(selectedFile);
        setExtraction(result); // เก็บผลลัพธ์ไว้แสดงใน chat-window
      } catch (err) {
        alert("AI ประมวลผลล้มเหลว");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleGenerateWord = (prompt: string) => {
    if (!extraction) {
      alert("กรุณาอัปโหลดไฟล์ PDF ก่อนครับ");
      return;
    }
    // ใช้ข้อมูลที่สกัดมาแล้วในการร่างเอกสาร
    console.log(`กำลังร่าง: ${prompt} สำหรับเคส ID: ${extraction.case_id}`);
  };

  // ฟังก์ชันดาวน์โหลดไฟล์ Word ที่ AI สร้าง
  const downloadDraft = async () => {
    if (!extraction?.case_id) return;
    try {
      await downloadCaseFile(extraction.case_id);
    } catch (e) {
      console.error(e);
      alert("ดาวน์โหลดไม่สำเร็จ");
    }
  };

  return (
    <div className="ai-container">
      <header className="ai-header">
        <h2>ระบบช่วยสร้างรายงาน ความเห็นและคำสั่งของพนักงานอัยการ (อ.ก.4)</h2>
        {/* เชื่อมปุ่มดาวน์โหลดกับ case_id */}
        <button className="export-btn" disabled={!extraction} onClick={downloadDraft}>
          ดาวน์โหลดไฟล์ Word (.docx)
        </button>
      </header>

      <div className="ai-content">
        <div className="pdf-section">
          {!file ? (
            <div className="upload-placeholder">
              <input type="file" id="pdf-upload" onChange={handleFileUpload} accept=".pdf" hidden />
              <label htmlFor="pdf-upload" className="upload-label">
                <span>📁 คลิกเพื่ออัปโหลดไฟล์สำนวน (PDF)</span>
              </label>
            </div>
          ) : (
            <div className="pdf-preview">
              <div className="pdf-mock">ตัวอย่างไฟล์: {file.name}</div>
              <button onClick={() => { setFile(null); setExtraction(null); }}>เปลี่ยนไฟล์</button>
            </div>
          )}
        </div>

        <div className="chat-section">
          <div className="prompt-grid">
            {prompts.map((p, index) => (
              <button key={index} className="prompt-chip" onClick={() => handleGenerateWord(p)}>
                {p}
              </button>
            ))}
          </div>

          <div className="chat-window">
            {loading ? (
              <div className="loader">AI กำลังอ่านและร่างเอกสาร...</div>
            ) : extraction ? (
              <div className="ai-response-content">
                <p><b>AI ดึงข้อมูลสำเร็จ:</b></p>
                <p>ผู้เสียหาย: {extraction.extraction.victim_name || "-"}</p>
                <p>ผู้ต้องหา: {extraction.extraction.suspect_name || "-"}</p>
                <p>พฤติการณ์: {extraction.extraction.fact_summary || "-"}</p>
              </div>
            ) : (
              <div className="chat-placeholder">
                เลือก Prompt ด้านบนเพื่อเริ่มการร่างเอกสารอัตโนมัติ
              </div>
            )}
          </div>

          <div className="chat-input-area">
            <input type="text" placeholder="พิมพ์คำสั่งเพิ่มเติมที่นี่..." />
            <button className="send-btn">ส่ง</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiAssistant;