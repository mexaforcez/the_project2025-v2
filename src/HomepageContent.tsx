// src/pages/HomepageContent.tsx (เดิมคือ MainContent.tsx แต่ปรับให้เป็นเนื้อหาเฉพาะ)
import React from 'react';
import './styles/HomepageContent.css';

const HomepageContent: React.FC = () => {
  return (
    <div className="page-content home-content">
      {/* Main Content Area */}
      
      {/* ส่วนแสดงผลข้อมูลสถิติ หรือสรุปงานต่างๆ */}
      <div className="dashboard-summary">
        {/* ... ใส่ Component สถิติ หรือ Card ข้อมูล ... */}
      </div>
    </div>
  );
};

export default HomepageContent;