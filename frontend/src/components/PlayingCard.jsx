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
  const sizes = {
    sm: { w: 40, h: 56, rank: 'text-sm', suit: 'text-base', center: 'text-xl' },
    md: { w: 52, h: 72, rank: 'text-base', suit: 'text-lg', center: 'text-2xl' },
    lg: { w: 64, h: 88, rank: 'text-lg', suit: 'text-xl', center: 'text-3xl' },
  };
  const s = sizes[size];

  if (faceDown) {
    return (
      <div
        className={cn("rounded-lg shadow-lg", className)}
        style={{ 
          width: s.w, 
          height: s.h,
          background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
          border: '2px solid white',
        }}
        data-testid="card-face-down"
      >
        <div className="w-full h-full flex items-center justify-center">
          <div 
            className="w-[80%] h-[85%] rounded border border-white/30"
            style={{
              backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(255,255,255,0.1) 3px, rgba(255,255,255,0.1) 6px)`
            }}
          />
        </div>
      </div>
    );
  }

  if (!card) return null;

  const symbol = SUIT_SYMBOLS[card.suit];
  const color = SUIT_COLORS[card.suit];

  return (
    <motion.div
      initial={{ rotateY: 180, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={cn("rounded-lg shadow-lg relative", className)}
      style={{ 
        width: s.w, 
        height: s.h,
        background: 'linear-gradient(180deg, #ffffff 0%, #f5f5f5 100%)',
        border: '1px solid #ccc',
      }}
      data-testid={`card-${card.rank}-${card.suit}`}
    >
      {/* Top left */}
      <div className="absolute top-1 left-1.5 flex flex-col items-center leading-tight" style={{ color }}>
        <span className={cn("font-bold", s.rank)}>{card.rank}</span>
        <span className={s.suit}>{symbol}</span>
      </div>

      {/* Center */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={cn("font-bold", s.center)} style={{ color }}>{symbol}</span>
      </div>

      {/* Bottom right - rotated */}
      <div className="absolute bottom-1 right-1.5 flex flex-col items-center leading-tight rotate-180" style={{ color }}>
        <span className={cn("font-bold", s.rank)}>{card.rank}</span>
        <span className={s.suit}>{symbol}</span>
      </div>
    </motion.div>
  );
}
