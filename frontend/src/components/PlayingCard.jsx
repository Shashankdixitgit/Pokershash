import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const SUIT_SYMBOLS = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

export default function PlayingCard({ card, size = "md", faceDown = false, className }) {
  const sizes = {
    sm: { w: 44, h: 62 },
    md: { w: 56, h: 78 },
    lg: { w: 68, h: 95 },
  };
  const s = sizes[size];

  if (faceDown) {
    return (
      <div
        className={cn("rounded-lg shadow-lg", className)}
        style={{ 
          width: s.w, 
          height: s.h,
          background: 'linear-gradient(145deg, #2563eb 0%, #1d4ed8 100%)',
          border: '3px solid #fff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}
        data-testid="card-face-down"
      >
        <div className="w-full h-full flex items-center justify-center p-1">
          <div 
            className="w-full h-full rounded border-2 border-white/20"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  45deg,
                  transparent,
                  transparent 4px,
                  rgba(255,255,255,0.08) 4px,
                  rgba(255,255,255,0.08) 8px
                )
              `
            }}
          />
        </div>
      </div>
    );
  }

  if (!card) return null;

  const symbol = SUIT_SYMBOLS[card.suit];
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const color = isRed ? '#dc2626' : '#1a1a1a';

  return (
    <motion.div
      initial={{ rotateY: 180, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={cn("rounded-lg shadow-lg relative overflow-hidden", className)}
      style={{ 
        width: s.w, 
        height: s.h,
        background: '#ffffff',
        border: '1px solid #e5e5e5',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      }}
      data-testid={`card-${card.rank}-${card.suit}`}
    >
      {/* Top left corner */}
      <div 
        className="absolute top-1.5 left-2 flex flex-col items-center"
        style={{ color, lineHeight: 1 }}
      >
        <span className="text-lg font-bold" style={{ fontFamily: 'Georgia, serif' }}>
          {card.rank}
        </span>
        <span className="text-xl -mt-1">{symbol}</span>
      </div>

      {/* Center suit - large */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span 
          className="text-4xl opacity-90"
          style={{ color }}
        >
          {symbol}
        </span>
      </div>

      {/* Bottom right corner - rotated */}
      <div 
        className="absolute bottom-1.5 right-2 flex flex-col items-center rotate-180"
        style={{ color, lineHeight: 1 }}
      >
        <span className="text-lg font-bold" style={{ fontFamily: 'Georgia, serif' }}>
          {card.rank}
        </span>
        <span className="text-xl -mt-1">{symbol}</span>
      </div>
    </motion.div>
  );
}
