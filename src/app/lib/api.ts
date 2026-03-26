import { getAuthToken } from "./auth";

const API_BASE_URL =
  (import.meta as ImportMeta & { env?: Record<string, string> }).env?.VITE_API_URL ||
  "http://localhost:5000";

type ApiOptions = RequestInit & {
  auth?: boolean;
};

export type SignupPayload = {
  name: string;
  email: string;
  password: string;
  contact_no?: string;
  user_type: "tenant" | "landlord";
  city?: string;
  street?: string;
  occupation?: string;
  move_in_date?: string;
};

async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string> | undefined)
  };

  if (auth) {
    const token = getAuthToken();
    if (!token) {
      throw new Error("Not authenticated. Please login first.");
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: requestHeaders
  });

  let payload: any = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    const message = payload?.message || payload?.error || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function login(email: string, password: string) {
  return apiRequest<{ success: boolean; data: { token: string; user: any } }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function signup(payload: SignupPayload) {
  return apiRequest<{ success: boolean; data: { token: string; user: any } }>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getRooms(params?: { search?: string; min_price?: number; max_price?: number }) {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (typeof params?.min_price === "number") query.set("min_price", String(params.min_price));
  if (typeof params?.max_price === "number") query.set("max_price", String(params.max_price));

  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiRequest<{ success: boolean; data: any[] }>(`/api/rooms${suffix}`);
}

export function getRoomById(roomId: string | number) {
  return apiRequest<{ success: boolean; data: any }>(`/api/rooms/${roomId}`);
}

export function createRoom(payload: {
  room_number: string;
  rent_amount: number;
  property_type?: string;
  bhk?: string;
  city?: string;
  locality?: string;
  address?: string;
  description?: string;
}) {
  return apiRequest<{ success: boolean; data: any }>("/api/rooms", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload)
  });
}

export function getMyListings() {
  return apiRequest<{ success: boolean; data: any[] }>("/api/rooms/owner/my-listings", {
    auth: true
  });
}

export function deleteRoom(roomId: number) {
  return apiRequest<{ success: boolean; message: string }>(`/api/rooms/${roomId}`, {
    method: "DELETE",
    auth: true
  });
}

export function getSavedRooms() {
  return apiRequest<{ success: boolean; data: any[] }>("/api/saved-rooms", { auth: true });
}

export function saveRoom(room_id: number) {
  return apiRequest<{ success: boolean; data: any }>("/api/saved-rooms", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ room_id })
  });
}

export function unsaveRoom(roomId: number) {
  return apiRequest<{ success: boolean; message: string }>(`/api/saved-rooms/${roomId}`, {
    method: "DELETE",
    auth: true
  });
}

export function getTenants() {
  return apiRequest<{ success: boolean; data: any[] }>("/api/tenants", { auth: true });
}

export function getMaintenanceRequests() {
  return apiRequest<{ success: boolean; data: any[] }>("/api/maintenance", { auth: true });
}

export function createMaintenanceRequest(payload: {
  description: string;
  room_id: number;
  landlord_id: number;
  priority?: string;
}) {
  return apiRequest<{ success: boolean; data: any }>("/api/maintenance", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload)
  });
}

export function getUserProfile() {
  return apiRequest<{ success: boolean; data: any }>("/api/users/profile", { auth: true });
}

export function updateUserProfile(payload: {
  name?: string;
  contact_no?: string;
  city?: string;
  street?: string;
  occupation?: string;
  move_in_date?: string;
}) {
  return apiRequest<{ success: boolean; message: string }>("/api/users/profile", {
    method: "PUT",
    auth: true,
    body: JSON.stringify(payload)
  });
}

export function updateUserPassword(payload: { current_password: string; new_password: string }) {
  return apiRequest<{ success: boolean; message: string }>("/api/users/password", {
    method: "PUT",
    auth: true,
    body: JSON.stringify(payload)
  });
}

export function getRoommateCandidates() {
  return apiRequest<{ success: boolean; data: any[] }>("/api/users/roommates", { auth: true });
}

export function sendChatMessage(payload: { receiver_id: number; msg_content: string }) {
  return apiRequest<{ success: boolean; data: any }>("/api/chat", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload)
  });
}
