import { useState } from "react";
import { useGame } from "@/App";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { XCircle, CheckCircle, TrendingUp } from "lucide-react";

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
        className="absolute bottom-0 left-0 right-0 p-4 bg-card/95 backdrop-blur-md border-t border-border"
      >
        <div className="flex justify-center items-center gap-2 text-muted-foreground">
          <div className="animate-pulse w-2 h-2 rounded-full bg-primary" />
          <span>Waiting for other players...</span>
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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute bottom-0 left-0 right-0 p-4 bg-card/95 backdrop-blur-md border-t border-border"
      data-testid="action-bar"
    >
      {/* Raise Slider */}
      {showRaiseSlider && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mb-4 px-4"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Raise Amount</span>
            <span className="font-mono font-bold text-primary">${raiseAmount}</span>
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
          <div className="flex justify-between mt-1 text-xs text-muted-foreground">
            <span>Min: ${minRaise}</span>
            <span>Max: ${maxRaise}</span>
          </div>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center gap-3">
        <Button
          variant="ghost"
          size="lg"
          onClick={handleFold}
          disabled={loading}
          className={cn(
            "action-btn min-w-[100px]",
            "bg-destructive/20 text-destructive hover:bg-destructive hover:text-white"
          )}
          data-testid="fold-btn"
        >
          <XCircle className="h-5 w-5 mr-2" />
          Fold
        </Button>

        {canCheck && (
          <Button
            variant="secondary"
            size="lg"
            onClick={handleCheck}
            disabled={loading}
            className="action-btn min-w-[100px]"
            data-testid="check-btn"
          >
            <CheckCircle className="h-5 w-5 mr-2" />
            Check
          </Button>
        )}

        {canCall && (
          <Button
            variant="secondary"
            size="lg"
            onClick={handleCall}
            disabled={loading}
            className="action-btn min-w-[120px]"
            data-testid="call-btn"
          >
            <CheckCircle className="h-5 w-5 mr-2" />
            Call ${callAmount}
          </Button>
        )}

        {canRaise && (
          <Button
            variant="default"
            size="lg"
            onClick={handleRaise}
            disabled={loading}
            className={cn(
              "action-btn min-w-[120px]",
              "bg-primary hover:bg-primary/90 font-bold",
              showRaiseSlider && "ring-2 ring-primary ring-offset-2 ring-offset-background"
            )}
            data-testid="raise-btn"
          >
            <TrendingUp className="h-5 w-5 mr-2" />
            {showRaiseSlider ? `Raise $${raiseAmount}` : "Raise"}
          </Button>
        )}
      </div>

      {/* Current bet info */}
      <div className="mt-3 text-center text-xs text-muted-foreground">
        {callAmount > 0 ? (
          <span>Current bet: ${game.current_bet} • To call: ${callAmount}</span>
        ) : (
          <span>No bet to call</span>
        )}
      </div>
    </motion.div>
  );
}
