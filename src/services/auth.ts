// src/services/auth.ts
import {
  apiFetch,
  apiFetchBlob,
  apiUrl,
  assertApiBaseUrl,
} from "../config/api";

/**
 * 1. Login — credentials: include ผ่าน apiFetch
 */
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

export const getMyProfile = async () => {
  const response = await apiFetch("/user_management/me", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error("Unauthorized: กรุณาเข้าสู่ระบบ");
  }

  return response.json();
};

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

/**
 * ค้นหา — backend ตอบ { results, count, ... } ไม่ใช่ array เปล่าๆ
 */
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

/**
 * ดาวน์โหลดเอกสารตามสิทธิ์ — ใช้ GET /documents/{id}/download (ไม่ใช่ /search/download)
 */
export async function downloadCaseFile(caseId: number | string): Promise<void> {
  const res = await apiFetchBlob(`/documents/${caseId}/download`, {
    method: "GET",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "ดาวน์โหลดไม่สำเร็จ");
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
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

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

/** สรุป dashboard (admin เท่านั้น) — GET /admin/dashboard */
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

/**
 * หลังบ้านยังไม่มี PATCH โปรไฟล์ส่วนตัว — เก็บฟิลด์เสริมใน localStorage เครื่องนี้เท่านั้น
 */
export async function updateMyProfile(partial: LocalProfileExtra): Promise<void> {
  const prev = loadLocalProfileExtra();
  saveLocalProfileExtra({ ...prev, ...partial });
}

/** Backend ยังไม่มี endpoint อัปโหลด PDF สำหรับ AI — เก็บไว้ให้ compile และแจ้งชัด */
export async function uploadPdfForAi(_file: File): Promise<never> {
  throw new Error(
    "ยังไม่มี API อัปโหลด PDF บน backend — ใช้รายงานผ่านฟอร์ม (ReportForm) แทน"
  );
}

/** สำหรับที่ต้องเปิด URL เอง (เช่น legacy) — ใช้ downloadCaseFile แทนจะดีกว่า */
export { apiUrl };
