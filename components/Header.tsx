import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import '../src/styles/Header.css'; 

const Header: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Searching for:', searchTerm);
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
      
      {/* ส่วนข้อมูลผู้ใช้ - ครอบด้วย Link เพื่อคลิกแล้วไปหน้าจัดการบัญชีทันที */}
      <Link to="/user-manage" className="user-info-section">
        <img 
          src="https://ui-avatars.com/api/?name=Kiti+Prosecutor&background=6366f1&color=fff" 
          alt="User Avatar" 
          className="user-avatar-img"
        />
        <div className="user-name">คุณ กิตติ อัยการ</div>
        <span className="dropdown-icon">
          {/* เปลี่ยนเป็นไอคอนลูกศรชี้ขวา (Chevron) เพื่อสื่อความหมายว่า "ไปต่อ" */}
          <Icon icon="mdi:chevron-right" width="24" height="24" />
        </span>
      </Link>
    </header>
  );
};

export default Header;