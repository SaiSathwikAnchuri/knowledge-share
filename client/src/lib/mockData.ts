import type { User } from "@shared/schema";

export const mockCurrentUser: User = {
  id: "current-user-id",
  username: "alex.chen",
  email: "alex.chen@company.com",
  name: "Alex Chen",
  role: "Senior Developer",
  password: "",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
  createdAt: new Date(),
};

export const mockTeams = [
  { id: "frontend", name: "Frontend", color: "blue" },
  { id: "backend", name: "Backend", color: "green" },
  { id: "devops", name: "DevOps", color: "purple" },
  { id: "design", name: "Design", color: "pink" },
];

export const mockTags = [
  "react", "api", "database", "security", "performance", 
  "testing", "documentation", "architecture", "deployment", "monitoring"
];

export const getSourceIcon = (type: string) => {
  switch (type) {
    case "documentation":
      return "fas fa-file-alt";
    case "github":
      return "fab fa-github";
    case "meeting":
      return "fas fa-users";
    case "decision":
      return "fas fa-balance-scale";
    case "qa":
      return "fas fa-question-circle";
    default:
      return "fas fa-file";
  }
};

export const getSourceColor = (type: string) => {
  switch (type) {
    case "documentation":
      return "blue";
    case "github":
      return "purple";
    case "meeting":
      return "orange";
    case "decision":
      return "green";
    case "qa":
      return "red";
    default:
      return "gray";
  }
};

export const formatTimeAgo = (date: Date): string => {
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) {
    return "Just now";
  } else if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  } else {
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else {
      const diffInWeeks = Math.floor(diffInDays / 7);
      return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
    }
  }
};
