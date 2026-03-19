import { useState } from "react";
import { Play, Square, RotateCcw, SkipForward, Activity, Volume2, VolumeX, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SimulationState } from "@workspace/api-client-react";
import { useAuth } from "@/context/auth-context";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

interface RunControlsProps {
  state?: SimulationState;
  isAutoRun: boolean;
  setIsAutoRun: (val: boolean) => void;
  onStart: (seed: number) => void;
  onStop: () => void;
  onReset: () => void;
  onNextRound: () => void;
  isPending: boolean;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
}

export function RunControls({ 
  state, isAutoRun, setIsAutoRun, onStart, onStop, onReset, onNextRound,
  isPending, soundEnabled, setSoundEnabled
}: RunControlsProps) {
  const [seedInput, setSeedInput] = useState<string>(state?.seed?.toString() || "42");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();

  const isRunning = state?.status === "running";
  const isCompleted = state?.status === "completed";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex flex-wrap items-center justify-between px-4 py-3 panel-border mb-2 gap-3">
      {/* Left: Logo + identity */}
      <div className="flex items-center space-x-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-widest uppercase flex items-center">
            <Activity className="mr-2 text-cyber-blue w-5 h-5" />
            SecSim<span className="text-cyber-blue font-light">OS</span>
          </h1>
          <div className="text-[9px] text-cyber-text-muted font-mono">
            {state?.runId ? `RUN: ${state.runId}` : "AWAITING INITIALIZATION"}
          </div>
        </div>

        <div className="h-8 w-px bg-cyber-border hidden md:block" />

        <div className="flex items-center space-x-2 font-mono text-sm">
          <label className="text-cyber-text-muted text-xs uppercase">Seed:</label>
          <input
            type="number"
            className="bg-cyber-bg border border-cyber-border px-2 py-1 w-20 text-cyber-text focus:outline-none focus:border-cyber-blue transition-colors text-sm"
            value={seedInput}
            onChange={(e) => setSeedInput(e.target.value)}
            disabled={isRunning || isPending}
          />
        </div>
      </div>

      {/* Right: Controls + user */}
      <div className="flex items-center space-x-2 flex-wrap gap-y-2">
        {/* Sound toggle */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2 border border-cyber-border hover:border-cyber-blue transition-colors text-cyber-text-muted hover:text-cyber-blue"
          title={soundEnabled ? "Mute" : "Sound on"}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Auto-run */}
        <div className="flex items-center space-x-2 bg-cyber-bg px-3 py-1.5 border border-cyber-border">
          <span className="text-[10px] font-mono uppercase text-cyber-text-muted">Auto</span>
          <Switch checked={isAutoRun} onCheckedChange={setIsAutoRun} disabled={!isRunning || isCompleted} />
        </div>

        {/* Start / Stop */}
        {!isRunning && !isCompleted ? (
          <Button variant="cyber" onClick={() => onStart(parseInt(seedInput) || 42)} disabled={isPending}>
            <Play className="w-4 h-4 mr-1" /> Start
          </Button>
        ) : (
          <Button variant="cyber-red" onClick={onStop} disabled={isPending || isCompleted}>
            <Square className="w-4 h-4 mr-1" /> Stop
          </Button>
        )}

        <Button
          variant="outline" onClick={onNextRound}
          disabled={!isRunning || isAutoRun || isPending || isCompleted}
          className="font-mono text-cyber-blue border-cyber-blue/30 hover:bg-cyber-blue/10"
        >
          <SkipForward className="w-4 h-4 mr-1" /> Step
        </Button>

        <Button variant="ghost" onClick={onReset} disabled={isPending} className="text-cyber-text-muted hover:text-white">
          <RotateCcw className="w-4 h-4" />
        </Button>

        {/* Divider */}
        <div className="h-8 w-px bg-cyber-border" />

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-2 px-3 py-1.5 border border-cyber-border hover:border-cyber-green transition-colors font-mono text-xs"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse" />
            <span className="text-cyber-green font-bold tracking-wider">{user?.username}</span>
            <span className="text-cyber-text-muted text-[9px]">CLR:{user?.clearanceLevel}</span>
            <ChevronDown className="w-3 h-3 text-cyber-text-muted" />
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-1 w-48 border border-cyber-border bg-cyber-panel z-50 shadow-xl"
              >
                <div className="p-3 border-b border-cyber-border">
                  <div className="font-mono text-[10px] text-cyber-text-muted">OPERATOR</div>
                  <div className="font-mono text-sm text-cyber-green font-bold">{user?.username}</div>
                  {user?.email && <div className="font-mono text-[9px] text-cyber-text-muted">{user.email}</div>}
                  <div className="font-mono text-[9px] text-cyber-text-muted mt-1">
                    SESSION: {user?.loginTime ? new Date(user.loginTime).toLocaleTimeString() : "—"}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2 px-3 py-2.5 font-mono text-xs text-cyber-red hover:bg-cyber-red/10 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>TERMINATE SESSION</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
