// src/pages/SearchResult.tsx
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { searchCases, downloadCaseFile, getCaseById } from '../services/auth';
import '../styles/SearchResult.css';
import '../styles/ManageDoc.css';

interface CasePreview {
  id: number;
  fact_summary?: string;
  legal_basis?: string;
  prosecutor_opinion?: string;
}

/** พรีวิว: API ส่ง fact_summary เมื่อเป็นผู้สร้างเคส (can_view_unblinded); ไม่เช่นนั้นใช้ blinded */
function getSearchPreviewText(item: {
  fact_summary?: string | null;
  fact_summary_blinded?: string | null;
}): string {
  const full = item.fact_summary;
  if (full != null && String(full).trim() !== '') {
    return String(full);
  }
  return String(item.fact_summary_blinded ?? '');
}

const SearchResult: React.FC = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get('q') || '';

  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [previewData, setPreviewData] = useState<CasePreview | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!keyword) return;
      setIsLoading(true);
      try {
        const data = await searchCases(keyword);
        setResults(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Search Error:", err);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [keyword]);

  /** เอกสารแบบปกปิด (ทุกคนได้ไฟล์เดียวกันตามสิทธิ์ API) */
  const handleDownloadBlinded = async (caseId: string) => {
    try {
      await downloadCaseFile(caseId, 'blind');
    } catch (e) {
      console.error(e);
      alert("ดาวน์โหลดไม่สำเร็จ หรือยังไม่ได้ล็อกอิน");
    }
  };

  /** ฉบับไม่ปกปิด — ใช้ได้เฉพาะผู้สร้างเอกสาร (backend ตรวจสิทธิ์) */
  const handleDownloadUnblinded = async (caseId: string) => {
    try {
      await downloadCaseFile(caseId, 'unblinded');
    } catch (e) {
      console.error(e);
      alert("ดาวน์โหลดฉบับเต็มไม่สำเร็จ หรือไม่มีสิทธิ์");
    }
  };

  const handlePreview = async (caseId: number) => {
    try {
      setPreviewLoadingId(caseId);
      const data = await getCaseById(caseId);
      setPreviewData(data as CasePreview);
    } catch (e) {
      console.error(e);
      alert("ไม่สามารถดึงข้อมูลพรีวิวได้");
    } finally {
      setPreviewLoadingId(null);
    }
  };

  return (
    <div className="google-style-page">
      <div className="google-results-container">
        <header className="google-header">
          <h1 className="google-title">ผลการค้นหาเอกสาร</h1>
          <p className="google-subtitle">
            พบข้อมูลที่เกี่ยวข้องกับ <span className="highlight">"{keyword}"</span>
          </p>
        </header>

        {isLoading ? (
          <div className="google-status">กำลังค้นหาข้อมูล...</div>
        ) : (
          <div className="google-results-list">
            {results.length > 0 ? (
              results.map((item, index) => {
                const previewText = getSearchPreviewText(item);
                const showFullDownload = item.can_view_unblinded === true;
                return (
                <div key={item.id || index} className="google-result-item">
                  <div className="result-content-left">
                    <div className="result-header-row">
                      <h3 className="result-case-title">{item.casetype || "ไม่ระบุประเภทคดี"}</h3>
                      
                      {/* 1. แสดงเปอร์เซ็นต์ความคล้ายคลึง */}
                      {item.similarity_percent && (
                        <div className="similarity-badge" title="คะแนนความคล้ายคลึงกับคำค้นหา">
                          ตรงกับคำค้นหา {item.similarity_percent.toFixed(2)}%
                        </div>
                      )}
                    </div>
                    
                    <p className="result-meta">
                      เลขที่เอกสาร: <span className="text-bold-dark">#{item.id}</span> | 
                      {/* วันที่เกิดเหตุ: <span className="text-bold-dark">{item.event_date || "ไม่ระบุวันที่"}</span> */}
                    </p>

                    {/* 2. พรีวิวสรุปเหตุ — ผู้สร้างเห็น fact_summary เต็ม; คนอื่นเห็น blinded */}
                    {previewText.trim() !== '' && (
                      <div className="result-preview-box">
                        <p className="preview-label">เนื้อหาที่เกี่ยวข้อง:</p>
                        <p className="preview-text">
                          {previewText.length > 200
                            ? `${previewText.substring(0, 200)}...`
                            : previewText}
                        </p>
                      </div>
                    )}
                    
                    <div className="result-actions">
                      <button
                        type="button"
                        title="พรีวิวเนื้อหา"
                        className="action-btn preview"
                        disabled={previewLoadingId === Number(item.id)}
                        onClick={() => handlePreview(Number(item.id))}
                      >
                        <Icon icon="material-symbols:visibility-outline-rounded" />
                      </button>
                      <button
                        type="button"
                        className="google-btn-orange"
                        title="ดาวน์โหลดเอกสารแบบปกปิดข้อมูลส่วนบุคคล"
                        onClick={() => handleDownloadBlinded(String(item.id))}
                      >
                        ดาวน์โหลด
                      </button>
                      {showFullDownload && (
                        <button
                          type="button"
                          className="google-btn-full-doc"
                          title="ดาวน์โหลดเอกสารฉบับเต็ม (ไม่ปกปิด) — เฉพาะผู้สร้างเอกสาร"
                          onClick={() => handleDownloadUnblinded(String(item.id))}
                        >
                          ดาวน์โหลดฉบับเต็ม
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
              })
            ) : (
              <div className="google-no-result">
                ไม่พบข้อมูลเอกสารที่ตรงกับคำค้นหา "{keyword}"
              </div>
            )}
          </div>
        )}
      </div>

      {previewData && (
        <div className="modal-overlay" onClick={() => setPreviewData(null)}>
          <div
            className="preview-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>รายละเอียดเอกสาร #{previewData.id}</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setPreviewData(null)}
                aria-label="ปิด"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="preview-section">
                <label>สรุปข้อเท็จจริง:</label>
                <div className="preview-text-box preview-text-box--fact">
                  {previewData.fact_summary || 'ไม่มีข้อมูล'}
                </div>
              </div>
              <div className="preview-section">
                <label>ข้อกฎหมาย:</label>
                <div className="preview-text-box">
                  {previewData.legal_basis || 'ไม่มีข้อมูล'}
                </div>
              </div>
              <div className="preview-section">
                <label>ความเห็นพนักงานอัยการ:</label>
                <div className="preview-text-box">
                  {previewData.prosecutor_opinion || 'ไม่มีข้อมูล'}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setPreviewData(null)}
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchResult;