// src/components/Sidebar.tsx
import React from 'react'; 
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react'; 
import '../src/styles/Sidebar.css'; // Make sure this path is correct for your structure
import agoLogo from '../src/assets/logo_ago.png';

interface MenuItem {
  label: string;
  path: string;
  icon: string; 
}

const menuItems: MenuItem[] = [
  { label: 'หน้าหลัก', path: '/home', icon: 'material-symbols:home-rounded' }, 
  { label: 'ระบบช่วยสร้างรายงาน', path: '/aiassistant', icon: 'material-symbols:edit-document-rounded' }, 
  { label: 'แบบฟอร์มรายงาน', path: '/report-form', icon: 'material-symbols:description-outline-rounded' }, 
  { label: 'จัดการเอกสาร', path: '/manage', icon: 'material-symbols:edit-document-rounded' }, 
];

const Sidebar: React.FC = () => {
  const location = useLocation(); 
  //const navigate = useNavigate();

  const handleLogout = () => {
    // ลบค่าการ Login ออกจากเครื่อง
    localStorage.removeItem("isLoggedIn");

    console.log('Logging out...');
    // In the future, you'll add navigation to '/login' here
    //navigate('/login');
    // กลับไปหน้า login
    window.location.href = "/login";
  };

  return (
    <div className="sidebar">
      <div>
        {/* Logo Section */}
        <div className="logo-section">
           <img 
               src={agoLogo}
               alt="โลโก้สำนักงานอัยการสูงสุด" 
               className="sidebar-logo-img"
           />
        </div>

        {/* Menu Navigation */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              // ใช้ === เพื่อให้ active เฉพาะหน้าที่ตรงกันพอดี
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <Icon icon={item.icon} className="nav-icon" /> 
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Logout Section */}
      <div className="logout-section">
        <button onClick={handleLogout} className="logout-button">
          <Icon icon="material-symbols:logout-rounded" className="logout-icon" /> ออกจากระบบ
        </button>
      </div>
    </div>
  );
}; // <--- 1. ปีกกาปิดของ Component ต้องอยู่ตรงนี้

export default Sidebar; // <--- 2. export default ต้องอยู่นอก Component

