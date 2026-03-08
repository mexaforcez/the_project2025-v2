import React, { useState } from 'react';
import { User, Mail, Save, Key, Building2, Phone, CreditCard, FileText } from 'lucide-react';
import './styles/UserManage.css';

const UserManage: React.FC = () => {
  const [profile, setProfile] = useState({
    username: 'kiti_prosecutor',
    fullName: 'กิตติ นามสมมติ',
    idCard: '1-10xx-xxxxx-xx-x',
    email: 'kiti.prosecutor@law.go.th',
    phone: '081-xxx-xxxx',
    role: 'อัยการจังหวัด',
    department: 'สำนักงานอัยการสูงสุด',
    notes: 'โปรเจกต์วิทยานิพนธ์ ระบบจัดการเอกสารอัยการ 2026',
  });

  const [isEditing, setIsEditing] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="manage-container">
      <div className="manage-header-section">
        <h2>จัดการบัญชีผู้ใช้</h2>
        <p>แก้ไขข้อมูลส่วนตัวและรหัสผ่านของคุณ</p>
      </div>

      <div className="manage-card">
        <div className="card-top">
          <div className="title-group">
            <User size={20} />
            <span>ข้อมูลโปรไฟล์</span>
          </div>
          <button 
            className="edit-toggle-btn" 
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'ยกเลิก' : 'แก้ไขข้อมูล'}
          </button>
        </div>

        <div className="card-content">
          <div className="input-grid">
            <div className="form-group">
              <label>Username *</label>
              <input name="username" disabled={!isEditing} value={profile.username} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>ชื่อ-นามสกุล *</label>
              <input name="fullName" disabled={!isEditing} value={profile.fullName} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>เลขบัตรประชาชน</label>
              <input name="idCard" disabled={!isEditing} value={profile.idCard} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>เบอร์โทร *</label>
              <input name="phone" disabled={!isEditing} value={profile.phone} onChange={handleInputChange} />
            </div>
            <div className="form-group full-width">
              <label>Email *</label>
              <input name="email" disabled={!isEditing} value={profile.email} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>ตำแหน่ง</label>
              <input name="role" disabled={!isEditing} value={profile.role} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>ส่วนงาน/ฝ่าย</label>
              <input name="department" disabled={!isEditing} value={profile.department} onChange={handleInputChange} />
            </div>
            <div className="form-group full-width">
              <label>หมายเหตุอื่นๆ</label>
              <textarea name="notes" disabled={!isEditing} value={profile.notes} onChange={handleInputChange} rows={3} />
            </div>
          </div>

          {isEditing && (
            <div className="save-area">
              <button className="confirm-save-btn" onClick={() => { setIsEditing(false); alert('บันทึกสำเร็จ'); }}>
                <Save size={18} /> บันทึกการเปลี่ยนแปลง
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="security-card-simple">
        <div className="sec-text">
          <Key size={20} />
          <div>
            <strong>ความปลอดภัย</strong>
            <p>เปลี่ยนรหัสผ่านใหม่เพื่อความปลอดภัย</p>
          </div>
        </div>
        <button className="change-pass-btn">ตั้งค่ารหัสผ่าน</button>
      </div>
    </div>
  );
};

export default UserManage;