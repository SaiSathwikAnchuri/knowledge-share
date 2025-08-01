import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, FileText, Github, Users, Scale, Bookmark, ArrowLeft, ArrowRight } from "lucide-react";
import { getSourceIcon, getSourceColor, formatTimeAgo } from "@/lib/mockData";

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [sortBy, setSortBy] = useState("relevance");

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["/api/knowledge", { search: searchQuery, type: sourceFilter === "all" ? "" : sourceFilter, tags: tagFilter === "all" ? "" : tagFilter, teamId: teamFilter === "all" ? "" : teamFilter }],
    enabled: searchQuery.length > 0,
  });

  const handleSearch = () => {
    // The query will automatically refetch due to the searchQuery dependency
  };

  const results = Array.isArray(searchResults) ? searchResults : [];
  const resultsCount = results.length;

  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-800/40">$1</mark>');
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Search Knowledge Base
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Find documents, decisions, code, and discussions across your organization
        </p>
      </div>

      {/* Advanced Search Form */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Main Search Input */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search for anything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-3 text-lg"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Source Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Source
                </label>
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Sources" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources</SelectItem>
                    <SelectItem value="documentation">Documentation</SelectItem>
                    <SelectItem value="github">GitHub</SelectItem>
                    <SelectItem value="meeting">Meeting Notes</SelectItem>
                    <SelectItem value="decision">Decisions</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tags Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Tags
                </label>
                <Select value={tagFilter} onValueChange={setTagFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Tags" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tags</SelectItem>
                    <SelectItem value="react">React</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                    <SelectItem value="database">Database</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Team Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Team
                </label>
                <Select value={teamFilter} onValueChange={setTeamFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Teams" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Teams</SelectItem>
                    <SelectItem value="frontend">Frontend</SelectItem>
                    <SelectItem value="backend">Backend</SelectItem>
                    <SelectItem value="devops">DevOps</SelectItem>
                    <SelectItem value="design">Design</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Search Button */}
            <div className="flex justify-center">
              <Button onClick={handleSearch} className="px-8 py-3 font-medium" disabled={isLoading}>
                <Search className="w-4 h-4 mr-2" />
                {isLoading ? "Searching..." : "Search Knowledge Base"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchQuery && (
        <div className="space-y-6">
          {/* Results Header */}
          <div className="flex items-center justify-between">
            <p className="text-slate-600 dark:text-slate-400">
              Found <span className="font-semibold text-slate-900 dark:text-slate-100">{resultsCount} results</span>
              {searchQuery && ` for "${searchQuery}"`}
            </p>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-slate-500 dark:text-slate-400">Sort by:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">Relevance</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="views">Views</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Search Result Items */}
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full mb-1" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : results.length > 0 ? (
            results.map((result: any) => (
              <Card key={result.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className={`w-8 h-8 bg-${getSourceColor(result.type)}-100 dark:bg-${getSourceColor(result.type)}-900/20 rounded-lg flex items-center justify-center`}>
                          <i className={`${getSourceIcon(result.type)} text-${getSourceColor(result.type)}-600 dark:text-${getSourceColor(result.type)}-400 text-sm`} />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 hover:text-primary cursor-pointer">
                          {result.title}
                        </h3>
                        <Badge variant="secondary" className="capitalize">
                          {result.type}
                        </Badge>
                      </div>
                      
                      <p 
                        className="text-slate-600 dark:text-slate-400 mb-3"
                        dangerouslySetInnerHTML={{ 
                          __html: highlightText(result.excerpt || result.content.slice(0, 200) + "...", searchQuery) 
                        }}
                      />
                      
                      <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400 mb-3">
                        <span>{result.authorId}</span>
                        <span>•</span>
                        <span>{formatTimeAgo(new Date(result.updatedAt))}</span>
                        <span>•</span>
                        <span>{result.views} views</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {result.tags?.map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <Button variant="ghost" size="sm">
                      <Bookmark className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Search className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                  No results found
                </h3>
                <p className="text-slate-500 dark:text-slate-400">
                  Try adjusting your search query or filters
                </p>
              </CardContent>
            </Card>
          )}

          {/* Pagination */}
          {results.length > 0 && (
            <div className="flex items-center justify-center space-x-4 pt-8">
              <Button variant="outline" disabled>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              <div className="flex space-x-2">
                <Button size="sm" className="w-10 h-10">1</Button>
                <Button variant="outline" size="sm" className="w-10 h-10">2</Button>
                <Button variant="outline" size="sm" className="w-10 h-10">3</Button>
              </div>
              <Button variant="outline">
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!searchQuery && (
        <Card>
          <CardContent className="p-12 text-center">
            <Search className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-slate-900 dark:text-slate-100 mb-2">
              Start searching
            </h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Enter a search term above to find documents, code, discussions, and more across your knowledge base.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
