import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/auth-context";
import { motion } from "framer-motion";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import NotFound from "@/pages/not-found";
import { Shield } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 500, refetchOnWindowFocus: false },
  },
});

function AuthLoading() {
  return (
    <div className="min-h-screen bg-cyber-bg flex flex-col items-center justify-center font-mono">
      <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}>
        <Shield className="w-12 h-12 text-cyber-green mb-4" style={{ filter: "drop-shadow(0 0 12px #00ff66)" }} />
      </motion.div>
      <div className="text-cyber-green text-sm tracking-[0.3em] animate-pulse">VERIFYING SESSION...</div>
      <div className="text-cyber-text-muted text-[10px] tracking-widest mt-2">FIREBASE AUTH</div>
    </div>
  );
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, loading } = useAuth();
  if (loading) return <AuthLoading />;
  if (!user) return <Redirect to="/login" />;
  return <Component />;
}

function PublicOnlyRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, loading } = useAuth();
  if (loading) return <AuthLoading />;
  if (user) return <Redirect to="/" />;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login"><PublicOnlyRoute component={Login} /></Route>
      <Route path="/signup"><PublicOnlyRoute component={Signup} /></Route>
      <Route path="/"><ProtectedRoute component={Dashboard} /></Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
