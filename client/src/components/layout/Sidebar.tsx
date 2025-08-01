import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";
import { mockCurrentUser } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Brain, 
  LayoutDashboard, 
  Search, 
  FileText, 
  Scale, 
  Github, 
  Users, 
  Rocket, 
  HelpCircle,
  Sun,
  Moon
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  onToggle: (collapsed: boolean) => void;
}

const navigationItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard", badge: null },
  { path: "/search", icon: Search, label: "Search", badge: null },
];

const knowledgeItems = [
  { path: "/docs", icon: FileText, label: "Documentation", badge: "142" },
  { path: "/decisions", icon: Scale, label: "Decisions", badge: "28" },
  { path: "/github", icon: Github, label: "GitHub Activity", badge: "12" },
  { path: "/meetings", icon: Users, label: "Meeting Notes", badge: "56" },
];

const toolItems = [
  { path: "/onboarding", icon: Rocket, label: "Onboarding", badge: null },
  { path: "/qa", icon: HelpCircle, label: "Q&A", badge: "8" },
];

export function Sidebar({ collapsed }: SidebarProps) {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  return (
    <aside className={cn(
      "bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col shadow-sm transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Logo and Brand */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-lg font-semibold">TechKnow</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Knowledge Platform</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {/* Main Navigation */}
        {navigationItems.map((item) => (
          <Link key={item.path} href={item.path}>
            <Button
              variant={isActive(item.path) ? "default" : "ghost"}
              className={cn(
                "w-full justify-start",
                isActive(item.path) && "bg-primary text-primary-foreground",
                collapsed && "px-2"
              )}
            >
              <item.icon className={cn("w-4 h-4", !collapsed && "mr-3")} />
              {!collapsed && (
                <span className="font-medium">{item.label}</span>
              )}
            </Button>
          </Link>
        ))}

        {/* Knowledge Section */}
        {!collapsed && (
          <div className="pt-4">
            <h3 className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Knowledge
            </h3>
          </div>
        )}
        
        {knowledgeItems.map((item) => (
          <Link key={item.path} href={item.path}>
            <Button
              variant={isActive(item.path) ? "default" : "ghost"}
              className={cn(
                "w-full justify-start",
                isActive(item.path) && "bg-primary text-primary-foreground",
                collapsed && "px-2"
              )}
            >
              <item.icon className={cn("w-4 h-4", !collapsed && "mr-3")} />
              {!collapsed && (
                <>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300 text-xs px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Button>
          </Link>
        ))}

        {/* Tools Section */}
        {!collapsed && (
          <div className="pt-4">
            <h3 className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Tools
            </h3>
          </div>
        )}

        {toolItems.map((item) => (
          <Link key={item.path} href={item.path}>
            <Button
              variant={isActive(item.path) ? "default" : "ghost"}
              className={cn(
                "w-full justify-start",
                isActive(item.path) && "bg-primary text-primary-foreground",
                collapsed && "px-2"
              )}
            >
              <item.icon className={cn("w-4 h-4", !collapsed && "mr-3")} />
              {!collapsed && (
                <>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-blue-200 dark:bg-blue-800 text-blue-700 dark:text-blue-300 text-xs px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Button>
          </Link>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={mockCurrentUser.avatar} alt={mockCurrentUser.name} />
            <AvatarFallback>{mockCurrentUser.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1">
              <p className="text-sm font-medium">{mockCurrentUser.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{mockCurrentUser.role}</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="p-2"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </aside>
  );
}
