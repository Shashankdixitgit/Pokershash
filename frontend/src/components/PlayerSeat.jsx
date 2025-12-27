import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function PlayerSeat({ player, isCurrentTurn, isDealer }) {
  const { game } = useGame();
  
  const isWinner = game?.winner_id === player.id;
  const showCards = player.is_human || game?.phase === "showdown";

  // Generate chip stack visualization
  const renderChipStack = () => {
    return (
      <div className="flex gap-0.5">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="relative" style={{ marginTop: i * -8 }}>
            <div 
              className={cn(
                "w-5 h-5 rounded-full border-2 shadow-sm",
                i === 0 && "bg-gray-100 border-gray-300",
                i === 1 && "bg-red-500 border-red-700",
                i === 2 && "bg-blue-500 border-blue-700"
              )}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "flex flex-col items-center",
        !player.is_active && "opacity-50"
      )}
      data-testid={`player-seat-${player.name}`}
    >
      {/* Cards */}
      {player.cards && player.cards.length > 0 && player.is_active && (
        <div className={cn("flex", player.is_human ? "mb-3" : "mb-2")} style={{ marginLeft: player.is_human ? 0 : -8 }} data-testid={`player-cards-${player.name}`}>
          {player.cards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ x: 0 }}
              animate={{ 
                x: player.is_human ? (i === 0 ? -4 : 4) : (i === 0 ? -8 : 8), 
                rotate: player.is_human ? (i === 0 ? -5 : 5) : (i === 0 ? -8 : 8) 
              }}
              style={{ zIndex: i }}
            >
              <PlayingCard
                card={showCards ? card : null}
                faceDown={!showCards}
                size={player.is_human ? "lg" : "md"}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Chip stack next to player */}
      <div className="flex items-center gap-2 mb-1">
        {renderChipStack()}
      </div>

      {/* Name plate */}
      <div 
        className={cn(
          "relative px-4 py-1.5 rounded-lg min-w-[80px] text-center",
          player.is_human 
            ? "bg-yellow-500 text-black" 
            : "bg-red-700 text-white",
          isCurrentTurn && "ring-2 ring-white ring-offset-2 ring-offset-transparent animate-pulse"
        )}
        style={{
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
        }}
      >
        {/* Dealer button */}
        {isDealer && (
          <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white text-black text-xs font-bold flex items-center justify-center border-2 border-gray-400 shadow-md">
            D
          </div>
        )}
        
        <div className="text-sm font-bold">${player.chips}</div>
        <div className={cn(
          "text-xs",
          player.is_human ? "text-black/80" : "text-white/80"
        )}>
          {player.name}
        </div>
      </div>

      {/* Action indicator */}
      {!player.is_active && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 px-3 py-0.5 rounded-full bg-white/90 text-gray-700 text-xs font-medium shadow"
        >
          Fold
        </motion.div>
      )}

      {player.current_bet > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="mt-1 px-3 py-0.5 rounded-full bg-white/90 text-gray-700 text-xs font-medium shadow"
        >
          ${player.current_bet}
        </motion.div>
      )}

      {/* Winner indicator */}
      {isWinner && (
        <motion.div
          initial={{ scale: 0, y: 10 }}
          animate={{ scale: 1, y: 0 }}
          className="mt-2 px-3 py-1 rounded-full bg-yellow-400 text-black text-xs font-bold shadow-lg"
        >
          Winner!
        </motion.div>
      )}
    </motion.div>
  );
}
