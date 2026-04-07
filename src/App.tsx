import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from "./pages/Login"; 
import DashboardLayout from "./pages/DashboardLayout";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard"; // 1. Import AdminDashboard เพิ่ม
import ReportForm from "./pages/ReportForm"; 
import ManageDoc from "./pages/ManageDoc";
import UserManage from './pages/UserManage';
import SearchResult from './pages/SearchResult';

const App: React.FC = () => {
  // เช็กสถานะการ Login
  const isAuthenticated = localStorage.getItem("isLoggedIn") === "true";
  
  // 2. ดึง Role จาก localStorage มาใช้ตัดสินใจเลือกหน้า
  const userRole = localStorage.getItem("user_role"); 

  return (
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* ตรวจสอบว่า Login หรือยัง ถ้ายังให้ดีดไปหน้า Login */}
        <Route 
          path="/*" 
          element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" replace />}
        >
          {/* 3. ปรับ Route /home ให้เลือก Render ตาม Role */}
          <Route 
            path="home" 
            element={userRole === 'admin' ? <AdminDashboard /> : <UserDashboard />} 
          />
          
          <Route path="report-form" element={<ReportForm />} />
          <Route path="manage" element={<ManageDoc />} />
          
          {/* 4. กั้นสิทธิ์หน้าจัดการ User เฉพาะ Admin เท่านั้น */}
          <Route 
            path="user-manage" 
            element={userRole === 'admin' ? <UserManage /> : <Navigate to="/home" replace />} 
          />
          
          <Route path="search" element={<SearchResult />} />
          
          {/* ถ้าระบุ path ไม่ถูก ให้เด้งกลับหน้า home หลักของแต่ละ Role */}
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
      </Routes>
  );
};

export default App;