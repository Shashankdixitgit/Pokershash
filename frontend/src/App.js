import { useState, useEffect, createContext, useContext, useCallback, useRef } from "react";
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
    audio.play().catch(() => {});
  } catch (e) {}
};

// API Helper
export const api = {
  createGame: (settings) => axios.post(`${API}/game/create`, { settings }),
  startHand: (gameId) => axios.post(`${API}/game/${gameId}/start`),
  getGame: (gameId) => axios.get(`${API}/game/${gameId}`),
  playerAction: (gameId, action, amount = 0) => 
    axios.post(`${API}/game/action`, { game_id: gameId, action, amount }),
  getCoaching: (gameId) => axios.post(`${API}/game/${gameId}/coaching`),
  getStats: (userId) => axios.get(`${API}/stats/${userId}`),
  getHistory: (userId) => axios.get(`${API}/history/${userId}`),
  updateStats: (userId, won, potSize, handStrength) =>
    axios.post(`${API}/stats/${userId}/update?won=${won}&pot_size=${potSize}${handStrength ? `&hand_strength=${handStrength}` : ''}`),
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
    aiDifficulty: "adaptive",
    soundEnabled: true,
  });
  const [coaching, setCoaching] = useState(null);
  const [userId] = useState(() => localStorage.getItem('poker_user_id') || (() => {
    const id = crypto.randomUUID();
    localStorage.setItem('poker_user_id', id);
    return id;
  })());
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);

  const playSoundIfEnabled = useCallback((type, volume = 0.3) => {
    if (settings.soundEnabled) {
      playSound(type, volume);
    }
  }, [settings.soundEnabled]);

  const createNewGame = useCallback(async () => {
    setLoading(true);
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
      toast.success("Game created! Click 'Deal' to start.");
    } catch (e) {
      console.error(e);
      toast.error("Failed to create game");
    }
    setLoading(false);
  }, [settings]);

  const startHand = useCallback(async () => {
    if (!gameId) return;
    setLoading(true);
    setCoaching(null);
    try {
      const res = await api.startHand(gameId);
      setGame(res.data.game);
      setProbabilities(res.data.probabilities);
      playSoundIfEnabled('deal');
      toast.success("Cards dealt!");
    } catch (e) {
      console.error(e);
      toast.error(e.response?.data?.detail || "Failed to start hand");
    }
    setLoading(false);
  }, [gameId, playSoundIfEnabled]);

  const performAction = useCallback(async (action, amount = 0) => {
    if (!gameId) return;
    setLoading(true);
    try {
      const res = await api.playerAction(gameId, action, amount);
      setGame(res.data.game);
      setProbabilities(res.data.probabilities);
      
      // Check if hand is over
      if (res.data.game.phase === "showdown" || res.data.game.phase === "finished") {
        const humanPlayer = res.data.game.players.find(p => p.is_human);
        const won = res.data.game.winner_id === humanPlayer?.id;
        
        if (won) {
          playSoundIfEnabled('win', 0.4);
        }
        
        // Update stats
        await api.updateStats(userId, won, res.data.game.pot, res.data.game.winner_hand);
        loadStats();
        
        // Get coaching insight
        if (settings.showCoaching) {
          try {
            const coachRes = await api.getCoaching(gameId);
            if (coachRes.data.insight) {
              setCoaching(coachRes.data.insight);
            }
          } catch (e) {
            console.log("Coaching not available");
          }
        }
      }
    } catch (e) {
      console.error(e);
      toast.error(e.response?.data?.detail || "Action failed");
    }
    setLoading(false);
  }, [gameId, settings.showCoaching, userId, playSoundIfEnabled]);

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

  useEffect(() => {
    loadStats();
    loadHistory();
  }, [loadStats, loadHistory]);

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
    startHand,
    performAction,
    loadStats,
    loadHistory,
    playSoundIfEnabled,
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
