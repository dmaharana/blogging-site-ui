export type Role = 'admin' | 'contributor' | 'reader';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  role: Role;
  access_token?: string;
  session_token?: string;
  app_token?: string;
  xp?: number;
  level?: number;
  current_streak?: number;
  last_active_date?: string;
  created_at: string;
  updated_at: string;
}

export interface BlogAuthor {
  id: string;
  name: string;
  email: string;
  avatar_url: string;
  role: Role;
}

export interface BlogData {
  id: string;
  title: string;
  content: string;
  tags: string[];
  is_public: boolean;
  author: BlogAuthor;
  created_at: string;
  updated_at: string;
}

// --- LMS Domain Types ---

export type ContentType = 'TEXT' | 'VIDEO' | 'AUDIO' | 'HYBRID';
export type QuestionType = 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'ORDERING';
export type BadgeCriteriaType = 'STREAK' | 'COURSE_COMPLETION' | 'PERFECT_QUIZ' | 'FIRST_LESSON';

export interface Lesson {
  id: string;
  module_id: string;
  course_id: string;
  order: number;
  title: string;
  content_type: ContentType;
  media_url?: string;
  content_markdown: string;
  xp_reward: number;
  duration_minutes: number;
}

export interface PublicQuestion {
  id: string;
  quiz_id: string;
  order: number;
  prompt: string;
  question_type: QuestionType;
  options: string[];
  explanation?: string;
}

export interface Quiz {
  id: string;
  module_id?: string;
  course_id: string;
  title: string;
  description?: string;
  passing_score: number;
  xp_reward: number;
  questions: PublicQuestion[];
}

export interface Module {
  id: string;
  course_id: string;
  order: number;
  title: string;
  description?: string;
  lessons: Lesson[];
  quiz?: Quiz;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail_url: string;
  instructor_id: string;
  instructor_name: string;
  category: string;
  published: boolean;
  created_at: string;
  updated_at: string;
  modules?: Module[];
  total_lessons?: number;
  total_xp?: number;
  is_enrolled?: boolean;
  progress?: number;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  progress_percentage: number;
  completed_lessons: string[];
  completed_at?: string;
  created_at: string;
  updated_at: string;
  course?: Course;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon_url: string;
  criteria_type: BadgeCriteriaType;
  criteria_value: number;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  unlocked_at: string;
  badge?: Badge;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number;
  passed: boolean;
  earned_xp: number;
  attempted_at: string;
  quiz?: Quiz;
}

export interface LearningHistoryLog {
  id: string;
  user_id: string;
  action_type: string;
  course_id?: string;
  lesson_id?: string;
  quiz_id?: string;
  badge_id?: string;
  xp_earned: number;
  description: string;
  created_at: string;
}

export interface QuizSubmissionResponse {
  score: number;
  passed: boolean;
  passing_score: number;
  earned_xp: number;
  user: User;
  level: number;
  next_level_xp: number;
  unlocked_badges: Badge[];
  question_feedback: Record<string, {
    question_id: string;
    is_correct: boolean;
    correct_answer: string;
    explanation: string;
  }>;
}

export interface LessonCompleteResponse {
  success: boolean;
  already_completed: boolean;
  earned_xp: number;
  user: User;
  level: number;
  next_level_xp: number;
  progress: number;
  unlocked_badges: Badge[];
}

export interface GamificationData {
  user: User;
  level: number;
  next_level_xp: number;
  user_badges: UserBadge[];
  all_badges: Badge[];
  learning_history: LearningHistoryLog[];
}
