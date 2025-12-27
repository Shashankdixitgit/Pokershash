import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import PlayerSeat from "./PlayerSeat";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

export default function PokerTable() {
  const { game } = useGame();
  const [animatingChips, setAnimatingChips] = useState([]);

  // Animate chips when pot changes
  useEffect(() => {
    if (game?.pot > 0 && game?.game_log?.length > 0) {
      const lastLog = game.game_log[game.game_log.length - 1];
      
      // Check for blind posts or bets
      if (lastLog.includes('blind') || lastLog.includes('calls') || lastLog.includes('raises')) {
        const playerName = lastLog.split(' ')[0];
        const player = game.players.find(p => p.name === playerName);
        if (player) {
          const chipAnim = {
            id: Date.now(),
            from: player.position,
          };
          setAnimatingChips(prev => [...prev, chipAnim]);
          setTimeout(() => {
            setAnimatingChips(prev => prev.filter(c => c.id !== chipAnim.id));
          }, 600);
        }
      }
    }
  }, [game?.pot, game?.game_log?.length]);

  if (!game) return null;

  // Position players around an oval table
  const getPlayerStyle = (index, total) => {
    const positions = {
      6: [
        { bottom: '-100px', left: '50%', transform: 'translateX(-50%)' },
        { bottom: '40px', left: '0%' },
        { top: '40px', left: '0%' },
        { top: '-100px', left: '50%', transform: 'translateX(-50%)' },
        { top: '40px', right: '0%' },
        { bottom: '40px', right: '0%' },
      ],
      4: [
        { bottom: '-100px', left: '50%', transform: 'translateX(-50%)' },
        { top: '50%', left: '-10%', transform: 'translateY(-50%)' },
        { top: '-100px', left: '50%', transform: 'translateX(-50%)' },
        { top: '50%', right: '-10%', transform: 'translateY(-50%)' },
      ],
      8: [
        { bottom: '-100px', left: '50%', transform: 'translateX(-50%)' },
        { bottom: '20px', left: '-5%' },
        { top: '50%', left: '-10%', transform: 'translateY(-50%)' },
        { top: '20px', left: '-5%' },
        { top: '-100px', left: '50%', transform: 'translateX(-50%)' },
        { top: '20px', right: '-5%' },
        { top: '50%', right: '-10%', transform: 'translateY(-50%)' },
        { bottom: '20px', right: '-5%' },
      ],
    };
    return positions[total]?.[index] || positions[6][index] || {};
  };

  // Realistic poker chip component
  const PokerChip = ({ color, size = 28, className = "" }) => (
    <div 
      className={`relative rounded-full ${className}`}
      style={{ 
        width: size, 
        height: size,
        background: `radial-gradient(circle at 30% 30%, ${color} 0%, ${color} 60%, rgba(0,0,0,0.3) 100%)`,
        boxShadow: `inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.4)`,
        border: `3px dashed rgba(255,255,255,0.4)`,
      }}
    >
      {/* Inner circle */}
      <div 
        className="absolute rounded-full"
        style={{
          top: '20%',
          left: '20%',
          width: '60%',
          height: '60%',
          background: `radial-gradient(circle at 40% 40%, rgba(255,255,255,0.2) 0%, transparent 60%)`,
          border: `1px solid rgba(255,255,255,0.3)`,
        }}
      />
    </div>
  );

  // Chip stack for pot
  const ChipStack = ({ amount }) => (
    <div className="relative flex items-end justify-center" style={{ height: 50, width: 60 }}>
      {/* Stack of chips */}
      <div className="relative">
        {amount > 0 && <PokerChip color="#e74c3c" size={32} className="absolute" style={{ bottom: 0 }} />}
        {amount > 20 && <PokerChip color="#3498db" size={32} className="absolute" style={{ bottom: 6 }} />}
        {amount > 50 && <PokerChip color="#2ecc71" size={32} className="absolute" style={{ bottom: 12 }} />}
        {amount > 100 && <PokerChip color="#1a1a1a" size={32} className="absolute" style={{ bottom: 18 }} />}
        {amount > 200 && <PokerChip color="#9b59b6" size={32} className="absolute" style={{ bottom: 24 }} />}
      </div>
    </div>
  );

  return (
    <div className="relative" style={{ width: '820px', height: '440px' }} data-testid="poker-table">
      {/* Oval table */}
      <div 
        className="absolute inset-0 rounded-[200px]"
        style={{
          background: 'radial-gradient(ellipse at center, #2e8b57 0%, #228b22 50%, #1e7a1e 100%)',
          border: '14px solid #4a3728',
          boxShadow: 'inset 0 0 80px rgba(0,0,0,0.25), 0 10px 40px rgba(0,0,0,0.5)'
        }}
      >
        {/* Wood grain texture on border */}
        <div 
          className="absolute -inset-[14px] rounded-[214px] pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
          }}
        />
        
        {/* Inner felt border */}
        <div className="absolute inset-6 rounded-[170px] border-2 border-[#1a5c1a]/30" />
        
        {/* Center content - Pot and Community Cards */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          {/* Pot display with realistic chips */}
          <div className="flex items-center gap-4">
            <ChipStack amount={game.pot} />
            <motion.span 
              key={game.pot}
              initial={{ scale: 1.2, color: '#ffd700' }}
              animate={{ scale: 1, color: '#ffffff' }}
              className="text-white text-4xl font-bold"
              style={{ textShadow: '2px 2px 6px rgba(0,0,0,0.6)' }}
            >
              ${game.pot}
            </motion.span>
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
              [...Array(5)].map((_, i) => (
                <div 
                  key={i} 
                  className="rounded-lg border-2 border-dashed border-white/15"
                  style={{ width: 56, height: 78 }}
                />
              ))
            )}
          </div>
        </div>

        {/* Animated chips flying to pot */}
        <AnimatePresence>
          {animatingChips.map(chip => (
            <motion.div
              key={chip.id}
              initial={{ 
                opacity: 1, 
                scale: 1,
                x: chip.from < 3 ? -150 : 150,
                y: chip.from === 0 ? 100 : chip.from === 3 ? -100 : 0
              }}
              animate={{ 
                opacity: 0, 
                scale: 0.5,
                x: 0,
                y: 0
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              <PokerChip color="#e74c3c" size={24} />
            </motion.div>
          ))}
        </AnimatePresence>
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
