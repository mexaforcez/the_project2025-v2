import React from 'react';
import '../styles/UserDashboard.css';

// ตัวอย่าง Interface สำหรับข้อมูล
interface DocumentItem {
  id: string;
  title: string;
  date: string;
  status: string;
}

const UserDashboard: React.FC = () => {
  // ข้อมูลสมมติ (Mock Data)
  const stats = {
    totalCreated: 125,
    totalDownloads: 48
  };

  const recentDocs: DocumentItem[] = [
    { id: '1', title: 'สัญญาจ้างงาน_2024.pdf', date: '2024-03-20', status: 'เสร็จสิ้น' },
    { id: '2', title: 'รายงานการประชุม_ฉบับที่5.docx', date: '2024-03-18', status: 'รออนุมัติ' },
    { id: '3', title: 'บันทึกข้อความ_อัยการสูงสุด.pdf', date: '2024-03-15', status: 'เสร็จสิ้น' },
  ];

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>แผงควบคุมผู้ใช้งาน (Dashboard)</h1>
        <p>ยินดีต้อนรับกลับมา, นี่คือภาพรวมเอกสารของคุณ</p>
      </header>

      {/* 1.1 & 1.2 ส่วนแสดงสถิติ */}
      <section className="stats-grid">
        <div className="stat-card">
          <h3>จำนวนเอกสารที่สร้าง</h3>
          <p className="stat-number">{stats.totalCreated}</p>
          <span>รายการทั้งหมด</span>
        </div>
        <div className="stat-card">
          <h3>ประวัติการดาวน์โหลด</h3>
          <p className="stat-number">{stats.totalDownloads}</p>
          <span>ครั้งที่ดาวน์โหลด</span>
        </div>
      </section>

      {/* 1.3 รายการเอกสารล่าสุด */}
      <section className="recent-docs-section">
        <h2>รายการเอกสารล่าสุดที่จัดการ</h2>
        <div className="table-responsive">
          <table className="docs-table">
            <thead>
              <tr>
                <th>ชื่อเอกสาร</th>
                <th>วันที่จัดการ</th>
                <th>สถานะ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {recentDocs.map((doc) => (
                <tr key={doc.id}>
                  <td className="doc-title">{doc.title}</td>
                  <td>{doc.date}</td>
                  <td>
                    <span className={`status-badge ${doc.status === 'เสร็จสิ้น' ? 'done' : 'pending'}`}>
                      {doc.status}
                    </span>
                  </td>
                  <td>
                    <button className="btn-view">ดูรายละเอียด</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default UserDashboard;