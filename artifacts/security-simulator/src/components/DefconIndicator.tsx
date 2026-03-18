import { motion } from "framer-motion";
import { SimulationState } from "@workspace/api-client-react";

const LEVELS = [
  { level: 5, label: "DEFCON 5", color: "#00ff66", bg: "rgba(0,255,102,0.1)", desc: "NORMAL" },
  { level: 4, label: "DEFCON 4", color: "#00f0ff", bg: "rgba(0,240,255,0.1)", desc: "ELEVATED" },
  { level: 3, label: "DEFCON 3", color: "#ffe600", bg: "rgba(255,230,0,0.1)", desc: "GUARDED" },
  { level: 2, label: "DEFCON 2", color: "#ff8800", bg: "rgba(255,136,0,0.1)", desc: "HIGH" },
  { level: 1, label: "DEFCON 1", color: "#ff003c", bg: "rgba(255,0,60,0.15)", desc: "CRITICAL" },
];

function getDefcon(breachRate: number, status: string): number {
  if (status === "idle") return 5;
  if (breachRate < 10) return 5;
  if (breachRate < 30) return 4;
  if (breachRate < 50) return 3;
  if (breachRate < 70) return 2;
  return 1;
}

export function DefconIndicator({ state }: { state?: SimulationState }) {
  const breachRate = state?.metrics?.breachRate ?? 0;
  const status = state?.status ?? "idle";
  const defconNum = getDefcon(breachRate, status);
  const current = LEVELS.find((l) => l.level === defconNum) ?? LEVELS[0];
  const isActive = status === "running";
  const isCritical = defconNum === 1;

  return (
    <motion.div
      className="flex flex-col items-center justify-center px-4 py-2 border font-mono select-none min-w-[120px]"
      style={{
        borderColor: current.color,
        backgroundColor: current.bg,
        boxShadow: isCritical ? `0 0 20px ${current.color}55` : `0 0 8px ${current.color}22`,
      }}
      animate={isCritical && isActive ? { boxShadow: [`0 0 10px ${current.color}55`, `0 0 30px ${current.color}99`, `0 0 10px ${current.color}55`] } : {}}
      transition={{ duration: 0.8, repeat: Infinity }}
    >
      <div className="text-[8px] tracking-[0.3em] mb-0.5" style={{ color: current.color }}>
        THREAT LEVEL
      </div>
      <motion.div
        className="text-lg font-black tracking-widest"
        style={{ color: current.color, textShadow: `0 0 10px ${current.color}` }}
        animate={isCritical && isActive ? { scale: [1, 1.05, 1] } : {}}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        {current.label}
      </motion.div>
      <div className="text-[9px] tracking-[0.2em] mt-0.5" style={{ color: current.color + "99" }}>
        {current.desc}
      </div>

      {/* Level dots */}
      <div className="flex space-x-1 mt-1.5">
        {LEVELS.slice().reverse().map((l) => (
          <motion.div
            key={l.level}
            className="w-2 h-2 rounded-full border"
            style={{
              backgroundColor: l.level >= defconNum ? l.color : "transparent",
              borderColor: l.level >= defconNum ? l.color : "#1a2235",
            }}
            animate={l.level === defconNum && isCritical && isActive ? { opacity: [1, 0.3, 1] } : {}}
            transition={{ duration: 0.4, repeat: Infinity }}
          />
        ))}
      </div>
    </motion.div>
  );
}
