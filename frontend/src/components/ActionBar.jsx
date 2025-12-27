import { useState } from "react";
import { useGame } from "@/App";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { X, Check, TrendingUp, Coins } from "lucide-react";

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
        <div className="flex justify-center items-center gap-3">
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-white/80 text-lg font-medium">Waiting for opponents</span>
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
          initial={{ opacity: 0, height: 0, y: 20 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: 20 }}
          className="max-w-xl mx-auto mb-5"
        >
          <div className="bg-slate-900/90 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-2xl">
            {/* Preset buttons */}
            <div className="flex justify-center gap-2 mb-5">
              <button
                onClick={() => setRaiseAmount(minRaise)}
                className={cn(
                  "px-4 py-2.5 rounded-xl font-semibold text-sm transition-all",
                  raiseAmount === minRaise 
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" 
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                )}
              >
                Min ${minRaise}
              </button>
              <button
                onClick={() => setRaiseAmount(halfPot)}
                className={cn(
                  "px-4 py-2.5 rounded-xl font-semibold text-sm transition-all",
                  raiseAmount === halfPot 
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" 
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                )}
              >
                ½ Pot ${halfPot}
              </button>
              <button
                onClick={() => setRaiseAmount(fullPot)}
                className={cn(
                  "px-4 py-2.5 rounded-xl font-semibold text-sm transition-all",
                  raiseAmount === fullPot 
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" 
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                )}
              >
                Pot ${fullPot}
              </button>
              <button
                onClick={() => setRaiseAmount(allIn)}
                className={cn(
                  "px-4 py-2.5 rounded-xl font-bold text-sm transition-all",
                  raiseAmount === allIn 
                    ? "bg-red-500 text-white shadow-lg shadow-red-500/30" 
                    : "bg-white/10 text-white/80 hover:bg-red-500/80 hover:text-white"
                )}
              >
                All-In ${allIn}
              </button>
            </div>

            {/* Slider */}
            <div className="px-2">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/50 text-sm font-medium">Raise Amount</span>
                <span className="font-mono font-bold text-2xl text-emerald-400">${raiseAmount}</span>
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
              <div className="flex justify-between mt-2 text-xs text-white/40 font-medium">
                <span>${minRaise}</span>
                <span>${maxRaise}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Action Buttons - Modern Clean Design */}
      <div className="flex justify-center gap-4">
        {/* Fold Button */}
        <button
          onClick={handleFold}
          disabled={loading}
          className={cn(
            "relative group px-8 py-4 rounded-xl font-bold text-base transition-all duration-200",
            "bg-slate-800 text-white border-2 border-slate-700",
            "hover:bg-slate-700 hover:border-slate-600",
            "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
            "min-w-[130px] shadow-lg"
          )}
          data-testid="fold-btn"
        >
          <span className="flex items-center justify-center gap-2">
            <X className="h-5 w-5 text-slate-400 group-hover:text-white transition-colors" />
            Fold
          </span>
        </button>

        {/* Check/Call Button */}
        {canCheck ? (
          <button
            onClick={handleCheck}
            disabled={loading}
            className={cn(
              "relative group px-8 py-4 rounded-xl font-bold text-base transition-all duration-200",
              "bg-slate-800 text-white border-2 border-slate-700",
              "hover:bg-slate-700 hover:border-slate-600",
              "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
              "min-w-[130px] shadow-lg"
            )}
            data-testid="check-btn"
          >
            <span className="flex items-center justify-center gap-2">
              <Check className="h-5 w-5 text-slate-400 group-hover:text-white transition-colors" />
              Check
            </span>
          </button>
        ) : canCall ? (
          <button
            onClick={handleCall}
            disabled={loading}
            className={cn(
              "relative group px-8 py-4 rounded-xl font-bold text-base transition-all duration-200",
              "bg-emerald-600 text-white border-2 border-emerald-500",
              "hover:bg-emerald-500 hover:border-emerald-400",
              "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
              "min-w-[130px] shadow-lg shadow-emerald-500/20"
            )}
            data-testid="call-btn"
          >
            <span className="flex items-center justify-center gap-2">
              <Coins className="h-5 w-5" />
              Call ${callAmount}
            </span>
          </button>
        ) : null}

        {/* Raise Button */}
        {canRaise && (
          <button
            onClick={toggleRaiseSlider}
            disabled={loading}
            className={cn(
              "relative group px-8 py-4 rounded-xl font-bold text-base transition-all duration-200",
              "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
              "min-w-[130px] shadow-lg",
              showRaiseSlider 
                ? "bg-amber-500 text-slate-900 border-2 border-amber-400 shadow-amber-500/30 hover:bg-amber-400" 
                : "bg-slate-800 text-white border-2 border-slate-700 hover:bg-slate-700 hover:border-slate-600"
            )}
            data-testid="raise-btn"
          >
            <span className="flex items-center justify-center gap-2">
              <TrendingUp className={cn("h-5 w-5", showRaiseSlider ? "text-slate-900" : "text-slate-400 group-hover:text-white")} />
              {showRaiseSlider ? `Raise $${raiseAmount}` : "Raise"}
            </span>
          </button>
        )}
      </div>
    </motion.div>
  );
}
