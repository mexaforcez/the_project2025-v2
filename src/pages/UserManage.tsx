import React, { useState, useEffect } from 'react';
import { User, Mail, Save, Building2, Phone, CreditCard, FileText, UserCircle, Edit3, X } from 'lucide-react';
import '../styles/UserManage.css';
import {
  getMyProfile,
  updateMyProfile,
  loadLocalProfileExtra,
} from '../services/auth';

const defaultProfile = {
  username: '',
  fullName: 'กิตติ นามสมมติ',
  idCard: '1-10xx-xxxxx-xx-x',
  email: 'kiti.prosecutor@law.go.th',
  phone: '081-xxx-xxxx',
  role: 'อัยการจังหวัด',
  department: 'สำนักงานอัยการสูงสุด',
  notes: 'โปรเจกต์วิทยานิพนธ์ ระบบจัดการเอกสารอัยการ 2026',
};

const UserManage: React.FC = () => {
  const [profile, setProfile] = useState(defaultProfile);

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        const data = await getMyProfile();
        const extra = loadLocalProfileExtra();
        setProfile((prev) => ({
          ...prev,
          ...extra,
          username: data.username,
        }));
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, []);

  // ฟังก์ชันสำหรับบันทึกข้อมูลลง API จริง
  const handleSave = async () => {
    try {
      setIsLoading(true);
      await updateMyProfile({
        fullName: profile.fullName,
        idCard: profile.idCard,
        email: profile.email,
        phone: profile.phone,
        role: profile.role,
        department: profile.department,
        notes: profile.notes,
      });
      setIsEditing(false);
      alert(
        'บันทึกข้อมูลในบราว์เซอร์นี้แล้ว (username มาจากเซิร์ฟเวอร์ — ฟิลด์อื่นยังไม่ซิงก์กับ API)'
      );
    } catch (err) {
      alert('ไม่สามารถบันทึกได้ กรุณาลองใหม่');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  if (isLoading) {
    return <div className="manage-container"><p>กำลังประมวลผล...</p></div>;
  }

  return (
    <div className="manage-container">
      <div className="manage-content-wrapper">
        <div className="manage-header-section">
          <h2>จัดการบัญชีผู้ใช้</h2>
          <p>แก้ไขข้อมูลส่วนตัวของคุณเพื่อให้ข้อมูลเป็นปัจจุบัน</p>
        </div>

        <div className="manage-card">
          <div className="card-top">
            <div className="title-group">
              <UserCircle size={24} color="#E57200" />
              <span className="card-title">ข้อมูลโปรไฟล์ทั่วไป</span>
            </div>
            <button 
              className={`edit-toggle-btn ${isEditing ? 'active-cancel' : 'active-edit'}`} 
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? <><X size={16}/> ยกเลิก</> : <><Edit3 size={16}/> แก้ไขข้อมูล</>}
            </button>
          </div>

          <div className="card-content">
            <div className="input-grid">
              <div className="form-group">
                <label><User size={14} /> Username (API) *</label>
                <input name="username" disabled={true} value={profile.username} />
              </div>
              <div className="form-group">
                <label><User size={14} /> ชื่อ-นามสกุล *</label>
                <input name="fullName" disabled={!isEditing} value={profile.fullName} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label><CreditCard size={14} /> เลขบัตรประชาชน</label>
                <input name="idCard" disabled={!isEditing} value={profile.idCard} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label><Phone size={14} /> เบอร์โทร *</label>
                <input name="phone" disabled={!isEditing} value={profile.phone} onChange={handleInputChange} />
              </div>
              <div className="form-group full-width">
                <label><Mail size={14} /> Email *</label>
                <input name="email" disabled={!isEditing} value={profile.email} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label><Building2 size={14} /> ตำแหน่ง</label>
                <input name="role" disabled={!isEditing} value={profile.role} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label><Building2 size={14} /> ส่วนงาน/ฝ่าย</label>
                <input name="department" disabled={!isEditing} value={profile.department} onChange={handleInputChange} />
              </div>
              <div className="form-group full-width">
                <label><FileText size={14} /> หมายเหตุอื่นๆ</label>
                <textarea name="notes" disabled={!isEditing} value={profile.notes} onChange={handleInputChange} rows={3} />
              </div>
            </div>

            {isEditing && (
              <div className="save-area">
                {/* เปลี่ยนมาเรียก handleSave แทน alert ลอยๆ */}
                <button className="confirm-save-btn" onClick={handleSave}>
                  <Save size={18} /> บันทึกการเปลี่ยนแปลง
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManage;