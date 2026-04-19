// src/services/auth.ts
import {
  apiFetch,
  apiFetchBlob,
  apiUrl,
  assertApiBaseUrl,
} from "../config/api";

// --- 1. USER MANAGEMENT SECTION ---

export const login = async (username: string, password: string) => {
  assertApiBaseUrl();
  const response = await apiFetch("/user_management/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const detail = (errorData as { detail?: string }).detail;
    throw new Error(detail || "Login failed!");
  }

  return response.json();
};

export const logout = async () => {
  try {
    await apiFetch("/user_management/logout", {
      method: "POST",
    });
  } catch (e) {
    console.error("Logout error", e);
  } finally {
    localStorage.clear();
    window.location.href = "/login";
  }
};

export const getMyProfile = async () => {
  const response = await apiFetch("/user_management/me", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error("Unauthorized: กรุณาเข้าสู่ระบบ");
  }

  return response.json();
};

export const listUsers = async () => {
  const response = await apiFetch("/user_management/users", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error("ไม่สามารถดึงรายชื่อผู้ใช้ได้");
  }

  return response.json() as Promise<any[]>;
};

// --- 2. DOCUMENT & CASE SECTION ---

export const getAllDocuments = async () => {
  const response = await apiFetch("/documents", {
    method: "GET",
  });

  if (!response.ok) throw new Error("Failed to fetch documents");
  return response.json();
};

export const getAllCases = getAllDocuments;

export const uploadCaseJson = async (caseData: unknown) => {
  const response = await apiFetch("/documents", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(caseData),
  });

  if (response.status === 403)
    throw new Error("คุณไม่มีสิทธิ์สร้างเอกสาร (Admin only)");
  if (!response.ok) throw new Error("Failed to upload");

  return response.json();
};

export const searchCases = async (keyword: string) => {
  const response = await apiFetch(
    `/search/?q=${encodeURIComponent(keyword)}`,
    {
      method: "POST",
    }
  );

  if (!response.ok) throw new Error("Search failed!");
  const data = await response.json();
  if (Array.isArray(data)) return data;
  return data.results ?? [];
};

export const deleteCase = async (caseId: number | string) => {
  const response = await apiFetch(`/documents/${caseId}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Delete failed");
  return response.json();
};

/** * ฟังก์ชันดาวน์โหลดเอกสาร (รวมเป็นเวอร์ชันเดียวที่รองรับ Query Parameter แล้ว)
 */
export async function downloadCaseFile(caseId: number | string, version: string = 'auto'): Promise<void> {
  const res = await apiFetchBlob(`/documents/${caseId}/download?version=${version}`, {
    method: "GET",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || "ดาวน์โหลดไม่สำเร็จ");
  }

  const blob = await res.blob();
  const disp = res.headers.get("Content-Disposition");
  let filename = `case-${caseId}.docx`;

  if (disp) {
    const m = /filename\*?=(?:UTF-8'')?["']?([^";\n]+)/i.exec(disp);
    if (m) {
      filename = decodeURIComponent(m[1].replace(/["']/g, "").trim());
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}


export async function getAdminDashboard() {
  const response = await apiFetch("/admin/dashboard", {
    method: "GET",
  });
  if (!response.ok) {
    throw new Error("โหลดข้อมูลแดชบอร์ดไม่สำเร็จ");
  }
  return response.json() as Promise<{
    users: {
      total: number;
      active: number;
      admins: number;
      regular: number;
    };
    documents: {
      total: number;
      with_blinded_file: number;
      by_casetype: { casetype: string; count: number }[];
    };
  }>;
}

// --- 4. LOCAL PROFILE STORAGE (LEGACY/UI) ---

const PROFILE_EXTRA_KEY = "dm_profile_extra";

export type LocalProfileExtra = {
  fullName?: string;
  idCard?: string;
  email?: string;
  phone?: string;
  role?: string;
  department?: string;
  notes?: string;
};

export function loadLocalProfileExtra(): LocalProfileExtra {
  try {
    const s = localStorage.getItem(PROFILE_EXTRA_KEY);
    if (!s) return {};
    return JSON.parse(s) as LocalProfileExtra;
  } catch {
    return {};
  }
}

export function saveLocalProfileExtra(data: LocalProfileExtra): void {
  localStorage.setItem(PROFILE_EXTRA_KEY, JSON.stringify(data));
}

export async function updateMyProfile(partial: LocalProfileExtra): Promise<void> {
  const prev = loadLocalProfileExtra();
  saveLocalProfileExtra({ ...prev, ...partial });
}

export { apiUrl };

/** ลบผู้ใช้งาน (Admin Only) — DELETE /user_management/admin/users/{user_id} */
export const deleteUser = async (userId: number | string) => {
  const response = await apiFetch(`/user_management/admin/users/${userId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "ไม่สามารถลบผู้ใช้งานได้");
  }

  return response.json();
};

/**
 * เส้นที่ 1: ดึงข้อมูล Case มาเพื่อ Preview
 * GET /documents/{caseId}
 */
export const getCaseById = async (caseId: number | string) => {
  const response = await apiFetch(`/documents/${caseId}`, {
    method: "GET",
  });
  if (!response.ok) throw new Error("ไม่สามารถดึงข้อมูลพรีวิวได้");
  return response.json();
};

/** Payload ตรงกับ CaseRequest ฝั่ง FastAPI — PUT /documents/{case_id} */
export type CaseUpdatePayload = {
  victim_name?: string;
  suspect_name: string;
  event_date: string;
  fact_summary: string;
  legal_basis: string;
  prosecutor_opinion: string;
  filename?: string | null;
  casetype?: string | null;
};

export const updateCase = async (
  caseId: number | string,
  payload: CaseUpdatePayload
) => {
  const response = await apiFetch(`/documents/${caseId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as {
      detail?: string | { msg?: string }[];
    };
    const d = errorData.detail;
    let msg = "อัปเดตไม่สำเร็จ";
    if (typeof d === "string") msg = d;
    else if (Array.isArray(d) && d.length)
      msg = d.map((x) => (typeof x === "object" && x && "msg" in x ? String((x as { msg: string }).msg) : String(x))).join(" ");
    throw new Error(msg);
  }
  return response.json();
};

/**
 * เส้นที่ 2: สั่งให้ Backend สร้างเอกสาร .docx
 * POST /documents/cases/{caseId}/generate-files
 */
export const generateCaseFiles = async (caseId: number | string) => {
  const response = await apiFetch(`/documents/cases/${caseId}/generate-files`, {
    method: "POST",
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "ไม่สามารถสั่งสร้างเอกสารได้");
  }
  return response.json();
};

export const register = async (username: string, password: string, role: string = 'user') => {
  // เปลี่ยนมาใช้ apiFetch เพื่อให้ระบบแนบ Token และ Base URL ให้อัตโนมัติ
  const response = await apiFetch("/user_management/admin/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ 
        username, 
        password, 
        role: role.toLowerCase(), // Backend ส่วนใหญ่มักรับเป็นตัวพิมพ์เล็ก
        is_active: true 
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    // ดึง error detail จาก backend มาแสดง
    throw new Error(errorData.detail || "ไม่สามารถลงทะเบียนผู้ใช้ได้");
  }

  return response.json();
};