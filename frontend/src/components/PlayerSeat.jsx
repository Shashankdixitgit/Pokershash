import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function PlayerSeat({ player, isCurrentTurn, isDealer, showAction }) {
  const { game } = useGame();
  
  const isWinner = game?.winner_id === player.id;
  const showCards = player.is_human || game?.phase === "showdown";

  // Get action text for speech bubble
  const getActionText = () => {
    if (!player.is_active) return "Fold";
    if (player.is_all_in) return "All In";
    if (player.current_bet > 0) return `$${player.current_bet}`;
    if (player.has_acted) return "Check";
    return null;
  };

  const actionText = getActionText();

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
    <div className={cn("flex flex-col items-center", !player.is_active && "opacity-60")} data-testid={`player-seat-${player.name}`}>
      {/* Cards */}
      {player.cards && player.cards.length > 0 && player.is_active && (
        <div className="flex mb-2" data-testid={`player-cards-${player.name}`}>
          {player.cards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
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
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Chip stack + Name plate container */}
      <div className="flex items-end gap-1">
        <MiniChipStack />
        
        {/* Name plate */}
        <div className={cn(
          "relative rounded-lg overflow-hidden shadow-lg",
          isCurrentTurn && "ring-2 ring-yellow-400 ring-offset-2 ring-offset-transparent"
        )}>
          {/* Chips amount - red bar */}
          <div className="bg-[#c0392b] text-white text-center py-1 px-4 text-sm font-bold min-w-[80px]">
            ${player.chips}
          </div>
          {/* Name - colored bar */}
          <div className={cn(
            "text-center py-1 px-4 text-sm font-semibold min-w-[80px]",
            player.is_human 
              ? "bg-[#f1c40f] text-black" 
              : "bg-[#7f8c8d] text-white"
          )}>
            {player.name}
          </div>
          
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
          <div className="px-3 py-1 bg-white rounded-full text-gray-800 text-sm font-semibold shadow-lg">
            {actionText}
          </div>
          <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2.5 h-2.5 bg-white rotate-45" />
        </motion.div>
      )}

      {/* Winner badge */}
      {isWinner && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="mt-2 px-4 py-1 bg-[#f1c40f] text-black text-sm font-bold rounded-full shadow-lg"
        >
          WINNER!
        </motion.div>
      )}
    </div>
  );
}
