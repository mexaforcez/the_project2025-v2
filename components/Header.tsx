// src/components/Header.tsx
import React, { useState } from 'react';
import { Icon } from '@iconify/react'; // นำเข้า Iconify
import '../src/styles/Header.css'; // อย่าลืมสร้างไฟล์ CSS นี้

const Header: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      console.log('Searching for:', searchTerm);
      // ใส่ Logic การค้นหาที่นี่
  };

  return (
    <header className="app-header">
      {/* 1. ช่องค้นหาหลัก (Container) */}
      <form className="main-search-container" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="ค้นหาเอกสาร..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="search-input" // เพิ่ม class name
        />
        <button type="submit" className="search-submit-button">
          {/* ใช้ Iconify สำหรับไอคอนค้นหา (เช่น 'mdi:magnify') */}
          <Icon icon="mdi:magnify" width="20" height="20" /> ค้นหา
        </button>
      </form>
      
      {/* 2. ข้อมูลผู้ใช้ */}
      <div className="user-info-section">
        {/* รูปภาพผู้ใช้ (ใส่เป็น URL หรือ import รูปภาพจริงแทน Icon) */}
        <img 
          src="URL_TO_YOUR_AVATAR_IMAGE" // เปลี่ยนเป็น URL รูปภาพจริง
          alt="User Avatar" 
          className="user-avatar-img"
        />
        <div className="user-name">คุณ อัยการ กขค</div>
        <span className="dropdown-icon">
          {/* ใช้ Iconify สำหรับไอคอนดรอปดาวน์ (เช่น 'mdi:menu-down') */}
          <Icon icon="mdi:menu-down" width="24" height="24" />
        </span>
      </div>
      
      {/* ลบส่วน Hamburger Menu ออกไป เพราะไม่ได้อยู่ในภาพตัวอย่าง */}
    </header>
  );
};

export default Header;