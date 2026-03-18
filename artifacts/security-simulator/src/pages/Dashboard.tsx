import { useSimulationController } from "@/hooks/use-simulation-controller";
import { RunControls } from "@/components/RunControls";
import { AgentPanel } from "@/components/AgentPanel";
import { StateMachine } from "@/components/StateMachine";
import { InteractionLog } from "@/components/InteractionLog";
import { MetricsDashboard } from "@/components/MetricsDashboard";
import { MatrixRain } from "@/components/MatrixRain";
import { BreachAlert } from "@/components/BreachAlert";
import { PacketVisualizer } from "@/components/PacketVisualizer";
import { ShieldAlert } from "lucide-react";

export default function Dashboard() {
  const { 
    state, 
    isLoading, 
    isError, 
    isAutoRun, 
    setIsAutoRun,
    start, 
    stop, 
    reset, 
    nextRound,
    isPending
  } = useSimulationController();

  if (isError) {
    return (
      <div className="min-h-screen bg-cyber-bg text-cyber-red flex flex-col items-center justify-center font-mono">
        <ShieldAlert className="w-16 h-16 mb-4 animate-pulse" />
        <h1 className="text-2xl font-bold mb-2">SYSTEM FAILURE</h1>
        <p>Unable to establish connection to simulation core.</p>
        <p className="text-sm opacity-50 mt-4">Check backend API status.</p>
      </div>
    );
  }

  const isRunning = state?.status === "running";

  return (
    <div className="min-h-screen bg-cyber-bg relative p-4 md:p-6 text-cyber-text">
      {/* Matrix rain background */}
      <MatrixRain />

      {/* CRT scanlines overlay */}
      <div className="scanlines fixed inset-0 pointer-events-none z-10" />

      {/* Packet animation layer */}
      <PacketVisualizer state={state} />

      {/* BREACH full-screen alert */}
      <BreachAlert state={state} />

      {/* Vignette edges */}
      <div
        className="fixed inset-0 pointer-events-none z-10"
        style={{
          background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.7) 100%)",
        }}
      />

      {/* Subtle grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-10 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,255,102,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,102,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="max-w-[1600px] mx-auto relative z-20 flex flex-col h-full gap-4">
        
        {/* Top Controls */}
        <RunControls 
          state={state}
          isAutoRun={isAutoRun}
          setIsAutoRun={setIsAutoRun}
          onStart={start}
          onStop={stop}
          onReset={reset}
          onNextRound={nextRound}
          isPending={isPending}
        />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          
          <div className="min-h-[300px]">
            <AgentPanel state={state} />
          </div>

          <div className="min-h-[300px]">
            <StateMachine state={state} />
          </div>

          <div>
            <InteractionLog state={state} />
          </div>

          <div>
            <MetricsDashboard state={state} />
          </div>

        </div>

        {/* Footer */}
        <div className="mt-4 text-center font-mono text-[10px] text-cyber-text-muted flex justify-between px-4 border-t border-cyber-border pt-4">
          <span className={isRunning ? "text-cyber-green animate-pulse" : ""}>
            STATUS: {state?.status?.toUpperCase() || "OFFLINE"}
          </span>
          <span>SEC-SIM-OS // BUILD 0.1.0 // AUTHORIZED PERSONNEL ONLY</span>
          <span className="flex items-center">
            UPLINK: <div className="ml-2 w-2 h-2 rounded-full bg-cyber-green animate-pulse shadow-[0_0_5px_#00ff66]" />
          </span>
        </div>
      </div>
    </div>
  );
}
