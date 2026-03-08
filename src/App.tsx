import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from "./Login"; 
import DashboardLayout from "./DashboardLayout";
import HomepageContent from "./HomepageContent";
import ReportForm from "./ReportForm"; 
import ManageDoc from "./ManageDoc";
import AiAssistant from './AiAssistant';
import UserManage from './UserManage'; // 1. Import ไฟล์หน้าจัดการผู้ใช้ที่คุณเพิ่งสร้าง

const App: React.FC = () => {
  const isAuthenticated = localStorage.getItem("isLoggedIn") === "true";

  return (
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route 
          path="/*" 
          element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" replace />}
        >
          <Route path="home" element={<HomepageContent />} />
          <Route path="report-form" element={<ReportForm />} />
          <Route path="manage" element={<ManageDoc />} />
          <Route path="aiassistant" element={<AiAssistant />} />
          
          {/* 2. เพิ่ม Route สำหรับหน้าจัดการผู้ใช้ตรงนี้ */}
          <Route path="user-manage" element={<UserManage />} />
          
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
      </Routes>
  );
};

export default App;