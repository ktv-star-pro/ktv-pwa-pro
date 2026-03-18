import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Music, LogOut, Plus, Edit2, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";

export default function AdminPanel() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"songs" | "payments">("songs");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Song form state
  const [songForm, setSongForm] = useState({
    title: "",
    artist: "",
    youtubeId: "",
    language: "English" as const,
    genre: "Pop" as const,
  });

  const { data: songs = [] } = trpc.songs.list.useQuery();
  const { data: payments = [] } = trpc.payments.pending.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const createSongMutation = trpc.songs.create.useMutation();
  const deleteSongMutation = trpc.songs.delete.useMutation();
  const approvePaymentMutation = trpc.payments.approve.useMutation();
  const rejectPaymentMutation = trpc.payments.reject.useMutation();

  useEffect(() => {
    const token = localStorage.getItem("admin-token");
    if (!token) {
      setLocation("/admin/login");
    } else {
      setIsAuthenticated(true);
    }
  }, []);

  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!songForm.title || !songForm.artist || !songForm.youtubeId) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      await createSongMutation.mutateAsync(songForm);
      toast.success("Song added successfully!");
      setSongForm({
        title: "",
        artist: "",
        youtubeId: "",
        language: "English",
        genre: "Pop",
      });
    } catch (error: any) {
      toast.error(error?.message || "Failed to add song");
    }
  };

  const handleDeleteSong = async (id: number) => {
    if (!confirm("Are you sure?")) return;
    try {
      await deleteSongMutation.mutateAsync({ id });
      toast.success("Song deleted");
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete song");
    }
  };

  const handleApprovePayment = async (id: number) => {
    try {
      await approvePaymentMutation.mutateAsync({ id });
      toast.success("Payment approved!");
    } catch (error: any) {
      toast.error(error?.message || "Failed to approve payment");
    }
  };

  const handleRejectPayment = async (id: number) => {
    try {
      await rejectPaymentMutation.mutateAsync({ id });
      toast.success("Payment rejected");
    } catch (error: any) {
      toast.error(error?.message || "Failed to reject payment");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin-token");
    setLocation("/");
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-8">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Music className="w-6 h-6 text-accent" />
            <h1 className="text-2xl font-bold">Admin Panel</h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container py-6">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">Total Songs</p>
            <p className="text-3xl font-bold text-accent">{songs.length}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">Pending Payments</p>
            <p className="text-3xl font-bold text-accent">{payments.length}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">VIP Members</p>
            <p className="text-3xl font-bold text-accent">0</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border">
          <Button
            variant={activeTab === "songs" ? "default" : "ghost"}
            onClick={() => setActiveTab("songs")}
          >
            🎵 Songs
          </Button>
          <Button
            variant={activeTab === "payments" ? "default" : "ghost"}
            onClick={() => setActiveTab("payments")}
          >
            💳 Payments {payments.length > 0 && `(${payments.length})`}
          </Button>
        </div>

        {/* Songs Tab */}
        {activeTab === "songs" && (
          <div className="space-y-6">
            {/* Add Song Form */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add New Song
              </h2>
              <form onSubmit={handleAddSong} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Song Title"
                    value={songForm.title}
                    onChange={(e) =>
                      setSongForm({ ...songForm, title: e.target.value })
                    }
                    className="bg-input border-border"
                  />
                  <Input
                    placeholder="Artist"
                    value={songForm.artist}
                    onChange={(e) =>
                      setSongForm({ ...songForm, artist: e.target.value })
                    }
                    className="bg-input border-border"
                  />
                  <Input
                    placeholder="YouTube Video ID"
                    value={songForm.youtubeId}
                    onChange={(e) =>
                      setSongForm({ ...songForm, youtubeId: e.target.value })
                    }
                    className="bg-input border-border"
                  />
                  <select
                    value={songForm.language}
                    onChange={(e) =>
                      setSongForm({
                        ...songForm,
                        language: e.target.value as any,
                      })
                    }
                    className="bg-input border border-border rounded-md px-3 py-2"
                  >
                    <option>Myanmar</option>
                    <option>English</option>
                    <option>Thai</option>
                    <option>Chinese</option>
                    <option>Korean</option>
                  </select>
                  <select
                    value={songForm.genre}
                    onChange={(e) =>
                      setSongForm({ ...songForm, genre: e.target.value as any })
                    }
                    className="bg-input border border-border rounded-md px-3 py-2"
                  >
                    <option>Pop</option>
                    <option>Rock</option>
                    <option>Ballad</option>
                    <option>R&B</option>
                    <option>Hip-Hop</option>
                    <option>Jazz</option>
                    <option>Classical</option>
                  </select>
                </div>
                <Button
                  type="submit"
                  disabled={createSongMutation.isPending}
                  className="w-full bg-accent hover:bg-accent/90"
                >
                  {createSongMutation.isPending ? "Adding..." : "Add Song"}
                </Button>
              </form>
            </div>

            {/* Songs List */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Song Library ({songs.length})</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {songs.map((song) => (
                  <div
                    key={song.id}
                    className="flex items-center justify-between p-3 bg-muted rounded border border-border hover:border-accent transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{song.title}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {song.artist}
                      </p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs bg-background px-2 py-1 rounded">
                          {song.language}
                        </span>
                        <span className="text-xs bg-background px-2 py-1 rounded">
                          {song.genre}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={deleteSongMutation.isPending}
                        onClick={() => handleDeleteSong(song.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === "payments" && (
          <div className="space-y-4">
            {payments.length === 0 ? (
              <div className="text-center py-12 bg-card border border-border rounded-lg">
                <p className="text-muted-foreground">No pending payments</p>
              </div>
            ) : (
              payments.map((payment) => (
                <div
                  key={payment.id}
                  className="bg-card border border-border rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold">{payment.userName}</p>
                      <p className="text-sm text-muted-foreground">
                        {payment.transId}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-accent">
                        {payment.amount.toLocaleString()} MMK
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="default"
                      disabled={approvePaymentMutation.isPending}
                      onClick={() => handleApprovePayment(payment.id)}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={rejectPaymentMutation.isPending}
                      onClick={() => handleRejectPayment(payment.id)}
                      className="flex-1"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
