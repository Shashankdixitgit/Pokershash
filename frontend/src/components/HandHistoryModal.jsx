import { useEffect } from "react";
import { useGame } from "@/App";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Trophy, XCircle, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HandHistoryModal({ open, onOpenChange }) {
  const { history, loadHistory, game } = useGame();

  useEffect(() => {
    if (open) {
      loadHistory();
    }
  }, [open, loadHistory]);

  // Also show current game log as recent history
  const recentActions = game?.game_log || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[80vh]" data-testid="history-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Hand History
          </DialogTitle>
          <DialogDescription>
            Review your recent hands and decisions
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[400px] pr-4">
          {/* Current Hand Log */}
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
                    className="px-3 py-2 rounded-lg bg-secondary/50 text-sm"
                  >
                    {action}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past Hands */}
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
                      ? "bg-[hsl(43,96%,56%)]/5 border-[hsl(43,96%,56%)]/20" 
                      : "bg-card border-border"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {hand.result === "won" ? (
                        <Trophy className="h-4 w-4 text-[hsl(43,96%,56%)]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="font-medium text-sm">
                        Hand #{hand.hand_number}
                      </span>
                    </div>
                    <span className={cn(
                      "text-sm font-mono",
                      hand.result === "won" ? "text-[hsl(43,96%,56%)]" : "text-muted-foreground"
                    )}>
                      {hand.result === "won" ? `+$${hand.pot_size}` : `-$${hand.pot_size}`}
                    </span>
                  </div>

                  {hand.hand_strength && (
                    <div className="text-xs text-muted-foreground mb-1">
                      Hand: {hand.hand_strength}
                    </div>
                  )}

                  {hand.coaching_insight && (
                    <div className="mt-2 p-2 rounded bg-secondary/50 text-xs text-muted-foreground">
                      💡 {hand.coaching_insight}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <History className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No hand history yet</p>
              <p className="text-xs">Play some hands to see your history here</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
