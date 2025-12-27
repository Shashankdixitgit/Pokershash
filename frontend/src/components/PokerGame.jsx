import { useState } from "react";
import { useGame } from "@/App";
import PokerTable from "./PokerTable";
import ProbabilityPanel from "./ProbabilityPanel";
import ActionBar from "./ActionBar";
import SettingsModal from "./SettingsModal";
import HandHistoryModal from "./HandHistoryModal";
import StatsPanel from "./StatsPanel";
import CoachingCard from "./CoachingCard";
import { Button } from "@/components/ui/button";
import { Settings, History, BarChart3, ChevronLeft, ChevronRight, Play, Spade } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function PokerGame() {
  const { game, createNewGame, startHand, loading, settings, coaching } = useGame();
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(false);

  const humanPlayer = game?.players?.find(p => p.is_human);
  const isHandOver = game?.phase === "showdown" || game?.phase === "finished";
  const canDeal = !game || isHandOver || game?.phase === "waiting";

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col md:flex-row" data-testid="poker-game">
      {/* Main Game Area */}
      <div className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <Spade className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold tracking-tight font-[Manrope]">
              Poker<span className="text-primary">Theory</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            {humanPlayer && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50 border border-border">
                <span className="text-xs text-muted-foreground">Chips</span>
                <span className="font-mono font-bold text-accent">${humanPlayer.chips}</span>
              </div>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowStats(true)}
              data-testid="stats-btn"
            >
              <BarChart3 className="h-5 w-5" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowHistory(true)}
              data-testid="history-btn"
            >
              <History className="h-5 w-5" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSettings(true)}
              data-testid="settings-btn"
            >
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Game Content */}
        <div className="flex-1 relative flex items-center justify-center felt-texture">
          {!game ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-6"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-bold font-[Manrope]">Welcome to PokerTheory</h2>
                <p className="text-muted-foreground max-w-md">
                  Learn poker math and game theory in real-time. See probabilities, get AI coaching, and improve your game.
                </p>
              </div>
              <Button
                size="lg"
                onClick={createNewGame}
                disabled={loading}
                className="action-btn bg-primary hover:bg-primary/90"
                data-testid="create-game-btn"
              >
                <Play className="h-5 w-5 mr-2" />
                {loading ? "Creating..." : "Start New Game"}
              </Button>
            </motion.div>
          ) : (
            <>
              <PokerTable />
              
              {/* Coaching Card Overlay */}
              <AnimatePresence>
                {coaching && isHandOver && settings.showCoaching && (
                  <CoachingCard />
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        {/* Action Bar */}
        {game && !isHandOver && game.phase !== "waiting" && (
          <ActionBar />
        )}

        {/* Deal Button */}
        {game && canDeal && (
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
            <Button
              size="lg"
              onClick={startHand}
              disabled={loading}
              className="action-btn bg-primary hover:bg-primary/90 shadow-lg"
              data-testid="deal-btn"
            >
              <Play className="h-5 w-5 mr-2" />
              {loading ? "Dealing..." : "Deal New Hand"}
            </Button>
          </div>
        )}
      </div>

      {/* Right Panel - Probability Panel */}
      {settings.showProbabilities && (
        <motion.div
          initial={false}
          animate={{ width: panelCollapsed ? 48 : 320 }}
          className="relative border-l border-border bg-card/95 backdrop-blur-md flex flex-col h-full md:h-screen transition-all duration-300"
          data-testid="probability-panel"
        >
          <Button
            variant="ghost"
            size="icon"
            className="absolute -left-3 top-1/2 transform -translate-y-1/2 z-10 bg-card border border-border rounded-full h-6 w-6"
            onClick={() => setPanelCollapsed(!panelCollapsed)}
            data-testid="toggle-panel-btn"
          >
            {panelCollapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>

          {!panelCollapsed && <ProbabilityPanel />}
        </motion.div>
      )}

      {/* Modals */}
      <SettingsModal open={showSettings} onOpenChange={setShowSettings} />
      <HandHistoryModal open={showHistory} onOpenChange={setShowHistory} />
      <StatsPanel open={showStats} onOpenChange={setShowStats} />
    </div>
  );
}
