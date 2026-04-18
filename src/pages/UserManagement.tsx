import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import '../styles/UserManagement.css';
import { listUsers, register, deleteUser } from '../services/auth';

interface User {
  id: number;
  username: string;
  role: string;
  is_active: boolean;
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // State สำหรับ Modal และ Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'User' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const data = await listUsers();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await register(formData.username, formData.password, formData.role);
      alert("เพิ่มผู้ใช้งานสำเร็จแล้ว");
      setIsModalOpen(false); // ปิด Popup
      setFormData({ username: '', password: '', role: 'User' }); // ล้างฟอร์ม
      fetchUsers(); // โหลดรายการใหม่
    } catch (error: any) {
      alert(error.message || "ไม่สามารถเพิ่มผู้ใช้งานได้");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (user: User) => {
    if (window.confirm(`คุณต้องการลบผู้ใช้งาน "${user.username}" ใช่หรือไม่?`)) {
      try {
        await deleteUser(user.id);
        alert("ลบผู้ใช้งานสำเร็จ");
        fetchUsers();
      } catch (error: any) {
        alert(error.message || "เกิดข้อผิดพลาดในการลบ");
      }
    }
  };

  return (
    <div className="user-management-container">
      <div className="page-header">
        <h2>จัดการผู้ใช้งาน</h2>
        <button className="btn-add" onClick={() => setIsModalOpen(true)}>
          <Icon icon="material-symbols:person-add-outline" />
          เพิ่มผู้ใช้งาน
        </button>
      </div>

      <div className="table-wrapper">
        <table className="user-table">
          <thead>
            <tr>
              <th>ชื่อผู้ใช้งาน</th>
              <th>บทบาท</th>
              <th>สถานะ</th>
              <th style={{ textAlign: 'center' }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={4} style={{ textAlign: 'center' }}>กำลังโหลดข้อมูล...</td></tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td className="text-bold-dark">{user.username}</td>
                  <td><span className={`badge role-${user.role.toLowerCase()}`}>{user.role}</span></td>
                  <td>
                    <span className={`status-dot ${user.is_active ? 'active' : 'inactive'}`}></span>
                    {user.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                  </td>
                  <td className="actions" style={{ justifyContent: 'center' }}>
                    <button className="btn-icon delete" title="ลบ" onClick={() => handleDeleteUser(user)}>
                      <Icon icon="material-symbols:delete-outline-rounded" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Popup เพิ่มผู้ใช้งาน */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>เพิ่มผู้ใช้งานใหม่</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddUser}>
              <div className="form-group">
                <label>ชื่อผู้ใช้งาน</label>
                <input 
                  type="text" 
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>รหัสผ่าน</label>
                <input 
                  type="password" 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>บทบาท</label>
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>ยกเลิก</button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? "กำลังบันทึก..." : "ยืนยัน"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;