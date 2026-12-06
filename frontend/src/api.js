export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const FILE_BASE = API_URL.replace(/\/api$/, '');

// Works for local uploads (/uploads/x.jpg) and for full image links
export function fileUrl(path) {
  return path.startsWith('http') ? path : `${FILE_BASE}${path}`;
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}