import { LucideIcon } from "lucide-react";

export interface ApiResponse<T> {
  message: string;
  success: boolean;
  data: T | null;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  is_public: boolean;
  profile_image: string;
}

export interface Tag {
  name: string;
  slug: string;
}

export interface Category {
  name: string;
  slug: string;
}

interface Link {
  icon: LucideIcon;
  name: string;
  link: string;
}

interface Versions {
  version: String;
  title: String;
  key_improvements: string[];
  links: Link[];
}

export interface BackendModule {
  icon: LucideIcon;
  title: string;
  copy: string;
  href: string;
}

export interface DailyProgress {
  id: string;
  user_id: string;
  day: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
}

export interface DailyProgressExists {
  id: string | null;
  is_exits: boolean;
}

export interface DailyProgressTodo {
  daily_progress_todo_id: string;
  todo_id: string;
  todo_title: string;
  todo_description: string | null;
  is_done: boolean;
  created_at: string;
  category_slug: string | null;
  category_name: string | null;
}

export interface Room {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  profile_pic: string | null;
  created_at: string;
}

export interface MessageResponse {
  id: string;
  user_name: string;
  content: string;
  parent_id: string | null;
  created_at: string;
}

export interface ActiveMember {
  user_id: string;
  name: string;
  username: string;
}

export type ServerEvent =
  | { event: "ChatMessage"; payload: MessageResponse }
  | { event: "History"; payload: MessageResponse[] }
  | {
      event: "Presence";
      payload: {
        user: string;
        kind:
          | { Join: { id: string; name: string; username: string } }
          | { Leave: { id: string } };
      };
    }
  | { event: "Typing"; payload: { username: string; is_typing: boolean } }
  | { event: "ActiveMembers"; payload: ActiveMember[] }
  | { event: "Pong"; payload: null };

export type ClientEvent =
  | {
      event: "ChatSend";
      payload: { content: string; parent_id?: string | null };
    }
  | { event: "Typing"; payload: { is_typing: boolean } }
  | { event: "ActiveMembers"; payload: null }
  | { event: "Ping"; payload: null };

  export interface Env {
    JWT_SECRET: string
}
