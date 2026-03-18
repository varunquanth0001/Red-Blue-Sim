import { motion, AnimatePresence } from "framer-motion";
import { SimulationState } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

const STATES = ["IDLE", "ATTACK", "DETECT", "MITIGATE", "EVALUATE", "COMPLETE"];

interface NodeProps {
  x: number; y: number; w: number; h: number;
  label: string; sublabel?: string;
  color: string; active?: boolean; pulse?: boolean;
}

function Node({ x, y, w, h, label, sublabel, color, active, pulse }: NodeProps) {
  return (
    <g>
      {active && pulse && (
        <motion.rect
          x={x - 4} y={y - 4} width={w + 8} height={h + 8}
          rx={3} fill="none" stroke={color} strokeWidth={1.5}
          animate={{ opacity: [0.8, 0, 0.8], scale: [1, 1.05, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          style={{ transformOrigin: `${x + w / 2}px ${y + h / 2}px` }}
        />
      )}
      <rect x={x} y={y} width={w} height={h} rx={2}
        fill={active ? `${color}18` : "#0a0c14"}
        stroke={active ? color : "#1a2235"}
        strokeWidth={active ? 1.5 : 1}
        style={active ? { filter: `drop-shadow(0 0 6px ${color}88)` } : {}}
      />
      <text x={x + w / 2} y={y + h / 2 - (sublabel ? 5 : 0)} textAnchor="middle" dominantBaseline="middle"
        fill={active ? color : "#64748b"} fontSize={9} fontFamily="monospace" fontWeight="bold" letterSpacing={1}>
        {label}
      </text>
      {sublabel && (
        <text x={x + w / 2} y={y + h / 2 + 9} textAnchor="middle" dominantBaseline="middle"
          fill={active ? `${color}aa` : "#374151"} fontSize={7} fontFamily="monospace" letterSpacing={0.5}>
          {sublabel}
        </text>
      )}
    </g>
  );
}

interface AnimLineProps {
  x1: number; y1: number; x2: number; y2: number;
  color: string; active: boolean; reverse?: boolean; dashed?: boolean;
}

function AnimLine({ x1, y1, x2, y2, color, active, reverse, dashed }: AnimLineProps) {
  const id = `grad-${x1}-${y1}-${x2}-${y2}`.replace(/\./g, '');
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={active ? color : "#1a2235"}
        strokeWidth={active ? 1.5 : 0.5}
        strokeDasharray={dashed ? "4 3" : undefined}
        style={active ? { filter: `drop-shadow(0 0 3px ${color})` } : {}}
      />
      {active && (
        <motion.circle r={3} fill={color}
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
          animate={{ x: reverse ? [x2, x1] : [x1, x2], y: reverse ? [y2, y1] : [y1, y2] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "linear", repeatDelay: 0.3 }}
        />
      )}
    </g>
  );
}

export function NetworkTopology({ state }: { state?: SimulationState }) {
  const cs = state?.currentState ?? "IDLE";
  const status = state?.status ?? "idle";
  const isRunning = status === "running";

  const isAttacking = cs === "ATTACK" && isRunning;
  const isDetecting = cs === "DETECT" && isRunning;
  const isMitigating = cs === "MITIGATE" && isRunning;
  const isEvaluating = cs === "EVALUATE" && isRunning;

  const stateIdx = STATES.indexOf(cs);

  const getNodeColor = (s: string) => {
    if (s === cs) {
      if (s === "ATTACK") return "#ff003c";
      if (s === "DETECT" || s === "MITIGATE") return "#00f0ff";
      if (s === "EVALUATE") return "#ffe600";
      if (s === "COMPLETE") return "#00ff66";
    }
    return STATES.indexOf(s) < stateIdx ? "#1a2235" : "#1a2235";
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row justify-between items-center py-3">
        <CardTitle className="text-sm">Battle Map</CardTitle>
        <div className="font-mono text-xs text-cyber-green">
          ROUND: {state?.currentRound ?? 0} / {state?.metrics?.totalRounds ?? 10}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-3 flex flex-col">
        {/* Network SVG */}
        <div className="flex-1 min-h-0">
          <svg viewBox="0 0 400 160" className="w-full h-full" style={{ fontFamily: "monospace" }}>
            {/* Attacker */}
            <Node x={8} y={55} w={72} h={46} label="ATTACKER" sublabel="RedTeam" color="#ff003c" active={isAttacking} pulse={isAttacking} />
            {/* Firewall */}
            <Node x={112} y={55} w={72} h={46} label="FIREWALL" sublabel="Layer 3/4" color="#ffe600" active={isDetecting || isAttacking} pulse={false} />
            {/* Web Server */}
            <Node x={216} y={55} w={72} h={46} label="WEB SERVER" sublabel="Target" color="#ff003c" active={isAttacking || isMitigating} pulse={isAttacking} />
            {/* Database */}
            <Node x={320} y={55} w={72} h={46} label="DATABASE" sublabel="Sensitive" color="#ff8800" active={false} pulse={false} />

            {/* IDS/IPS under Firewall */}
            <Node x={112} y={120} w={72} h={34} label="IDS / IPS" sublabel="BlueTeam" color="#00f0ff" active={isDetecting || isMitigating} pulse={isDetecting} />

            {/* Attack lines: Attacker -> Firewall -> Server -> DB */}
            <AnimLine x1={80} y1={78} x2={112} y2={78} color="#ff003c" active={isAttacking} />
            <AnimLine x1={184} y1={78} x2={216} y2={78} color="#ff003c" active={isAttacking} />
            <AnimLine x1={288} y1={78} x2={320} y2={78} color="#ff8800" active={isAttacking} dashed />

            {/* Firewall -> IDS */}
            <AnimLine x1={148} y1={101} x2={148} y2={120} color="#00f0ff" active={isDetecting || isMitigating} />

            {/* IDS -> Server (mitigation) */}
            <AnimLine x1={184} y1={137} x2={252} y2={101} color="#00ff66" active={isMitigating} reverse />

            {/* Evaluation lines */}
            {isEvaluating && (
              <>
                <motion.line x1={80} y1={78} x2={320} y2={78} stroke="#ffe600" strokeWidth={1} strokeDasharray="5 3"
                  animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }} />
              </>
            )}

            {/* Labels */}
            <text x={200} y={14} textAnchor="middle" fill="#1a2235" fontSize={8} letterSpacing={2}>NETWORK PERIMETER</text>
            <line x1={10} y1={18} x2={390} y2={18} stroke="#1a2235" strokeWidth={0.5} />
          </svg>
        </div>

        {/* Compact State Machine */}
        <div className="mt-2 border-t border-cyber-border pt-2">
          <div className="flex items-center flex-wrap gap-1 justify-center">
            {STATES.map((s, i) => {
              const isActive = s === cs;
              const isPast = STATES.indexOf(cs) > i && isRunning;
              return (
                <div key={s} className="flex items-center">
                  <motion.div
                    className="px-2 py-0.5 border font-mono text-[9px] font-bold tracking-wider"
                    style={{
                      borderColor: isActive ? getNodeColor(s) : "#1a2235",
                      color: isActive ? getNodeColor(s) : isPast ? "#374151" : "#374151",
                      backgroundColor: isActive ? `${getNodeColor(s)}15` : "transparent",
                      boxShadow: isActive ? `0 0 8px ${getNodeColor(s)}55` : "none",
                    }}
                    animate={isActive ? { scale: [1, 1.04, 1] } : {}}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    {s}
                  </motion.div>
                  {i < STATES.length - 1 && <ArrowRight className="w-3 h-3 text-cyber-border mx-0.5" />}
                </div>
              );
            })}
          </div>

          {/* Last 2 transitions */}
          <div className="mt-2 space-y-1">
            {state?.stateTransitions?.slice(-2).map((t, i) => (
              <div key={i} className="text-[9px] font-mono flex justify-between text-cyber-text-muted border-l border-cyber-border/30 pl-2">
                <span>{t.from} → {t.to}</span>
                <span className="text-cyber-blue">R{t.round}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
