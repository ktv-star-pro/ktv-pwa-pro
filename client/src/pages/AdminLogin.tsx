import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simple hardcoded admin credentials for demo
    // In production, this should be handled by the backend
    if (username === "admin" && password === "ktv1234") {
      localStorage.setItem("admin-token", "authenticated");
      toast.success("Logged in successfully!");
      setLocation("/admin");
    } else {
      toast.error("Invalid credentials");
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-lg p-8">
          <div className="text-center mb-8">
            <div className="text-4xl mb-2">🎤</div>
            <h1 className="text-2xl font-bold">KTV Star</h1>
            <p className="text-sm text-muted-foreground mt-1">Admin Panel</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Username</label>
              <Input
                type="text"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                className="bg-input border-border"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="bg-input border-border"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {isLoading ? "Signing in..." : "Sign In →"}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-4">
            Default: admin / ktv1234
          </p>

          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="w-full mt-4"
          >
            ← Back to App
          </Button>
        </div>
      </div>
    </div>
  );
}
