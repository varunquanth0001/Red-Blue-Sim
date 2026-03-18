import { useState } from "react";
import { useSimulationController } from "@/hooks/use-simulation-controller";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { RunControls } from "@/components/RunControls";
import { AgentPanel } from "@/components/AgentPanel";
import { NetworkTopology } from "@/components/NetworkTopology";
import { InteractionLog } from "@/components/InteractionLog";
import { MetricsDashboard } from "@/components/MetricsDashboard";
import { MatrixRain } from "@/components/MatrixRain";
import { BreachAlert } from "@/components/BreachAlert";
import { PacketVisualizer } from "@/components/PacketVisualizer";
import { DefconIndicator } from "@/components/DefconIndicator";
import { ServerHealth } from "@/components/ServerHealth";
import { WinnerScreen } from "@/components/WinnerScreen";
import { AttackHeatmap } from "@/components/AttackHeatmap";
import { ReplayControls } from "@/components/ReplayControls";
import { ShieldAlert } from "lucide-react";

export default function Dashboard() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedReplayRound, setSelectedReplayRound] = useState<number | null>(null);
  const [winnerDismissed, setWinnerDismissed] = useState(false);

  const { 
    state, isLoading, isError, isAutoRun, setIsAutoRun,
    start, stop, reset, nextRound, isPending
  } = useSimulationController();

  useSoundEffects(soundEnabled, state);

  const handleReset = () => {
    setSelectedReplayRound(null);
    setWinnerDismissed(false);
    reset();
  };

  const isRunning = state?.status === "running";
  const isCompleted = state?.status === "completed" || state?.status === "stopped";
  const hasData = (state?.roundResults?.length ?? 0) > 0;

  // Filter state for replay mode
  const displayState = selectedReplayRound !== null && state
    ? {
        ...state,
        messages: state.messages.filter((m) => m.round <= selectedReplayRound),
        stateTransitions: state.stateTransitions.filter((t) => t.round <= selectedReplayRound),
        roundResults: state.roundResults.filter((r) => r.round <= selectedReplayRound),
      }
    : state;

  if (isError) {
    return (
      <div className="min-h-screen bg-cyber-bg text-cyber-red flex flex-col items-center justify-center font-mono">
        <ShieldAlert className="w-16 h-16 mb-4 animate-pulse" />
        <h1 className="text-2xl font-bold mb-2">SYSTEM FAILURE</h1>
        <p>Unable to connect to simulation core.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cyber-bg relative p-3 text-cyber-text">
      {/* Background layers */}
      <MatrixRain />
      <div className="scanlines fixed inset-0 pointer-events-none z-10" />
      <div className="fixed inset-0 pointer-events-none z-10"
        style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.7) 100%)" }} />
      <div className="fixed inset-0 pointer-events-none z-10 opacity-[0.025]"
        style={{
          backgroundImage: "linear-gradient(rgba(0,255,102,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,102,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }} />

      {/* Overlays */}
      <PacketVisualizer state={state} />
      <BreachAlert state={state} />
      {!winnerDismissed && <WinnerScreen state={state} onDismiss={() => setWinnerDismissed(true)} />}

      <div className="max-w-[1800px] mx-auto relative z-20 flex flex-col gap-3">

        {/* Run Controls */}
        <RunControls
          state={state} isAutoRun={isAutoRun} setIsAutoRun={setIsAutoRun}
          onStart={start} onStop={stop} onReset={handleReset} onNextRound={nextRound}
          isPending={isPending} soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled}
        />

        {/* DEFCON + Server Health status bar */}
        <div className="flex items-stretch gap-3 flex-wrap">
          <DefconIndicator state={state} />
          <div className="flex-1 min-w-[220px]">
            <ServerHealth state={state} />
          </div>
          {/* Quick-stat bar */}
          <div className="flex items-center gap-4 px-4 py-2 border border-cyber-border bg-cyber-bg font-mono text-xs flex-1">
            {[
              { label: "ROUNDS", value: `${state?.metrics?.completedRounds ?? 0} / ${state?.metrics?.totalRounds ?? 10}`, color: "#00f0ff" },
              { label: "ATTACKS", value: state?.metrics?.totalAttacks ?? 0, color: "#ff003c" },
              { label: "DETECTED", value: state?.metrics?.detectedAttacks ?? 0, color: "#ffe600" },
              { label: "MITIGATED", value: state?.metrics?.mitigatedAttacks ?? 0, color: "#00ff66" },
              { label: "BREACH SCORE", value: state?.metrics?.totalBreachScore?.toFixed(0) ?? 0, color: "#ff8800" },
            ].map((s) => (
              <div key={s.label} className="flex flex-col items-center">
                <span className="text-[8px] text-cyber-text-muted tracking-wider">{s.label}</span>
                <span className="font-bold text-sm" style={{ color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main grid: 3 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="min-h-[320px]">
            <AgentPanel state={displayState} />
          </div>
          <div className="min-h-[320px]">
            <NetworkTopology state={displayState} />
          </div>
          <div className="min-h-[320px]">
            <InteractionLog state={displayState} />
          </div>
        </div>

        {/* Second row: Heatmap + Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 min-h-[280px]">
            <AttackHeatmap state={displayState} />
          </div>
          <div className="lg:col-span-3 min-h-[280px]">
            <MetricsDashboard state={displayState} />
          </div>
        </div>

        {/* Replay controls (when simulation is done and has data) */}
        {isCompleted && hasData && (
          <ReplayControls
            state={state}
            selectedRound={selectedReplayRound}
            onRoundSelect={setSelectedReplayRound}
          />
        )}

        {/* Footer */}
        <div className="text-center font-mono text-[9px] text-cyber-text-muted flex justify-between px-4 border-t border-cyber-border pt-3">
          <span className={isRunning ? "text-cyber-green animate-pulse" : ""}>
            STATUS: {state?.status?.toUpperCase() || "OFFLINE"}
            {selectedReplayRound !== null && ` [REPLAY R${selectedReplayRound}]`}
          </span>
          <span>SEC-SIM-OS // BUILD 0.1.0 // AUTHORIZED PERSONNEL ONLY</span>
          <span className="flex items-center">
            UPLINK: <div className="ml-1.5 w-2 h-2 rounded-full bg-cyber-green animate-pulse shadow-[0_0_5px_#00ff66]" />
          </span>
        </div>
      </div>
    </div>
  );
}
