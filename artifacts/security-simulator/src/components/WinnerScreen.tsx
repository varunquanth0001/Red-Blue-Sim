import { motion, AnimatePresence } from "framer-motion";
import { SimulationState } from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { Trophy, ShieldCheck, Skull } from "lucide-react";

interface Particle {
  id: number; x: number; y: number; vx: number; vy: number; color: string; size: number;
}

function Particles({ color }: { color: string }) {
  const particles: Particle[] = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    vx: (Math.random() - 0.5) * 80,
    vy: -(Math.random() * 60 + 20),
    color,
    size: Math.random() * 4 + 2,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{ width: p.size, height: p.size, backgroundColor: p.color, left: `${p.x}%`, top: `${p.y}%` }}
          animate={{
            x: [0, p.vx * 5],
            y: [0, p.vy * 5],
            opacity: [1, 0],
            scale: [1, 0.2],
          }}
          transition={{ duration: 2 + Math.random() * 1, ease: "easeOut", delay: Math.random() * 0.5 }}
        />
      ))}
    </div>
  );
}

export function WinnerScreen({ state, onDismiss }: { state?: SimulationState; onDismiss: () => void }) {
  const [show, setShow] = useState(false);
  const [prevStatus, setPrevStatus] = useState("");

  useEffect(() => {
    if (state?.status === "completed" && prevStatus !== "completed") {
      setShow(true);
    }
    if (state?.status && state.status !== prevStatus) {
      setPrevStatus(state.status);
    }
  }, [state?.status]);

  if (!show || state?.status !== "completed") return null;

  const m = state.metrics;
  const blueScore = m?.blueTeamScore ?? 0;
  const redScore = m?.redTeamScore ?? 0;
  const blueWins = blueScore >= redScore;
  const draw = blueScore === redScore;

  const color = blueWins ? "#00f0ff" : "#ff003c";
  const glow = `0 0 40px ${color}88, 0 0 80px ${color}44`;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => { setShow(false); onDismiss(); }}
        >
          <Particles color={color} />
          <Particles color={blueWins ? "#00ff66" : "#ff8800"} />

          {/* Backdrop */}
          <div className="absolute inset-0" style={{ backgroundColor: blueWins ? "rgba(0,0,20,0.88)" : "rgba(20,0,0,0.88)" }} />

          <motion.div
            className="relative z-10 text-center font-mono p-8 border max-w-lg w-full mx-4"
            style={{ borderColor: color, boxShadow: glow, backgroundColor: `${color}08` }}
            initial={{ scale: 0.5, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0.4, duration: 0.8 }}
          >
            {/* Icon */}
            <motion.div
              className="flex justify-center mb-4"
              animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              {draw ? (
                <Trophy className="w-16 h-16" style={{ color }} />
              ) : blueWins ? (
                <ShieldCheck className="w-16 h-16 text-cyber-blue" />
              ) : (
                <Skull className="w-16 h-16 text-cyber-red" />
              )}
            </motion.div>

            {/* Title */}
            <motion.div
              className="text-5xl font-black mb-2 tracking-tight"
              style={{ color, textShadow: glow }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {draw ? "DRAW!" : blueWins ? "BLUE WINS" : "RED WINS"}
            </motion.div>

            <motion.div
              className="text-sm tracking-[0.3em] mb-6"
              style={{ color: `${color}99` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {draw ? "BALANCED ENGAGEMENT" : blueWins ? "DEFENSE PREVAILED" : "INTRUSION SUCCESSFUL"}
            </motion.div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 gap-4 mb-6 text-left"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              {[
                { label: "Red Team Score", value: redScore, color: "#ff003c" },
                { label: "Blue Team Score", value: blueScore, color: "#00f0ff" },
                { label: "Detection Rate", value: `${m?.detectionRate ?? 0}%`, color: "#00ff66" },
                { label: "Breach Rate", value: `${m?.breachRate ?? 0}%`, color: "#ff003c" },
                { label: "Mitigations", value: m?.mitigatedAttacks ?? 0, color: "#00ff66" },
                { label: "Total Breaches", value: m?.successfulAttacks ?? 0, color: "#ff8800" },
              ].map((stat) => (
                <div key={stat.label} className="border border-cyber-border bg-cyber-bg p-2">
                  <div className="text-[9px] text-cyber-text-muted uppercase mb-0.5">{stat.label}</div>
                  <div className="text-lg font-bold" style={{ color: stat.color }}>{stat.value}</div>
                </div>
              ))}
            </motion.div>

            <motion.div
              className="text-[10px] text-cyber-text-muted"
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              CLICK ANYWHERE TO DISMISS
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
