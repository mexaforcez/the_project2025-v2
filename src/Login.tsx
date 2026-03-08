import "./login.css";
//import { useNavigate } from "react-router-dom";

export default function Login() {
  //const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("isLoggedIn", "true");
    console.log("Mock Login Successful"); //Login จำลอง
    //navigate("/home");
    window.location.href = "/home";
  }

  return (
    <div className="login-container">
      {/* ด้านซ้าย โลโก้ */}
      <div className="login-left">
        <img src="../src/assets/logo_ago.png" alt="logo" className="logo" />
        <h1>สำนักงานอัยการสูงสุด</h1>
        <p>OFFICE OF THE ATTORNEY GENERAL</p>
      </div>

      {/* ด้านขวา ฟอร์ม login */}
      <div className="login-right">
        <div className="login-box">
          <h2>Welcome!</h2>
          <form className="login-form" onSubmit={handleSubmit}>
            <input type="email" placeholder="Email" />
            <input type="password" placeholder="Password" />

            <div className="options">
              <label>
                <input type="checkbox" /> Remember me
              </label>
              <a href="#">Forgot Password?</a>
            </div>

            <button type="submit" className="btn-login">Login</button>
          </form>

          
        </div>
      </div>
    </div>
  );
}
