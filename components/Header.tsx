import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { Link, useNavigate } from 'react-router-dom'; // 1. เพิ่ม useNavigate เข้ามา
import '../src/styles/Header.css'; 

const Header: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const navigate = useNavigate(); // 2. สร้าง instance ของ navigate

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 3. ปรับ Logic การส่งค่า
    if (searchTerm.trim()) {
      // ส่ง user ไปที่หน้า search พร้อมแนบคำค้นหาไปที่ query string 'q'
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <header className="app-header">
      {/* ส่วนช่องค้นหาหลัก */}
      <form className="main-search-container" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="ค้นหาเอกสาร..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="search-input"
        />
        <button type="submit" className="search-submit-button">
          <Icon icon="mdi:magnify" width="20" height="20" /> ค้นหา
        </button>
      </form>
      
      {/* ส่วนข้อมูลผู้ใช้ */}
      <Link to="/user-manage" className="user-info-section">
        <img 
          src="https://ui-avatars.com/api/?name=Kiti+Prosecutor&background=6366f1&color=fff" 
          alt="User Avatar" 
          className="user-avatar-img"
        />
        <div className="user-name">คุณ อัยการ กิตติ</div>
        <span className="dropdown-icon">
          <Icon icon="mdi:chevron-right" width="24" height="24" />
        </span>
      </Link>
    </header>
  );
};

export default Header;