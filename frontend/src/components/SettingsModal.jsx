import { useGame } from "@/App";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Settings, Users, DollarSign, Brain, Eye, Volume2 } from "lucide-react";

export default function SettingsModal({ open, onOpenChange }) {
  const { settings, setSettings } = useGame();

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="settings-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Game Settings
          </DialogTitle>
          <DialogDescription>
            Configure your poker learning experience
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Table Size */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Users className="h-4 w-4 text-muted-foreground" />
              Table Size
            </Label>
            <Select
              value={settings.tableSize.toString()}
              onValueChange={(val) => updateSetting("tableSize", parseInt(val))}
            >
              <SelectTrigger data-testid="table-size-select">
                <SelectValue placeholder="Select table size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="4">4 Players</SelectItem>
                <SelectItem value="6">6 Players</SelectItem>
                <SelectItem value="8">8 Players</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Starting Chips */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              Starting Chips
            </Label>
            <Select
              value={settings.startingChips.toString()}
              onValueChange={(val) => updateSetting("startingChips", parseInt(val))}
            >
              <SelectTrigger data-testid="starting-chips-select">
                <SelectValue placeholder="Select starting chips" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="500">$500</SelectItem>
                <SelectItem value="1000">$1,000</SelectItem>
                <SelectItem value="2000">$2,000</SelectItem>
                <SelectItem value="5000">$5,000</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Blinds */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              Blinds
            </Label>
            <Select
              value={`${settings.smallBlind}/${settings.bigBlind}`}
              onValueChange={(val) => {
                const [sb, bb] = val.split("/").map(Number);
                updateSetting("smallBlind", sb);
                updateSetting("bigBlind", bb);
              }}
            >
              <SelectTrigger data-testid="blinds-select">
                <SelectValue placeholder="Select blinds" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5/10">$5/$10</SelectItem>
                <SelectItem value="10/20">$10/$20</SelectItem>
                <SelectItem value="25/50">$25/$50</SelectItem>
                <SelectItem value="50/100">$50/$100</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Sound & Learning Features */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Sound & Features</h4>

            {/* Sound Effects */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="sound" className="text-sm">
                  Sound Effects
                </Label>
              </div>
              <Switch
                id="sound"
                checked={settings.soundEnabled}
                onCheckedChange={(checked) => updateSetting("soundEnabled", checked)}
                data-testid="sound-switch"
              />
            </div>

            {/* Probability Panel */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="probabilities" className="text-sm">
                  Show Probability Panel
                </Label>
              </div>
              <Switch
                id="probabilities"
                checked={settings.showProbabilities}
                onCheckedChange={(checked) => updateSetting("showProbabilities", checked)}
                data-testid="probabilities-switch"
              />
            </div>

            {/* AI Coaching */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="coaching" className="text-sm">
                  AI Coaching Insights
                </Label>
              </div>
              <Switch
                id="coaching"
                checked={settings.showCoaching}
                onCheckedChange={(checked) => updateSetting("showCoaching", checked)}
                data-testid="coaching-switch"
              />
            </div>
          </div>

          <Separator />

          {/* AI Difficulty */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">AI Difficulty</Label>
            <Select
              value={settings.aiDifficulty}
              onValueChange={(val) => updateSetting("aiDifficulty", val)}
            >
              <SelectTrigger data-testid="difficulty-select">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="learner">Learner - AI folds easily</SelectItem>
                <SelectItem value="casual">Casual Player - Balanced play</SelectItem>
                <SelectItem value="pro">Pro Poker - Competitive AI</SelectItem>
                <SelectItem value="royal">Royal Poker - Expert level</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {settings.aiDifficulty === "learner" && "Perfect for learning basics. AI will fold more often."}
              {settings.aiDifficulty === "casual" && "Balanced gameplay for casual practice."}
              {settings.aiDifficulty === "pro" && "Competitive AI that rarely folds without reason."}
              {settings.aiDifficulty === "royal" && "Expert opponents. They won't back down easily!"}
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Settings apply to new games. Start a new game to use updated settings.
        </p>
      </DialogContent>
    </Dialog>
  );
}
