import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import PlayerSeat from "./PlayerSeat";
import { motion } from "framer-motion";

export default function PokerTable() {
  const { game } = useGame();

  if (!game) return null;

  // Position players around an oval table like the reference
  const getPlayerStyle = (index, total) => {
    // Positions for 6 players around oval
    const positions = {
      6: [
        // Bottom center (You)
        { bottom: '-80px', left: '50%', transform: 'translateX(-50%)' },
        // Bottom left
        { bottom: '60px', left: '5%' },
        // Top left
        { top: '60px', left: '5%' },
        // Top center
        { top: '-80px', left: '50%', transform: 'translateX(-50%)' },
        // Top right
        { top: '60px', right: '5%' },
        // Bottom right
        { bottom: '60px', right: '5%' },
      ],
      4: [
        { bottom: '-80px', left: '50%', transform: 'translateX(-50%)' },
        { top: '50%', left: '-5%', transform: 'translateY(-50%)' },
        { top: '-80px', left: '50%', transform: 'translateX(-50%)' },
        { top: '50%', right: '-5%', transform: 'translateY(-50%)' },
      ],
      8: [
        { bottom: '-80px', left: '50%', transform: 'translateX(-50%)' },
        { bottom: '40px', left: '0%' },
        { top: '50%', left: '-5%', transform: 'translateY(-50%)' },
        { top: '40px', left: '0%' },
        { top: '-80px', left: '50%', transform: 'translateX(-50%)' },
        { top: '40px', right: '0%' },
        { top: '50%', right: '-5%', transform: 'translateY(-50%)' },
        { bottom: '40px', right: '0%' },
      ],
    };
    return positions[total]?.[index] || positions[6][index] || {};
  };

  return (
    <div className="relative" style={{ width: '750px', height: '400px' }} data-testid="poker-table">
      {/* Oval table */}
      <div 
        className="absolute inset-0 rounded-[200px] border-8 border-[#3d2817]"
        style={{
          background: 'radial-gradient(ellipse at center, #2d7a4d 0%, #1f5c38 60%, #165a32 100%)',
          boxShadow: 'inset 0 0 60px rgba(0,0,0,0.3), 0 8px 32px rgba(0,0,0,0.5)'
        }}
      >
        {/* Inner border */}
        <div className="absolute inset-6 rounded-[180px] border-2 border-[#1a4a2d] opacity-50" />
        
        {/* Center content - Pot and Community Cards */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {/* Pot */}
          <div className="flex items-center gap-2 mb-4">
            <div className="relative">
              <div className="w-6 h-6 rounded-full bg-gray-300 border-2 border-gray-400 absolute" style={{ top: 0 }} />
              <div className="w-6 h-6 rounded-full bg-red-500 border-2 border-red-700 absolute" style={{ top: -4 }} />
              <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-blue-700 relative" style={{ top: -8 }} />
            </div>
            <span className="text-white text-4xl font-bold ml-3" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
              ${game.pot}
            </span>
          </div>

          {/* Community Cards */}
          <div className="flex gap-2" data-testid="community-cards">
            {game.community_cards.length > 0 ? (
              game.community_cards.map((card, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: -20, rotateY: 180 }}
                  animate={{ opacity: 1, y: 0, rotateY: 0 }}
                  transition={{ delay: i * 0.15 }}
                >
                  <PlayingCard card={card} size="md" />
                </motion.div>
              ))
            ) : (
              // Placeholder cards
              [...Array(5)].map((_, i) => (
                <div key={i} className="w-12 h-16 rounded-lg bg-black/20 border border-white/10" />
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
