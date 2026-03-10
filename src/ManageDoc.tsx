import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import './styles/ManageDoc.css';
import { getAllCases, deleteCase } from '../src/services/auth'; 

interface CaseData {
  id: number;
  casetype: string;
  doc_path: string;
}

const ManageDoc: React.FC = () => {
  const [cases, setCases] = useState<CaseData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const data = await getAllCases(); 
        
        // เรียงลำดับข้อมูล: เอา id มากที่สุด (คดีล่าสุด) ขึ้นก่อน
        const sortedData = [...data].sort((a, b) => b.id - a.id);
        
        setCases(sortedData);
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  // ฟังก์ชันดาวน์โหลดแบบยิงตรง เพื่อป้องกันไฟล์ Word เปิดไม่ได้
  const handleDownload = (id: number) => {
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const downloadUrl = `${BASE_URL}/search/download/${id}`;
    window.open(downloadUrl, '_blank');
  };

  const handleDelete = async (id: number) => {
    if (window.confirm(`คุณต้องการลบเคสเลขที่ ${id} ใช่หรือไม่?`)) {
      try {
        await deleteCase(id); 
        setCases(cases.filter(c => c.id !== id));
        alert("ลบข้อมูลสำเร็จ");
      } catch (error) {
        alert("ไม่สามารถลบข้อมูลได้");
      }
    }
  };

  if (loading) return <div className="manage-loading">กำลังโหลดข้อมูลคดี...</div>;

  return (
    <div className="manage-container">
      <div className="manage-content-wrapper">
        <div className="document-list-container">
          <table className="doc-table">
            <thead>
              <tr>
                <th>ชื่อเอกสาร</th>
                <th>เลขคดี</th>
                <th>ประเภท</th>
                <th className="text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((item) => (
                <tr key={item.id}>
                  <td className="doc-title-cell">
                    <Icon icon="material-symbols:description-outline-rounded" className="file-type-icon" />
                    <span className="file-name-text">
                      {item.doc_path ? item.doc_path.split('/').pop() : "ไม่มีชื่อไฟล์"}
                    </span>
                  </td>
                  <td className="case-id-cell">{item.id}</td>
                  <td>{item.casetype || "ไม่ระบุประเภท"}</td>
                  <td className="actions-cell">
                    <button 
                      title="ดาวน์โหลด" 
                      className="action-btn download" 
                      onClick={() => handleDownload(item.id)}
                    >
                      <Icon icon="material-symbols:download-rounded" />
                    </button>
                    <button 
                      title="ลบ" 
                      className="action-btn delete" 
                      onClick={() => handleDelete(item.id)}
                    >
                      <Icon icon="material-symbols:delete-outline-rounded" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageDoc;