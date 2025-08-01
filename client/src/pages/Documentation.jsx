import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, 
  Search, 
  Filter, 
  Plus, 
  Clock, 
  User, 
  Eye,
  BookOpen,
  Code,
  Database,
  Shield
} from "lucide-react";
import { formatTimeAgo } from "@/lib/mockData";

export default function Documentation() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");

  const { data: documents, isLoading } = useQuery({
    queryKey: ["/api/knowledge", { type: "documentation", search: searchQuery, category: categoryFilter === "all" ? "" : categoryFilter }],
  });

  const docs = Array.isArray(documents) ? documents : [];

  const categories = [
    { id: "all", label: "All Categories", icon: BookOpen, count: docs.length },
    { id: "api", label: "API Documentation", icon: Code, count: docs.filter(d => d.tags?.includes("api")).length },
    { id: "database", label: "Database", icon: Database, count: docs.filter(d => d.tags?.includes("database")).length },
    { id: "security", label: "Security", icon: Shield, count: docs.filter(d => d.tags?.includes("security")).length },
    { id: "frontend", label: "Frontend", icon: Code, count: docs.filter(d => d.tags?.includes("frontend")).length },
  ];

  const filteredDocs = docs.filter(doc => {
    const matchesSearch = !searchQuery || 
      doc.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = categoryFilter === "all" || 
      doc.tags?.includes(categoryFilter);
    
    return matchesSearch && matchesCategory;
  });

  const sortedDocs = [...filteredDocs].sort((a, b) => {
    switch (sortBy) {
      case "recent":
        return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      case "popular":
        return (b.views || 0) - (a.views || 0);
      case "alphabetical":
        return (a.title || "").localeCompare(b.title || "");
      default:
        return 0;
    }
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Documentation
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Technical guides, API docs, and development resources
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" />
          Add Document
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search documentation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-3">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="api">API Documentation</SelectItem>
                  <SelectItem value="database">Database</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                  <SelectItem value="frontend">Frontend</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Most Recent</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="alphabetical">A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setCategoryFilter(category.id)}
                    className={`w-full flex items-center justify-between p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                      categoryFilter === category.id
                        ? "bg-primary/10 border-r-2 border-primary text-primary"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <category.icon className="w-4 h-4" />
                      <span className="font-medium">{category.label}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {category.count}
                    </Badge>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Documents List */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-3" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full mb-2" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mb-4" />
                    <div className="flex space-x-2">
                      <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-16" />
                      <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : sortedDocs.length > 0 ? (
            <div className="space-y-4">
              {sortedDocs.map((doc) => (
                <Card key={doc.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <Link href={`/docs/${doc.id}`}>
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 hover:text-primary transition-colors mb-2">
                            {doc.title || "Untitled Document"}
                          </h3>
                        </Link>
                        <p className="text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                          {doc.excerpt || "No description available"}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400 mb-3">
                          <div className="flex items-center space-x-1">
                            <User className="w-3 h-3" />
                            <span>{doc.authorId || "Unknown"}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>
                              {doc.updatedAt ? formatTimeAgo(new Date(doc.updatedAt)) : "Recently"}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Eye className="w-3 h-3" />
                            <span>{doc.views || 0} views</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="secondary" className="text-xs">
                            {doc.type || "documentation"}
                          </Badge>
                          {doc.tags?.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {doc.tags?.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{doc.tags.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="ml-4">
                        <Link href={`/docs/${doc.id}`}>
                          <Button variant="outline" size="sm">
                            <FileText className="w-4 h-4 mr-2" />
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                  No documentation found
                </h3>
                <p className="text-slate-500 dark:text-slate-400 mb-4">
                  {searchQuery || categoryFilter !== "all"
                    ? "Try adjusting your search or filters"
                    : "Start by adding your first documentation"}
                </p>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Documentation
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}