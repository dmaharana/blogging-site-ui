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
