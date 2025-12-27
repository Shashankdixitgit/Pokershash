import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import PlayerSeat from "./PlayerSeat";
import { motion } from "framer-motion";

export default function PokerTable() {
  const { game } = useGame();

  if (!game) return null;

  // Position players around the table - cleaner layout
  const getPlayerPosition = (index, total) => {
    const positions = {
      4: [
        { bottom: '8%', left: '50%', transform: 'translateX(-50%)' },
        { top: '50%', left: '12%', transform: 'translateY(-50%)' },
        { top: '8%', left: '50%', transform: 'translateX(-50%)' },
        { top: '50%', right: '12%', transform: 'translateY(-50%)' },
      ],
      6: [
        { bottom: '4%', left: '50%', transform: 'translateX(-50%)' },
        { bottom: '25%', left: '8%' },
        { top: '25%', left: '8%' },
        { top: '4%', left: '50%', transform: 'translateX(-50%)' },
        { top: '25%', right: '8%' },
        { bottom: '25%', right: '8%' },
      ],
      8: [
        { bottom: '4%', left: '50%', transform: 'translateX(-50%)' },
        { bottom: '18%', left: '15%' },
        { top: '50%', left: '5%', transform: 'translateY(-50%)' },
        { top: '18%', left: '15%' },
        { top: '4%', left: '50%', transform: 'translateX(-50%)' },
        { top: '18%', right: '15%' },
        { top: '50%', right: '5%', transform: 'translateY(-50%)' },
        { bottom: '18%', right: '15%' },
      ],
    };

    const tablePositions = positions[total] || positions[6];
    return tablePositions[index] || {};
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto" style={{ aspectRatio: '16/10' }} data-testid="poker-table">
      {/* Outer table border - wood grain effect */}
      <div className="absolute inset-0 rounded-[60px] bg-gradient-to-b from-[#4a3728] via-[#3d2e22] to-[#2a1f17] p-3 shadow-2xl">
        {/* Inner felt area */}
        <div className="relative w-full h-full rounded-[50px] overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #1a5c3a 0%, #145a35 50%, #0f4a2c 100%)',
            boxShadow: 'inset 0 0 100px rgba(0,0,0,0.4)'
          }}>
          
          {/* Felt texture pattern */}
          <div className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.5'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Table rail/edge highlight */}
          <div className="absolute inset-4 rounded-[40px] border-2 border-[#0d3d24] opacity-50" />

          {/* Center area - Community Cards & Pot */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {/* Pot display */}
            <motion.div
              key={game.pot}
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 0.3 }}
              className="mb-4"
            >
              <div className="flex items-center justify-center">
                {/* Chip stack icon */}
                <div className="relative mr-2">
                  <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-gray-400 absolute top-0" />
                  <div className="w-6 h-6 rounded-full bg-red-500 border-2 border-red-700 absolute top-[-4px]" />
                  <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-blue-700 relative top-[-8px]" />
                </div>
                <span className="text-white text-3xl font-bold drop-shadow-lg ml-4" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                  ${game.pot}
                </span>
              </div>
            </motion.div>

            {/* Community Cards */}
            <div className="flex gap-3" data-testid="community-cards">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ 
                    opacity: game.community_cards[i] ? 1 : 0.3, 
                    y: 0
                  }}
                  transition={{ delay: i * 0.15, duration: 0.3 }}
                >
                  {game.community_cards[i] ? (
                    <PlayingCard card={game.community_cards[i]} size="lg" />
                  ) : (
                    <div className="w-16 h-24 rounded-lg bg-black/20 border border-white/10" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Player Seats - positioned outside the felt */}
      {game.players.map((player, index) => (
        <div
          key={player.id}
          className="absolute z-10"
          style={getPlayerPosition(index, game.players.length)}
        >
          <PlayerSeat 
            player={player} 
            isCurrentTurn={index === game.current_player_index && game.phase !== 'waiting' && game.phase !== 'showdown' && game.phase !== 'finished'} 
            isDealer={index === game.dealer_index}
          />
        </div>
      ))}
    </div>
  );
}
