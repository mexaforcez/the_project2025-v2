// src/components/Sidebar.tsx
import React from 'react'; 
import { Link, useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react'; 
import '../styles/Sidebar.css';
import agoLogo from '../assets/logo_ago.png';
import { logout } from '../services/auth';

const Sidebar: React.FC = () => {
  const location = useLocation();
  
  // ดึงค่าสิทธิ์จาก localStorage (ใช้ key "user_role" ให้ตรงกับหน้า Login)
  const userRole = localStorage.getItem("user_role");

  const handleLogout = async () => {
    try {
      await logout(); 
    } catch (error) {
      console.error('API Logout error:', error);
    } finally {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("user_role");
      window.location.href = "/login";
    }
  };

  return (
    <div className="sidebar">
      <div>
        <div className="logo-section">
           <img src={agoLogo} alt="Logo" className="sidebar-logo-img" />
        </div>

        <nav className="sidebar-nav">
  <Link to="/home" className={`nav-item ${location.pathname === '/home' ? 'active' : ''}`}>
    <Icon icon="material-symbols:home-rounded" className="nav-icon" /> หน้าหลัก
  </Link>
  
  {/* ซ่อน "แบบฟอร์มรายงาน" และ "จัดการเอกสาร" จาก User ธรรมดา */}
  {userRole === 'admin' && (
    <>
      <Link to="/report-form" className={`nav-item ${location.pathname === '/report-form' ? 'active' : ''}`}>
        <Icon icon="material-symbols:description-outline-rounded" className="nav-icon" /> แบบฟอร์มรายงาน
      </Link>

      <Link to="/manage" className={`nav-item ${location.pathname.startsWith('/manage') ? 'active' : ''}`}>
        <Icon icon="material-symbols:edit-document-rounded" className="nav-icon" /> จัดการเอกสาร
      </Link>

      <Link to="/users" className={`nav-item ${location.pathname === '/users' ? 'active' : ''}`}>
        <Icon icon="material-symbols:manage-accounts-rounded" className="nav-icon" /> จัดการผู้ใช้
      </Link>
    </>
  )}
</nav>
      </div>

      <div className="logout-section">
        <button onClick={handleLogout} className="logout-button">
          <Icon icon="material-symbols:logout-rounded" className="logout-icon" /> ออกจากระบบ
        </button>
      </div>
    </div>
  );
};

export default Sidebar;