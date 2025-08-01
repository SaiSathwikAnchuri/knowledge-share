import { useState } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Bell, ChevronRight } from "lucide-react";

const routeNames: Record<string, string> = {
  "/": "Dashboard",
  "/search": "Search",
  "/docs": "Documentation",
  "/decisions": "Decisions", 
  "/github": "GitHub Activity",
  "/meetings": "Meeting Notes",
  "/onboarding": "Onboarding",
  "/qa": "Q&A",
};

export function TopBar() {
  const [location] = useLocation();
  const [quickSearch, setQuickSearch] = useState("");

  const currentSection = routeNames[location] || "Dashboard";

  return (
    <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <nav className="flex items-center space-x-2 text-sm">
            <span className="text-slate-500 dark:text-slate-400">Home</span>
            <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {currentSection}
            </span>
          </nav>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Quick search..."
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              className="pl-10 w-64 bg-white dark:bg-slate-700"
            />
          </div>
          
          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </Button>
        </div>
      </div>
    </header>
  );
}
