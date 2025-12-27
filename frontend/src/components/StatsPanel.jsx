import { useEffect } from "react";
import { useGame } from "@/App";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Progress } from "@/components/ui/progress";
import { BarChart3, Trophy, TrendingUp, Target, Coins, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

export default function StatsPanel({ open, onOpenChange }) {
  const { stats, loadStats } = useGame();

  useEffect(() => {
    if (open) {
      loadStats();
    }
  }, [open, loadStats]);

  const winRate = stats?.total_hands > 0 
    ? Math.round((stats.hands_won / stats.total_hands) * 100) 
    : 0;

  const netProfit = (stats?.total_chips_won || 0) - (stats?.total_chips_lost || 0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[350px]" data-testid="stats-panel">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Your Statistics
          </SheetTitle>
          <SheetDescription>
            Track your poker learning progress
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Win Rate */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Win Rate</span>
              </div>
              <span className={cn(
                "font-mono font-bold",
                winRate >= 50 ? "text-[hsl(43,96%,56%)]" : "text-muted-foreground"
              )}>
                {winRate}%
              </span>
            </div>
            <Progress value={winRate} className="h-2" />
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              icon={<Trophy className="h-5 w-5" />}
              label="Hands Won"
              value={stats?.hands_won || 0}
              color="text-[hsl(43,96%,56%)]"
            />
            <StatCard
              icon={<BarChart3 className="h-5 w-5" />}
              label="Total Hands"
              value={stats?.total_hands || 0}
              color="text-primary"
            />
            <StatCard
              icon={<TrendingUp className="h-5 w-5" />}
              label="Chips Won"
              value={`$${stats?.total_chips_won || 0}`}
              color="text-accent"
            />
            <StatCard
              icon={<Coins className="h-5 w-5" />}
              label="Biggest Pot"
              value={`$${stats?.biggest_pot || 0}`}
              color="text-[hsl(43,96%,56%)]"
            />
          </div>

          {/* Net Profit */}
          <div className={cn(
            "p-4 rounded-lg border",
            netProfit >= 0 
              ? "bg-[hsl(43,96%,56%)]/5 border-[hsl(43,96%,56%)]/20" 
              : "bg-destructive/5 border-destructive/20"
          )}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Net Profit</span>
              <span className={cn(
                "font-mono text-xl font-bold",
                netProfit >= 0 ? "text-[hsl(43,96%,56%)]" : "text-destructive"
              )}>
                {netProfit >= 0 ? "+" : ""}{netProfit}
              </span>
            </div>
          </div>

          {/* Best Hand */}
          {stats?.best_hand && (
            <div className="p-4 rounded-lg bg-secondary/50 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Crown className="h-4 w-4 text-[hsl(43,96%,56%)]" />
                <span className="text-sm font-medium">Best Hand</span>
              </div>
              <span className="text-lg font-bold text-[hsl(43,96%,56%)]">
                {stats.best_hand}
              </span>
            </div>
          )}

          {/* Learning Tips */}
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <h4 className="text-sm font-medium mb-2">💡 Pro Tip</h4>
            <p className="text-xs text-muted-foreground">
              {winRate < 30 
                ? "Focus on playing premium hands (AA, KK, QQ, AK) from early position."
                : winRate < 50
                ? "Try to pay attention to pot odds when deciding to call."
                : "Great job! Consider mixing in more bluffs to keep opponents guessing."}
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="p-3 rounded-lg bg-secondary/30 border border-border">
      <div className={cn("mb-1", color)}>{icon}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn("font-mono font-bold text-lg", color)}>{value}</div>
    </div>
  );
}
