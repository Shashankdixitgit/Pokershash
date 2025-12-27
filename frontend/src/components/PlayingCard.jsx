import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const SUIT_SYMBOLS = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

const SUIT_COLORS = {
  hearts: "text-red-500",
  diamonds: "text-red-500",
  clubs: "text-gray-900",
  spades: "text-gray-900",
};

export default function PlayingCard({ card, size = "md", faceDown = false, className }) {
  const sizeClasses = {
    sm: "w-8 h-12 text-xs",
    md: "w-12 h-[4.5rem] text-sm",
    lg: "w-14 h-20 text-base",
  };

  if (faceDown) {
    return (
      <motion.div
        initial={{ rotateY: 0 }}
        animate={{ rotateY: 0 }}
        className={cn(
          "rounded-lg shadow-lg playing-card face-down flex items-center justify-center",
          sizeClasses[size],
          className
        )}
        data-testid="card-face-down"
      >
        <div className="w-[70%] h-[80%] rounded border border-white/20 flex items-center justify-center">
          <span className="text-white/50 text-lg">♠</span>
        </div>
      </motion.div>
    );
  }

  if (!card) return null;

  const symbol = SUIT_SYMBOLS[card.suit];
  const colorClass = SUIT_COLORS[card.suit];

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "bg-white rounded-lg shadow-lg playing-card flex flex-col justify-between p-1",
        sizeClasses[size],
        className
      )}
      data-testid={`card-${card.rank}-${card.suit}`}
    >
      <div className={cn("font-mono font-bold leading-none", colorClass)}>
        <div>{card.rank}</div>
        <div className="text-[0.7em]">{symbol}</div>
      </div>
      <div className={cn("font-mono font-bold leading-none self-end rotate-180", colorClass)}>
        <div>{card.rank}</div>
        <div className="text-[0.7em]">{symbol}</div>
      </div>
    </motion.div>
  );
}
