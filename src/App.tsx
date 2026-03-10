import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from "./Login"; 
import DashboardLayout from "./DashboardLayout";
import HomepageContent from "./HomepageContent";
import ReportForm from "./ReportForm"; 
import ManageDoc from "./ManageDoc";
import AiAssistant from './AiAssistant';
import UserManage from './UserManage';
import SearchResult from './SearchResult'; // 1. เพิ่ม Import หน้าค้นหา

const App: React.FC = () => {
  const isAuthenticated = localStorage.getItem("isLoggedIn") === "true";

  // --- เช็ก API URL ---
  console.log("เช็ก API URL จาก .env:", import.meta.env.VITE_API_BASE_URL);
  // ---------------------------------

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
          <Route path="user-manage" element={<UserManage />} />
          
          {/* 2. เพิ่ม Route path="search" เพื่อรองรับ navigate('/search?q=...') จาก Header */}
          <Route path="search" element={<SearchResult />} />
          
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
      </Routes>
  );
};

export default App;