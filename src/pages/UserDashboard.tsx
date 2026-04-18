import React, { useEffect, useState } from 'react';
import '../styles/AdminDashboard.css';
import { getAdminDashboard } from '../services/auth';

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
        const d = await getAdminDashboard();
        setDocCount(d.documents.total);
        setUserCount(d.users.total);
        setLogs([]);
      } catch (error) {
        console.error("Error fetching admin data:", error);
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  return (
    <div className="admin-dashboard-container">
      <header className="dashboard-header">
        <h1 className="dashboard-title">Dashboard</h1>
      </header>

      <section className="stats-grid">
        <div className="stat-card admin">
          <h3>จำนวนเอกสารทั้งหมด</h3>
          <p className="stat-number">{docCount.toLocaleString()} <span>รายการ</span></p>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;