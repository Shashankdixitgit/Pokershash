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
import { Settings, History, BarChart3, ChevronLeft, ChevronRight, Play, Volume2, VolumeX, Home, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function PokerGame() {
  const { game, createNewGame, createTournament, startHand, loading, settings, coaching, tournamentInfo } = useGame();
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const humanPlayer = game?.players?.find(p => p.is_human);
  const isHandOver = game?.phase === "showdown" || game?.phase === "finished";
  const canDeal = !game || isHandOver || game?.phase === "waiting";
  const showActionBar = game && !isHandOver && game.phase !== "waiting";

  // Check if human is eliminated in tournament
  const isEliminated = tournamentInfo && humanPlayer && humanPlayer.chips <= 0;

  return (
    <div className="h-screen w-full overflow-hidden flex" data-testid="poker-game" style={{ background: '#1a5c3a' }}>
      {/* Main Game Area */}
      <div className="flex-1 flex flex-col relative">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-3">
          <button 
            onClick={() => window.location.reload()}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <Home className="h-5 w-5 text-white" />
          </button>
          
          {/* Tournament Info Banner */}
          {tournamentInfo && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4 px-4 py-2 bg-black/30 rounded-full"
            >
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-yellow-400" />
                <span className="text-white font-semibold">Sit & Go</span>
              </div>
              <div className="h-4 w-px bg-white/30" />
              <div className="text-white/80 text-sm">
                Level <span className="text-yellow-400 font-bold">{tournamentInfo.blindLevel}</span>
              </div>
              <div className="h-4 w-px bg-white/30" />
              <div className="text-white/80 text-sm">
                <span className="text-green-400 font-bold">{tournamentInfo.playersRemaining}</span>/{tournamentInfo.players} left
              </div>
              <div className="h-4 w-px bg-white/30" />
              <div className="text-white/80 text-sm">
                Prize: <span className="text-yellow-400 font-bold">${tournamentInfo.prizePool}</span>
              </div>
            </motion.div>
          )}
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowStats(true)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              data-testid="stats-btn"
            >
              <BarChart3 className="h-5 w-5 text-white" />
            </button>
            <button
              onClick={() => setShowHistory(true)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              data-testid="history-btn"
            >
              <History className="h-5 w-5 text-white" />
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              data-testid="settings-btn"
            >
              <Settings className="h-5 w-5 text-white" />
            </button>
            <button 
              onClick={() => setSoundOn(!soundOn)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              {soundOn ? <Volume2 className="h-5 w-5 text-white" /> : <VolumeX className="h-5 w-5 text-white" />}
            </button>
          </div>
        </div>

        {/* Game Table Area - Centered */}
        <div className="flex-1 flex items-center justify-center px-4">
          {!game ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-8"
            >
              <h2 className="text-4xl font-bold text-white drop-shadow-lg">Texas Hold'em</h2>
              <p className="text-white/80 max-w-md text-lg">Learn poker with real-time probabilities</p>
              
              {/* Game Mode Selection */}
              <div className="flex flex-col gap-4 items-center">
                <button
                  onClick={createNewGame}
                  disabled={loading}
                  className="w-64 px-8 py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xl rounded-full shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-2"
                  data-testid="create-game-btn"
                >
                  <Play className="h-6 w-6" />
                  {loading ? "Creating..." : "Cash Game"}
                </button>
                
                <button
                  onClick={createTournament}
                  disabled={loading}
                  className="w-64 px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-xl rounded-full shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-2"
                  data-testid="create-tournament-btn"
                >
                  <Trophy className="h-6 w-6" />
                  {loading ? "Creating..." : "Sit & Go"}
                </button>
              </div>
              
              <p className="text-white/60 text-sm max-w-sm">
                Cash Game: Practice with unlimited rebuys<br/>
                Sit & Go: Tournament mode - last player wins!
              </p>
            </motion.div>
          ) : (
            <PokerTable />
          )}
        </div>

        {/* Action Bar */}
        {showActionBar && !isEliminated && <ActionBar />}

        {/* Deal Button */}
        {game && canDeal && !isEliminated && (
          <div className="pb-8 flex justify-center">
            <button
              onClick={startHand}
              disabled={loading}
              className="px-10 py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xl rounded-full shadow-lg transform hover:scale-105 transition-all"
              data-testid="deal-btn"
            >
              {loading ? "Dealing..." : "Deal Cards"}
            </button>
          </div>
        )}

        {/* Eliminated message for tournament */}
        {isEliminated && (
          <div className="pb-8 flex flex-col items-center gap-4">
            <div className="text-white text-xl">You've been eliminated!</div>
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-full shadow-lg"
            >
              New Game
            </button>
          </div>
        )}

        {/* Coaching Card */}
        <AnimatePresence>
          {coaching && isHandOver && settings.showCoaching && <CoachingCard />}
        </AnimatePresence>
      </div>

      {/* Right Panel - Probability Panel */}
      {settings.showProbabilities && (
        <motion.div
          initial={false}
          animate={{ width: panelCollapsed ? 48 : 300 }}
          className="relative bg-[#1a1a2e] flex flex-col h-full"
          data-testid="probability-panel"
        >
          <button
            className="absolute -left-4 top-1/2 transform -translate-y-1/2 z-10 w-8 h-8 bg-[#1a1a2e] border border-gray-600 rounded-full flex items-center justify-center hover:bg-gray-700"
            onClick={() => setPanelCollapsed(!panelCollapsed)}
            data-testid="toggle-panel-btn"
          >
            {panelCollapsed ? <ChevronLeft className="h-4 w-4 text-white" /> : <ChevronRight className="h-4 w-4 text-white" />}
          </button>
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
