import { useGame } from "@/App";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { TrendingUp } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const HAND_INFO = {
  "Royal Flush": { rank: 1, desc: "A, K, Q, J, 10 same suit" },
  "Straight Flush": { rank: 2, desc: "5 consecutive same suit" },
  "Four of a Kind": { rank: 3, desc: "4 cards same rank" },
  "Full House": { rank: 4, desc: "3 of a kind + pair" },
  "Flush": { rank: 5, desc: "5 cards same suit" },
  "Straight": { rank: 6, desc: "5 consecutive cards" },
  "Three of a Kind": { rank: 7, desc: "3 cards same rank" },
  "Two Pair": { rank: 8, desc: "2 different pairs" },
  "One Pair": { rank: 9, desc: "2 cards same rank" },
  "High Card": { rank: 10, desc: "Highest card wins" },
};

export default function ProbabilityPanel() {
  const { probabilities, game } = useGame();

  const getPhaseDescription = () => {
    if (!game) return "Start a game to see probabilities";
    switch (game.phase) {
      case "preflop": return "Pre-Flop • 2 cards";
      case "flop": return "Flop • 5 cards";
      case "turn": return "Turn • 6 cards";
      case "river": return "River • 7 cards";
      case "showdown": return "Showdown";
      default: return "Waiting for deal";
    }
  };

  const maxProbability = Math.max(...probabilities.map(p => p.probability), 1);

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white" data-testid="probability-panel-content">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h2 className="font-bold text-lg mb-1">Hand Probabilities</h2>
        <p className="text-sm text-gray-400">{getPhaseDescription()}</p>
      </div>

      {/* Probability List */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {probabilities.map((hand, index) => (
            <motion.div
              key={hand.hand_name}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className={cn(
                "rounded-lg p-3 transition-all",
                hand.probability > 0 ? "bg-gray-800" : "bg-gray-800/50 opacity-50"
              )}
              data-testid={`probability-${hand.hand_name.replace(/\s+/g, '-').toLowerCase()}`}
            >
              <div className="flex items-center justify-between mb-1">
                <div>
                  <span className={cn(
                    "font-semibold",
                    hand.probability > 40 && "text-yellow-400",
                    hand.probability > 0 && hand.probability <= 40 && "text-white",
                    hand.probability === 0 && "text-gray-500"
                  )}>
                    {hand.hand_name}
                  </span>
                  <p className="text-xs text-gray-500">{HAND_INFO[hand.hand_name]?.desc}</p>
                </div>
                <span className={cn(
                  "font-mono text-lg font-bold",
                  hand.probability > 40 && "text-yellow-400",
                  hand.probability > 0 && hand.probability <= 40 && "text-green-400",
                  hand.probability === 0 && "text-gray-600"
                )}>
                  {hand.probability}%
                </span>
              </div>
              
              {/* Progress bar */}
              <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(hand.probability / 100) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className={cn(
                    "h-full rounded-full",
                    hand.probability > 40 && "bg-yellow-500",
                    hand.probability > 0 && hand.probability <= 40 && "bg-green-500",
                    hand.probability === 0 && "bg-gray-600"
                  )}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <TrendingUp className="h-4 w-4" />
          <span>Updates each betting round</span>
        </div>
      </div>
    </div>
  );
}
