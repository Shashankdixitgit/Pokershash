import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const SUIT_SYMBOLS = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

const SUIT_COLORS = {
  hearts: "#dc2626",
  diamonds: "#dc2626",
  clubs: "#1f2937",
  spades: "#1f2937",
};

export default function PlayingCard({ card, size = "md", faceDown = false, className }) {
  const sizeClasses = {
    sm: { width: 44, height: 64, rankSize: 'text-sm', suitSize: 'text-lg' },
    md: { width: 56, height: 80, rankSize: 'text-base', suitSize: 'text-xl' },
    lg: { width: 64, height: 96, rankSize: 'text-lg', suitSize: 'text-2xl' },
  };

  const sizes = sizeClasses[size];

  if (faceDown) {
    return (
      <motion.div
        initial={{ rotateY: 180 }}
        animate={{ rotateY: 180 }}
        className={cn("relative rounded-lg shadow-xl", className)}
        style={{ width: sizes.width, height: sizes.height }}
        data-testid="card-face-down"
      >
        <div 
          className="w-full h-full rounded-lg flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 50%, #1e40af 100%)',
            border: '3px solid #fff',
            boxShadow: '0 4px 6px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
          }}
        >
          {/* Card back pattern */}
          <div 
            className="w-[85%] h-[90%] rounded border-2 border-white/30"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg,
                transparent,
                transparent 5px,
                rgba(255,255,255,0.1) 5px,
                rgba(255,255,255,0.1) 10px
              )`
            }}
          />
        </div>
      </motion.div>
    );
  }

  if (!card) return null;

  const symbol = SUIT_SYMBOLS[card.suit];
  const color = SUIT_COLORS[card.suit];

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0, rotateY: -180 }}
      animate={{ scale: 1, opacity: 1, rotateY: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("relative rounded-lg", className)}
      style={{ 
        width: sizes.width, 
        height: sizes.height,
        background: 'linear-gradient(180deg, #ffffff 0%, #f8f8f8 100%)',
        border: '1px solid #ddd',
        boxShadow: '0 4px 8px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.1)'
      }}
      data-testid={`card-${card.rank}-${card.suit}`}
    >
      {/* Top left corner */}
      <div className="absolute top-1 left-1.5 flex flex-col items-center leading-none" style={{ color }}>
        <span className={cn("font-bold", sizes.rankSize)} style={{ fontFamily: 'Georgia, serif' }}>
          {card.rank}
        </span>
        <span className={sizes.suitSize}>{symbol}</span>
      </div>

      {/* Center suit - large */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-4xl" style={{ color, opacity: 0.9 }}>{symbol}</span>
      </div>

      {/* Bottom right corner - inverted */}
      <div className="absolute bottom-1 right-1.5 flex flex-col items-center leading-none rotate-180" style={{ color }}>
        <span className={cn("font-bold", sizes.rankSize)} style={{ fontFamily: 'Georgia, serif' }}>
          {card.rank}
        </span>
        <span className={sizes.suitSize}>{symbol}</span>
      </div>
    </motion.div>
  );
}
