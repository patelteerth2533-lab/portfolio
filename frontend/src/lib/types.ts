export interface Profile {
  name: string;
  title: string;
  tagline: string;
  bio: string;
  location: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  profile_image: string | null;
}

export interface SiteSettings {
  seo_title: string;
  meta_description: string;
  show_skill_levels: boolean;
}

export interface Skill {
  id: number;
  name: string;
  level: number;
  order: number;
  is_visible: boolean;
}

export interface SkillCategory {
  id: number;
  name: string;
  order: number;
  skills: Skill[];
}

export type ProjectCategory = "full_stack" | "frontend" | "backend" | "ai_automation";
export type ProjectStatus = "completed" | "in_progress" | "planned";

export interface Project {
  id: number;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  category: ProjectCategory;
  category_label: string;
  status: ProjectStatus;
  status_label: string;
  technologies: string[];
  key_features: string[];
  thumbnail_url: string | null;
  github_url: string;
  live_url: string;
  is_featured: boolean;
  is_visible: boolean;
  order: number;
}

export interface Experience {
  id: number;
  company: string;
  title: string;
  employment_type: string;
  location: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
}

export interface Education {
  id: number;
  degree: string;
  institute: string;
  affiliation: string;
  start_year: number | null;
  end_year: number | null;
}

export interface Achievement {
  id: number;
  title: string;
  kind: "certification" | "hackathon" | "course" | "achievement";
  kind_label: string;
  issuer: string;
  issued_on: string | null;
  credential_url: string;
  description: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
  is_read: boolean;
}
