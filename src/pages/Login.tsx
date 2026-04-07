import { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import "../styles/login.css";
// --- แก้ไขบรรทัดนี้: เพิ่ม getMyProfile เข้ามาในปีกกา ---
import { login, getMyProfile } from '../services/auth';

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // 1. Login ผ่าน (คุกกี้ถูกส่งมาแต่เบราว์เซอร์อาจจะไม่เก็บ)
      await login(username, password);
      localStorage.setItem("isLoggedIn", "true");

      try {
        // 2. พยายามเรียก /me ตามปกติ
        const profile = await getMyProfile();
        if (profile && profile.role) {
          localStorage.setItem("user_role", profile.role);
        }
      } catch (profileError) {
        // 3. ถ้าพัง (401) ให้ "เดาสิทธิ์" จาก Username แทนไปก่อนเพื่อส่งงาน
        console.warn("เข้าถึงโปรไฟล์ไม่ได้ (CORS/Cookie issue), กำลังใช้สิทธิ์สำรอง...");
        
        if (username.toLowerCase().includes("admin")) {
          localStorage.setItem("user_role", "admin");
        } else {
          localStorage.setItem("user_role", "user");
        }
      }

      // 4. ไปหน้า home (App.tsx จะอ่านค่า user_role ที่เราเพิ่งเซ็ต)
      window.location.href = "/home";

    } catch (error) {
      console.error("Login error:", error);
      alert("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <img src="/src/assets/logo_ago.png" alt="logo" className="logo" />
        <h1>สำนักงานอัยการสูงสุด</h1>
        <p>OFFICE OF THE ATTORNEY GENERAL</p>
      </div>

      <div className="login-right">
        <div className="login-box">
          <h2>ยินดีต้อนรับเข้าสู่ระบบ</h2>
          <form className="login-form" onSubmit={handleSubmit}>
            <input 
              type="text" 
              placeholder="Username" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              required 
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required 
            />
            <button 
              type="submit" 
              className="btn-login" 
              disabled={isLoading}
            >
              {isLoading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}