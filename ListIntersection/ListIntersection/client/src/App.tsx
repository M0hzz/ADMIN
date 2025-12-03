import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import Home from "@/pages/home";
import Manipulator from "@/pages/manipulator";
import Visibility from "@/pages/visibility";
import NotFound from "@/pages/not-found";

function Navigation() {
  const [location, setLocation] = useLocation();

  return (
    <div className="border-b border-border bg-card sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex gap-2">
        <Button
          variant={location === "/" ? "default" : "ghost"}
          size="sm"
          onClick={() => setLocation("/")}
          data-testid="nav-intersection"
        >
          Intersection
        </Button>
        <Button
          variant={location === "/manipulate" ? "default" : "ghost"}
          size="sm"
          onClick={() => setLocation("/manipulate")}
          data-testid="nav-manipulator"
        >
          Manipulator
        </Button>
        <Button
          variant={location === "/visibility" ? "default" : "ghost"}
          size="sm"
          onClick={() => setLocation("/visibility")}
          data-testid="nav-visibility"
        >
          Visibility
        </Button>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/manipulate" component={Manipulator} />
      <Route path="/visibility" component={Visibility} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Navigation />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
