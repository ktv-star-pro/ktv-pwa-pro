import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Music, Crown } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function VIP() {
  const [userName, setUserName] = useState("");
  const [transId, setTransId] = useState("");
  const [amount, setAmount] = useState(5000);
  const [isLoading, setIsLoading] = useState(false);

  const submitPaymentMutation = trpc.payments.submit.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !transId.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      await submitPaymentMutation.mutateAsync({
        userName: userName.trim(),
        transId: transId.trim(),
        amount,
      });
      toast.success("Payment submitted! Waiting for admin approval.");
      setUserName("");
      setTransId("");
      setAmount(5000);
    } catch (error: any) {
      toast.error(error?.message || "Failed to submit payment");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-accent" />
            <h1 className="text-2xl font-bold">VIP Membership</h1>
          </div>
        </div>
      </header>

      <main className="container py-6">
        {/* VIP Benefits */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <div className="bg-card border border-border rounded-lg p-6">
            <Music className="w-8 h-8 text-accent mb-3" />
            <h3 className="font-semibold text-lg mb-2">Unlimited Songs</h3>
            <p className="text-sm text-muted-foreground">Access to our entire song library with no daily limits</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <span className="text-3xl mb-3 block">⚡</span>
            <h3 className="font-semibold text-lg mb-2">Priority Queue</h3>
            <p className="text-sm text-muted-foreground">Skip the line and get your songs played first</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <span className="text-3xl mb-3 block">🎵</span>
            <h3 className="font-semibold text-lg mb-2">HD Quality</h3>
            <p className="text-sm text-muted-foreground">Enjoy crystal-clear audio and video playback</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <span className="text-3xl mb-3 block">🏆</span>
            <h3 className="font-semibold text-lg mb-2">VIP Badge</h3>
            <p className="text-sm text-muted-foreground">Show your VIP status with an exclusive badge</p>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-gradient-to-br from-accent/20 to-secondary/20 border border-accent rounded-lg p-8 mb-8 text-center">
          <p className="text-sm text-muted-foreground mb-2">Monthly Subscription</p>
          <div className="text-5xl font-bold text-accent mb-2">5,000</div>
          <p className="text-muted-foreground">MMK per month</p>
        </div>

        {/* Payment Section */}
        <div className="bg-card border border-border rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-6">Pay via KPay</h2>

          {/* KPay QR Placeholder */}
          <div className="bg-muted rounded-lg p-8 mb-6 flex flex-col items-center justify-center">
            <div className="w-48 h-48 bg-white rounded-lg flex items-center justify-center border-2 border-dashed border-border">
              <div className="text-center">
                <div className="text-4xl mb-2">📱</div>
                <p className="text-sm text-muted-foreground">KPay QR Code</p>
                <p className="text-xs text-muted-foreground mt-1">KPay: 09-XXXX-XXXX</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4 text-center">
              Scan with KPay app to transfer 5,000 MMK
            </p>
          </div>

          {/* Payment Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Your Name</label>
              <Input
                placeholder="Enter your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                disabled={isLoading}
                className="bg-input border-border"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Transaction ID</label>
              <Input
                placeholder="e.g. KPay-20240318-XXXXX"
                value={transId}
                onChange={(e) => setTransId(e.target.value)}
                disabled={isLoading}
                className="bg-input border-border"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Amount (MMK)</label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(parseInt(e.target.value))}
                disabled={isLoading}
                className="bg-input border-border"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {isLoading ? "Submitting..." : "Submit Payment ✨"}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-4">
            Your payment will be reviewed by our admin team. You'll receive confirmation once approved.
          </p>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
        <div className="container flex justify-around py-3">
          <Link href="/">
            <Button variant="ghost" className="w-full">
              <Music className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/player">
            <Button variant="ghost" className="w-full">
              <span>🎤</span>
            </Button>
          </Link>
          <Link href="/vip">
            <Button variant="ghost" className="w-full">
              <span>👑</span>
            </Button>
          </Link>
        </div>
      </nav>
    </div>
  );
}
