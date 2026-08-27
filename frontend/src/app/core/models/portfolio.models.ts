export interface Profile {
  id?: string;
  fullName: string;
  title: string;
  bio: string;
  avatarUrl?: string;
  cvUrl?: string;
  email: string;
  phone?: string;
  location?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  status?: string;
  updatedAt?: string;
}

export interface Project {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  description?: string;
  coverImage?: string;
  images?: string[];
  demoUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  category: string;
  tags: string[];
  order?: number;
  createdAt?: string;
}

export interface Skill {
  id?: string;
  name: string;
  category: string; // e.g. Frontend, Backend, Database, DevOps, Tools, Design
  level: number; // 0 to 100
  iconUrl?: string;
  featured?: boolean;
  order?: number;
}

export interface Experience {
  id?: string;
  role: string;
  company: string;
  companyUrl?: string;
  location?: string;
  type?: string; // Full-time, Freelance, Internship, Education
  startDate: string;
  endDate?: string;
  current?: boolean;
  description: string;
  skills?: string[];
  order?: number;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  isRead?: boolean;
  createdAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  count?: number;
  token?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}
