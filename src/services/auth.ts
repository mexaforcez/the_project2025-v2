// src/services/auth.ts

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const login = async (username: string, password: string) => {
  const response = await fetch(`${BASE_URL}/user_management/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username: username,
      password: password,
    }),
  });

  if (!response.ok) {
    throw new Error('Login failed!');
  }

  return response.json();
};

export const logout = async () => {
  const response = await fetch(`${BASE_URL}/user_management/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return response; 
};

export const uploadCaseJson = async (caseData: any) => {
  const response = await fetch(`${BASE_URL}/upload/json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(caseData),
  });

  if (!response.ok) {
    throw new Error('Failed to upload case data');
  }

  return response.json();
};

// search
export const searchCases = async (keyword: string) => {
  const response = await fetch(`${BASE_URL}/search/?q=${encodeURIComponent(keyword)}`, {
    method: 'POST',
    headers: {
      'accept': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error('Search failed!');
  }

  return response.json(); 
};

// โหลดเอกสาร
export const getDownloadUrl = (caseId: string) => {
  return `${BASE_URL}/search/download/${caseId}`;
};

// ดึงข้อมูลทั้งหมด
export const getAllCases = async () => {
  const response = await fetch(`${BASE_URL}/search/all`, {
    method: 'GET',
    headers: {
      'accept': 'application/json',
      'ngrok-skip-browser-warning': '69420',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch cases');
  }

  return response.json();
};

// ลบคดี
export const deleteCase = async (caseId: number | string) => {
  const response = await fetch(`${BASE_URL}/search/delete/${caseId}`, {
    method: 'DELETE',
    headers: {
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Delete failed');
  }

  return response.json();
};

export const uploadPdfForAi = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file); // 'file' ต้องตรงกับชื่อใน Swagger

  const response = await fetch(`${BASE_URL}/upload/pdf`, {
    method: 'POST',
    headers: {
      'ngrok-skip-browser-warning': '69420',
      // ห้ามใส่ Content-Type เป็น application/json เพราะเราส่งไฟล์
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error('อัปโหลดไฟล์ล้มเหลว');
  }

  return response.json(); // จะได้ข้อมูล extraction และ case_id ตามรูป
};



/**
 * อัปเดตข้อมูลโปรไฟล์ผู้ใช้
 */
export const updateMyProfile = async (profileData: any) => {
  const response = await fetch(`${BASE_URL}/user_management/update_me`, { // ตรวจสอบ Endpoint กับเพื่อนอีกทีนะครับ
    method: 'POST', 
    headers: {
      'Content-Type': 'application/json',
      'accept': 'application/json',
      'ngrok-skip-browser-warning': '69420',
    },
    body: JSON.stringify(profileData),
  });

  if (!response.ok) {
    throw new Error('อัปเดตข้อมูลล้มเหลว');
  }

  return response.json();
};

// src/services/auth.ts
export const getMyProfile = async () => {
  // ลองดึง token ที่เก็บไว้ตอน login (ถ้ามี)
  const token = localStorage.getItem('token'); 

  const response = await fetch(`${BASE_URL}/user_management/me`, {
    method: 'GET',
    headers: {
      'accept': 'application/json',
      'ngrok-skip-browser-warning': '69420',
      // ถ้าเพื่อนใช้ Token ให้ปลดล็อกบรรทัดล่างนี้ครับ
      // 'Authorization': `Bearer ${token}` 
    },
  });

  if (!response.ok) {
    throw new Error('Unauthorized'); // ถ้าเข้าตรงนี้ Header จะแสดงเป็น Guest ทันที
  }
  return response.json();
};