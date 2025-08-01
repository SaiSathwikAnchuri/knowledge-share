import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Eye, MessageCircle, ThumbsUp, CheckCircle } from "lucide-react";
import { mockCurrentUser, formatTimeAgo } from "@/lib/mockData";
import { apiRequest } from "@/lib/queryClient";

export default function QA() {
  const [questionTitle, setQuestionTitle] = useState("");
  const [questionDescription, setQuestionDescription] = useState("");
  const [questionCategory, setQuestionCategory] = useState("technical");
  const [questionTags, setQuestionTags] = useState("");
  const [showForm, setShowForm] = useState(false);
  
  const queryClient = useQueryClient();

  const { data: questionsData = [], isLoading } = useQuery({
    queryKey: ["/api/questions"],
  });

  const questions = Array.isArray(questionsData) ? questionsData : [];

  const submitQuestionMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/questions", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setQuestionTitle("");
      setQuestionDescription("");
      setQuestionTags("");
      setShowForm(false);
    },
  });

  const handleSubmitQuestion = () => {
    if (!questionTitle.trim() || !questionDescription.trim()) return;

    submitQuestionMutation.mutate({
      title: questionTitle,
      description: questionDescription,
      category: questionCategory,
      tags: questionTags.split(",").map(tag => tag.trim()).filter(Boolean),
      authorId: mockCurrentUser.id,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "answered":
        return "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300";
      case "open":
        return "bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300";
      case "closed":
        return "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400";
      default:
        return "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400";
    }
  };

  const getTagColor = (tag: string) => {
    const colors = [
      "bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300",
      "bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300",
      "bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300",
      "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300",
      "bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300",
    ];
    return colors[tag.length % colors.length];
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Questions & Answers
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Get help from your team and explore past discussions
          </p>
        </div>
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="bg-primary hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Ask Question
        </Button>
      </div>

      {/* Ask Question Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Ask a New Question</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Question Title
                </label>
                <Input
                  type="text"
                  placeholder="What would you like to know?"
                  value={questionTitle}
                  onChange={(e) => setQuestionTitle(e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Description
                </label>
                <Textarea
                  rows={4}
                  placeholder="Provide more details about your question..."
                  value={questionDescription}
                  onChange={(e) => setQuestionDescription(e.target.value)}
                  className="resize-none"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Category
                  </label>
                  <Select value={questionCategory} onValueChange={setQuestionCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technical">Technical Question</SelectItem>
                      <SelectItem value="process">Process Question</SelectItem>
                      <SelectItem value="architecture">Architecture</SelectItem>
                      <SelectItem value="practices">Best Practices</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Tags
                  </label>
                  <Input
                    type="text"
                    placeholder="react, api, database..."
                    value={questionTags}
                    onChange={(e) => setQuestionTags(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={handleSubmitQuestion}
                  disabled={submitQuestionMutation.isPending || !questionTitle.trim() || !questionDescription.trim()}
                  className="bg-primary hover:bg-primary/90"
                >
                  {submitQuestionMutation.isPending ? "Submitting..." : "Submit Question"}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Questions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Questions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full mb-1" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : questions.length > 0 ? (
            <div className="space-y-6">
              {questions.map((question) => (
                <div key={question.id} className="border-b border-slate-200 dark:border-slate-700 pb-6 last:border-b-0">
                  <div className="flex items-start space-x-4">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={mockCurrentUser.avatar} />
                      <AvatarFallback>
                        {mockCurrentUser.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100 hover:text-primary cursor-pointer">
                          {question.title}
                        </h4>
                        <Badge className={getStatusColor(question.status)}>
                          {question.status === "answered" ? "Answered" : "Open"}
                        </Badge>
                      </div>
                      
                      <p className="text-slate-600 dark:text-slate-400 text-sm mb-3">
                        {question.description}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400 mb-3">
                        <span>{mockCurrentUser.name}</span>
                        <span>•</span>
                        <span>{formatTimeAgo(new Date(question.createdAt))}</span>
                        <span>•</span>
                        <span className="flex items-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>{question.views} views</span>
                        </span>
                        <span>•</span>
                        <span className={`flex items-center space-x-1 ${
                          question.status === "answered" ? "text-accent" : "text-slate-500 dark:text-slate-400"
                        }`}>
                          {question.status === "answered" ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <MessageCircle className="w-3 h-3" />
                          )}
                          <span>{question.answersCount} answers</span>
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {question.tags?.map((tag: string) => (
                          <Badge key={tag} variant="outline" className={`text-xs ${getTagColor(tag)}`}>
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <ThumbsUp className="w-4 h-4" />
                      </Button>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {question.votes}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                No questions yet
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mb-4">
                Be the first to ask a question and help build the team's knowledge base.
              </p>
              <Button onClick={() => setShowForm(true)} className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Ask First Question
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
