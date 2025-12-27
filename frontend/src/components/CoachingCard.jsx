import { useGame } from "@/App";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, X, Trophy, BookOpen, Target, Calculator, Lightbulb, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function CoachingCard() {
  const { coaching, setCoaching, game } = useGame();

  if (!coaching) return null;

  const won = coaching.won || game?.winner_id === game?.players?.find(p => p.is_human)?.id;
  
  // Parse the message into sections if it contains markdown-style headers
  const parseAnalysis = (message) => {
    if (!message) return [];
    
    const sections = [];
    const lines = message.split('\n');
    let currentSection = null;
    let currentContent = [];
    
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        // Save previous section
        if (currentSection) {
          sections.push({ title: currentSection, content: currentContent.join(' ').trim() });
        }
        currentSection = trimmed.replace(/\*\*/g, '');
        currentContent = [];
      } else if (trimmed) {
        currentContent.push(trimmed);
      }
    });
    
    // Save last section
    if (currentSection) {
      sections.push({ title: currentSection, content: currentContent.join(' ').trim() });
    }
    
    // If no sections found, return the whole message as one section
    if (sections.length === 0 && message.trim()) {
      return [{ title: "Analysis", content: message }];
    }
    
    return sections;
  };

  const getSectionIcon = (title) => {
    const lower = title.toLowerCase();
    if (lower.includes('strength')) return <Target className="h-4 w-4" />;
    if (lower.includes('decision')) return <TrendingUp className="h-4 w-4" />;
    if (lower.includes('opponent')) return <BookOpen className="h-4 w-4" />;
    if (lower.includes('math')) return <Calculator className="h-4 w-4" />;
    if (lower.includes('recommend')) return <Lightbulb className="h-4 w-4" />;
    return <Brain className="h-4 w-4" />;
  };

  const sections = parseAnalysis(coaching.message);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-20 w-full max-w-2xl px-4"
      data-testid="coaching-card"
    >
      <Card className={cn(
        "border shadow-2xl backdrop-blur-lg",
        won 
          ? "border-amber-500/50 bg-slate-900/95" 
          : "border-emerald-500/50 bg-slate-900/95"
      )}>
        <CardContent className="p-0">
          {/* Header */}
          <div className={cn(
            "flex items-center justify-between px-5 py-3 border-b",
            won ? "bg-amber-500/10 border-amber-500/20" : "bg-emerald-500/10 border-emerald-500/20"
          )}>
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center",
                won ? "bg-amber-500/20" : "bg-emerald-500/20"
              )}>
                {won ? (
                  <Trophy className="h-5 w-5 text-amber-400" />
                ) : (
                  <Brain className="h-5 w-5 text-emerald-400" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-white flex items-center gap-2">
                  AI Coach Analysis
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className={cn(
                    "px-2 py-0.5 rounded-full font-medium",
                    won ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"
                  )}>
                    {won ? "Hand Won" : "Learning Opportunity"}
                  </span>
                  {coaching.hand_strength && (
                    <span className="text-slate-400">
                      {coaching.hand_strength}
                    </span>
                  )}
                  {coaching.pot_size && (
                    <span className="text-slate-500">
                      • Pot: ${coaching.pot_size}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 hover:text-white hover:bg-white/10"
              onClick={() => setCoaching(null)}
              data-testid="close-coaching-btn"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Analysis Content */}
          <ScrollArea className="max-h-[300px]">
            <div className="p-5 space-y-4">
              {sections.map((section, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5",
                      index === sections.length - 1 
                        ? "bg-amber-500/20 text-amber-400" 
                        : "bg-slate-700/50 text-slate-400"
                    )}>
                      {getSectionIcon(section.title)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={cn(
                        "font-semibold text-sm mb-1",
                        index === sections.length - 1 ? "text-amber-400" : "text-slate-300"
                      )}>
                        {section.title}
                      </h4>
                      <p className="text-sm text-slate-400 leading-relaxed">
                        {section.content}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </motion.div>
  );
}
