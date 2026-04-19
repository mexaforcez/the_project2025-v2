import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import '../styles/ManageDoc.css';
import { getAllCases, deleteCase, downloadCaseFile, getCaseById } from '../services/auth';

interface CaseData {
  id: number;
  casetype: string;
  doc_path: string;
  fact_summary?: string;
  legal_basis?: string;
  prosecutor_opinion?: string;
  /** true เมื่อเป็นผู้สร้างเอกสาร — ดาวน์โหลดฉบับเต็มได้ */
  can_view_unblinded?: boolean;
}

const ManageDoc: React.FC = () => {
  const navigate = useNavigate();
  const [cases, setCases] = useState<CaseData[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State สำหรับ Preview Modal
  const [previewData, setPreviewData] = useState<CaseData | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const data = await getAllCases();
      const sortedData = [...data].sort((a, b) => b.id - a.id);
      setCases(sortedData);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async (id: number) => {
    try {
      setIsPreviewLoading(true);
      const data = await getCaseById(id);
      setPreviewData(data);
    } catch (e) {
      console.error(e);
      alert("ไม่สามารถดึงข้อมูลพรีวิวได้");
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleDownloadBlinded = async (id: number) => {
    try {
      await downloadCaseFile(id, 'blind');
    } catch (e) {
      console.error(e);
      alert("ดาวน์โหลดไม่สำเร็จ");
    }
  };

  const handleDownloadUnblinded = async (id: number) => {
    try {
      await downloadCaseFile(id, 'unblinded');
    } catch (e) {
      console.error(e);
      alert("ดาวน์โหลดฉบับเต็มไม่สำเร็จ หรือไม่มีสิทธิ์");
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm(`คุณต้องการลบเอกสารเลขที่ #${id} ใช่หรือไม่?`)) {
      try {
        await deleteCase(id);
        alert("ลบสำเร็จ");
        fetchCases();
      } catch (e) {
        console.error(e);
        alert("ลบไม่สำเร็จ");
      }
    }
  };

  return (
    <div className="manage-container">
      <div className="manage-content-wrapper">
        
        <div className="document-list-container">
          <table className="doc-table">
            <thead>
              <tr>
                <th style={{ width: '45%' }}>ชื่อเอกสาร</th>
                <th style={{ width: '15%' }}>เลขที่เอกสาร</th>
                <th style={{ width: '20%' }}>ประเภท</th>
                <th style={{ width: '20%', textAlign: 'center' }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{ textAlign: 'center' }}>กำลังโหลดข้อมูล...</td></tr>
              ) : (
                cases.map((item) => (
                  <tr key={item.id}>
                    <td className="doc-title-cell">
                      <Icon icon="material-symbols:description-outline-rounded" className="file-type-icon" />
                      <span className="file-name-text">
                        {item.doc_path ? item.doc_path.split('/').pop() : "ไม่มีชื่อไฟล์"}
                      </span>
                    </td>
                    <td className="case-id-cell">#{item.id}</td>
                    <td>{item.casetype || "ไม่ระบุประเภท"}</td>
                    <td className="actions-cell">
                      <button 
                        title="พรีวิวเนื้อหา" 
                        className="action-btn preview" 
                        onClick={() => handlePreview(item.id)}
                      >
                        <Icon icon="material-symbols:visibility-outline-rounded" />
                      </button>
                      {item.can_view_unblinded && (
                        <button
                          title="แก้ไขข้อมูลคดี"
                          type="button"
                          className="action-btn edit"
                          onClick={() => navigate(`/manage/edit/${item.id}`)}
                        >
                          <Icon icon="material-symbols:edit-rounded" />
                        </button>
                      )}
                      <button
                        title="ดาวน์โหลด (แบบปกปิด)"
                        className="action-btn download"
                        onClick={() => handleDownloadBlinded(item.id)}
                      >
                        <Icon icon="material-symbols:download-rounded" />
                      </button>
                      {item.can_view_unblinded && (
                        <button
                          title="ดาวน์โหลดฉบับเต็ม (ไม่ปกปิด)"
                          className="action-btn download-full"
                          onClick={() => handleDownloadUnblinded(item.id)}
                        >
                          <Icon icon="material-symbols:file-save-outline-rounded" />
                        </button>
                      )}
                      <button 
                        title="ลบ" 
                        className="action-btn delete" 
                        onClick={() => handleDelete(item.id)}
                      >
                        <Icon icon="material-symbols:delete-outline-rounded" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- Preview Modal --- */}
      {previewData && (
        <div className="modal-overlay" onClick={() => setPreviewData(null)}>
          <div className="preview-modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>รายละเอียดเอกสาร #{previewData.id}</h3>
              <button className="close-btn" onClick={() => setPreviewData(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="preview-section">
                <label>สรุปข้อเท็จจริง:</label>
                <div className="preview-text-box preview-text-box--fact">{previewData.fact_summary || "ไม่มีข้อมูล"}</div>
              </div>
              <div className="preview-section">
                <label>ข้อกฎหมาย:</label>
                <div className="preview-text-box">{previewData.legal_basis || "ไม่มีข้อมูล"}</div>
              </div>
              <div className="preview-section">
                <label>ความเห็นพนักงานอัยการ:</label>
                <div className="preview-text-box">{previewData.prosecutor_opinion || "ไม่มีข้อมูล"}</div>
              </div>
            </div>
            <div className="modal-footer">
               <button className="btn-close-modal" onClick={() => setPreviewData(null)}>ปิด</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageDoc;