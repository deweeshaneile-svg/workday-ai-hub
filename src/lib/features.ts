import {
  CalendarCheck,
  FileText,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Search,
  type LucideIcon,
} from "lucide-react";

export type AppPath = "/dashboard" | "/email" | "/meetings" | "/tasks" | "/research" | "/chat";

export interface Feature {
  title: string;
  url: AppPath;
  icon: LucideIcon;
  description: string;
}

export const DASHBOARD: Feature = {
  title: "Dashboard",
  url: "/dashboard",
  icon: LayoutDashboard,
  description: "Your workday at a glance.",
};

export const FEATURES: Feature[] = [
  {
    title: "Email Generator",
    url: "/email",
    icon: Mail,
    description: "Draft professional emails in a formal, friendly or persuasive tone.",
  },
  {
    title: "Meeting Summarizer",
    url: "/meetings",
    icon: FileText,
    description: "Turn raw notes into decisions, action items and deadlines.",
  },
  {
    title: "Task Planner",
    url: "/tasks",
    icon: CalendarCheck,
    description: "Track tasks, priorities and deadlines, and plan your day or week.",
  },
  {
    title: "Research Assistant",
    url: "/research",
    icon: Search,
    description: "Summarise topics and articles with insights and recommendations.",
  },
  {
    title: "AI Chatbot",
    url: "/chat",
    icon: MessageSquare,
    description: "Ask workplace questions and get clear, practical answers.",
  },
];
