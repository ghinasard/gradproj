import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "./hooks/use-auth";
import Dashboard from "@/pages/dashboard";
import AuthPage from "@/pages/auth-page";
import MealsPage from "@/pages/meals-page";
import HabitsPage from "@/pages/habits-page";
import CalendarPage from "@/pages/calendar-page";
import { ProtectedRoute } from "./lib/protected-route";

// Temporary placeholder for routes that haven't been implemented yet
const UnderConstruction = () => (
  <div className="min-h-screen flex flex-col items-center justify-center p-4">
    <div className="text-center max-w-lg">
      <h1 className="text-3xl font-bold mb-4">🚧 Under Construction</h1>
      <p className="text-gray-600 mb-6">
        We're currently building this feature to make your health tracking experience even better.
        Please check back soon!
      </p>
      <a href="/" className="inline-flex items-center justify-center text-sm font-medium bg-primary text-white px-4 py-2 rounded-md">
        Return to Dashboard
      </a>
    </div>
  </div>
);

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/meals" component={MealsPage} />
      <ProtectedRoute path="/habits" component={HabitsPage} />
      <ProtectedRoute path="/calendar" component={CalendarPage} />
      <ProtectedRoute path="/ai-assistant" component={UnderConstruction} />
      <ProtectedRoute path="/settings" component={UnderConstruction} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
