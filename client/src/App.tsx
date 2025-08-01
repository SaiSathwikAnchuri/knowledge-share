import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout.jsx";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import SearchPage from "@/pages/Search";
import Onboarding from "@/pages/Onboarding";
import QA from "@/pages/QA";
import DocumentViewer from "@/pages/DocumentViewer.jsx";
import Documentation from "@/pages/Documentation.jsx";
import GitHubIntegration from "@/pages/GitHubIntegration.jsx";

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/search" component={SearchPage} />
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/qa" component={QA} />
        <Route path="/github" component={GitHubIntegration} />
        <Route path="/docs" component={Documentation} />
        <Route path="/docs/:id" component={DocumentViewer} />
        <Route path="/decisions/:id" component={DocumentViewer} />
        <Route path="/github/:id" component={DocumentViewer} />
        <Route path="/meetings/:id" component={DocumentViewer} />
        {/* Fallback to 404 */}
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
