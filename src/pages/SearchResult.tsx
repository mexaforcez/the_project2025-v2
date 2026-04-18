// src/pages/SearchResult.tsx
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { searchCases, downloadCaseFile } from '../services/auth';
import '../styles/SearchResult.css'; 

const SearchResult: React.FC = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get('q') || '';

  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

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

  const handleDirectDownload = async (caseId: string) => {
    try {
      await downloadCaseFile(caseId);
    } catch (e) {
      console.error(e);
      alert("ดาวน์โหลดไม่สำเร็จ หรือยังไม่ได้ล็อกอิน");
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
              results.map((item, index) => (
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

                    {/* 2. แสดงพรีวิวเนื้อหาคร่าวๆ */}
                    {item.embedding_source_text && (
                      <div className="result-preview-box">
                        <p className="preview-label">เนื้อหาที่เกี่ยวข้อง:</p>
                        <p className="preview-text">
                          {item.embedding_source_text.length > 200 
                            ? `${item.embedding_source_text.substring(0, 200)}...` 
                            : item.embedding_source_text}
                        </p>
                      </div>
                    )}
                    
                    <div className="result-actions">

                      <button 
                        className="google-btn-orange"
                        onClick={() => handleDirectDownload(item.id)}
                      >
                        ดาวน์โหลด
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="google-no-result">
                ไม่พบข้อมูลเอกสารที่ตรงกับคำค้นหา "{keyword}"
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResult;