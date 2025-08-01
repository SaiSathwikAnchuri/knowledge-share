import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockCurrentUser, getSourceIcon, getSourceColor, formatTimeAgo } from "@/lib/mockData";
import { Plus, FileText, Github, HelpCircle, Users, TrendingUp, Eye, MessageCircle } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["/api/activity"],
  });

  const statsData = stats || {
    totalDocuments: 142,
    activePRs: 24,
    qaResolved: 89,
    teamMembers: 18,
  };

  const activityData = Array.isArray(recentActivity) ? recentActivity : [];

  const popularContent = [
    { title: "React Best Practices", views: 234, id: "react-guide" },
    { title: "Database Migration Guide", views: 189, id: "db-migration" },
    { title: "API Security Checklist", views: 156, id: "api-security" },
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Welcome back, {mockCurrentUser.name.split(' ')[0]}
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Here's what's happening with your team's knowledge
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" />
          Add Knowledge
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Total Documents
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {statsData.totalDocuments}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-accent mr-1" />
              <span className="text-accent">+12</span>
              <span className="text-slate-500 dark:text-slate-400 ml-1">this week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Active PRs
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {statsData.activePRs}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <Github className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-accent mr-1" />
              <span className="text-accent">+3</span>
              <span className="text-slate-500 dark:text-slate-400 ml-1">today</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Q&A Resolved
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {statsData.qaResolved}%
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <HelpCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-accent mr-1" />
              <span className="text-accent">+5%</span>
              <span className="text-slate-500 dark:text-slate-400 ml-1">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Team Members
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {statsData.teamMembers}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-accent mr-1" />
              <span className="text-accent">+2</span>
              <span className="text-slate-500 dark:text-slate-400 ml-1">new this month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
                <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                  View all
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activityData.length > 0 ? (
                  activityData.slice(0, 5).map((activity: any) => (
                    <div key={activity.id} className="flex items-start space-x-4 p-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <div className={`w-8 h-8 bg-${getSourceColor(activity.type)}-100 dark:bg-${getSourceColor(activity.type)}-900/20 rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <i className={`${getSourceIcon(activity.type)} text-${getSourceColor(activity.type)}-600 dark:text-${getSourceColor(activity.type)}-400 text-sm`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          <span className="text-primary">{activity.author}</span> updated{" "}
                          <span className="text-primary">{activity.title}</span>
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {formatTimeAgo(new Date(activity.timestamp))}
                        </p>
                      </div>
                      <Badge variant="secondary" className="capitalize">
                        {activity.type}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <MessageCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 dark:text-slate-400">No recent activity</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Popular Content */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Link href="/docs">
                  <Button variant="outline" className="w-full justify-start">
                    <Plus className="w-4 h-4 mr-3 text-primary" />
                    <span className="text-sm font-medium">Create Document</span>
                  </Button>
                </Link>

                <Link href="/qa">
                  <Button variant="outline" className="w-full justify-start">
                    <HelpCircle className="w-4 h-4 mr-3 text-accent" />
                    <span className="text-sm font-medium">Ask Question</span>
                  </Button>
                </Link>

                <Link href="/onboarding">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="w-4 h-4 mr-3 text-purple-600" />
                    <span className="text-sm font-medium">Start Onboarding</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Popular This Week */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Popular This Week</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {popularContent.map((content, index) => (
                  <Link key={index} href="/docs">
                    <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer">
                      <div className={`w-2 h-2 bg-${index === 0 ? 'primary' : index === 1 ? 'accent' : 'orange-600'} rounded-full`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {content.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          {content.views} views
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
