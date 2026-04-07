// src/services/auth.ts

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

/**
 * 1. เข้าสู่ระบบ (Login)
 * ใช้ JSON ตาม Swagger และใช้ credentials: 'include' เพื่อเก็บคุกกี้
 */
export const login = async (username: string, password: string) => {
  const response = await fetch(`${BASE_URL}/user_management/login`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'accept': 'application/json'
    },
    credentials: 'include', // สำคัญมาก: เพื่อให้เบราว์เซอร์เก็บคุกกี้จาก Backend
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Login failed!');
  }

  return response.json(); // ตอบกลับ { "message": "Login success" }
};

/**
 * 2. ดึงโปรไฟล์ (Get Me)
 * ใช้เช็ค Role (admin/user) เพื่อแยกหน้า Dashboard ใน App.tsx
 */
export const getMyProfile = async () => {
  const response = await fetch(`${BASE_URL}/user_management/me`, {
    method: 'GET',
    headers: {
      'accept': 'application/json',
      'ngrok-skip-browser-warning': '69420',
    },
    credentials: 'include', // ส่งคุกกี้กลับไปยืนยันตัวตน
  });

  if (!response.ok) {
    throw new Error('Unauthorized: กรุณาเข้าสู่ระบบ');
  }
  
  return response.json(); // จะได้ข้อมูล { "id": 2, "username": "string", "role": "user" }
};

/**
 * 3. ดึงข้อมูลเอกสารทั้งหมด (ManageDoc)
 */
export const getAllDocuments = async () => {
  const response = await fetch(`${BASE_URL}/documents`, {
    method: 'GET',
    headers: {
      'accept': 'application/json',
      'ngrok-skip-browser-warning': '69420',
    },
    credentials: 'include',
  });

  if (!response.ok) throw new Error('Failed to fetch documents');
  return response.json();
};

// Alias สำหรับเรียกใช้ใน ManageDoc.tsx
export const getAllCases = getAllDocuments;

/**
 * 4. สร้างเอกสารใหม่ (ReportForm)
 */
export const uploadCaseJson = async (caseData: any) => {
  const response = await fetch(`${BASE_URL}/documents`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'accept': 'application/json',
      'ngrok-skip-browser-warning': '69420',
    },
    credentials: 'include',
    body: JSON.stringify(caseData), 
  });

  if (response.status === 403) throw new Error('คุณไม่มีสิทธิ์สร้างเอกสาร (Admin only)');
  if (!response.ok) throw new Error('Failed to upload');
  
  return response.json();
};

/**
 * 5. ค้นหาเอกสาร (SearchResult)
 */
export const searchCases = async (keyword: string) => {
  const response = await fetch(`${BASE_URL}/search/?q=${encodeURIComponent(keyword)}`, {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'ngrok-skip-browser-warning': '69420',
    },
    credentials: 'include',
  });

  if (!response.ok) throw new Error('Search failed!');
  return response.json(); 
};

/**
 * 6. ลบเอกสาร
 */
export const deleteCase = async (caseId: number | string) => {
  const response = await fetch(`${BASE_URL}/documents/${caseId}`, {
    method: 'DELETE',
    headers: {
      'accept': 'application/json',
      'ngrok-skip-browser-warning': '69420',
    },
    credentials: 'include',
  });

  if (!response.ok) throw new Error('Delete failed');
  return response.json();
};

/**
 * 7. ออกจากระบบ (Logout)
 */
export const logout = async () => {
  try {
    await fetch(`${BASE_URL}/user_management/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } catch (e) {
    console.error("Logout error", e);
  } finally {
    localStorage.clear();
    window.location.href = "/login";
  }
};