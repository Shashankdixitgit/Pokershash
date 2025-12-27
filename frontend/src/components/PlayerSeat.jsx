import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { User, Bot, Crown } from "lucide-react";

export default function PlayerSeat({ player, isCurrentTurn }) {
  const { game } = useGame();
  
  const isWinner = game?.winner_id === player.id;
  const isDealer = game?.players[game?.dealer_index]?.id === player.id;
  const showCards = player.is_human || game?.phase === "showdown";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300",
        isCurrentTurn && "current-player-ring",
        isWinner && "bg-[hsl(43,96%,56%)]/10 border border-[hsl(43,96%,56%)]/30 gold-glow win-animation",
        !player.is_active && "opacity-50"
      )}
      data-testid={`player-seat-${player.name}`}
    >
      {/* Player Avatar */}
      <div className={cn(
        "relative w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all",
        player.is_human ? "bg-primary/20 border-primary" : "bg-secondary border-border",
        isCurrentTurn && "ring-2 ring-primary ring-offset-2 ring-offset-background"
      )}>
        {player.is_human ? (
          <User className="h-6 w-6 text-primary" />
        ) : (
          <Bot className="h-6 w-6 text-muted-foreground" />
        )}
        
        {/* Dealer button */}
        {isDealer && (
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[hsl(43,96%,56%)] flex items-center justify-center text-[10px] font-bold text-black">
            D
          </div>
        )}
        
        {/* Winner crown */}
        {isWinner && (
          <motion.div
            initial={{ scale: 0, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            className="absolute -top-3 left-1/2 transform -translate-x-1/2"
          >
            <Crown className="h-5 w-5 text-[hsl(43,96%,56%)]" />
          </motion.div>
        )}
      </div>

      {/* Player Name & Chips */}
      <div className="text-center">
        <div className={cn(
          "text-sm font-medium",
          player.is_human ? "text-primary" : "text-foreground"
        )}>
          {player.name}
        </div>
        <div className="font-mono text-xs text-muted-foreground">
          ${player.chips}
        </div>
      </div>

      {/* Current Bet */}
      {player.current_bet > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-2 py-0.5 rounded-full bg-secondary text-xs font-mono"
        >
          ${player.current_bet}
        </motion.div>
      )}

      {/* Hole Cards */}
      {player.cards && player.cards.length > 0 && player.is_active && (
        <div className="flex gap-1" data-testid={`player-cards-${player.name}`}>
          {player.cards.map((card, i) => (
            <PlayingCard
              key={i}
              card={showCards ? card : null}
              faceDown={!showCards}
              size="sm"
            />
          ))}
        </div>
      )}

      {/* Folded / All-in indicator */}
      {!player.is_active && (
        <div className="text-xs text-destructive font-medium">Folded</div>
      )}
      {player.is_all_in && (
        <div className="text-xs text-[hsl(43,96%,56%)] font-bold">ALL IN</div>
      )}
    </motion.div>
  );
}
