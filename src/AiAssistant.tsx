import React, { useState } from 'react';
import './styles/AiAssistant.css';

const AiAssistant: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const prompts = [
    "ร่าง อ.ก.4 ฉบับสมบูรณ์",
    "สรุปพฤติการณ์คดี (ข้อ 1)",
    "วิเคราะห์ประเด็นข้อกฎหมาย (ข้อ 2)",
    "ร่างความเห็นสั่งฟ้อง/ไม่ฟ้อง",
    "ตรวจสอบความครบถ้วนของสำนวน"
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFile(e.target.files[0]);
  };

  const handleGenerateWord = (prompt: string) => {
    setLoading(true);
    console.log("Sending to API:", prompt, file?.name);
    // ตรงนี้คือส่วนที่คุณจะยิง API ของเพื่อน
    // fetch('/api/generate-word', { method: 'POST', body: ... })
  };

  return (
    <div className="ai-container">
      <header className="ai-header">
        <h2>ระบบช่วยสร้างรายงาน ความเห็นและคำสั่งของพนักงานอัยการ (อ.ก.4)</h2>
        <button className="export-btn" disabled={!file}>ดาวน์โหลดไฟล์ Word (.docx)</button>
      </header>

      <div className="ai-content">
        {/* ฝั่งซ้าย: PDF Viewer / Upload */}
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
              <button onClick={() => setFile(null)}>เปลี่ยนไฟล์</button>
            </div>
          )}
        </div>

        {/* ฝั่งขวา: Chat & Prompts */}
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