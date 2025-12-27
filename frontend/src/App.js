import { useState, useEffect, createContext, useContext, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import PokerGame from "@/components/PokerGame";
import SettingsModal from "@/components/SettingsModal";
import HandHistoryModal from "@/components/HandHistoryModal";
import StatsPanel from "@/components/StatsPanel";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Game Context
export const GameContext = createContext(null);

export const useGame = () => useContext(GameContext);

// Sound effects utility
const sounds = {
  deal: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
  chip: 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3',
  win: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
  fold: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
};

export const playSound = (type, volume = 0.3) => {
  try {
    const audio = new Audio(sounds[type] || sounds.chip);
    audio.volume = volume;
    audio.play().catch(() => { /* ignore audio errors */ });
  } catch (e) { /* ignore audio errors */ }
};

// API Helper
export const api = {
  createGame: (settings) => axios.post(`${API}/game/create`, { settings }),
  startHand: (gameId) => axios.post(`${API}/game/${gameId}/start`),
  getGame: (gameId) => axios.get(`${API}/game/${gameId}`),
  playerAction: (gameId, action, amount = 0) => 
    axios.post(`${API}/game/action`, { game_id: gameId, action, amount }),
  aiStep: (gameId) => axios.post(`${API}/game/${gameId}/ai-step`),
  getCoaching: (gameId) => axios.post(`${API}/game/${gameId}/coaching`),
  getStats: (userId) => axios.get(`${API}/stats/${userId}`),
  getHistory: (userId) => axios.get(`${API}/history/${userId}`),
  updateStats: (userId, won, potSize, handStrength) =>
    axios.post(`${API}/stats/${userId}/update?won=${won}&pot_size=${potSize}${handStrength ? `&hand_strength=${handStrength}` : ''}`),
  // Tournament APIs
  createTournament: (settings) => axios.post(`${API}/tournament/create`, settings),
  getTournament: (tournamentId) => axios.get(`${API}/tournament/${tournamentId}`),
};

function GameProvider({ children }) {
  const [gameId, setGameId] = useState(null);
  const [game, setGame] = useState(null);
  const [probabilities, setProbabilities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    tableSize: 6,
    startingChips: 1000,
    smallBlind: 10,
    bigBlind: 20,
    showProbabilities: true,
    showCoaching: true,
    aiDifficulty: "casual",
    soundEnabled: true,
    gameMode: "cash", // "cash" or "tournament"
  });
  const [coaching, setCoaching] = useState(null);
  const [userId] = useState(() => localStorage.getItem('poker_user_id') || (() => {
    const id = crypto.randomUUID();
    localStorage.setItem('poker_user_id', id);
    return id;
  })());
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [tournamentInfo, setTournamentInfo] = useState(null);

  const playSoundIfEnabled = useCallback((type, volume = 0.3) => {
    if (settings.soundEnabled) {
      playSound(type, volume);
    }
  }, [settings.soundEnabled]);

  // Load stats - defined early so it can be used in callbacks
  const loadStats = useCallback(async () => {
    try {
      const res = await api.getStats(userId);
      setStats(res.data);
    } catch (e) {
      console.log("Stats not loaded");
    }
  }, [userId]);

  const loadHistory = useCallback(async () => {
    try {
      const res = await api.getHistory(userId);
      setHistory(res.data.history || []);
    } catch (e) {
      console.log("History not loaded");
    }
  }, [userId]);

  const createNewGame = useCallback(async () => {
    setLoading(true);
    setTournamentInfo(null);
    try {
      const res = await api.createGame({
        table_size: settings.tableSize,
        starting_chips: settings.startingChips,
        small_blind: settings.smallBlind,
        big_blind: settings.bigBlind,
        show_probabilities: settings.showProbabilities,
        show_coaching: settings.showCoaching,
        ai_difficulty: settings.aiDifficulty,
      });
      const newGameId = res.data.game_id;
      setGameId(newGameId);
      
      // Auto-fetch game state
      const gameRes = await api.getGame(newGameId);
      setGame(gameRes.data.game);
      setProbabilities(gameRes.data.probabilities);
      // Game created silently - no toast
    } catch (e) {
      console.error(e);
      toast.error("Failed to create game");
    }
    setLoading(false);
  }, [settings]);

  // Create tournament (Sit & Go)
  const createTournament = useCallback(async () => {
    setLoading(true);
    try {
      // For tournament, use tournament settings
      const tournamentSettings = {
        table_size: settings.tableSize,
        starting_chips: settings.startingChips,
        small_blind: settings.smallBlind,
        big_blind: settings.bigBlind,
        show_probabilities: settings.showProbabilities,
        show_coaching: settings.showCoaching,
        ai_difficulty: settings.aiDifficulty,
      };

      const res = await api.createGame(tournamentSettings);
      const newGameId = res.data.game_id;
      setGameId(newGameId);
      
      // Set tournament info
      setTournamentInfo({
        type: "Sit & Go",
        players: settings.tableSize,
        startingChips: settings.startingChips,
        blindLevel: 1,
        blindsIncrease: 10, // hands until blinds increase
        handsPlayed: 0,
        playersRemaining: settings.tableSize,
        prizePool: settings.tableSize * 100, // Buy-in simulation
      });
      
      const gameRes = await api.getGame(newGameId);
      setGame(gameRes.data.game);
      setProbabilities(gameRes.data.probabilities);
      // Tournament started silently - no toast
    } catch (e) {
      console.error(e);
      toast.error("Failed to create tournament");
    }
    setLoading(false);
  }, [settings]);

  // Process AI turns one at a time with delay
  const processAITurnsStepByStep = useCallback(async (gId) => {
    const processNextStep = async () => {
      try {
        const res = await api.aiStep(gId);
        setGame(res.data.game);
        if (res.data.probabilities) {
          setProbabilities(res.data.probabilities);
        }
        
        // If action was taken, wait and process next
        if (res.data.action_taken && !res.data.is_human_turn) {
          // Play sound for AI action
          if (res.data.action_taken.action === 'fold') {
            playSoundIfEnabled('fold', 0.2);
          } else if (res.data.action_taken.action === 'raise') {
            playSoundIfEnabled('chip', 0.3);
          } else if (res.data.action_taken.action === 'call') {
            playSoundIfEnabled('chip', 0.2);
          }
          
          // Wait before next AI action (creates turn-by-turn effect)
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // Process next step if not human's turn and game not over
          if (!res.data.is_human_turn && res.data.game.phase !== 'showdown' && res.data.game.phase !== 'finished') {
            await processNextStep();
          }
        }
        
        return res.data;
      } catch (e) {
        console.error("AI step error:", e);
        return null;
      }
    };
    
    return await processNextStep();
  }, [playSoundIfEnabled]);

  // Handle end of hand (showdown or finished)
  const handleHandEnd = useCallback(async (gameState, gId) => {
    const humanPlayer = gameState.players.find(p => p.is_human);
    const won = gameState.winner_id === humanPlayer?.id;
    
    if (won) {
      playSoundIfEnabled('win', 0.4);
    }
    
    // Update stats
    await api.updateStats(userId, won, gameState.pot, gameState.winner_hand);
    loadStats();
    
    // Check tournament end conditions
    if (tournamentInfo) {
      const playersWithChips = gameState.players.filter(p => p.chips > 0);
      if (playersWithChips.length === 1) {
        if (playersWithChips[0].is_human) {
          toast.success("🏆 You won the tournament!", { duration: 5000 });
        } else {
          toast.error("Tournament over - Better luck next time!", { duration: 5000 });
        }
      } else if (!humanPlayer || humanPlayer.chips <= 0) {
        const place = gameState.players.filter(p => p.chips > 0).length + 1;
        toast.info(`You finished in ${place}${place === 2 ? 'nd' : place === 3 ? 'rd' : 'th'} place!`, { duration: 5000 });
      }
    }
    
    // Get coaching insight
    if (settings.showCoaching && gId) {
      try {
        const coachRes = await api.getCoaching(gId);
        if (coachRes.data.insight) {
          setCoaching(coachRes.data.insight);
        }
      } catch (e) {
        console.log("Coaching not available");
      }
    }
  }, [settings.showCoaching, userId, playSoundIfEnabled, tournamentInfo, loadStats]);

  const startHand = useCallback(async () => {
    if (!gameId) return;
    setLoading(true);
    setCoaching(null);
    try {
      const res = await api.startHand(gameId);
      setGame(res.data.game);
      setProbabilities(res.data.probabilities);
      playSoundIfEnabled('deal');
      
      // Update tournament info
      if (tournamentInfo) {
        const newHandsPlayed = tournamentInfo.handsPlayed + 1;
        const newBlindLevel = Math.floor(newHandsPlayed / tournamentInfo.blindsIncrease) + 1;
        const playersRemaining = res.data.game.players.filter(p => p.chips > 0).length;
        
        setTournamentInfo(prev => ({
          ...prev,
          handsPlayed: newHandsPlayed,
          blindLevel: newBlindLevel,
          playersRemaining,
        }));
        
        // Check for blind increase
        if (newBlindLevel > tournamentInfo.blindLevel) {
          toast.info(`Blinds increased! Level ${newBlindLevel}`);
        }
      }
      
      // Process AI turns step by step
      const finalState = await processAITurnsStepByStep(gameId);
      
      // Check if hand ended during AI turns
      if (finalState && (finalState.game.phase === "showdown" || finalState.game.phase === "finished")) {
        await handleHandEnd(finalState.game, gameId);
      }
      
    } catch (e) {
      console.error(e);
      toast.error(e.response?.data?.detail || "Failed to start hand");
    }
    setLoading(false);
  }, [gameId, playSoundIfEnabled, tournamentInfo, processAITurnsStepByStep, handleHandEnd]);

  const performAction = useCallback(async (action, amount = 0) => {
    if (!gameId) return;
    setLoading(true);
    try {
      const res = await api.playerAction(gameId, action, amount);
      setGame(res.data.game);
      setProbabilities(res.data.probabilities);
      
      // Check if hand is over
      if (res.data.game.phase === "showdown" || res.data.game.phase === "finished") {
        await handleHandEnd(res.data.game, gameId);
      } else {
        // Process AI turns step by step after player action
        const finalState = await processAITurnsStepByStep(gameId);
        
        // Check if hand ended after AI turns
        if (finalState && (finalState.game.phase === "showdown" || finalState.game.phase === "finished")) {
          await handleHandEnd(finalState.game, gameId);
        }
      }
    } catch (e) {
      console.error(e);
      toast.error(e.response?.data?.detail || "Action failed");
    }
    setLoading(false);
  }, [gameId, processAITurnsStepByStep, handleHandEnd]);

  useEffect(() => {
    // Load initial data
    const loadInitialData = async () => {
      await loadStats();
      await loadHistory();
    };
    loadInitialData();
  }, []);

  const value = {
    gameId,
    game,
    probabilities,
    loading,
    settings,
    setSettings,
    coaching,
    setCoaching,
    stats,
    history,
    createNewGame,
    createTournament,
    startHand,
    performAction,
    loadStats,
    loadHistory,
    playSoundIfEnabled,
    tournamentInfo,
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}

function App() {
  return (
    <div className="App min-h-screen bg-background">
      <BrowserRouter>
        <GameProvider>
          <Routes>
            <Route path="/" element={<PokerGame />} />
          </Routes>
          <Toaster position="top-center" richColors />
        </GameProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
