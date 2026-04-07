import React, { useEffect, useState } from 'react';
import '../styles/AdminDashboard.css';

interface ActivityLog {
  id: string;
  user: string;
  action: string;
  target: string;
  timestamp: string;
}

const AdminDashboard: React.FC = () => {
  const [docCount, setDocCount] = useState<number>(0);
  const [userCount, setUserCount] = useState<number>(0);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        // สมมติค่าตัวเลขไปก่อนเพื่อให้เห็นผลลัพธ์
        setDocCount(150); 
        setUserCount(45); 

        const mockLogs: ActivityLog[] = [
          { id: '1', user: 'Admin สมชาย', action: 'ลบเอกสาร', target: '#ORD-001', timestamp: '2024-03-21 14:30' },
          { id: '2', user: 'User วิภา', action: 'ดาวน์โหลด', target: '#DOC-992', timestamp: '2024-03-21 13:15' },
          { id: '3', user: 'User มานะ', action: 'แก้ไขข้อมูล', target: '#CASE-442', timestamp: '2024-03-21 10:05' },
        ];
        setLogs(mockLogs);

      } catch (error) {
        console.error("Error fetching admin data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  return (
    <div className="admin-dashboard-container">
      <header className="dashboard-header">
        {/* แก้ไข: เพิ่ม className เพื่อให้ CSS ทำงาน และเปลี่ยนชื่อตามรูป */}
        <h1 className="dashboard-title">Admin Dashboard</h1>
      </header>

      {/* แก้ไข: ส่วนแสดงสถิติเหลือแค่ 2 อัน และใช้ Grid 2 คอลัมน์จาก CSS */}
      <section className="stats-grid">
        <div className="stat-card admin">
          <h3>จำนวนเอกสารทั้งหมด</h3>
          <p className="stat-number">{docCount.toLocaleString()} <span>รายการ</span></p>
        </div>
        <div className="stat-card admin">
          <h3>จำนวนผู้ใช้งานทั้งหมด</h3>
          <p className="stat-number">{userCount.toLocaleString()} <span>บัญชี</span></p>
        </div>
      </section>

      <section className="management-section">
        <h2>กิจกรรมล่าสุดในระบบ</h2>
        <div className="table-responsive">
          <table className="docs-table logs-variant">
            <thead>
              <tr>
                <th>ผู้ใช้งาน</th>
                <th>การกระทำ</th>
                <th>เป้าหมาย</th>
                <th>วัน-เวลา</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{ textAlign: 'center' }}>กำลังโหลดข้อมูล Log...</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td><strong>{log.user}</strong></td>
                    <td>
                      <span className={`log-action ${log.action === 'ลบเอกสาร' ? 'danger' : ''}`}>
                        {log.action}
                      </span>
                    </td>
                    <td>{log.target}</td>
                    <td className="log-time">{log.timestamp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;