import { useState } from "react";
import { useGame } from "@/App";
import { Button } from "@/components/ui/button";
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
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent"
      >
        <div className="flex justify-center items-center gap-2 text-white/80">
          <div className="animate-pulse w-2 h-2 rounded-full bg-green-400" />
          <span className="text-lg">Waiting for other players...</span>
        </div>
      </motion.div>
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
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/70 to-transparent"
      data-testid="action-bar"
    >
      {/* Raise Slider */}
      {showRaiseSlider && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="max-w-md mx-auto mb-6 bg-black/60 rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-white/70 text-sm">Raise Amount</span>
            <span className="font-mono font-bold text-xl text-green-400">${raiseAmount}</span>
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
            <span>Min: ${minRaise}</span>
            <span>Max: ${maxRaise}</span>
          </div>
        </motion.div>
      )}

      {/* Action Buttons - Clean pill style like reference */}
      <div className="flex justify-center gap-4 max-w-lg mx-auto">
        <button
          onClick={handleFold}
          disabled={loading}
          className={cn(
            "px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg",
            "bg-gray-800 text-white hover:bg-gray-700",
            "border border-gray-600"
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
              "px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg",
              "bg-gray-800 text-white hover:bg-gray-700",
              "border border-gray-600"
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
              "px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg",
              "bg-gray-800 text-white hover:bg-gray-700",
              "border border-gray-600"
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
              "px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg",
              "bg-gray-800 text-white hover:bg-gray-700",
              "border border-gray-600",
              showRaiseSlider && "bg-green-700 hover:bg-green-600 border-green-500"
            )}
            data-testid="raise-btn"
          >
            {showRaiseSlider ? `Raise $${raiseAmount}` : "Raise"}
          </button>
        )}
      </div>

      {/* Bet info */}
      <div className="mt-4 text-center text-white/60 text-sm">
        {callAmount > 0 ? (
          <span>Current bet: ${game.current_bet} • To call: ${callAmount}</span>
        ) : (
          <span>No bet to call</span>
        )}
      </div>
    </motion.div>
  );
}
