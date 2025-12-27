import { useState, useEffect, useRef } from "react";
import { useGame } from "@/App";
import PlayingCard from "./PlayingCard";
import PlayerSeat from "./PlayerSeat";
import { motion, AnimatePresence } from "framer-motion";

export default function PokerTable() {
  const { game } = useGame();
  const [flyingChips, setFlyingChips] = useState([]);
  const prevPotRef = useRef(0);

  // Animate chips flying to pot when pot increases
  useEffect(() => {
    if (game?.pot > prevPotRef.current && prevPotRef.current > 0) {
      const diff = game.pot - prevPotRef.current;
      // Find who just bet (last active player who has current_bet or just acted)
      const lastLog = game.game_log?.[game.game_log.length - 1] || "";
      const playerName = lastLog.split(' ')[0];
      const playerIndex = game.players.findIndex(p => p.name === playerName);
      
      if (playerIndex >= 0) {
        const chipCount = Math.min(Math.ceil(diff / 20), 5);
        const newChips = [];
        
        for (let i = 0; i < chipCount; i++) {
          newChips.push({
            id: `${Date.now()}-${i}`,
            playerIndex,
            delay: i * 0.1
          });
        }
        
        setFlyingChips(prev => [...prev, ...newChips]);
        
        // Play chip sound
        playSound('chip');
        
        // Remove chips after animation
        setTimeout(() => {
          setFlyingChips(prev => prev.filter(c => !newChips.find(nc => nc.id === c.id)));
        }, 800);
      }
    }
    prevPotRef.current = game?.pot || 0;
  }, [game?.pot]);

  // Play sound effect
  const playSound = (type) => {
    const sounds = {
      chip: 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3',
      card: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
      win: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'
    };
    
    try {
      const audio = new Audio(sounds[type]);
      audio.volume = 0.3;
      audio.play().catch(() => {});
    } catch (e) {}
  };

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

  // Get starting position for chip animation based on player index
  const getChipStartPosition = (playerIndex, total) => {
    const angles = {
      6: [270, 210, 150, 90, 30, 330],
      4: [270, 180, 90, 0],
      8: [270, 225, 180, 135, 90, 45, 0, 315]
    };
    const angle = (angles[total]?.[playerIndex] || 0) * (Math.PI / 180);
    const radius = 180;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius
    };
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
      <div className="relative">
        {amount > 0 && <PokerChip color="#e74c3c" size={32} className="absolute" style={{ bottom: 0 }} />}
        {amount > 20 && <PokerChip color="#3498db" size={32} className="absolute" style={{ bottom: 6 }} />}
        {amount > 50 && <PokerChip color="#2ecc71" size={32} className="absolute" style={{ bottom: 12 }} />}
        {amount > 100 && <PokerChip color="#1a1a1a" size={32} className="absolute" style={{ bottom: 18 }} />}
        {amount > 200 && <PokerChip color="#9b59b6" size={32} className="absolute" style={{ bottom: 24 }} />}
      </div>
    </div>
  );

  const chipColors = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'];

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
        {/* Wood grain texture */}
        <div 
          className="absolute -inset-[14px] rounded-[214px] pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
          }}
        />
        
        {/* Inner felt border */}
        <div className="absolute inset-6 rounded-[170px] border-2 border-[#1a5c1a]/30" />
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          {/* Pot display */}
          <div className="flex items-center gap-4">
            <ChipStack amount={game.pot} />
            <motion.span 
              key={game.pot}
              initial={{ scale: 1.3, color: '#ffd700' }}
              animate={{ scale: 1, color: '#ffffff' }}
              transition={{ duration: 0.3 }}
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

        {/* Flying chips animation */}
        <AnimatePresence>
          {flyingChips.map(chip => {
            const startPos = getChipStartPosition(chip.playerIndex, game.players.length);
            return (
              <motion.div
                key={chip.id}
                initial={{ 
                  x: startPos.x,
                  y: startPos.y,
                  scale: 1,
                  opacity: 1
                }}
                animate={{ 
                  x: 0,
                  y: -20,
                  scale: 0.8,
                  opacity: 1
                }}
                exit={{ opacity: 0 }}
                transition={{ 
                  duration: 0.5, 
                  delay: chip.delay,
                  ease: "easeOut" 
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
              >
                <PokerChip 
                  color={chipColors[chip.playerIndex % chipColors.length]} 
                  size={24} 
                />
              </motion.div>
            );
          })}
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
