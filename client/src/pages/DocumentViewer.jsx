import { useState, useRef } from "react";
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
  const params = useParams();
  const documentId = params?.id;
  const [comments, setComments] = useState(mockComments);
  const [newComment, setNewComment] = useState("");
  const [selectedLine, setSelectedLine] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const { toast } = useToast();
  const contentRef = useRef(null);

  const { data: document, isLoading, error } = useQuery({
    queryKey: ["/api/knowledge", documentId],
    enabled: !!documentId,
  });

  const docData = document || {};

  const copyToClipboard = async (text) => {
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
      avatar: mockCurrentUser.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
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

  const getCommentsForLine = (lineNumber) => {
    return comments.filter(comment => comment.lineNumber === lineNumber);
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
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

  if (error || !document) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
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
    <div className="p-6 max-w-6xl mx-auto animate-fade-in">
      {/* Navigation */}
      <div className="mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      {/* Document Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-3">
                {docData.title || 'Untitled Document'}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400 mb-4">
                <span>By {docData.authorId || 'Unknown Author'}</span>
                <span>•</span>
                <span>{docData.updatedAt ? formatTimeAgo(new Date(docData.updatedAt)) : 'Recently'}</span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Eye className="w-3 h-3" />
                  <span>{docData.views || 0} views</span>
                </span>
              </div>
              <div className="flex items-center space-x-2">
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

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Document Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-6">
              <div className="prose dark:prose-invert max-w-none" ref={contentRef}>
                <ReactMarkdown
                  className="text-slate-700 dark:text-slate-300 leading-relaxed"
                  components={{
                    code: ({ children, className, ...props }) => {
                      const match = /language-(\w+)/.exec(className || '');
                      const language = match ? match[1] : '';
                      const codeString = String(children).replace(/\n$/, '');
                      
                      if (!language) {
                        return (
                          <code 
                            className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-1.5 py-0.5 rounded text-sm font-mono" 
                            {...props}
                          >
                            {children}
                          </code>
                        );
                      }

                      return (
                        <div className="relative group mb-6">
                          <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-t-lg border-b border-slate-200 dark:border-slate-700">
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase">
                              {language}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => copyToClipboard(codeString)}
                            >
                              {copiedCode === codeString ? (
                                <Check className="w-3 h-3 text-green-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-b-lg overflow-hidden">
                            <pre className="p-4 overflow-x-auto text-sm leading-relaxed font-mono">
                              <code className={`language-${language}`}>
                                {codeString.split('\n').map((line, lineIndex) => {
                                  const lineNumber = lineIndex + 1;
                                  const lineComments = getCommentsForLine(lineNumber);
                                  
                                  return (
                                    <div key={lineIndex} className="relative group/line">
                                      <div 
                                        className="flex hover:bg-slate-100 dark:hover:bg-slate-800/50 -mx-4 px-4 py-0.5 cursor-pointer relative"
                                        onClick={() => setSelectedLine(lineNumber)}
                                      >
                                        <span className="text-slate-400 dark:text-slate-500 text-xs w-8 mr-4 text-right select-none">
                                          {lineNumber}
                                        </span>
                                        <span className="flex-1">{line || ' '}</span>
                                        {lineComments.length > 0 && (
                                          <div className="absolute -right-2 top-1/2 transform -translate-y-1/2">
                                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                          </div>
                                        )}
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="opacity-0 group-hover/line:opacity-100 absolute -right-8 top-0 h-6 w-6 p-0 transition-opacity"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedLine(lineNumber);
                                          }}
                                        >
                                          <Plus className="w-3 h-3" />
                                        </Button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </code>
                            </pre>
                          </div>
                        </div>
                      );
                    },
                    h1: ({ children }) => (
                      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6 pb-2 border-b border-slate-200 dark:border-slate-700">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-4 mt-8">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-3 mt-6">
                        {children}
                      </h3>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-blue-500 pl-6 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-r-lg my-4">
                        {children}
                      </blockquote>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc ml-6 mb-4 space-y-1">{children}</ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal ml-6 mb-4 space-y-1">{children}</ol>
                    ),
                    a: ({ children, href }) => (
                      <a 
                        href={href} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {children}
                      </a>
                    ),
                  }}
                >
                  {docData.content || 'No content available.'}
                </ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Comments Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <MessageCircle className="w-5 h-5 mr-2" />
                Comments ({comments.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-96">
                <div className="p-4 space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={comment.avatar} />
                          <AvatarFallback>
                            {comment.author.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium">{comment.author}</span>
                            <span className="text-xs text-slate-500">
                              Line {comment.lineNumber}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300">
                            {comment.content}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatTimeAgo(comment.timestamp)}
                          </p>
                        </div>
                      </div>
                      
                      {comment.replies?.map((reply) => (
                        <div key={reply.id} className="ml-8 flex items-start space-x-3">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={reply.avatar} />
                            <AvatarFallback className="text-xs">
                              {reply.author.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-medium">{reply.author}</span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300">
                              {reply.content}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatTimeAgo(reply.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                      
                      <Separator />
                    </div>
                  ))}
                  
                  {comments.length === 0 && (
                    <div className="text-center py-8">
                      <MessageCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="text-sm text-slate-500">No comments yet</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Click on a line number to add a comment
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
              
              {/* Add Comment Form */}
              {selectedLine && (
                <div className="border-t border-slate-200 dark:border-slate-700 p-4">
                  <div className="space-y-3">
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Comment on line {selectedLine}
                    </div>
                    <Textarea
                      placeholder="Add your comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="min-h-20"
                    />
                    <div className="flex space-x-2">
                      <Button size="sm" onClick={addComment} disabled={!newComment.trim()}>
                        Add Comment
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => {
                          setSelectedLine(null);
                          setNewComment("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}