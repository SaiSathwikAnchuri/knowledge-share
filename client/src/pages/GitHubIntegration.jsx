import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Github, RefreshCw, Download, ExternalLink, GitBranch, GitCommit, Bug, GitPullRequest } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function GitHubIntegration() {
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [syncTypes, setSyncTypes] = useState(["repos", "issues", "pulls"]);
  const [activeTab, setActiveTab] = useState("repos");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: repos, isLoading: reposLoading, error: reposError } = useQuery({
    queryKey: ["/api/github/repos", owner],
    enabled: !!owner && activeTab === "repos",
  });

  const { data: issues, isLoading: issuesLoading } = useQuery({
    queryKey: ["/api/github/issues", owner, repo],
    enabled: !!owner && !!repo && activeTab === "issues",
  });

  const { data: pulls, isLoading: pullsLoading } = useQuery({
    queryKey: ["/api/github/pulls", owner, repo],
    enabled: !!owner && !!repo && activeTab === "pulls",
  });

  const { data: commits, isLoading: commitsLoading } = useQuery({
    queryKey: ["/api/github/commits", owner, repo],
    enabled: !!owner && !!repo && activeTab === "commits",
  });

  const syncMutation = useMutation({
    mutationFn: async (data) => {
      const response = await apiRequest("POST", "/api/github/sync", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Sync Successful",
        description: `${data.items?.length || 0} items synced from GitHub`,
      });
      // Refresh knowledge items after sync
      queryClient.invalidateQueries({ queryKey: ["/api/knowledge"] });
    },
    onError: (error) => {
      toast({
        title: "Sync Failed",
        description: error.message || "Failed to sync GitHub data",
        variant: "destructive",
      });
    },
  });

  const handleSync = () => {
    if (!owner) {
      toast({
        title: "Missing Information",
        description: "Please enter a GitHub username or organization",
        variant: "destructive",
      });
      return;
    }

    syncMutation.mutate({
      owner,
      repo: repo || undefined,
      types: syncTypes,
    });
  };

  const handleSyncTypeChange = (type, checked) => {
    if (checked) {
      setSyncTypes([...syncTypes, type]);
    } else {
      setSyncTypes(syncTypes.filter(t => t !== type));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'closed': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'merged': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "repos":
        if (reposLoading) return <div className="text-center py-8">Loading repositories...</div>;
        if (reposError) return <div className="text-center py-8 text-red-600">Error: {reposError.message}</div>;
        if (!repos || repos.length === 0) return <div className="text-center py-8">No repositories found</div>;
        
        return (
          <div className="space-y-4">
            {repos.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Github className="w-4 h-4 text-gray-600" />
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-3">{item.excerpt}</p>
                      <div className="flex items-center space-x-2">
                        {item.tags?.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );

      case "issues":
        if (issuesLoading) return <div className="text-center py-8">Loading issues...</div>;
        if (!issues || issues.length === 0) return <div className="text-center py-8">No issues found</div>;
        
        return (
          <div className="space-y-4">
            {issues.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Bug className="w-4 h-4 text-red-600" />
                        <h3 className="font-semibold">{item.title}</h3>
                        <Badge className={getStatusColor(item.metadata?.state)}>
                          {item.metadata?.state}
                        </Badge>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-3">{item.excerpt}</p>
                      <div className="flex items-center space-x-2">
                        {item.tags?.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );

      case "pulls":
        if (pullsLoading) return <div className="text-center py-8">Loading pull requests...</div>;
        if (!pulls || pulls.length === 0) return <div className="text-center py-8">No pull requests found</div>;
        
        return (
          <div className="space-y-4">
            {pulls.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <GitPullRequest className="w-4 h-4 text-blue-600" />
                        <h3 className="font-semibold">{item.title}</h3>
                        <Badge className={getStatusColor(item.metadata?.state)}>
                          {item.metadata?.state}
                        </Badge>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-3">{item.excerpt}</p>
                      <div className="flex items-center space-x-4 mb-2">
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <GitBranch className="w-3 h-3" />
                          <span>{item.metadata?.head_ref} → {item.metadata?.base_ref}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {item.tags?.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );

      case "commits":
        if (commitsLoading) return <div className="text-center py-8">Loading commits...</div>;
        if (!commits || commits.length === 0) return <div className="text-center py-8">No commits found</div>;
        
        return (
          <div className="space-y-4">
            {commits.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <GitCommit className="w-4 h-4 text-green-600" />
                        <h3 className="font-semibold">{item.title}</h3>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-3">{item.excerpt}</p>
                      <div className="flex items-center space-x-4 mb-2">
                        <div className="text-sm text-gray-500">
                          SHA: <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">{item.metadata?.sha?.substring(0, 7)}</code>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            GitHub Integration
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Import and sync data from GitHub repositories
          </p>
        </div>
      </div>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>GitHub Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                GitHub Username/Organization *
              </label>
              <Input
                placeholder="e.g., facebook, microsoft, your-username"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Repository (optional)
              </label>
              <Input
                placeholder="e.g., react, vscode"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Data Types to Sync
            </label>
            <div className="flex flex-wrap gap-4">
              {[
                { id: 'repos', label: 'Repositories' },
                { id: 'issues', label: 'Issues' },
                { id: 'pulls', label: 'Pull Requests' }
              ].map(type => (
                <div key={type.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={type.id}
                    checked={syncTypes.includes(type.id)}
                    onCheckedChange={(checked) => handleSyncTypeChange(type.id, checked)}
                  />
                  <label htmlFor={type.id} className="text-sm">
                    {type.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Button 
            onClick={handleSync}
            disabled={syncMutation.isPending || !owner}
            className="bg-primary hover:bg-primary/90"
          >
            {syncMutation.isPending ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Sync to Knowledge Base
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Preview Tabs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>GitHub Data Preview</CardTitle>
            <div className="flex space-x-2">
              {[
                { id: 'repos', label: 'Repositories', icon: Github },
                { id: 'issues', label: 'Issues', icon: Bug },
                { id: 'pulls', label: 'Pull Requests', icon: GitPullRequest },
                { id: 'commits', label: 'Commits', icon: GitCommit }
              ].map(tab => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveTab(tab.id)}
                  disabled={tab.id !== 'repos' && !repo}
                >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </Button>
              ))}
            </div>
          </div>
          {activeTab !== 'repos' && !repo && (
            <p className="text-sm text-amber-600 dark:text-amber-400 mt-2">
              Enter a repository name to view {activeTab}
            </p>
          )}
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}