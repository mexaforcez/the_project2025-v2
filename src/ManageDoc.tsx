//import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import './styles/ManageDoc.css';

interface Document {
  id: string;
  title: string;
  caseId: string;
  type: string;
  status: 'draft' | 'pending' | 'completed';
  lastEdit: string;
}

const mockDocs: Document[] = [
  { id: '1', title: 'คำฟ้องคดีอาญา - นายสมชาย', caseId: 'อ.123/2567', type: 'คำฟ้อง', status: 'completed', lastEdit: '2026-02-04' },
  { id: '2', title: 'บันทึกคำให้การพยานโจทก์', caseId: 'พ.456/2566', type: 'บันทึกข้อความ', status: 'pending', lastEdit: '2026-02-05' },
  { id: '3', title: 'ร่างหนังสือส่งตัวผู้ต้องหา', caseId: 'อ.789/2567', type: 'ร่างหนังสือ', status: 'draft', lastEdit: '2026-02-05' },
];

const ManageDoc: React.FC = () => {
  //const [searchTerm, setSearchTerm] = useState('');

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'pending': return 'status-pending';
      case 'draft': return 'status-draft';
      default: return '';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'เสร็จสิ้น';
      case 'pending': return 'รอตรวจ';
      case 'draft': return 'ร่าง';
      default: return status;
    }
  };

  return (
    <div className="manage-container">

      {/* ตารางรายการเอกสาร */}
      <div className="document-list-container">
        <table className="doc-table">
          <thead>
            <tr>
              <th>ชื่อเอกสาร</th>
              <th>เลขคดี</th>
              <th>ประเภท</th>
              <th>สถานะ</th>
              <th>แก้ไขล่าสุด</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {mockDocs.map((doc) => (
              <tr key={doc.id}>
                <td className="doc-title">
                  <Icon icon="material-symbols:description-outline-rounded" className="file-icon" />
                  {doc.title}
                </td>
                <td>{doc.caseId}</td>
                <td>{doc.type}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(doc.status)}`}>
                    {getStatusLabel(doc.status)}
                  </span>
                </td>
                <td>{doc.lastEdit}</td>
                <td className="actions">
                  <button title="แก้ไข"><Icon icon="material-symbols:edit-square-outline" /></button>
                  <button title="ดาวน์โหลด"><Icon icon="material-symbols:download-rounded" /></button>
                  <button title="ลบ" className="btn-delete"><Icon icon="material-symbols:delete-outline-rounded" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageDoc;