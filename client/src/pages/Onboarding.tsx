import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, Rocket, MessageCircle, Book, Lock } from "lucide-react";
import { mockCurrentUser } from "@/lib/mockData";
import { apiRequest } from "@/lib/queryClient";

export default function Onboarding() {
  const queryClient = useQueryClient();
  
  const { data: stepsData = [] } = useQuery({
    queryKey: ["/api/onboarding/steps"],
  });

  const { data: userProgressData = [] } = useQuery({
    queryKey: ["/api/onboarding/progress", mockCurrentUser.id],
  });

  const steps = Array.isArray(stepsData) ? stepsData : [];
  const userProgress = Array.isArray(userProgressData) ? userProgressData : [];

  const updateProgressMutation = useMutation({
    mutationFn: async (data: { stepId: string; status: string }) => {
      const response = await apiRequest("POST", "/api/onboarding/progress", {
        userId: mockCurrentUser.id,
        stepId: data.stepId,
        status: data.status,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/progress", mockCurrentUser.id] });
    },
  });

  const getStepStatus = (stepId) => {
    const progress = userProgress.find((p) => p.stepId === stepId);
    return progress?.status || "pending";
  };

  const getCurrentStepIndex = () => {
    return steps.findIndex((step) => getStepStatus(step.id) === "in_progress") || 0;
  };

  const getCompletedStepsCount = () => {
    return steps.filter((step) => getStepStatus(step.id) === "completed").length;
  };

  const progressPercentage = steps.length > 0 ? (getCompletedStepsCount() / steps.length) * 100 : 0;

  const handleCompleteStep = (stepId: string) => {
    updateProgressMutation.mutate({ stepId, status: "completed" });
  };

  const handleStartStep = (stepId: string) => {
    updateProgressMutation.mutate({ stepId, status: "in_progress" });
  };

  const renderStepIcon = (stepId: string, order: number) => {
    const status = getStepStatus(stepId);
    
    if (status === "completed") {
      return (
        <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
          <CheckCircle className="w-5 h-5 text-white" />
        </div>
      );
    } else if (status === "in_progress") {
      return (
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
          <span className="text-white text-sm font-semibold">{order}</span>
        </div>
      );
    } else {
      return (
        <div className="w-8 h-8 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
          <span className="text-slate-500 dark:text-slate-400 text-sm font-semibold">{order}</span>
        </div>
      );
    }
  };

  const getStepCardStyle = (stepId: string) => {
    const status = getStepStatus(stepId);
    
    if (status === "completed") {
      return "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700";
    } else if (status === "in_progress") {
      return "bg-white dark:bg-slate-800 border-primary ring-2 ring-primary/20";
    } else {
      return "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-60";
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Developer Onboarding
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Complete these steps to get up to speed with our team
        </p>
      </div>

      {/* Progress Overview */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Overall Progress
            </h2>
            <span className="text-sm text-slate-600 dark:text-slate-400">
              {getCompletedStepsCount()} of {steps.length} completed
            </span>
          </div>
          <Progress value={progressPercentage} className="h-3" />
        </CardContent>
      </Card>

      {/* Onboarding Steps */}
      <div className="space-y-6">
        {steps.map((step, index) => {
          const status = getStepStatus(step.id);
          const isCompleted = status === "completed";
          const isInProgress = status === "in_progress";
          const isLocked = index > 0 && getStepStatus(steps[index - 1].id) !== "completed";

          return (
            <Card key={step.id} className={getStepCardStyle(step.id)}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  {renderStepIcon(step.id, step.order)}
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {step.title}
                      </h3>
                      <Badge 
                        variant={isCompleted ? "default" : isInProgress ? "secondary" : "outline"}
                        className={
                          isCompleted ? "bg-accent text-white" :
                          isInProgress ? "bg-primary text-white" :
                          isLocked ? "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400" :
                          "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                        }
                      >
                        {isCompleted ? "Completed" : 
                         isInProgress ? "In Progress" : 
                         isLocked ? "Locked" : "Pending"}
                      </Badge>
                    </div>
                    
                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                      {step.description}
                    </p>
                    
                    {step.tasks && (
                      <div className="space-y-3 mb-4">
                        {step.tasks.map((task: any) => (
                          <div key={task.id} className="flex items-center space-x-3 text-sm">
                            {task.completed ? (
                              <CheckCircle className="w-4 h-4 text-accent" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                            )}
                            <span className={`${
                              task.completed 
                                ? "text-slate-700 dark:text-slate-300" 
                                : isLocked ? "text-slate-500 dark:text-slate-400" : "text-slate-700 dark:text-slate-300"
                            }`}>
                              {task.title}
                            </span>
                            {task.completed && isInProgress && (
                              <a href="#" className="text-primary hover:underline ml-2">
                                View Document
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {!isLocked && (
                      <div className="flex items-center space-x-4">
                        {isCompleted ? (
                          <Badge variant="default" className="bg-accent text-white">
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Completed
                          </Badge>
                        ) : (
                          <>
                            {!isInProgress && (
                              <Button 
                                onClick={() => handleStartStep(step.id)}
                                disabled={updateProgressMutation.isPending}
                                variant="outline"
                              >
                                Start Step
                              </Button>
                            )}
                            {isInProgress && (
                              <Button 
                                onClick={() => handleCompleteStep(step.id)}
                                disabled={updateProgressMutation.isPending}
                                className="bg-primary hover:bg-primary/90"
                              >
                                Mark as Complete
                              </Button>
                            )}
                            <Button variant="outline">
                              <MessageCircle className="w-4 h-4 mr-2" />
                              Ask Questions
                            </Button>
                          </>
                        )}
                      </div>
                    )}

                    {isLocked && (
                      <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                        <Lock className="w-4 h-4" />
                        <span className="text-sm">
                          Complete the previous step to unlock
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Help Section */}
      <Card className="mt-8 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Need Help?
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Don't hesitate to reach out if you're stuck or have questions about any step.
              </p>
              
              <div className="flex space-x-4">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Ask Team
                </Button>
                <Button variant="outline" className="border-blue-300 dark:border-blue-600 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                  <Book className="w-4 h-4 mr-2" />
                  View FAQ
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
