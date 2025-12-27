import { useState, useEffect, useRef } from "react";
import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Hand strength rankings
const HAND_RANKINGS = {
  "Royal Flush": 10,
  "Straight Flush": 9,
  "Four of a Kind": 8,
  "Full House": 7,
  "Flush": 6,
  "Straight": 5,
  "Three of a Kind": 4,
  "Two Pair": 3,
  "One Pair": 2,
  "High Card": 1,
};

// Get best possible hand from probabilities
const getBestHand = (probabilities) => {
  if (!probabilities || probabilities.length === 0) return null;
  
  // Find the highest probability hand that's > 30%
  const strongHands = probabilities
    .filter(p => p.probability > 30)
    .sort((a, b) => HAND_RANKINGS[b.hand_name] - HAND_RANKINGS[a.hand_name]);
  
  if (strongHands.length > 0) {
    return { name: strongHands[0].hand_name, prob: strongHands[0].probability };
  }
  
  // Otherwise return the most likely hand
  const mostLikely = probabilities.reduce((max, p) => 
    p.probability > max.probability ? p : max, probabilities[0]);
  
  if (mostLikely.probability > 0) {
    return { name: mostLikely.hand_name, prob: mostLikely.probability };
  }
  
  return null;
};

// Animated counter component
function AnimatedCounter({ value, duration = 1500 }) {
  const [displayValue, setDisplayValue] = useState(value);
  const previousValue = useRef(value);

  useEffect(() => {
    if (value !== previousValue.current) {
      const startValue = previousValue.current;
      const endValue = value;
      const startTime = Date.now();
      
      const animate = () => {
        const now = Date.now();
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + (endValue - startValue) * easeOut);
        
        setDisplayValue(current);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      requestAnimationFrame(animate);
      previousValue.current = value;
    }
  }, [value, duration]);

  return <span>${displayValue}</span>;
}

