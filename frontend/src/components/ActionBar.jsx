import { useState } from "react";
import { useGame } from "@/App";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function ActionBar() {
  const { game, performAction, loading } = useGame();
  const [raiseAmount, setRaiseAmount] = useState(0);
  const [showRaiseSlider, setShowRaiseSlider] = useState(false);

  const humanPlayer = game?.players?.find(p => p.is_human);
  const isHumanTurn = game?.players[game?.current_player_index]?.is_human;

  // Play sound effect
  const playSound = (type) => {
    const sounds = {
      fold: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
      check: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
      call: 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3',
      raise: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
    };
    try {
      const audio = new Audio(sounds[type] || sounds.call);
      audio.volume = 0.3;
      audio.play().catch(() => {});
    } catch (e) {}
  };

  if (!humanPlayer || !isHumanTurn) {
    return (
      <div className="py-6 text-center">
        <div className="flex justify-center items-center gap-2 text-white/80">
          <div className="animate-pulse w-3 h-3 rounded-full bg-yellow-400" />
          <span className="text-xl">Waiting for other players...</span>
        </div>
      </div>
    );
  }

  const callAmount = game.current_bet - humanPlayer.current_bet;
  const minRaise = game.current_bet + game.big_blind;
  const maxRaise = humanPlayer.chips + humanPlayer.current_bet;
  const potSize = game.pot;

  // Preset bet amounts
  const halfPot = Math.max(minRaise, Math.floor(potSize / 2));
  const fullPot = Math.max(minRaise, potSize);
  const allIn = maxRaise;

  const handleFold = () => {
    playSound('fold');
    performAction("fold");
    setShowRaiseSlider(false);
  };

  const handleCheck = () => {
    playSound('check');
    performAction("check");
    setShowRaiseSlider(false);
  };

  const handleCall = () => {
    playSound('call');
    performAction("call");
    setShowRaiseSlider(false);
  };

  const handleRaise = (amount) => {
    playSound('raise');
    performAction("raise", amount || raiseAmount || minRaise);
    setShowRaiseSlider(false);
    setRaiseAmount(0);
  };

  const toggleRaiseSlider = () => {
    if (showRaiseSlider) {
      handleRaise(raiseAmount);
    } else {
      setRaiseAmount(minRaise);
      setShowRaiseSlider(true);
    }
  };

  const canCheck = callAmount === 0;
  const canCall = callAmount > 0 && callAmount <= humanPlayer.chips;
  const canRaise = humanPlayer.chips > callAmount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-4 px-4"
      data-testid="action-bar"
    >
      {/* Raise Panel with Presets */}
      {showRaiseSlider && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="max-w-2xl mx-auto mb-4 bg-black/50 backdrop-blur-sm rounded-2xl p-4"
        >
          {/* Preset buttons */}
          <div className="flex justify-center gap-3 mb-4">
            <button
              onClick={() => setRaiseAmount(minRaise)}
              className={cn(
                "px-4 py-2 rounded-lg font-semibold text-sm transition-all",
                raiseAmount === minRaise 
                  ? "bg-yellow-500 text-black" 
                  : "bg-gray-700 text-white hover:bg-gray-600"
              )}
            >
              Min ${minRaise}
            </button>
            <button
              onClick={() => setRaiseAmount(halfPot)}
              className={cn(
                "px-4 py-2 rounded-lg font-semibold text-sm transition-all",
                raiseAmount === halfPot 
                  ? "bg-yellow-500 text-black" 
                  : "bg-gray-700 text-white hover:bg-gray-600"
              )}
            >
              ½ Pot ${halfPot}
            </button>
            <button
              onClick={() => setRaiseAmount(fullPot)}
              className={cn(
                "px-4 py-2 rounded-lg font-semibold text-sm transition-all",
                raiseAmount === fullPot 
                  ? "bg-yellow-500 text-black" 
                  : "bg-gray-700 text-white hover:bg-gray-600"
              )}
            >
              Pot ${fullPot}
            </button>
            <button
              onClick={() => setRaiseAmount(allIn)}
              className={cn(
                "px-4 py-2 rounded-lg font-bold text-sm transition-all",
                raiseAmount === allIn 
                  ? "bg-red-500 text-white" 
                  : "bg-gray-700 text-white hover:bg-red-600"
              )}
            >
              All-In ${allIn}
            </button>
          </div>

          {/* Slider */}
          <div className="px-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/70 text-sm">Raise Amount</span>
              <span className="font-mono font-bold text-2xl text-yellow-400">${raiseAmount}</span>
            </div>
            <Slider
              value={[raiseAmount]}
              onValueChange={([val]) => setRaiseAmount(val)}
              min={minRaise}
              max={maxRaise}
              step={game.big_blind}
              className="w-full"
              data-testid="raise-slider"
            />
            <div className="flex justify-between mt-1 text-xs text-white/50">
              <span>${minRaise}</span>
              <span>${maxRaise}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center gap-4">
        <button
          onClick={handleFold}
          disabled={loading}
          className={cn(
            "px-10 py-5 rounded-2xl font-bold text-xl transition-all transform hover:scale-105 active:scale-95",
            "bg-gray-700 text-white hover:bg-gray-600 shadow-xl",
            "min-w-[140px]"
          )}
          data-testid="fold-btn"
        >
          Fold
        </button>

        {canCheck ? (
          <button
            onClick={handleCheck}
            disabled={loading}
            className={cn(
              "px-10 py-5 rounded-2xl font-bold text-xl transition-all transform hover:scale-105 active:scale-95",
              "bg-gray-700 text-white hover:bg-gray-600 shadow-xl",
              "min-w-[140px]"
            )}
            data-testid="check-btn"
          >
            Check
          </button>
        ) : canCall ? (
          <button
            onClick={handleCall}
            disabled={loading}
            className={cn(
              "px-10 py-5 rounded-2xl font-bold text-xl transition-all transform hover:scale-105 active:scale-95",
              "bg-green-600 text-white hover:bg-green-500 shadow-xl",
              "min-w-[140px]"
            )}
            data-testid="call-btn"
          >
            Call ${callAmount}
          </button>
        ) : null}

        {canRaise && (
          <button
            onClick={toggleRaiseSlider}
            disabled={loading}
            className={cn(
              "px-10 py-5 rounded-2xl font-bold text-xl transition-all transform hover:scale-105 active:scale-95",
              "shadow-xl min-w-[140px]",
              showRaiseSlider 
                ? "bg-yellow-500 text-black hover:bg-yellow-400" 
                : "bg-gray-700 text-white hover:bg-gray-600"
            )}
            data-testid="raise-btn"
          >
            {showRaiseSlider ? `Raise $${raiseAmount}` : "Raise"}
          </button>
        )}
      </div>
    </motion.div>
  );
}
