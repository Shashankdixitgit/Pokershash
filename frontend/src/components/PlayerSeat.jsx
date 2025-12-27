import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function PlayerSeat({ player, isCurrentTurn, isDealer, showAction }) {
  const { game } = useGame();
  
  const isWinner = game?.winner_id === player.id;
  const showCards = player.is_human || game?.phase === "showdown";

  // Get last action for speech bubble
  const getActionText = () => {
    if (!player.is_active) return "Fold";
    if (player.is_all_in) return "All In";
    if (player.current_bet > 0) return `$${player.current_bet}`;
    if (player.has_acted) return "Check";
    return null;
  };

  const actionText = getActionText();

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
                marginLeft: i > 0 ? -15 : 0,
                transform: `rotate(${i === 0 ? -5 : 5}deg)`,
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

      {/* Chip stack */}
      <div className="flex gap-0.5 mb-1">
        <div className="w-4 h-4 rounded-full bg-gray-200 border border-gray-400 shadow-sm" />
        <div className="w-4 h-4 rounded-full bg-red-500 border border-red-700 shadow-sm" style={{ marginTop: -2 }} />
        <div className="w-4 h-4 rounded-full bg-blue-500 border border-blue-700 shadow-sm" style={{ marginTop: -4 }} />
      </div>

      {/* Name plate */}
      <div className={cn(
        "relative rounded-lg overflow-hidden min-w-[80px]",
        isCurrentTurn && "ring-2 ring-yellow-400 ring-offset-2 ring-offset-transparent"
      )}>
        {/* Chips amount - red bar */}
        <div className="bg-red-600 text-white text-center py-1 px-3 text-sm font-bold">
          ${player.chips}
        </div>
        {/* Name - gray bar */}
        <div className={cn(
          "text-center py-1 px-3 text-sm font-medium",
          player.is_human ? "bg-yellow-500 text-black" : "bg-gray-600 text-white"
        )}>
          {player.name}
        </div>
        
        {/* Dealer button */}
        {isDealer && (
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-red-600 text-xs font-bold flex items-center justify-center border border-red-600 shadow">
            D
          </div>
        )}
      </div>

      {/* Action speech bubble */}
      {showAction && actionText && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mt-2 px-3 py-1 bg-white rounded-full text-gray-800 text-sm font-medium shadow-lg"
          style={{
            position: 'relative',
          }}
        >
          {actionText}
          {/* Speech bubble tail */}
          <div 
            className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-white rotate-45"
          />
        </motion.div>
      )}

      {/* Winner badge */}
      {isWinner && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="mt-2 px-4 py-1 bg-yellow-400 text-black text-sm font-bold rounded-full shadow-lg"
        >
          WINNER!
        </motion.div>
      )}
    </div>
  );
}
