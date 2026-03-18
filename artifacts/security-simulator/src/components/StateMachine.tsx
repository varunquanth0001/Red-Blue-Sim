import { SimulationState } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const STATES = ["IDLE", "ATTACK", "DETECT", "MITIGATE", "EVALUATE", "COMPLETE"];

export function StateMachine({ state }: { state?: SimulationState }) {
  const currentState = state?.currentState || "IDLE";
  
  const getNodeColor = (nodeState: string, isActive: boolean) => {
    if (!isActive) return "border-cyber-border bg-cyber-bg text-cyber-text-muted";
    
    switch (nodeState) {
      case "ATTACK": return "border-cyber-red bg-cyber-red/20 text-cyber-red shadow-[0_0_15px_rgba(255,0,60,0.4)]";
      case "DETECT": 
      case "MITIGATE": return "border-cyber-blue bg-cyber-blue/20 text-cyber-blue shadow-[0_0_15px_rgba(0,240,255,0.4)]";
      case "EVALUATE": return "border-cyber-yellow bg-cyber-yellow/20 text-cyber-yellow shadow-[0_0_15px_rgba(255,230,0,0.4)]";
      case "COMPLETE": return "border-cyber-green bg-cyber-green/20 text-cyber-green shadow-[0_0_15px_rgba(0,255,102,0.4)]";
      default: return "border-white/50 bg-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.3)]";
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row justify-between items-center">
        <CardTitle className="text-sm">Execution Cycle</CardTitle>
        <div className="font-mono text-xs text-cyber-green">
          ROUND: {state?.currentRound || 0} / 10
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4 flex flex-col justify-center">
        
        <div className="flex flex-wrap items-center justify-center gap-y-6">
          {STATES.map((s, index) => {
            const isActive = s === currentState;
            const isPast = STATES.indexOf(currentState) > index && state?.status === 'running';
            
            return (
              <div key={s} className="flex items-center">
                <motion.div
                  animate={{
                    scale: isActive ? 1.1 : 1,
                  }}
                  className={`
                    px-4 py-2 border rounded-sm font-mono text-xs font-bold tracking-widest relative
                    transition-all duration-500
                    ${getNodeColor(s, isActive)}
                    ${isPast && !isActive ? 'border-cyber-text-muted/30 text-cyber-text-muted opacity-50' : ''}
                  `}
                >
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 border border-inherit rounded-sm z-0"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                  <span className="relative z-10">{s}</span>
                </motion.div>
                
                {index < STATES.length - 1 && (
                  <div className={`mx-2 ${isActive ? 'text-white' : 'text-cyber-border'}`}>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Transition Log Mini */}
        <div className="mt-8 border-t border-cyber-border pt-4">
          <div className="text-[10px] uppercase text-cyber-text-muted font-sans mb-2 font-semibold">Recent Transitions</div>
          <div className="space-y-1 h-[80px] overflow-hidden flex flex-col justify-end">
            {state?.stateTransitions?.slice(-3).map((t, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-xs font-mono flex items-center justify-between bg-cyber-bg px-2 py-1 border border-cyber-border/50"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-cyber-text-muted">{new Date(t.timestamp).toLocaleTimeString([], {hour12: false, fractionalSecondDigits: 1})}</span>
                  <span className="text-white">{t.from} <ArrowRight className="inline w-3 h-3 text-cyber-border" /> {t.to}</span>
                </div>
                <span className="text-[10px] text-cyber-blue">R{t.round}</span>
              </motion.div>
            ))}
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
