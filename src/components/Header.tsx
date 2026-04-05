import React, { useState, useEffect } from 'react'; // 1. เพิ่ม useEffect
import { Icon } from '@iconify/react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyProfile } from '../services/auth'; // 2. นำเข้าฟังก์ชันดึงโปรไฟล์
import '../styles/Header.css'; 

const Header: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [username, setUsername] = useState<string>('กำลังโหลด...'); // 3. สร้าง State เก็บ username
  const navigate = useNavigate();

  // 4. ดึงข้อมูล User เมื่อ Header แสดงผล
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getMyProfile();
        setUsername(data.username); // เอา username จาก API มาใส่
      } catch (err) {
        console.error("Header Profile Error:", err);
        setUsername("Guest"); // กรณี Error หรือยังไม่ได้ Login
      }
    };
    fetchUser();
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <header className="app-header">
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
      
      <Link to="/user-manage" className="user-info-section">
        {/* 5. ปรับ Avatar ให้ใช้ชื่อที่ดึงมาได้ทำรูปอัตโนมัติ */}
        <img 
          src={`https://ui-avatars.com/api/?name=${username}&background=6366f1&color=fff`} 
          alt="User Avatar" 
          className="user-avatar-img"
        />
        {/* 6. แสดง Username จริงจาก API */}
        <div className="user-name">คุณ {username}</div>
        <span className="dropdown-icon">
          <Icon icon="mdi:chevron-right" width="24" height="24" />
        </span>
      </Link>
    </header>
  );
};

export default Header;