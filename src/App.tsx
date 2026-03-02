import React from 'react';
// 1. ไม่ต้อง import BrowserRouter ที่นี่แล้ว เพราะย้ายไปที่ main.tsx
import { Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from "./Login"; 
import DashboardLayout from "./DashboardLayout";
import HomepageContent from "./HomepageContent";
import ReportForm from "./ReportForm"; 
import ManageDoc from "./ManageDoc";
import AiAssistant from './AiAssistant';

const App: React.FC = () => {
  // สมมติว่าผู้ใช้ Login แล้ว เพื่อให้สามารถเข้าหน้า Dashboard ได้
  const isAuthenticated = localStorage.getItem("isLoggedIn") === "true";

  return (
      <Routes>
        {/* Route สำหรับหน้า Login */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Route หลักที่ใช้ DashboardLayout เป็นกรอบสำหรับหน้าอื่นๆ
          ถ้า Login แล้วจะแสดง DashboardLayout, ถ้ายังไม่ Login จะถูกส่งกลับไปหน้า Login
        */}
        <Route 
          path="/*" 
          element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" replace />}
        >
          {/* หน้าย่อยๆ ที่จะถูกนำไปแสดงใน <Outlet /> ของ DashboardLayout
          */}
          <Route path="home" element={<HomepageContent />} />
          <Route path="report-form" element={<ReportForm />} />
          <Route path="manage" element={<ManageDoc />} />
          <Route path="aiassistant" element={<AiAssistant />} />
          
          {/* หากผู้ใช้เข้า path อื่นที่ไม่มีอยู่จริง ให้ Redirect กลับไปหน้า home */}
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
      </Routes>
  );
};

export default App;

