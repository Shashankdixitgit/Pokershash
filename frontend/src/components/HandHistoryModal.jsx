import { useState, useEffect } from "react";
import { useGame } from "@/App";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { History, Trophy, XCircle, Calendar, Users, Lightbulb, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function HandHistoryModal({ open, onOpenChange }) {
  const { history, loadHistory, game, gameId } = useGame();
  const [playerAnalysis, setPlayerAnalysis] = useState([]);
  const [replay, setReplay] = useState(null);
  const [activeTab, setActiveTab] = useState("log");

  useEffect(() => {
    if (open) {
      loadHistory();
      if (gameId) {
        loadPlayerAnalysis();
      }
    }
  }, [open, loadHistory, gameId]);

  const loadPlayerAnalysis = async () => {
    if (!gameId) return;
    try {
      const res = await axios.get(`${BACKEND_URL}/api/game/${gameId}/player-analysis`);
      setPlayerAnalysis(res.data.analysis || []);
    } catch (e) {
      console.log("Analysis not available");
    }
  };

  const loadReplay = async () => {
    if (!gameId) return;
    try {
      const res = await axios.get(`${BACKEND_URL}/api/game/${gameId}/replay`);
      setReplay(res.data.replay);
    } catch (e) {
      console.log("Replay not available");
    }
  };

  const recentActions = game?.game_log || [];

  // Personality type colors
  const getPersonalityColor = (type) => {
    const colors = {
      "TAG": "text-red-400",
      "LAG": "text-orange-400",
      "Rock": "text-blue-400",
      "Calling Station": "text-green-400",
      "Balanced": "text-purple-400"
    };
    return colors[type] || "text-gray-400";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh]" data-testid="history-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Hand Analysis
          </DialogTitle>
          <DialogDescription>
            Review hands, analyze opponents, and learn from your play
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="log" className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Game Log
            </TabsTrigger>
            <TabsTrigger value="opponents" className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              Opponents
            </TabsTrigger>
            <TabsTrigger value="replay" className="flex items-center gap-1" onClick={loadReplay}>
              <PlayCircle className="h-4 w-4" />
              Replay
            </TabsTrigger>
          </TabsList>

          {/* Game Log Tab */}
          <TabsContent value="log">
            <ScrollArea className="h-[400px] pr-4">
              {recentActions.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    Current Hand
                  </h4>
                  <div className="space-y-2">
                    {recentActions.map((action, index) => (
                      <div
                        key={index}
                        className={cn(
                          "px-3 py-2 rounded-lg text-sm",
                          action.includes("wins") ? "bg-yellow-500/20 text-yellow-300" :
                          action.includes("raises") ? "bg-red-500/20 text-red-300" :
                          action.includes("folds") ? "bg-gray-500/20 text-gray-400" :
                          action.includes("calls") ? "bg-green-500/20 text-green-300" :
                          "bg-secondary/50"
                        )}
                      >
                        {action}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {history.length > 0 ? (
                <div className="space-y-4">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-muted-foreground" />
                    Past Hands
                  </h4>
                  {history.map((hand, index) => (
                    <div
                      key={hand.id || index}
                      className={cn(
                        "p-4 rounded-lg border",
                        hand.result === "won" 
                          ? "bg-yellow-500/10 border-yellow-500/30" 
                          : "bg-card border-border"
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {hand.result === "won" ? (
                            <Trophy className="h-4 w-4 text-yellow-400" />
                          ) : (
                            <XCircle className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span className="font-medium text-sm">Hand #{hand.hand_number}</span>
                        </div>
                        <span className={cn(
                          "text-sm font-mono",
                          hand.result === "won" ? "text-yellow-400" : "text-muted-foreground"
                        )}>
                          {hand.result === "won" ? `+$${hand.pot_size}` : `-$${hand.pot_size}`}
                        </span>
                      </div>
                      {hand.hand_strength && (
                        <div className="text-xs text-muted-foreground">Hand: {hand.hand_strength}</div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <History className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No hand history yet</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          {/* Opponents Analysis Tab */}
          <TabsContent value="opponents">
            <ScrollArea className="h-[400px] pr-4">
              {playerAnalysis.length > 0 ? (
                <div className="space-y-4">
                  {playerAnalysis.map((player, index) => (
                    <div key={index} className="p-4 rounded-lg bg-secondary/30 border border-border">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{player.name}</span>
                          <span className={cn("text-sm font-medium", getPersonalityColor(player.personality_type))}>
                            ({player.personality_type})
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3">{player.description}</p>
                      
                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <div className="bg-background/50 rounded p-2 text-center">
                          <div className="text-xs text-muted-foreground">Aggression</div>
                          <div className={cn(
                            "font-bold",
                            player.stats.aggression > 60 ? "text-red-400" : 
                            player.stats.aggression > 40 ? "text-yellow-400" : "text-blue-400"
                          )}>
                            {player.stats.aggression}%
                          </div>
                        </div>
                        <div className="bg-background/50 rounded p-2 text-center">
                          <div className="text-xs text-muted-foreground">Tightness</div>
                          <div className={cn(
                            "font-bold",
                            player.stats.tightness > 60 ? "text-blue-400" : 
                            player.stats.tightness > 40 ? "text-yellow-400" : "text-red-400"
                          )}>
                            {player.stats.tightness}%
                          </div>
                        </div>
                      </div>
                      
                      {/* Tell Hint */}
                      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mb-3">
                        <div className="flex items-start gap-2">
                          <Lightbulb className="h-4 w-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-yellow-200">{player.tell_hint}</p>
                        </div>
                      </div>
                      
                      {/* Tips */}
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-muted-foreground">Tips:</div>
                        {player.tendencies.map((tip, i) => (
                          <div key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                            <span className="text-primary">•</span>
                            {tip}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Start a game to analyze opponents</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          {/* Hand Replay Tab */}
          <TabsContent value="replay">
            <ScrollArea className="h-[400px] pr-4">
              {replay ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                    <h4 className="font-medium mb-2">Hand #{replay.hand_number}</h4>
                    
                    {/* Community Cards */}
                    {replay.community_cards.length > 0 && (
                      <div className="mb-3">
                        <div className="text-xs text-muted-foreground mb-1">Board:</div>
                        <div className="flex gap-1">
                          {replay.community_cards.map((card, i) => (
                            <div key={i} className={cn(
                              "px-2 py-1 bg-white text-black rounded font-mono text-sm",
                              (card.suit === 'hearts' || card.suit === 'diamonds') && "text-red-600"
                            )}>
                              {card.rank}{card.suit[0].toUpperCase()}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Players */}
                    <div className="mb-3">
                      <div className="text-xs text-muted-foreground mb-1">Players:</div>
                      <div className="space-y-1">
                        {replay.players.map((player, i) => (
                          <div key={i} className={cn(
                            "flex items-center justify-between text-sm p-2 rounded",
                            player.is_winner && "bg-yellow-500/20"
                          )}>
                            <div className="flex items-center gap-2">
                              <span className={player.is_winner ? "text-yellow-400 font-bold" : ""}>
                                {player.name}
                              </span>
                              {player.personality !== "human" && (
                                <span className="text-xs text-muted-foreground">({player.personality})</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {player.cards.length > 0 && (
                                <div className="flex gap-0.5">
                                  {player.cards.map((card, j) => (
                                    <span key={j} className={cn(
                                      "text-xs font-mono",
                                      (card.suit === 'hearts' || card.suit === 'diamonds') && "text-red-400"
                                    )}>
                                      {card.rank}{card.suit[0]}
                                    </span>
                                  ))}
                                </div>
                              )}
                              <span className="text-muted-foreground">${player.final_chips}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Result */}
                    <div className="p-3 bg-background/50 rounded">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Winner: </span>
                        <span className="text-yellow-400 font-bold">
                          {replay.players.find(p => p.is_winner)?.name}
                        </span>
                        <span className="text-muted-foreground"> with </span>
                        <span className="text-primary font-medium">{replay.winner_hand}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Pot: </span>
                        <span className="font-mono">${replay.pot}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Log */}
                  <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                    <h4 className="font-medium mb-2">Actions</h4>
                    <div className="space-y-1">
                      {replay.actions.map((action, i) => (
                        <div key={i} className={cn(
                          "text-sm py-1 px-2 rounded",
                          action.includes("***") && "bg-primary/20 text-primary font-medium"
                        )}>
                          {action}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <PlayCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Complete a hand to see the replay</p>
                  <button 
                    onClick={loadReplay}
                    className="mt-2 text-sm text-primary hover:underline"
                  >
                    Load Replay
                  </button>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
