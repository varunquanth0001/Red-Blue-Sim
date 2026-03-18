import { useState } from "react";
import { SimulationState } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Rewind, Play } from "lucide-react";

interface ReplayControlsProps {
  state?: SimulationState;
  onRoundSelect: (round: number | null) => void;
  selectedRound: number | null;
}

export function ReplayControls({ state, onRoundSelect, selectedRound }: ReplayControlsProps) {
  const results = state?.roundResults ?? [];
  if (results.length === 0) return null;

  const rounds = results.map((r) => r.round);
  const maxRound = Math.max(...rounds);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <Card className="border-cyber-yellow/40">
        <CardContent className="p-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2 shrink-0">
              <Rewind className="w-4 h-4 text-cyber-yellow" />
              <span className="text-xs font-mono text-cyber-yellow uppercase tracking-widest">Replay</span>
            </div>

            {/* Round markers */}
            <div className="flex-1 relative">
              <div className="flex items-center gap-1">
                {results.map((r) => {
                  const isSelected = selectedRound === r.round;
                  const color = r.attackSuccess && !r.mitigated
                    ? "#ff003c"
                    : r.detected
                    ? "#00ff66"
                    : "#ffe600";
                  return (
                    <motion.button
                      key={r.round}
                      onClick={() => onRoundSelect(isSelected ? null : r.round)}
                      className="flex flex-col items-center group"
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <div
                        className="w-5 h-5 border flex items-center justify-center text-[8px] font-mono font-bold transition-all"
                        style={{
                          borderColor: color,
                          backgroundColor: isSelected ? color : `${color}22`,
                          color: isSelected ? "#000" : color,
                          boxShadow: isSelected ? `0 0 8px ${color}` : "none",
                        }}
                      >
                        {r.round}
                      </div>
                      <div
                        className="text-[7px] font-mono mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ color }}
                      >
                        {r.attackSuccess && !r.mitigated ? "BREACH" : r.detected ? "STOP" : "MISS"}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Selected round info */}
            {selectedRound !== null && (() => {
              const r = results.find((r) => r.round === selectedRound);
              if (!r) return null;
              return (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="shrink-0 font-mono text-[9px] border border-cyber-border bg-cyber-bg px-3 py-1.5 min-w-[160px]"
                >
                  <div className="text-cyber-text-muted mb-1">ROUND {r.round} — {r.attackType}</div>
                  <div className="space-y-0.5">
                    <div style={{ color: r.attackSuccess ? "#ff003c" : "#00ff66" }}>
                      Attack: {r.attackSuccess ? "✓ SUCCESS" : "✗ BLOCKED"}
                    </div>
                    <div style={{ color: r.detected ? "#00f0ff" : "#ff8800" }}>
                      Detect: {r.detected ? `✓ ${r.detectionLatencyMs}ms` : "✗ MISSED"}
                    </div>
                    <div style={{ color: r.mitigated ? "#00ff66" : "#ff003c" }}>
                      Mitigate: {r.mitigated ? "✓ PATCHED" : "✗ FAILED"}
                    </div>
                    <div className="text-cyber-text-muted">
                      Breach: {r.breachScore} | Red: +{r.redTeamScore} Blue: +{r.blueTeamScore}
                    </div>
                  </div>
                </motion.div>
              );
            })()}

            {selectedRound !== null && (
              <button
                onClick={() => onRoundSelect(null)}
                className="shrink-0 text-[9px] text-cyber-text-muted hover:text-white font-mono border border-cyber-border px-2 py-1 flex items-center space-x-1"
              >
                <Play className="w-3 h-3" />
                <span>LIVE</span>
              </button>
            )}
          </div>

          {/* Legend */}
          <div className="flex items-center space-x-3 mt-2 text-[8px] font-mono text-cyber-text-muted">
            <span>CLICK ROUND TO INSPECT</span>
            <span className="flex items-center space-x-1"><span className="w-2 h-2 inline-block border" style={{ borderColor: "#ff003c", background: "#ff003c22" }} /><span>BREACH</span></span>
            <span className="flex items-center space-x-1"><span className="w-2 h-2 inline-block border" style={{ borderColor: "#00ff66", background: "#00ff6622" }} /><span>STOPPED</span></span>
            <span className="flex items-center space-x-1"><span className="w-2 h-2 inline-block border" style={{ borderColor: "#ffe600", background: "#ffe60022" }} /><span>MISSED</span></span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
