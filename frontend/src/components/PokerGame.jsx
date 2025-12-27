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
import { Settings, History, BarChart3, ChevronLeft, ChevronRight, Play, Volume2, VolumeX, Home, Trophy, Spade, Zap, Users, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Clean Home/Welcome Page Component
function WelcomePage({ createNewGame, createTournament, loading, setShowSettings }) {
  return (
    <div className="min-h-screen w-full flex flex-col" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)' }}>
      {/* Header */}
      <header className="w-full px-8 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
            <Spade className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">PokerShash</span>
        </div>
        <button
          onClick={() => setShowSettings(true)}
          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
        >
          <Settings className="h-5 w-5 text-white/70" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-8">
        <div className="max-w-4xl w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">
              Master Poker
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                One Hand at a Time
              </span>
            </h1>
            <p className="text-lg text-slate-400 max-w-lg mx-auto">
              Learn Texas Hold'em with real-time probabilities and AI opponents. Perfect for beginners and pros alike.
            </p>
          </motion.div>

          {/* Game Mode Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid md:grid-cols-2 gap-6 mb-12"
          >
            {/* Cash Game Card */}
            <button
              onClick={createNewGame}
              disabled={loading}
              className="group relative p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-emerald-500/50 transition-all text-left"
              data-testid="create-game-btn"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
                  <Play className="h-7 w-7 text-white" />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Beginner Friendly
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Cash Game</h3>
              <p className="text-slate-400 text-sm mb-4">
                Practice with unlimited rebuys. No pressure, just learning.
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5" /> Instant rebuy
                </span>
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" /> Track stats
                </span>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </button>

            {/* Tournament Card */}
            <button
              onClick={createTournament}
              disabled={loading}
              className="group relative p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-amber-500/50 transition-all text-left"
              data-testid="create-tournament-btn"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                  <Trophy className="h-7 w-7 text-white" />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Competitive
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Sit & Go</h3>
              <p className="text-slate-400 text-sm mb-4">
                Tournament mode. Last player standing wins the prize pool.
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> 6 players
                </span>
                <span className="flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5" /> Prize pool
                </span>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-amber-500/0 via-amber-500/5 to-amber-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </button>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Real-time probabilities</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-500" />
              <span>Smart AI opponents</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Hand analysis</span>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-8 py-6 text-center text-slate-600 text-sm">
        Learn poker the smart way
      </footer>
    </div>
  );
}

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

  // Show welcome page if no game
  if (!game) {
    return (
      <>
        <WelcomePage 
          createNewGame={createNewGame} 
          createTournament={createTournament} 
          loading={loading}
          setShowSettings={setShowSettings}
        />
        <SettingsModal open={showSettings} onOpenChange={setShowSettings} />
      </>
    );
  }

  return (
    <div className="h-screen w-full overflow-hidden flex" data-testid="poker-game" style={{ background: '#1a5c3a' }}>
      {/* Main Game Area */}
      <div className="flex-1 flex flex-col relative">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-3">
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
          >
            <Spade className="h-4 w-4 text-white" />
            <span className="text-white font-semibold text-sm">PokerShash</span>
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
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              data-testid="stats-btn"
            >
              <BarChart3 className="h-5 w-5 text-white" />
            </button>
            <button
              onClick={() => setShowHistory(true)}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              data-testid="history-btn"
            >
              <History className="h-5 w-5 text-white" />
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              data-testid="settings-btn"
            >
              <Settings className="h-5 w-5 text-white" />
            </button>
            <button 
              onClick={() => setSoundOn(!soundOn)}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              {soundOn ? <Volume2 className="h-5 w-5 text-white" /> : <VolumeX className="h-5 w-5 text-white" />}
            </button>
          </div>
        </div>

        {/* Game Table Area - Centered */}
        <div className="flex-1 flex items-center justify-center px-4">
          <PokerTable />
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
