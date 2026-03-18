import { motion } from "framer-motion";
import { SimulationState } from "@workspace/api-client-react";
import { Server, ShieldCheck, ShieldAlert, ShieldX } from "lucide-react";

export function ServerHealth({ state }: { state?: SimulationState }) {
  const totalBreachScore = state?.metrics?.totalBreachScore ?? 0;
  const health = Math.max(0, 100 - Math.min(100, totalBreachScore * 2.5));
  const status = state?.status ?? "idle";

  const getColor = () => {
    if (health > 60) return "#00ff66";
    if (health > 30) return "#ffe600";
    return "#ff003c";
  };

  const getIcon = () => {
    if (health > 60) return <ShieldCheck className="w-4 h-4" style={{ color: getColor() }} />;
    if (health > 30) return <ShieldAlert className="w-4 h-4" style={{ color: getColor() }} />;
    return <ShieldX className="w-4 h-4 animate-pulse" style={{ color: getColor() }} />;
  };

  const color = getColor();
  const isCompromised = health <= 0;

  return (
    <div className="flex flex-col justify-center px-4 py-2 border border-cyber-border bg-cyber-bg font-mono min-w-[200px]">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center space-x-1.5">
          <Server className="w-3 h-3 text-cyber-text-muted" />
          <span className="text-[9px] text-cyber-text-muted tracking-wider uppercase">PROD-SERVER-01</span>
        </div>
        <div className="flex items-center space-x-1">
          {getIcon()}
          <span className="text-[10px] font-bold" style={{ color }}>
            {isCompromised ? "COMPROMISED" : `${Math.round(health)}%`}
          </span>
        </div>
      </div>

      {/* HP Bar */}
      <div className="relative h-3 bg-cyber-bg border border-cyber-border overflow-hidden">
        {/* Segments */}
        <div className="absolute inset-0 flex">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="flex-1 border-r border-black/30" />
          ))}
        </div>

        <motion.div
          className="absolute inset-y-0 left-0"
          style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
          animate={{ width: `${health}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />

        {isCompromised && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center text-[8px] font-black tracking-widest"
            style={{ color: "#ff003c" }}
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            ██ SYSTEM BREACH ██
          </motion.div>
        )}
      </div>

      <div className="flex justify-between text-[8px] text-cyber-text-muted mt-0.5 tracking-wider">
        <span>INTEGRITY</span>
        <span>SHIELD: {status === "idle" ? "STANDBY" : health > 60 ? "ACTIVE" : health > 30 ? "WEAK" : "FAILING"}</span>
      </div>
    </div>
  );
}
