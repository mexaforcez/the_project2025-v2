import React, { useEffect, useState, useMemo } from 'react';
import { Icon } from '@iconify/react';
import {
  getAllCases,
  downloadCaseFile,
  getCaseById,
} from '../services/auth';
import '../styles/UserDashboard.css';
import '../styles/ManageDoc.css';

export interface CaseItem {
  id: number;
  casetype?: string;
  doc_path?: string | null;
  fact_summary?: string;
  legal_basis?: string;
  prosecutor_opinion?: string;
  can_view_unblinded?: boolean;
}

function truncate(text: string, max: number): string {
  const t = (text || '').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max).trim()}…`;
}

type DocumentCatalogProps = {
  /** หัวข้อด้านบน (ค่าเริ่มต้น: คลังเอกสาร) */
  title?: string;
};

const DocumentCatalog: React.FC<DocumentCatalogProps> = ({
  title = 'คลังเอกสาร',
}) => {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<CaseItem | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<number | null>(null);

  const sortedCases = useMemo(
    () => [...cases].sort((a, b) => b.id - a.id),
    [cases],
  );

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await getAllCases();
        if (!cancelled) {
          setCases(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setLoadError('โหลดรายการเอกสารไม่สำเร็จ');
          setCases([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePreview = async (id: number) => {
    try {
      setPreviewLoadingId(id);
      const data = (await getCaseById(id)) as CaseItem;
      setPreviewData(data);
    } catch (e) {
      console.error(e);
      alert('ไม่สามารถดึงข้อมูลพรีวิวได้');
    } finally {
      setPreviewLoadingId(null);
    }
  };

  const handleDownloadBlinded = async (id: number) => {
    try {
      await downloadCaseFile(id, 'blind');
    } catch (e) {
      console.error(e);
      alert('ดาวน์โหลดไม่สำเร็จ');
    }
  };

  const handleDownloadUnblinded = async (id: number) => {
    try {
      await downloadCaseFile(id, 'unblinded');
    } catch (e) {
      console.error(e);
      alert('ดาวน์โหลดฉบับเต็มไม่สำเร็จ หรือไม่มีสิทธิ์');
    }
  };

  return (
    <div className="user-home-catalog document-catalog">
      <header className="user-home-header">
        <h1 className="user-home-title">{title}</h1>
        <p className="user-home-subtitle">
          {loading
            ? 'กำลังโหลดรายการ…'
            : `ทั้งหมด ${sortedCases.length} รายการ — เลื่อนดูและเลือกเอกสารได้`}
        </p>
      </header>

      {loadError && (
        <div className="user-home-error" role="alert">
          {loadError}
        </div>
      )}

      {loading ? (
        <div className="user-home-loading">กำลังโหลดเอกสาร…</div>
      ) : sortedCases.length === 0 ? (
        <div className="user-home-empty">ยังไม่มีเอกสารในระบบ</div>
      ) : (
        <div className="catalog-scroll">
          <div className="catalog-grid">
            {sortedCases.map((item) => (
              <article key={item.id} className="catalog-card">
                <div className="catalog-card-top">
                  <span className="catalog-id">#{item.id}</span>
                  <h2 className="catalog-casetype">
                    {item.casetype?.trim() || 'ไม่ระบุประเภทคดี'}
                  </h2>
                </div>
                <p className="catalog-snippet">
                  {truncate(item.fact_summary || '', 220) || '—'}
                </p>
                <div className="catalog-card-actions">
                  <button
                    type="button"
                    className="catalog-icon-btn preview"
                    title="พรีวิวเนื้อหา"
                    disabled={previewLoadingId === item.id}
                    onClick={() => handlePreview(item.id)}
                  >
                    <Icon icon="material-symbols:visibility-outline-rounded" />
                  </button>
                  <button
                    type="button"
                    className="catalog-icon-btn download"
                    title="ดาวน์โหลด (แบบปกปิด)"
                    onClick={() => handleDownloadBlinded(item.id)}
                  >
                    <Icon icon="material-symbols:download-rounded" />
                  </button>
                  {item.can_view_unblinded && (
                    <button
                      type="button"
                      className="catalog-icon-btn full"
                      title="ดาวน์โหลดฉบับเต็ม (ไม่ปกปิด)"
                      onClick={() => handleDownloadUnblinded(item.id)}
                    >
                      <Icon icon="material-symbols:file-save-outline-rounded" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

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

export default DocumentCatalog;
