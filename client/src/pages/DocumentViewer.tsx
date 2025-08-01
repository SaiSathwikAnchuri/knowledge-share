import { useState, useRef, useEffect } from "react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Eye, ThumbsUp, MessageCircle, Share, Bookmark, Plus, ExternalLink, Copy, Check } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { formatTimeAgo, mockCurrentUser } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";

// Mock comments data
const mockComments = [
  {
    id: "1",
    lineNumber: 15,
    author: "Sarah Chen",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612c77f?w=32&h=32&fit=crop&crop=face",
    content: "This approach looks good, but we might want to consider adding error handling here.",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    replies: [
      {
        id: "1-1",
        author: "Mike Johnson",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
        content: "Agreed! I'll add a try-catch block in the next PR.",
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      }
    ]
  },
  {
    id: "2",
    lineNumber: 23,
    author: "Alex Rivera",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
    content: "Should we extract this into a utility function?",
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    replies: []
  }
];

export default function DocumentViewer() {
  const params = useParams<{ id: string }>();
  const documentId = params?.id;
  const [comments, setComments] = useState(mockComments);
  const [newComment, setNewComment] = useState("");
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const { toast } = useToast();
  const contentRef = useRef<HTMLDivElement>(null);

  const { data: document, isLoading, error } = useQuery({
    queryKey: ["/api/knowledge", documentId],
    enabled: !!documentId,
  });

  const docData = document || {};

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-4" />
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-6" />
              <div className="space-y-3">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded" />
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6" />
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-4/6" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(text);
      toast({
        title: "Copied to clipboard",
        description: "Code snippet copied successfully",
      });
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const addComment = () => {
    if (!newComment.trim() || selectedLine === null) return;
    
    const comment = {
      id: Date.now().toString(),
      lineNumber: selectedLine,
      author: mockCurrentUser.name,
      avatar: mockCurrentUser.avatar,
      content: newComment,
      timestamp: new Date(),
      replies: []
    };
    
    setComments([...comments, comment]);
    setNewComment("");
    setSelectedLine(null);
    
    toast({
      title: "Comment added",
      description: "Your comment has been added to this document",
    });
  };

  const getCommentsForLine = (lineNumber: number) => {
    return comments.filter(comment => comment.lineNumber === lineNumber);
  };

  if (error || !document) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-12 text-center">
            <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
              Document not found
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              The document you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fade-in">
      {/* Document Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                {docData.title || 'Untitled Document'}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400">
                <span>By {docData.authorId || 'Unknown Author'}</span>
                <span>•</span>
                <span>{docData.updatedAt ? formatTimeAgo(new Date(docData.updatedAt)) : 'Recently'}</span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Eye className="w-3 h-3" />
                  <span>{docData.views || 0} views</span>
                </span>
              </div>
              <div className="flex items-center space-x-2 mt-3">
                <Badge variant="secondary" className="capitalize">
                  {docData.type || 'document'}
                </Badge>
                {docData.tags?.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Bookmark className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Share className="w-4 h-4" />
              </Button>
              {docData.sourceUrl && (
                <Button variant="ghost" size="sm" asChild>
                  <a href={docData.sourceUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              )}
              <Button variant="ghost" size="sm">
                <ThumbsUp className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <MessageCircle className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Document Content */}
      <Card>
        <CardContent className="p-8">
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <ReactMarkdown
              components={{
                h1: ({ children }) => <h1 className="text-2xl font-bold mb-4">{children}</h1>,
                h2: ({ children }) => <h2 className="text-xl font-semibold mb-3 mt-6">{children}</h2>,
                h3: ({ children }) => <h3 className="text-lg font-semibold mb-2 mt-4">{children}</h3>,
                p: ({ children }) => <p className="mb-4 leading-relaxed">{children}</p>,
                ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-1">{children}</ol>,
                li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-primary pl-4 italic my-4 text-slate-600 dark:text-slate-400">
                    {children}
                  </blockquote>
                ),
                code: ({ inline, children, ...props }: any) => {
                  if (inline) {
                    return (
                      <code className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-1 py-0.5 rounded text-sm font-mono" {...props}>
                        {children}
                      </code>
                    );
                  }
                  return (
                    <pre className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 p-4 rounded-lg overflow-x-auto my-4">
                      <code className="font-mono text-sm" {...props}>
                        {children}
                      </code>
                    </pre>
                  );
                },
              }}
            >
              {docData.content || 'No content available.'}
            </ReactMarkdown>
          </div>

          {/* Info Box Example */}
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 my-6">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center mt-0.5">
                <span className="text-white text-xs font-bold">i</span>
              </div>
              <div>
                <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">Best Practice</p>
                <p className="text-blue-800 dark:text-blue-200 text-sm">
                  Always validate tokens on the server side, even if you're doing client-side checks for UX purposes.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
