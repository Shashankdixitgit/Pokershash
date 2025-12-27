import { useGame } from "@/App";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, X, ThumbsUp, ThumbsDown, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CoachingCard() {
  const { coaching, setCoaching, game } = useGame();

  if (!coaching) return null;

  const isGood = coaching.decision_quality === "good";
  const humanPlayer = game?.players?.find(p => p.is_human);
  const won = game?.winner_id === humanPlayer?.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-20 w-full max-w-md px-4"
      data-testid="coaching-card"
    >
      <Card className={cn(
        "border-2 shadow-xl",
        won ? "border-[hsl(43,96%,56%)]/50 bg-card" : "border-primary/50 bg-card"
      )}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className={cn(
              "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
              won ? "bg-[hsl(43,96%,56%)]/20" : "bg-primary/20"
            )}>
              {won ? (
                <ThumbsUp className="h-5 w-5 text-[hsl(43,96%,56%)]" />
              ) : (
                <Lightbulb className="h-5 w-5 text-primary" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Brain className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-primary">AI Coach</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">
                {coaching.message}
              </p>
            </div>

            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 h-8 w-8"
              onClick={() => setCoaching(null)}
              data-testid="close-coaching-btn"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Result badge */}
          <div className="mt-3 flex items-center gap-2">
            <div className={cn(
              "px-2 py-0.5 rounded-full text-xs font-medium",
              won ? "bg-[hsl(43,96%,56%)]/20 text-[hsl(43,96%,56%)]" : "bg-secondary text-muted-foreground"
            )}>
              {won ? "Hand Won" : "Learning Opportunity"}
            </div>
            {game?.winner_hand && (
              <div className="px-2 py-0.5 rounded-full bg-secondary text-xs text-muted-foreground">
                {game.winner_hand}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
