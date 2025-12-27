import { useGame } from "@/App";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const HANDS = [
  { name: "Royal Flush", desc: "A K Q J 10 suited" },
  { name: "Straight Flush", desc: "5 consecutive suited" },
  { name: "Four of a Kind", desc: "4 same rank" },
  { name: "Full House", desc: "3 + 2 same rank" },
  { name: "Flush", desc: "5 same suit" },
  { name: "Straight", desc: "5 consecutive" },
  { name: "Three of a Kind", desc: "3 same rank" },
  { name: "Two Pair", desc: "2 pairs" },
  { name: "One Pair", desc: "2 same rank" },
  { name: "High Card", desc: "Highest wins" },
];

export default function ProbabilityPanel() {
  const { probabilities, game } = useGame();

  const getPhaseText = () => {
    if (!game) return "Start game";
    switch (game.phase) {
      case "preflop": return "Pre-Flop";
      case "flop": return "Flop";
      case "turn": return "Turn";
      case "river": return "River";
      case "showdown": return "Showdown";
      default: return "Waiting";
    }
  };

  // Map probabilities to hands
  const getProb = (handName) => {
    const found = probabilities.find(p => p.hand_name === handName);
    return found ? found.probability : 0;
  };

  return (
    <div className="flex flex-col h-full bg-[#1a1a2e] text-white p-4" data-testid="probability-panel-content">
      {/* Header */}
      <div className="mb-3">
        <h2 className="font-bold text-lg">Hand Probabilities</h2>
        <p className="text-xs text-gray-400">{getPhaseText()}</p>
      </div>

      {/* All hands in compact view - no scroll */}
      <div className="flex-1 flex flex-col justify-between">
        {HANDS.map((hand, index) => {
          const prob = getProb(hand.name);
          return (
            <motion.div
              key={hand.name}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.02 }}
              className={cn(
                "flex items-center justify-between py-1.5 px-2 rounded",
                prob > 0 ? "bg-[#252542]" : "bg-transparent opacity-40"
              )}
              data-testid={`probability-${hand.name.replace(/\s+/g, '-').toLowerCase()}`}
            >
              <div className="flex-1 min-w-0">
                <div className={cn(
                  "text-sm font-medium truncate",
                  prob > 30 && "text-yellow-400",
                  prob > 0 && prob <= 30 && "text-white",
                  prob === 0 && "text-gray-500"
                )}>
                  {hand.name}
                </div>
                <div className="text-[10px] text-gray-500 truncate">{hand.desc}</div>
              </div>
              
              {/* Probability */}
              <div className="flex items-center gap-2 ml-2">
                {/* Mini bar */}
                <div className="w-12 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${prob}%` }}
                    transition={{ duration: 0.4 }}
                    className={cn(
                      "h-full rounded-full",
                      prob > 30 && "bg-yellow-500",
                      prob > 0 && prob <= 30 && "bg-green-500",
                      prob === 0 && "bg-gray-600"
                    )}
                  />
                </div>
                <span className={cn(
                  "text-sm font-bold w-8 text-right",
                  prob > 30 && "text-yellow-400",
                  prob > 0 && prob <= 30 && "text-green-400",
                  prob === 0 && "text-gray-600"
                )}>
                  {prob}%
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer hint */}
      <div className="mt-3 pt-2 border-t border-gray-700">
        <p className="text-[10px] text-gray-500 text-center">Updates each betting round</p>
      </div>
    </div>
  );
}
