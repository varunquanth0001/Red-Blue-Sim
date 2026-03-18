import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SimulationState } from "@workspace/api-client-react";

interface BreachAlertProps {
  state?: SimulationState;
}

export function BreachAlert({ state }: BreachAlertProps) {
  const [isBreaching, setIsBreaching] = useState(false);
  const [breachType, setBreachType] = useState("");
  const prevRoundCount = useRef(0);

  useEffect(() => {
    const results = state?.roundResults ?? [];
    const newCount = results.length;

    if (newCount > prevRoundCount.current) {
      const latest = results[newCount - 1];
      if (latest && latest.attackSuccess && !latest.mitigated) {
        setBreachType(latest.attackType);
        setIsBreaching(true);
        const t = setTimeout(() => setIsBreaching(false), 2800);
        prevRoundCount.current = newCount;
        return () => clearTimeout(t);
      }
      prevRoundCount.current = newCount;
    }
  }, [state?.roundResults]);

  const glitchChars = "!@#$%^&*<>[]{}|/\\?";
  const randomGlitch = () =>
    Array.from({ length: 12 }, () => glitchChars[Math.floor(Math.random() * glitchChars.length)]).join("");

  return (
    <AnimatePresence>
      {isBreaching && (
        <motion.div
          key="breach"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.1 }}
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
        >
          {/* Red flashing overlay */}
          <motion.div
            className="absolute inset-0 bg-red-900/30"
            animate={{ opacity: [0, 0.6, 0.1, 0.7, 0.1, 0.5, 0] }}
            transition={{ duration: 2.8, times: [0, 0.1, 0.2, 0.3, 0.5, 0.7, 1] }}
          />

          {/* Scanline flash */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: "repeating-linear-gradient(0deg, rgba(255,0,60,0.04) 0px, rgba(255,0,60,0.04) 1px, transparent 1px, transparent 4px)",
            }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2.8 }}
          />

          {/* Alert box */}
          <motion.div
            className="relative text-center font-mono select-none"
            animate={{
              x: [0, -6, 6, -4, 4, -2, 0],
              y: [0, 2, -3, 1, -1, 0],
            }}
            transition={{ duration: 0.4, repeat: 5, repeatType: "mirror" }}
          >
            <motion.div
              className="text-[10px] text-red-400 tracking-[0.4em] mb-2 uppercase"
              animate={{ opacity: [1, 0, 1, 0, 1] }}
              transition={{ duration: 0.5, repeat: 4 }}
            >
              ⚠ SECURITY BREACH DETECTED ⚠
            </motion.div>

            <motion.div
              className="text-6xl font-black text-red-500 tracking-tight"
              style={{
                textShadow: "0 0 30px rgba(255,0,60,0.9), 0 0 60px rgba(255,0,60,0.5), 4px 4px 0 #7f0020",
              }}
              animate={{ scale: [1, 1.04, 0.97, 1.02, 1] }}
              transition={{ duration: 0.3, repeat: 7 }}
            >
              BREACH
            </motion.div>

            <motion.div
              className="text-red-300 text-lg mt-2 tracking-widest font-bold"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 0.2, repeat: 10 }}
            >
              {breachType.toUpperCase()}
            </motion.div>

            <motion.div
              className="text-red-600 text-xs mt-3 tracking-[0.3em]"
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.4, repeat: 5, delay: 0.5 }}
            >
              {randomGlitch()}
            </motion.div>

            <div className="mt-4 text-[10px] text-red-400/70 tracking-[0.3em]">
              INITIATING INCIDENT RESPONSE PROTOCOL...
            </div>
          </motion.div>

          {/* Corner brackets */}
          {[
            "top-8 left-8 border-t-2 border-l-2",
            "top-8 right-8 border-t-2 border-r-2",
            "bottom-8 left-8 border-b-2 border-l-2",
            "bottom-8 right-8 border-b-2 border-r-2",
          ].map((cls, i) => (
            <motion.div
              key={i}
              className={`absolute w-12 h-12 border-red-500 ${cls}`}
              animate={{ opacity: [1, 0.3, 1], scale: [1, 1.05, 1] }}
              transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
