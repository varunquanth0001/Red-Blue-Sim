import { useState } from "react";
import { Play, Square, RotateCcw, SkipForward, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SimulationState } from "@workspace/api-client-react";

interface RunControlsProps {
  state?: SimulationState;
  isAutoRun: boolean;
  setIsAutoRun: (val: boolean) => void;
  onStart: (seed: number) => void;
  onStop: () => void;
  onReset: () => void;
  onNextRound: () => void;
  isPending: boolean;
}

export function RunControls({ 
  state, 
  isAutoRun, 
  setIsAutoRun, 
  onStart, 
  onStop, 
  onReset, 
  onNextRound,
  isPending 
}: RunControlsProps) {
  const [seedInput, setSeedInput] = useState<string>(state?.seed?.toString() || "42");

  const isRunning = state?.status === "running";
  const isCompleted = state?.status === "completed";

  return (
    <div className="flex flex-col md:flex-row items-center justify-between p-4 panel-border mb-6">
      <div className="flex items-center space-x-6 mb-4 md:mb-0">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-widest uppercase flex items-center">
            <Activity className="mr-2 text-cyber-blue" />
            SecSim<span className="text-cyber-blue font-light">OS</span>
          </h1>
          <div className="text-xs text-cyber-text-muted font-mono mt-1">
            RUN_ID: {state?.runId || "WAITING_INITIALIZATION"}
          </div>
        </div>

        <div className="h-10 w-px bg-cyber-border hidden md:block"></div>

        <div className="flex items-center space-x-2 font-mono text-sm">
          <label className="text-cyber-text-muted uppercase">Seed:</label>
          <input
            type="number"
            className="bg-cyber-bg border border-cyber-border px-2 py-1 w-24 text-cyber-text focus:outline-none focus:border-cyber-blue transition-colors"
            value={seedInput}
            onChange={(e) => setSeedInput(e.target.value)}
            disabled={isRunning || isPending}
          />
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 mr-4 bg-cyber-bg px-3 py-1.5 rounded-sm border border-cyber-border">
          <span className="text-xs font-mono uppercase text-cyber-text-muted">Auto-Run</span>
          <Switch 
            checked={isAutoRun} 
            onCheckedChange={setIsAutoRun} 
            disabled={!isRunning || isCompleted}
          />
        </div>

        {!isRunning && !isCompleted ? (
          <Button 
            variant="cyber" 
            onClick={() => onStart(parseInt(seedInput) || 42)}
            disabled={isPending}
          >
            <Play className="w-4 h-4 mr-2" /> Start Run
          </Button>
        ) : (
          <Button 
            variant="cyber-red" 
            onClick={onStop}
            disabled={isPending || isCompleted}
          >
            <Square className="w-4 h-4 mr-2" /> Stop
          </Button>
        )}

        <Button 
          variant="outline" 
          onClick={onNextRound}
          disabled={!isRunning || isAutoRun || isPending || isCompleted}
          className="font-mono text-cyber-blue border-cyber-blue/30 hover:bg-cyber-blue/10 hover:text-cyber-blue"
        >
          <SkipForward className="w-4 h-4 mr-2" /> Step
        </Button>

        <Button 
          variant="ghost" 
          onClick={onReset}
          disabled={isPending}
          className="text-cyber-text-muted hover:text-white"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
