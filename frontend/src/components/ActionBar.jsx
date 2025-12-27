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

  const handleFold = () => {
    performAction("fold");
    setShowRaiseSlider(false);
  };

  const handleCheck = () => {
    performAction("check");
    setShowRaiseSlider(false);
  };

  const handleCall = () => {
    performAction("call");
    setShowRaiseSlider(false);
  };

  const handleRaise = () => {
    if (showRaiseSlider) {
      performAction("raise", raiseAmount || minRaise);
      setShowRaiseSlider(false);
      setRaiseAmount(0);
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
      className="py-6 px-4"
      data-testid="action-bar"
    >
      {/* Raise Slider */}
      {showRaiseSlider && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="max-w-md mx-auto mb-6 bg-black/40 rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-white/70">Raise to:</span>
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
          <div className="flex justify-between mt-2 text-xs text-white/50">
            <span>${minRaise}</span>
            <span>${maxRaise}</span>
          </div>
        </motion.div>
      )}

      {/* Action Buttons - Large, clear, like reference */}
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
            onClick={handleRaise}
            disabled={loading}
            className={cn(
              "px-10 py-5 rounded-2xl font-bold text-xl transition-all transform hover:scale-105 active:scale-95",
              "bg-gray-700 text-white hover:bg-gray-600 shadow-xl",
              "min-w-[140px]",
              showRaiseSlider && "bg-yellow-500 text-black hover:bg-yellow-400"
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
