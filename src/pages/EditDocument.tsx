import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import '../styles/ManageDoc.css';
import '../styles/EditDocument.css';
import {
  getCaseById,
  getMyProfile,
  updateCase,
  generateCaseFiles,
} from '../services/auth';

type CaseDetail = {
  id: number;
  casetype?: string | null;
  event_date?: string | null;
  victim_name?: string | null;
  suspect_name?: string | null;
  fact_summary?: string | null;
  legal_basis?: string | null;
  prosecutor_opinion?: string | null;
  created_by_user_id?: number | null;
  can_view_unblinded?: boolean;
};

type Me = { id: number; username: string; role: string };

const emptyForm = () => ({
  victim_name: '',
  suspect_name: '',
  event_date: '',
  casetype: '',
  fact_summary: '',
  legal_basis: '',
  prosecutor_opinion: '',
  filename: '' as string,
});

const EditDocument: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const idNum = caseId ? parseInt(caseId, 10) : NaN;

  const [me, setMe] = useState<Me | null>(null);
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [regenAfterSave, setRegenAfterSave] = useState(true);

  const canEdit =
    detail &&
    me &&
    detail.can_view_unblinded === true &&
    detail.created_by_user_id != null &&
    detail.created_by_user_id === me.id;

  const load = useCallback(async () => {
    if (!caseId || Number.isNaN(idNum)) {
      setLoadError('รหัสคดีไม่ถูกต้อง');
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      const [profile, row] = await Promise.all([
        getMyProfile() as Promise<Me>,
        getCaseById(idNum) as Promise<CaseDetail>,
      ]);
      setMe(profile);
      setDetail(row);
      setForm({
        victim_name: row.victim_name ?? '',
        suspect_name: row.suspect_name ?? '',
        event_date: row.event_date ?? '',
        casetype: row.casetype ?? '',
        fact_summary: row.fact_summary ?? '',
        legal_basis: row.legal_basis ?? '',
        prosecutor_opinion: row.prosecutor_opinion ?? '',
        filename: '',
      });
    } catch (e) {
      console.error(e);
      setLoadError(
        e instanceof Error ? e.message : 'โหลดข้อมูลไม่สำเร็จ'
      );
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [caseId, idNum]);

  useEffect(() => {
    void load();
  }, [load]);

  const setField =
    (key: keyof ReturnType<typeof emptyForm>) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || Number.isNaN(idNum)) return;
    setSaving(true);
    try {
      await updateCase(idNum, {
        victim_name: form.victim_name.trim(),
        suspect_name: form.suspect_name.trim(),
        event_date: form.event_date.trim(),
        fact_summary: form.fact_summary.trim(),
        legal_basis: form.legal_basis.trim(),
        prosecutor_opinion: form.prosecutor_opinion.trim(),
        casetype: form.casetype.trim() || null,
        filename: form.filename.trim() || null,
      });
      if (regenAfterSave) {
        try {
          await generateCaseFiles(idNum);
        } catch (genErr) {
          console.error(genErr);
          alert(
            'บันทึกข้อมูลแล้ว แต่สร้างไฟล์ Word ใหม่ไม่สำเร็จ — ไปที่จัดการเอกสารแล้วลองสร้างไฟล์อีกครั้ง'
          );
          navigate('/manage');
          return;
        }
      }
      alert('บันทึกการแก้ไขเรียบร้อยแล้ว');
      navigate('/manage');
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="manage-container">
        <div className="edit-doc-card">กำลังโหลดข้อมูลคดี…</div>
      </div>
    );
  }

  if (loadError || !detail) {
    return (
      <div className="manage-container">
        <div className="edit-doc-card edit-doc-error">
          <p>{loadError || 'ไม่พบข้อมูล'}</p>
          <Link to="/manage" className="edit-doc-back-link">
            ← กลับจัดการเอกสาร
          </Link>
        </div>
      </div>
    );
  }

  if (!canEdit) {
    return (
      <div className="manage-container">
        <div className="edit-doc-card">
          <h1 className="edit-doc-title">แก้ไขเอกสาร #{detail.id}</h1>
          <p className="edit-doc-muted">
            แก้ไขข้อมูลคดีได้เฉพาะผู้ดูแลระบบที่เป็นผู้สร้างเอกสารนี้เท่านั้น
          </p>
          <Link to="/manage" className="edit-doc-back-link">
            ← กลับจัดการเอกสาร
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="manage-container">
      <div className="manage-content-wrapper">
        <div className="edit-doc-toolbar">
          <Link to="/manage" className="edit-doc-back-link">
            <Icon icon="material-symbols:arrow-back-rounded" />
            จัดการเอกสาร
          </Link>
        </div>

        <form className="edit-doc-card" onSubmit={handleSubmit}>
          <h1 className="edit-doc-title">แก้ไขข้อมูลคดี #{detail.id}</h1>
          <p className="edit-doc-muted">
            บันทึกแล้วระบบจะอัปเดต embedding และลบไฟล์ .docx เดิม
            {regenAfterSave
              ? ' จากนั้นจะสร้างไฟล์ใหม่ให้อัตโนมัติ'
              : ' — ต้องสร้างไฟล์ใหม่จากหน้าจัดการเอกสารเอง'}
          </p>

          <div className="edit-doc-grid">
            <label className="edit-doc-field">
              <span>ผู้เสียหาย (ถ้ามี)</span>
              <input
                type="text"
                value={form.victim_name}
                onChange={setField('victim_name')}
                placeholder="เว้นว่างได้"
              />
            </label>
            <label className="edit-doc-field">
              <span>ผู้ต้องหา *</span>
              <input
                type="text"
                value={form.suspect_name}
                onChange={setField('suspect_name')}
                required
              />
            </label>
            <label className="edit-doc-field edit-doc-span2">
              <span>วันเวลาเกิดเหตุ *</span>
              <input
                type="text"
                value={form.event_date}
                onChange={setField('event_date')}
                required
                placeholder="เช่น 2026-07-10 หรือ ข้อความอธิบายวันเวลา"
              />
            </label>
            <label className="edit-doc-field">
              <span>ประเภทคดี</span>
              <input
                type="text"
                value={form.casetype}
                onChange={setField('casetype')}
                placeholder="เช่น ยาเสพติด"
              />
            </label>
            <label className="edit-doc-field">
              <span>ชื่อไฟล์ (ถ้ามี)</span>
              <input
                type="text"
                value={form.filename}
                onChange={setField('filename')}
                placeholder="ไม่บังคับ"
              />
            </label>
            <label className="edit-doc-field edit-doc-span2 edit-doc-field--fact">
              <span>สรุปข้อเท็จจริง *</span>
              <textarea
                rows={14}
                value={form.fact_summary}
                onChange={setField('fact_summary')}
                required
              />
            </label>
            <label className="edit-doc-field edit-doc-span2">
              <span>ข้อกฎหมาย *</span>
              <textarea
                rows={4}
                value={form.legal_basis}
                onChange={setField('legal_basis')}
                required
              />
            </label>
            <label className="edit-doc-field edit-doc-span2">
              <span>ความเห็นอัยการ *</span>
              <textarea
                rows={4}
                value={form.prosecutor_opinion}
                onChange={setField('prosecutor_opinion')}
                required
              />
            </label>
          </div>

          <label className="edit-doc-checkbox">
            <input
              type="checkbox"
              checked={regenAfterSave}
              onChange={(e) => setRegenAfterSave(e.target.checked)}
            />
            สร้างไฟล์ Word (.docx) ฉบับเต็มและฉบับปกปิดใหม่หลังบันทึก
          </label>

          <div className="edit-doc-actions">
            <Link to="/manage" className="edit-doc-btn secondary">
              ยกเลิก
            </Link>
            <button
              type="submit"
              className="edit-doc-btn primary"
              disabled={saving}
            >
              {saving ? 'กำลังบันทึก…' : 'บันทึกการแก้ไข'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDocument;
