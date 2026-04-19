// src/App.tsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from "./pages/Login"; 
import DashboardLayout from "./pages/DashboardLayout";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard"; 
import ReportForm from "./pages/ReportForm"; 
import ManageDoc from "./pages/ManageDoc";
import EditDocument from "./pages/EditDocument";
import UserManage from './pages/UserManage'; 
import SearchResult from './pages/SearchResult';
import UserManagement from './pages/UserManagement';

const App: React.FC = () => {
  // ตรวจสอบสถานะการ Login
  const isAuthenticated = localStorage.getItem("isLoggedIn") === "true";
  
  // ดึง Role มาเช็ค (ใช้ key "user_role" ให้ตรงกับที่เก็บใน Login.tsx)
  const userRole = localStorage.getItem("user_role"); 

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Routes (ต้อง Login ก่อน) */}
      <Route 
        path="/*" 
        element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" replace />}
      >
        {/* 1. หน้าหลัก: แยกตามสิทธิ์ Admin/User */}
        <Route 
          path="home" 
          element={userRole === 'admin' ? <AdminDashboard /> : <UserDashboard />} 
        />
        
        {/* 2. เมนูทั่วไป */}
        <Route path="report-form" element={<ReportForm />} />
        <Route path="manage" element={<ManageDoc />} />
        <Route path="manage/edit/:caseId" element={<EditDocument />} />
        <Route path="search" element={<SearchResult />} />
        
        {/* 3. หน้าจัดการผู้ใช้: ป้องกันด้วย Route Guard เฉพาะ Admin เท่านั้น */}
        <Route 
          path="users" 
          element={
            userRole === 'admin' 
              ? <UserManagement /> 
              : <Navigate to="/home" replace />
          } 
        />
        
        {/* หน้าจัดการเดิม (ถ้าไม่ได้ใช้สามารถลบออกได้) */}
        <Route path="user-manage" element={<UserManage />} />

        {/* 4. กรณีพิมพ์ URL ไม่ถูกต้อง ให้ดีดกลับไปหน้าหลัก */}
        <Route path="*" element={<Navigate to="home" replace />} />
      </Route>
    </Routes>
  );
};

// สำคัญ: ต้องมีการ Export Default เพื่อให้ไฟล์อื่น (เช่น main.tsx) เรียกใช้ได้
export default App;