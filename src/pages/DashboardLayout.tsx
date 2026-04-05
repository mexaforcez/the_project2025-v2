// src/layouts/DashboardLayout.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import '../styles/DashboardLayout.css'; // ต้องสร้างไฟล์ CSS นี้สำหรับ Layout

const DashboardLayout: React.FC = () => {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <Header />
        {/* Outlet คือจุดที่ Component เนื้อหา (เช่น HomepageContent) จะถูกแสดงผล */}
        <div className="main-content-wrapper">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;