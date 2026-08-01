import { BlogData, User } from '../types';

const API_BASE = '/api';

export interface AuditLog {
  id: string;
  user_id: string;
  user_email: string;
  action: string;
  resource: string;
  details: string;
  source: string;
  ip_address: string;
  created_at: string;
}

export async function fetchCurrentUser(): Promise<{ authenticated: boolean; user: User | null }> {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' });
    if (!res.ok) return { authenticated: false, user: null };
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch user state:', err);
    return { authenticated: false, user: null };
  }
}

export async function devLogin(email?: string, name?: string, role?: string): Promise<{ success: boolean; user?: User; error?: string }> {
  const res = await fetch(`${API_BASE}/auth/dev-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, role }),
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Dev login failed');
  return data;
}

export async function logoutUser(): Promise<boolean> {
  const res = await fetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  return res.ok;
}

export async function fetchBlogs(query?: string, scope: 'all' | 'mine' = 'all'): Promise<BlogData[]> {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (scope) params.set('scope', scope);

  const res = await fetch(`${API_BASE}/blogs?${params.toString()}`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch blogs');
  return await res.json();
}

export async function fetchBlogById(id: string): Promise<BlogData> {
  const res = await fetch(`${API_BASE}/blogs/${id}`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch blog details');
  return await res.json();
}

export async function createBlog(data: { title: string; content: string; tags: string[]; is_public: boolean }): Promise<BlogData> {
  const res = await fetch(`${API_BASE}/blogs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  const responseData = await res.json();
  if (!res.ok) throw new Error(responseData.error || 'Failed to create blog');
  return responseData;
}

export async function updateBlog(id: string, data: { title?: string; content?: string; tags?: string[]; is_public?: boolean }): Promise<BlogData> {
  const res = await fetch(`${API_BASE}/blogs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  const responseData = await res.json();
  if (!res.ok) throw new Error(responseData.error || 'Failed to update blog');
  return responseData;
}

export async function deleteBlog(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/blogs/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete blog');
  return data.success;
}

export async function generateAppToken(): Promise<string> {
  const res = await fetch(`${API_BASE}/auth/app-token/generate`, {
    method: 'POST',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to generate application token');
  return data.app_token;
}

export async function revokeAppToken(): Promise<boolean> {
  const res = await fetch(`${API_BASE}/auth/app-token/revoke`, {
    method: 'POST',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to revoke token');
  return data.success;
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const res = await fetch(`${API_BASE}/audit-logs`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch audit logs');
  return await res.json();
}
