import { useGame } from "@/App";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Brain, TrendingUp } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const HAND_ICONS = {
  "Royal Flush": "👑",
  "Straight Flush": "🔥",
  "Four of a Kind": "4️⃣",
  "Full House": "🏠",
  "Flush": "🎴",
  "Straight": "➡️",
  "Three of a Kind": "3️⃣",
  "Two Pair": "✌️",
  "One Pair": "☝️",
  "High Card": "🃏",
};

export default function ProbabilityPanel() {
  const { probabilities, game } = useGame();

  const getPhaseDescription = () => {
    if (!game) return "Start a game to see probabilities";
    switch (game.phase) {
      case "preflop": return "Pre-Flop: 2 cards known";
      case "flop": return "Flop: 5 cards known";
      case "turn": return "Turn: 6 cards known";
      case "river": return "River: 7 cards known";
      case "showdown": return "Showdown: Final hands";
      default: return "Waiting for cards";
    }
  };

  const maxProbability = Math.max(...probabilities.map(p => p.probability), 1);

  return (
    <div className="flex flex-col h-full" data-testid="probability-panel-content">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <Brain className="h-5 w-5 text-primary" />
          <h2 className="font-bold font-[Manrope]">Hand Probabilities</h2>
        </div>
        <p className="text-xs text-muted-foreground">{getPhaseDescription()}</p>
      </div>

      {/* Probability Bars */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {probabilities.map((hand, index) => (
            <motion.div
              key={hand.hand_name}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                "relative",
                hand.probability === 0 && "opacity-40"
              )}
              data-testid={`probability-${hand.hand_name.replace(/\s+/g, '-').toLowerCase()}`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{HAND_ICONS[hand.hand_name]}</span>
                  <span className={cn(
                    "text-sm font-medium",
                    hand.probability > 50 && "text-[hsl(43,96%,56%)]",
                    hand.probability > 0 && hand.probability <= 50 && "text-foreground",
                    hand.probability === 0 && "text-muted-foreground"
                  )}>
                    {hand.hand_name}
                  </span>
                </div>
                <span className={cn(
                  "font-mono text-sm font-bold",
                  hand.probability > 50 && "text-[hsl(43,96%,56%)]",
                  hand.probability > 0 && hand.probability <= 50 && "text-accent",
                  hand.probability === 0 && "text-muted-foreground"
                )}>
                  {hand.probability}%
                </span>
              </div>
              
              {/* Progress bar */}
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(hand.probability / maxProbability) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className={cn(
                    "h-full rounded-full probability-bar",
                    hand.probability > 50 && "bg-[hsl(43,96%,56%)]",
                    hand.probability > 0 && hand.probability <= 50 && "bg-primary",
                    hand.probability === 0 && "bg-muted"
                  )}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollArea>

      {/* Legend */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <TrendingUp className="h-4 w-4" />
          <span>Probabilities update each street</span>
        </div>
      </div>
    </div>
  );
}
