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
import { Settings, History, BarChart3, ChevronLeft, ChevronRight, Play, Volume2, VolumeX, Home } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function PokerGame() {
  const { game, createNewGame, startHand, loading, settings, coaching } = useGame();
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const humanPlayer = game?.players?.find(p => p.is_human);
  const isHandOver = game?.phase === "showdown" || game?.phase === "finished";
  const canDeal = !game || isHandOver || game?.phase === "waiting";

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col" data-testid="poker-game">
      {/* Top Bar - Minimal */}
      <header className="flex items-center justify-between px-4 py-2 bg-black/40">
        <button className="p-2 rounded-lg bg-black/50 hover:bg-black/70 transition-colors">
          <Home className="h-5 w-5 text-white" />
        </button>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowStats(true)}
            className="text-white hover:bg-white/10"
            data-testid="stats-btn"
          >
            <BarChart3 className="h-5 w-5" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowHistory(true)}
            className="text-white hover:bg-white/10"
            data-testid="history-btn"
          >
            <History className="h-5 w-5" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(true)}
            className="text-white hover:bg-white/10"
            data-testid="settings-btn"
          >
            <Settings className="h-5 w-5" />
          </Button>

          <button 
            onClick={() => setSoundOn(!soundOn)}
            className="p-2 rounded-lg bg-black/50 hover:bg-black/70 transition-colors"
          >
            {soundOn ? (
              <Volume2 className="h-5 w-5 text-white" />
            ) : (
              <VolumeX className="h-5 w-5 text-white" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content - Full screen table */}
      <div className="flex-1 flex">
        {/* Game Area */}
        <div 
          className="flex-1 relative flex items-center justify-center overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #0d4025 0%, #0a3620 50%, #082b1a 100%)'
          }}
        >
          {!game ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-6"
            >
              <div className="space-y-2">
                <h2 className="text-4xl font-bold text-white" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                  Texas Hold'em
                </h2>
                <p className="text-white/70 max-w-md text-lg">
                  Learn poker with real-time probabilities and AI coaching
                </p>
              </div>
              <button
                onClick={createNewGame}
                disabled={loading}
                className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white font-bold text-xl rounded-xl shadow-lg transform hover:scale-105 transition-all"
                data-testid="create-game-btn"
              >
                <Play className="h-6 w-6 inline mr-2" />
                {loading ? "Creating..." : "Start Game"}
              </button>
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

          {/* Deal Button - Centered at bottom when needed */}
          {game && canDeal && (
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
              <button
                onClick={startHand}
                disabled={loading}
                className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white font-bold text-lg rounded-xl shadow-lg transform hover:scale-105 transition-all"
                data-testid="deal-btn"
              >
                <Play className="h-5 w-5 inline mr-2" />
                {loading ? "Dealing..." : "Deal Cards"}
              </button>
            </div>
          )}
        </div>

        {/* Right Panel - Probability Panel */}
        {settings.showProbabilities && (
          <motion.div
            initial={false}
            animate={{ width: panelCollapsed ? 0 : 320 }}
            className="relative bg-gray-900 border-l border-gray-700 flex flex-col overflow-hidden"
            data-testid="probability-panel"
          >
            <Button
              variant="ghost"
              size="icon"
              className="absolute -left-3 top-1/2 transform -translate-y-1/2 z-10 bg-gray-800 border border-gray-600 rounded-full h-6 w-6 hover:bg-gray-700"
              onClick={() => setPanelCollapsed(!panelCollapsed)}
              data-testid="toggle-panel-btn"
            >
              {panelCollapsed ? <ChevronLeft className="h-4 w-4 text-white" /> : <ChevronRight className="h-4 w-4 text-white" />}
            </Button>

            {!panelCollapsed && <ProbabilityPanel />}
          </motion.div>
        )}
      </div>

      {/* Action Bar - Fixed at bottom with spacing */}
      {game && !isHandOver && game.phase !== "waiting" && (
        <div className="pb-4">
          <ActionBar />
        </div>
      )}

      {/* Modals */}
      <SettingsModal open={showSettings} onOpenChange={setShowSettings} />
      <HandHistoryModal open={showHistory} onOpenChange={setShowHistory} />
      <StatsPanel open={showStats} onOpenChange={setShowStats} />
    </div>
  );
}
