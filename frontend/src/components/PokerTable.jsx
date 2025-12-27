import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import PlayerSeat from "./PlayerSeat";
import { motion } from "framer-motion";

export default function PokerTable() {
  const { game } = useGame();

  if (!game) return null;

  // Position players around the table
  const getPlayerPosition = (index, total) => {
    // For oval table layout
    const positions = {
      4: [
        { bottom: '5%', left: '50%', transform: 'translateX(-50%)' }, // Bottom (human)
        { top: '50%', left: '5%', transform: 'translateY(-50%)' }, // Left
        { top: '5%', left: '50%', transform: 'translateX(-50%)' }, // Top
        { top: '50%', right: '5%', transform: 'translateY(-50%)' }, // Right
      ],
      6: [
        { bottom: '2%', left: '50%', transform: 'translateX(-50%)' }, // Bottom (human)
        { bottom: '15%', left: '8%' }, // Bottom left
        { top: '15%', left: '8%' }, // Top left
        { top: '2%', left: '50%', transform: 'translateX(-50%)' }, // Top
        { top: '15%', right: '8%' }, // Top right
        { bottom: '15%', right: '8%' }, // Bottom right
      ],
      8: [
        { bottom: '2%', left: '50%', transform: 'translateX(-50%)' }, // Bottom (human)
        { bottom: '10%', left: '10%' }, // Bottom left
        { top: '40%', left: '2%', transform: 'translateY(-50%)' }, // Left
        { top: '10%', left: '10%' }, // Top left
        { top: '2%', left: '50%', transform: 'translateX(-50%)' }, // Top
        { top: '10%', right: '10%' }, // Top right
        { top: '40%', right: '2%', transform: 'translateY(-50%)' }, // Right
        { bottom: '10%', right: '10%' }, // Bottom right
      ],
    };

    const tablePositions = positions[total] || positions[6];
    return tablePositions[index] || {};
  };

  const getPhaseLabel = () => {
    switch (game.phase) {
      case "preflop": return "Pre-Flop";
      case "flop": return "Flop";
      case "turn": return "Turn";
      case "river": return "River";
      case "showdown": return "Showdown";
      case "finished": return "Hand Complete";
      default: return "Waiting";
    }
  };

  return (
    <div className="relative w-[90%] max-w-4xl aspect-[2/1]" data-testid="poker-table">
      {/* Table Shape */}
      <div className="absolute inset-0 rounded-[100px] border-[12px] border-[#1a2e26] shadow-2xl bg-gradient-to-br from-[#0d1f18] via-[#0a1912] to-[#0d1f18] overflow-hidden">
        {/* Felt pattern overlay */}
        <div className="absolute inset-0 opacity-10">
          <div className="w-full h-full" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(16, 185, 129, 0.3) 1px, transparent 0)`,
            backgroundSize: '20px 20px'
          }} />
        </div>

        {/* Inner ring */}
        <div className="absolute inset-8 rounded-[80px] border border-[#065f46]/30" />

        {/* Center area - Pot and Community Cards */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          {/* Phase indicator */}
          <motion.div
            key={game.phase}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-3 py-1 rounded-full bg-secondary/50 border border-border text-xs font-medium text-muted-foreground"
          >
            {getPhaseLabel()}
          </motion.div>

          {/* Community Cards */}
          <div className="flex gap-2" data-testid="community-cards">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: game.community_cards[i] ? 1 : 0.2, 
                  scale: game.community_cards[i] ? 1 : 0.9 
                }}
                transition={{ delay: i * 0.1 }}
              >
                {game.community_cards[i] ? (
                  <PlayingCard card={game.community_cards[i]} size="lg" />
                ) : (
                  <div className="w-14 h-20 rounded-lg border border-dashed border-border/50 bg-black/20" />
                )}
              </motion.div>
            ))}
          </div>

          {/* Pot */}
          <motion.div
            key={game.pot}
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/40 border border-[hsl(43,96%,56%)]/30"
          >
            <span className="text-xs text-muted-foreground">Pot</span>
            <span className="font-mono font-bold text-[hsl(43,96%,56%)]" data-testid="pot-amount">
              ${game.pot}
            </span>
          </motion.div>
        </div>
      </div>

      {/* Player Seats */}
      {game.players.map((player, index) => (
        <div
          key={player.id}
          className="absolute"
          style={getPlayerPosition(index, game.players.length)}
        >
          <PlayerSeat player={player} isCurrentTurn={index === game.current_player_index} />
        </div>
      ))}

      {/* Game Log (Last action) */}
      {game.last_action && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-[-50px] left-1/2 transform -translate-x-1/2 px-3 py-1.5 rounded-lg bg-card/80 border border-border text-sm text-muted-foreground"
          data-testid="last-action"
        >
          {game.last_action}
        </motion.div>
      )}
    </div>
  );
}
