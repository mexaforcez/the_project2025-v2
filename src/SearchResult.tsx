import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { searchCases } from '../src/services/auth'; 
import './styles/SearchResult.css'; 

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

  // แก้ไข: ฟังก์ชันดาวน์โหลดโดยตรงผ่าน URL
  const handleDirectDownload = (caseId: string) => {
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    // สร้าง URL ตรงไปที่ API
    const downloadUrl = `${BASE_URL}/search/download/${caseId}`;
    
    // สั่งเปิด Tab ใหม่เพื่อให้ Browser จัดการดาวน์โหลดไฟล์ Word ให้เอง
    window.open(downloadUrl, '_blank');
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
                    <h3 className="result-case-title">{item.casetype || "ไม่ระบุประเภทคดี"}</h3>
                    
                    <p className="result-meta">
                      เลขที่เอกสาร: <span className="text-bold-dark">#{item.id}</span> | 
                      วันที่เกิดเหตุ: <span className="text-bold-dark">{item.event_date || "ไม่ระบุวันที่"}</span>
                    </p>
                    
                    <div className="result-actions">
                      <button 
                        className="google-btn-gray"
                        onClick={() => {
                          if (item.doc_path) {
                            window.open(item.doc_path, '_blank');
                          } else {
                            alert("ไม่พบตำแหน่งไฟล์เอกสาร");
                          }
                        }}
                      >
                        ดูรายละเอียด
                      </button>

                      {/* แก้ไข: เรียกฟังก์ชันดาวน์โหลดโดยตรง */}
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