export default function PlayerSeat({ player, isCurrentTurn, isDealer, showAction }) {
  const { game, probabilities } = useGame();
  const [showWinAnimation, setShowWinAnimation] = useState(false);
  const [flyingChips, setFlyingChips] = useState([]);
  
  const isWinner = game?.winner_id === player.id;
  const showCards = player.is_human || game?.phase === "showdown";
  const bestHand = player.is_human ? getBestHand(probabilities) : null;

  // Trigger win animation when winner is determined
  useEffect(() => {
    if (isWinner && (game?.phase === "showdown" || game?.phase === "finished")) {
      // Create flying chips animation
      const chipCount = Math.min(8, Math.ceil(game.pot / 100));
      const newChips = [];
      
      for (let i = 0; i < chipCount; i++) {
        newChips.push({
          id: `win-${Date.now()}-${i}`,
          delay: i * 0.08,
          color: ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'][i % 5]
        });
      }
      
      setFlyingChips(newChips);
      setShowWinAnimation(true);
      
      // Clean up after animation
      const timer = setTimeout(() => {
        setFlyingChips([]);
        setShowWinAnimation(false);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [isWinner, game?.phase, game?.pot]);

  // Get action text for speech bubble
  const getActionText = () => {
    if (!player.is_active) return "Fold";
    if (player.is_all_in) return "All In";
    if (player.current_bet > 0) return `$${player.current_bet}`;
    if (player.has_acted) return "Check";
    return null;
  };

  const actionText = getActionText();

  // Get hand strength color
  const getStrengthColor = (handName) => {
    const rank = HAND_RANKINGS[handName] || 0;
    if (rank >= 7) return 'bg-yellow-500 text-black'; // Full House+
    if (rank >= 5) return 'bg-green-500 text-white'; // Straight/Flush
    if (rank >= 3) return 'bg-blue-500 text-white'; // Two Pair/Three of Kind
    return 'bg-gray-600 text-white'; // One Pair/High Card
  };

  // Realistic poker chip
  const PokerChip = ({ color, size = 20 }) => (
    <div 
      className="rounded-full"
      style={{ 
        width: size, 
        height: size,
        background: `radial-gradient(circle at 30% 30%, ${color} 0%, ${color} 60%, rgba(0,0,0,0.3) 100%)`,
        boxShadow: `inset 0 1px 2px rgba(255,255,255,0.3), inset 0 -1px 2px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.3)`,
        border: `2px dashed rgba(255,255,255,0.35)`,
      }}
    />
  );

  // Mini chip stack next to player
  const MiniChipStack = () => (
    <div className="flex flex-col-reverse items-center" style={{ height: 28 }}>
      <PokerChip color="#e74c3c" size={18} />
      <div style={{ marginTop: -12 }}><PokerChip color="#3498db" size={18} /></div>
      <div style={{ marginTop: -12 }}><PokerChip color="#2ecc71" size={18} /></div>
    </div>
  );

  return (
    <div className={cn("flex flex-col items-center relative", !player.is_active && "opacity-60")} data-testid={`player-seat-${player.name}`}>
      {/* Flying chips to winner animation */}
      <AnimatePresence>
        {flyingChips.map(chip => (
          <motion.div
            key={chip.id}
            initial={{ 
              x: 0, 
              y: -150, 
              scale: 0.5, 
              opacity: 0 
            }}
            animate={{ 
              x: 0, 
              y: -30, 
              scale: 1, 
              opacity: 1 
            }}
            exit={{ 
              opacity: 0,
              scale: 0.8
            }}
            transition={{ 
              duration: 0.6, 
              delay: chip.delay,
              type: "spring",
              stiffness: 100
            }}
            className="absolute pointer-events-none z-30"
          >
            <PokerChip color={chip.color} size={24} />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Cards with flip animation */}
      {player.cards && player.cards.length > 0 && player.is_active && (
        <div className="relative flex mb-2" data-testid={`player-cards-${player.name}`}>
          {player.cards.map((card, i) => (
            <motion.div
              key={i}
              style={{ 
                marginLeft: i > 0 ? -20 : 0,
                transform: `rotate(${i === 0 ? -6 : 6}deg)`,
                zIndex: i
              }}
            >
              <PlayingCard
                card={showCards ? card : null}
                faceDown={!showCards}
                size={player.is_human ? "lg" : "sm"}
                delay={i * 0.15}
              />
            </motion.div>
          ))}
          
          {/* Hand strength indicator for human player */}
          {player.is_human && bestHand && game?.phase !== 'waiting' && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.5 }}
              className={cn(
                "absolute -bottom-6 left-1/2 transform -translate-x-1/2 px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shadow-lg",
                getStrengthColor(bestHand.name)
              )}
            >
              {bestHand.name} ({bestHand.prob}%)
            </motion.div>
          )}
        </div>
      )}

      {/* Chip stack + Name plate container */}
      <div className={cn("flex items-end gap-1", player.is_human && bestHand && "mt-4")}>
        <MiniChipStack />
        
        {/* Name plate */}
        <div className={cn(
          "relative rounded-lg overflow-hidden shadow-lg group",
          isCurrentTurn && "ring-2 ring-yellow-400 ring-offset-2 ring-offset-transparent"
        )}>
          {/* Chips amount - red bar with animated counter */}
          <motion.div 
            className="bg-[#c0392b] text-white text-center py-1 px-4 text-sm font-bold min-w-[80px]"
            animate={showWinAnimation ? {
              scale: [1, 1.1, 1],
              backgroundColor: ["#c0392b", "#27ae60", "#c0392b"]
            } : {}}
            transition={{ duration: 0.5 }}
          >
            <AnimatedCounter value={player.chips} duration={showWinAnimation ? 1500 : 0} />
          </motion.div>
          
          {/* Name - colored bar */}
          <div className={cn(
            "text-center py-1 px-4 text-sm font-semibold min-w-[80px]",
            player.is_human 
              ? "bg-[#f1c40f] text-black" 
              : "bg-[#7f8c8d] text-white"
          )}>
            {player.name}
          </div>
          
          {/* Personality tooltip on hover for AI */}
          {!player.is_human && player.personality && (
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
              {player.personality === "tight-aggressive" && "TAG - Strong hands only"}
              {player.personality === "loose-aggressive" && "LAG - Bluffs often"}
              {player.personality === "tight-passive" && "Rock - Rarely bets"}
              {player.personality === "loose-passive" && "Calls everything"}
              {player.personality === "balanced" && "Balanced player"}
            </div>
          )}
          
          {/* Dealer button */}
          {isDealer && (
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-[#c0392b] text-[10px] font-bold flex items-center justify-center border-2 border-[#c0392b] shadow">
              D
            </div>
          )}
        </div>
      </div>

      {/* Action speech bubble */}
      {showAction && actionText && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mt-2 relative"
        >
          <div className={cn(
            "px-3 py-1 rounded-full text-sm font-semibold shadow-lg",
            actionText === "Fold" 
              ? "bg-red-500/90 text-white" 
              : actionText === "Check" 
                ? "bg-slate-600 text-white"
                : actionText === "All In"
                  ? "bg-amber-500 text-black"
                  : "bg-white text-gray-800"
          )}>
            {actionText}
          </div>
          <div className={cn(
            "absolute -top-1 left-1/2 transform -translate-x-1/2 w-2.5 h-2.5 rotate-45",
            actionText === "Fold" 
              ? "bg-red-500/90" 
              : actionText === "Check"
                ? "bg-slate-600"
                : actionText === "All In"
                  ? "bg-amber-500"
                  : "bg-white"
          )} />
        </motion.div>
      )}

      {/* Winner badge with animation */}
      {isWinner && (
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ 
            scale: 1, 
            rotate: 0,
          }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 15
          }}
          className="mt-2 relative"
        >
          <motion.div
            animate={{
              boxShadow: [
                "0 0 10px rgba(241, 196, 15, 0.5)",
                "0 0 20px rgba(241, 196, 15, 0.8)",
                "0 0 10px rgba(241, 196, 15, 0.5)"
              ]
            }}
            transition={{
              duration: 1,
              repeat: 2,
              repeatType: "reverse"
            }}
            className="px-4 py-1 bg-[#f1c40f] text-black text-sm font-bold rounded-full shadow-lg"
          >
            WINNER!
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
