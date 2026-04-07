/**
 * ตั้งค่าเชื่อม backend ครั้งเดียวที่นี่
 * - อีกเครื่อง: ใส่ URL จริงใน .env เป็น VITE_API_BASE_URL แล้วรีสตาร์ท dev server
 * - ฝั่ง backend ต้องอนุญาต origin ของหน้านี้ใน CORS (หรือใช้ regex ngrok/LAN ที่ตั้งไว้)
 */

const raw = import.meta.env.VITE_API_BASE_URL ?? "";
export const API_BASE_URL = raw.replace(/\/+$/, "");

/** ngrok free: ต้องส่ง header นี้กับ request ที่ยิงด้วย fetch (หน้าเตือนของ ngrok) */
export const NGROK_BYPASS_HEADERS: Record<string, string> = {
  "ngrok-skip-browser-warning": "69420",
};

export function assertApiBaseUrl(): void {
  if (!API_BASE_URL) {
    throw new Error(
      "ยังไม่ได้ตั้ง VITE_API_BASE_URL ในไฟล์ .env (URL ของ FastAPI) แล้วรีสตาร์ท Vite"
    );
  }
}

export function apiUrl(path: string): string {
  assertApiBaseUrl();
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${p}`;
}

function applyDefaultHeaders(headers: Headers): void {
  if (!headers.has("accept")) {
    headers.set("accept", "application/json");
  }
  for (const [k, v] of Object.entries(NGROK_BYPASS_HEADERS)) {
    if (!headers.has(k)) {
      headers.set(k, v);
    }
  }
}

/** เรียก API พร้อม cookie session + header ngrok — ใช้กับทุก endpoint ที่ต้องล็อกอิน */
export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  applyDefaultHeaders(headers);
  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });
}

/** ดาวน์โหลดไฟล์ (ไม่บังคับ Accept: application/json) */
export async function apiFetchBlob(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  for (const [k, v] of Object.entries(NGROK_BYPASS_HEADERS)) {
    if (!headers.has(k)) {
      headers.set(k, v);
    }
  }
  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });
}
