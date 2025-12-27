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
      const lastLog = game.game_log?.[game.game_log.length - 1] || "";
      const playerName = lastLog.split(' ')[0];
      const playerIndex = game.players.findIndex(p => p.name === playerName);
      
      if (playerIndex >= 0) {
        const chipCount = Math.min(Math.ceil(diff / 50), 3);
        const newChips = [];
        
        for (let i = 0; i < chipCount; i++) {
          newChips.push({
            id: `${Date.now()}-${i}`,
            playerIndex,
            delay: i * 0.08
          });
        }
        
        setFlyingChips(prev => [...prev, ...newChips]);
        playSound('chip');
        
        setTimeout(() => {
          setFlyingChips(prev => prev.filter(c => !newChips.find(nc => nc.id === c.id)));
        }, 600);
      }
    }
    prevPotRef.current = game?.pot || 0;
  }, [game?.pot, game?.game_log]);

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

  const getChipStartPosition = (playerIndex, total) => {
    const angles = {
      6: [270, 210, 150, 90, 30, 330],
      4: [270, 180, 90, 0],
      8: [270, 225, 180, 135, 90, 45, 0, 315]
    };
    const angle = (angles[total]?.[playerIndex] || 0) * (Math.PI / 180);
    const radius = 150;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius
    };
  };

  // Clean poker chip component
  const PokerChip = ({ color, size = 28 }) => (
    <div 
      className="rounded-full"
      style={{ 
        width: size, 
        height: size,
        background: `radial-gradient(circle at 35% 35%, ${color} 0%, ${color} 50%, rgba(0,0,0,0.4) 100%)`,
        boxShadow: `inset 0 2px 3px rgba(255,255,255,0.4), inset 0 -2px 3px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.5)`,
        border: `2px dashed rgba(255,255,255,0.5)`,
      }}
    />
  );

  // Clean stacked chip display for pot
  const CleanChipStack = ({ amount }) => {
    if (amount <= 0) return null;
    
    return (
      <div className="flex flex-col items-center">
        {/* Stack of 3 chips */}
        <div className="relative" style={{ width: 44, height: 32 }}>
          <div className="absolute" style={{ bottom: 0, left: 0 }}>
            <PokerChip color="#c0392b" size={44} />
          </div>
          <div className="absolute" style={{ bottom: 6, left: 0 }}>
            <PokerChip color="#2980b9" size={44} />
          </div>
          <div className="absolute" style={{ bottom: 12, left: 0 }}>
            <PokerChip color="#27ae60" size={44} />
          </div>
        </div>
      </div>
    );
  };

  // Get visible community cards based on phase
  const getVisibleCommunityCards = () => {
    const phase = game.phase;
    const cards = game.community_cards || [];
    
    if (phase === 'preflop' || phase === 'waiting') {
      return []; // No cards shown
    } else if (phase === 'flop') {
      return cards.slice(0, 3); // Show first 3
    } else if (phase === 'turn') {
      return cards.slice(0, 4); // Show first 4
    } else {
      return cards; // Show all 5 (river, showdown, finished)
    }
  };

  const visibleCards = getVisibleCommunityCards();
  const chipColors = ['#c0392b', '#2980b9', '#27ae60'];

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
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          {/* Pot display - Clean chip stack with value */}
          {game.pot > 0 && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-3"
            >
              <CleanChipStack amount={game.pot} />
              <motion.div
                key={game.pot}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className="bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full"
              >
                <span className="text-white text-2xl font-bold" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>
                  ${game.pot}
                </span>
              </motion.div>
            </motion.div>
          )}

          {/* Community Cards - Always show 5 slots */}
          <div className="flex gap-2" data-testid="community-cards">
            {[0, 1, 2, 3, 4].map((index) => {
              const card = visibleCards[index];
              const isFlop = index < 3;
              const isTurn = index === 3;
              const isRiver = index === 4;
              
              // Determine animation delay based on when card appears
              let delay = 0;
              if (isFlop) delay = index * 0.15;
              else if (isTurn) delay = 0;
              else if (isRiver) delay = 0;
              
              return (
                <div key={index} className="relative">
                  {card ? (
                    <motion.div
                      initial={{ 
                        opacity: 0, 
                        y: -40, 
                        rotateY: 180,
                        scale: 0.8
                      }}
                      animate={{ 
                        opacity: 1, 
                        y: 0, 
                        rotateY: 0,
                        scale: 1
                      }}
                      transition={{ 
                        delay: delay, 
                        duration: 0.5,
                        type: "spring",
                        stiffness: 150,
                        damping: 15
                      }}
                    >
                      <PlayingCard card={card} size="md" delay={0} />
                    </motion.div>
                  ) : (
                    <div 
                      className="rounded-lg border-2 border-dashed border-white/20 bg-black/10"
                      style={{ width: 56, height: 78 }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          
          {/* Phase indicator */}
          {game.phase !== 'waiting' && game.phase !== 'finished' && (
            <div className="text-white/60 text-xs font-medium uppercase tracking-wider">
              {game.phase === 'preflop' && 'Pre-Flop'}
              {game.phase === 'flop' && 'Flop'}
              {game.phase === 'turn' && 'Turn'}
              {game.phase === 'river' && 'River'}
              {game.phase === 'showdown' && 'Showdown'}
            </div>
          )}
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
                  y: -30,
                  scale: 0.7,
                  opacity: 1
                }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ 
                  duration: 0.4, 
                  delay: chip.delay,
                  ease: "easeOut" 
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
              >
                <PokerChip 
                  color={chipColors[chip.playerIndex % chipColors.length]} 
                  size={28} 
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
