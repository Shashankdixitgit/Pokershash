import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import PlayerSeat from "./PlayerSeat";
import { motion } from "framer-motion";

export default function PokerTable() {
  const { game } = useGame();

  if (!game) return null;

  // Position players around an oval table like the reference
  const getPlayerStyle = (index, total) => {
    const positions = {
      6: [
        // Bottom center (You)
        { bottom: '-90px', left: '50%', transform: 'translateX(-50%)' },
        // Bottom left
        { bottom: '50px', left: '2%' },
        // Top left
        { top: '50px', left: '2%' },
        // Top center
        { top: '-90px', left: '50%', transform: 'translateX(-50%)' },
        // Top right
        { top: '50px', right: '2%' },
        // Bottom right
        { bottom: '50px', right: '2%' },
      ],
      4: [
        { bottom: '-90px', left: '50%', transform: 'translateX(-50%)' },
        { top: '50%', left: '-8%', transform: 'translateY(-50%)' },
        { top: '-90px', left: '50%', transform: 'translateX(-50%)' },
        { top: '50%', right: '-8%', transform: 'translateY(-50%)' },
      ],
      8: [
        { bottom: '-90px', left: '50%', transform: 'translateX(-50%)' },
        { bottom: '30px', left: '-2%' },
        { top: '50%', left: '-8%', transform: 'translateY(-50%)' },
        { top: '30px', left: '-2%' },
        { top: '-90px', left: '50%', transform: 'translateX(-50%)' },
        { top: '30px', right: '-2%' },
        { top: '50%', right: '-8%', transform: 'translateY(-50%)' },
        { bottom: '30px', right: '-2%' },
      ],
    };
    return positions[total]?.[index] || positions[6][index] || {};
  };

  return (
    <div className="relative" style={{ width: '800px', height: '420px' }} data-testid="poker-table">
      {/* Oval table */}
      <div 
        className="absolute inset-0 rounded-[200px]"
        style={{
          background: 'radial-gradient(ellipse at center, #2e8b57 0%, #228b22 50%, #1e7a1e 100%)',
          border: '12px solid #5d4037',
          boxShadow: 'inset 0 0 80px rgba(0,0,0,0.25), 0 8px 32px rgba(0,0,0,0.4)'
        }}
      >
        {/* Inner felt border */}
        <div className="absolute inset-8 rounded-[160px] border-2 border-[#1a5c1a]/40" />
        
        {/* Center content - Pot and Community Cards */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          {/* Pot display */}
          <div className="flex items-center gap-3">
            {/* Chip stack icon */}
            <div className="relative w-8 h-10">
              <div className="absolute bottom-0 w-8 h-2 rounded-full bg-gray-300 border border-gray-400" />
              <div className="absolute bottom-2 w-8 h-2 rounded-full bg-red-500 border border-red-600" />
              <div className="absolute bottom-4 w-8 h-2 rounded-full bg-blue-500 border border-blue-600" />
              <div className="absolute bottom-6 w-8 h-2 rounded-full bg-green-600 border border-green-700" />
            </div>
            <span 
              className="text-white text-4xl font-bold"
              style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}
            >
              ${game.pot}
            </span>
          </div>

          {/* Community Cards */}
          <div className="flex gap-2" data-testid="community-cards">
            {game.community_cards.length > 0 ? (
              game.community_cards.map((card, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: -30, rotateY: 180 }}
                  animate={{ opacity: 1, y: 0, rotateY: 0 }}
                  transition={{ delay: i * 0.15, duration: 0.4 }}
                >
                  <PlayingCard card={card} size="md" />
                </motion.div>
              ))
            ) : (
              // Placeholder cards - subtle outlines
              [...Array(5)].map((_, i) => (
                <div 
                  key={i} 
                  className="rounded-lg border-2 border-dashed border-white/20"
                  style={{ width: 56, height: 78 }}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Players */}
      {game.players.map((player, index) => (
        <div
          key={player.id}
          className="absolute"
          style={getPlayerStyle(index, game.players.length)}
        >
          <PlayerSeat 
            player={player} 
            isCurrentTurn={index === game.current_player_index && game.phase !== 'waiting' && game.phase !== 'showdown' && game.phase !== 'finished'} 
            isDealer={index === game.dealer_index}
            showAction={player.has_acted || !player.is_active}
          />
        </div>
      ))}
    </div>
  );
}
