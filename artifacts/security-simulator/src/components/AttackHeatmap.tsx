import { SimulationState } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

const ATTACK_TYPES = [
  "SQL Injection", "XSS Attack", "DDoS Flood", "Phishing Campaign",
  "Ransomware Deployment", "Man-in-the-Middle", "Zero-Day Exploit",
  "Brute Force", "DNS Spoofing", "Supply Chain Attack",
];

export function AttackHeatmap({ state }: { state?: SimulationState }) {
  const results = state?.roundResults ?? [];

  const stats = ATTACK_TYPES.map((type) => {
    const rounds = results.filter((r) => r.attackType === type);
    const total = rounds.length;
    const breached = rounds.filter((r) => r.attackSuccess && !r.mitigated).length;
    const detected = rounds.filter((r) => r.detected).length;
    const mitigated = rounds.filter((r) => r.mitigated).length;
    return { type, total, breached, detected, mitigated };
  }).filter((s) => s.total > 0);

  const getHeatColor = (breached: number, total: number) => {
    if (total === 0) return "transparent";
    const rate = breached / total;
    if (rate === 0) return "rgba(0,255,102,0.5)";
    if (rate < 0.4) return "rgba(255,230,0,0.5)";
    if (rate < 0.7) return "rgba(255,136,0,0.6)";
    return "rgba(255,0,60,0.7)";
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="py-3">
        <CardTitle className="text-sm">Attack Heatmap</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-3 overflow-auto">
        {stats.length === 0 ? (
          <div className="flex items-center justify-center h-full text-cyber-text-muted text-xs font-mono">
            No attacks recorded yet...
          </div>
        ) : (
          <div className="space-y-1.5">
            {/* Legend */}
            <div className="flex items-center space-x-3 mb-3 text-[9px] font-mono text-cyber-text-muted">
              <span className="flex items-center space-x-1"><span className="w-2 h-2 inline-block" style={{ background: "rgba(0,255,102,0.5)" }} /> <span>Blocked</span></span>
              <span className="flex items-center space-x-1"><span className="w-2 h-2 inline-block" style={{ background: "rgba(255,230,0,0.5)" }} /> <span>Partial</span></span>
              <span className="flex items-center space-x-1"><span className="w-2 h-2 inline-block" style={{ background: "rgba(255,0,60,0.7)" }} /> <span>Breach</span></span>
            </div>

            {stats.map((s, i) => (
              <motion.div
                key={s.type}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="grid grid-cols-[1fr,auto] items-center gap-2"
              >
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[9px] font-mono text-cyber-text truncate">{s.type}</span>
                    <span className="text-[8px] font-mono text-cyber-text-muted ml-2 shrink-0">
                      {s.breached}/{s.total}
                    </span>
                  </div>
                  <div className="relative h-4 bg-cyber-bg border border-cyber-border overflow-hidden">
                    {/* detected bar */}
                    {s.detected > 0 && (
                      <motion.div
                        className="absolute inset-y-0 left-0"
                        style={{ backgroundColor: "rgba(0,240,255,0.25)", width: `${(s.detected / s.total) * 100}%` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${(s.detected / s.total) * 100}%` }}
                        transition={{ duration: 0.5, delay: i * 0.05 }}
                      />
                    )}
                    {/* breach bar */}
                    {s.breached > 0 && (
                      <motion.div
                        className="absolute inset-y-0 left-0"
                        style={{ backgroundColor: getHeatColor(s.breached, s.total), width: `${(s.breached / s.total) * 100}%` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${(s.breached / s.total) * 100}%` }}
                        transition={{ duration: 0.5, delay: i * 0.05 + 0.1 }}
                      />
                    )}
                  </div>
                </div>

                {/* Cell squares: one per occurrence */}
                <div className="flex gap-0.5">
                  {Array.from({ length: s.total }).map((_, j) => {
                    const r = results.filter((r) => r.attackType === s.type)[j];
                    const color = r?.attackSuccess && !r?.mitigated
                      ? "#ff003c"
                      : r?.detected
                      ? "#00ff66"
                      : "#ffe600";
                    return (
                      <motion.div
                        key={j}
                        className="w-3 h-3 border"
                        style={{ backgroundColor: `${color}55`, borderColor: color }}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: i * 0.05 + j * 0.03 }}
                        title={`R${r?.round}: ${r?.attackSuccess ? "Attack Succeeded" : "Blocked"}, ${r?.detected ? "Detected" : "Undetected"}`}
                      />
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
