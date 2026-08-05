import { BlogData, User, Course, Quiz, GamificationData, QuizSubmissionResponse, LessonCompleteResponse, Enrollment } from '../types';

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

// --- LMS API Calls ---

export interface CreateCoursePayload {
  title: string;
  description: string;
  category: string;
  thumbnail_url?: string;
  modules?: Array<{
    title: string;
    description?: string;
    lessons?: Array<{
      title: string;
      content_type: 'TEXT' | 'VIDEO' | 'AUDIO' | 'HYBRID';
      media_url?: string;
      content_markdown?: string;
      xp_reward?: number;
      duration_minutes?: number;
    }>;
  }>;
}

export async function createCourse(payload: CreateCoursePayload): Promise<Course> {
  const res = await fetch(`${API_BASE}/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create course');
  return data;
}

export async function updateCourse(courseId: string, payload: CreateCoursePayload): Promise<Course> {
  const res = await fetch(`${API_BASE}/courses/${courseId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update course');
  return data;
}

export async function deleteCourse(courseId: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/courses/${courseId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete course');
  return data.success;
}

export async function fetchCourses(): Promise<Course[]> {
  const res = await fetch(`${API_BASE}/courses`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch courses');
  return await res.json();
}

export async function fetchCourseDetail(idOrSlug: string): Promise<{ course: Course; enrollment: Enrollment | null }> {
  const res = await fetch(`${API_BASE}/courses/${idOrSlug}`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch course details');
  return await res.json();
}

export async function enrollCourse(courseId: string): Promise<Enrollment> {
  const res = await fetch(`${API_BASE}/courses/enroll`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ course_id: courseId }),
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to enroll');
  return data;
}

export async function completeLesson(lessonId: string): Promise<LessonCompleteResponse> {
  const res = await fetch(`${API_BASE}/lessons/${lessonId}/complete`, {
    method: 'POST',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to complete lesson');
  return data;
}

export interface QuizSummary extends Quiz {
  question_count?: number;
  has_passed?: boolean;
  highest_score?: number;
}

export async function fetchQuizzes(): Promise<QuizSummary[]> {
  const res = await fetch(`${API_BASE}/quizzes`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch quizzes');
  return await res.json();
}

export async function fetchQuiz(quizId: string): Promise<Quiz> {
  const res = await fetch(`${API_BASE}/quizzes/${quizId}`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch quiz');
  return await res.json();
}

export interface QuizQuestionPayload {
  order?: number;
  prompt: string;
  question_type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'ORDERING';
  options: string[];
  correct_answer: string;
  explanation?: string;
}

export interface CreateQuizPayload {
  course_id: string;
  module_id: string;
  title: string;
  description?: string;
  passing_score?: number;
  xp_reward?: number;
  questions: QuizQuestionPayload[];
}

export async function createQuiz(payload: CreateQuizPayload): Promise<Quiz> {
  const res = await fetch(`${API_BASE}/quizzes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create quiz');
  return data;
}

export async function updateQuiz(quizId: string, payload: Partial<CreateQuizPayload>): Promise<Quiz> {
  const res = await fetch(`${API_BASE}/quizzes/${quizId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update quiz');
  return data;
}

export async function deleteQuiz(quizId: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/quizzes/${quizId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete quiz');
  return data.success;
}

export async function submitQuiz(quizId: string, answers: Record<string, string>): Promise<QuizSubmissionResponse> {
  const res = await fetch(`${API_BASE}/quizzes/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quiz_id: quizId, answers }),
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to submit quiz');
  return data;
}

export async function fetchGamificationData(): Promise<GamificationData> {
  const res = await fetch(`${API_BASE}/user/gamification`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch user gamification data');
  return await res.json();
}

export async function fetchLearningHistory(): Promise<{ history_logs: any[]; quiz_attempts: any[] }> {
  const res = await fetch(`${API_BASE}/user/history`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to fetch learning history');
  return await res.json();
}

// ----------------------------------------------------
// AI Generative Content API Services
// ----------------------------------------------------

export interface AIGeneratedBlog {
  title: string;
  content: string;
  tags: string[];
}

export interface AIGeneratedCourse {
  title: string;
  category: string;
  description: string;
  thumbnail_url?: string;
  modules: Array<{
    title: string;
    description: string;
    lessons: Array<{
      title: string;
      content_type: 'TEXT' | 'VIDEO' | 'AUDIO' | 'HYBRID';
      media_url?: string;
      content_markdown: string;
      xp_reward: number;
      duration_minutes: number;
    }>;
  }>;
}

export interface AIGeneratedQuiz {
  title: string;
  description: string;
  passing_score: number;
  xp_reward: number;
  questions: Array<{
    order: number;
    prompt: string;
    question_type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'ORDERING';
    options: string[];
    correct_answer: string;
    explanation: string;
  }>;
}

export async function generateBlogWithAI(data: { seed_text: string; title?: string; current_content?: string; style?: string }): Promise<AIGeneratedBlog> {
  const res = await fetch(`${API_BASE}/ai/generate-blog`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  const responseData = await res.json();
  if (!res.ok) throw new Error(responseData.error || 'Failed to generate blog with AI');
  return responseData;
}

export async function generateCourseWithAI(data: { title: string; category?: string; description?: string; style?: string }): Promise<AIGeneratedCourse> {
  const res = await fetch(`${API_BASE}/ai/generate-course`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  const responseData = await res.json();
  if (!res.ok) throw new Error(responseData.error || 'Failed to generate course with AI');
  return responseData;
}

export async function generateQuizWithAI(data: { title: string; description?: string; style?: string }): Promise<AIGeneratedQuiz> {
  const res = await fetch(`${API_BASE}/ai/generate-quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  });
  const responseData = await res.json();
  if (!res.ok) throw new Error(responseData.error || 'Failed to generate quiz with AI');
  return responseData;
}

