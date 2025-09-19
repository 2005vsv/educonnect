import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ThemeProvider } from "@/contexts/ThemeProvider";
import { ProtectedRoute } from "@/lib/protected-route";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Fees from "@/pages/fees";
import Library from "@/pages/library";
import Hostel from "@/pages/hostel";
import Exams from "@/pages/exams";
import Placements from "@/pages/placements";
import Certificates from "@/pages/certificates";
import Gamification from "@/pages/gamification";
import Profile from "@/pages/profile";
import Admin from "@/pages/admin";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/fees" component={Fees} />
      <ProtectedRoute path="/library" component={Library} />
      <ProtectedRoute path="/hostel" component={Hostel} />
      <ProtectedRoute path="/exams" component={Exams} />
      <ProtectedRoute path="/placements" component={Placements} />
      <ProtectedRoute path="/certificates" component={Certificates} />
      <ProtectedRoute path="/gamification" component={Gamification} />
      <ProtectedRoute path="/profile" component={Profile} />
      <ProtectedRoute path="/admin" component={Admin} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
