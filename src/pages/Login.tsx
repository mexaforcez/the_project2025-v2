// src/Login.tsx
import { useState } from 'react'; // ต้องมีเพื่อเก็บค่าที่พิมพ์
import "../styles/login.css";
import { login } from '../services/auth'; 

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // เรียกใช้ API จริงจากไฟล์ auth.ts
      const result = await login(username, password);
      console.log("Login สำเร็จ:", result);
      
      localStorage.setItem("isLoggedIn", "true");
      window.location.href = "/home";
    } catch (error) {
      console.error("Login Error:", error);
      alert("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    }
  };

  return (
    <div className="login-container"> {/* คุมหน้าจอทั้งหมด  */}
      {/* ส่วนด้านซ้าย: โลโก้และชื่อหน่วยงาน */}
      <div className="login-left">
        <img src="/src/assets/logo_ago.png" alt="logo" className="logo" />
        <h1>สำนักงานอัยการสูงสุด</h1>
        <p>OFFICE OF THE ATTORNEY GENERAL</p>
      </div>

      {/* ส่วนด้านขวา: ฟอร์มเข้าสู่ระบบ */}
      <div className="login-right">
        <div className="login-box">
          <h2>ยินดีต้อนรับเข้าสู่ระบบ</h2>
          <form className="login-form" onSubmit={handleSubmit}>
            <input 
              type="text" 
              placeholder="Username" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required 
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
            <button type="submit" className="btn-login">เข้าสู่ระบบ</button>
          </form>
        </div>
      </div>
    </div>
  );
}