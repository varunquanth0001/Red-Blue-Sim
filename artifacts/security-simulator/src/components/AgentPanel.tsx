import { SimulationState } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Shield, Crosshair, Gavel, Cpu } from "lucide-react";

export function AgentPanel({ state }: { state?: SimulationState }) {
  if (!state?.agents) return null;

  const currentState = state.currentState;

  const getAgentStyling = (type: string) => {
    switch (type) {
      case "red_team":
        return {
          icon: <Crosshair className="w-5 h-5 text-cyber-red" />,
          glowClass: currentState === "ATTACK" ? "glow-red" : "border-cyber-border",
          titleColor: "text-cyber-red",
          activeColor: "bg-cyber-red",
        };
      case "blue_team":
        return {
          icon: <Shield className="w-5 h-5 text-cyber-blue" />,
          glowClass: (currentState === "DETECT" || currentState === "MITIGATE") ? "glow-blue" : "border-cyber-border",
          titleColor: "text-cyber-blue",
          activeColor: "bg-cyber-blue",
        };
      case "referee":
        return {
          icon: <Gavel className="w-5 h-5 text-cyber-yellow" />,
          glowClass: currentState === "EVALUATE" ? "glow-yellow" : "border-cyber-border",
          titleColor: "text-cyber-yellow",
          activeColor: "bg-cyber-yellow",
        };
      default:
        return {
          icon: <Cpu className="w-5 h-5 text-cyber-green" />,
          glowClass: "border-cyber-border",
          titleColor: "text-cyber-green",
          activeColor: "bg-cyber-green",
        };
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-sm">Agent Matrix</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {state.agents.map((agent) => {
          const style = getAgentStyling(agent.type);
          const isActive = style.glowClass !== "border-cyber-border";

          return (
            <motion.div
              key={agent.id}
              animate={{
                scale: isActive ? 1.02 : 1,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className={`p-3 border bg-cyber-bg flex flex-col relative overflow-hidden transition-all duration-300 ${style.glowClass}`}
            >
              {isActive && (
                <motion.div 
                  className={`absolute top-0 right-0 w-16 h-16 blur-2xl opacity-20 ${style.activeColor}`}
                  animate={{ opacity: [0.1, 0.3, 0.1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
              
              <div className="flex justify-between items-start mb-2 z-10">
                <div className="flex items-center space-x-2">
                  {style.icon}
                  <span className={`font-mono text-xs font-bold uppercase ${style.titleColor}`}>
                    {agent.type.replace('_', ' ')}
                  </span>
                </div>
                <Badge variant={agent.isActive ? "outline" : "secondary"} className="text-[10px]">
                  {agent.isActive ? "ONLINE" : "OFFLINE"}
                </Badge>
              </div>
              
              <div className={`font-sans text-white text-sm font-semibold mb-1 z-10 ${isActive ? "glitch-text" : ""}`} data-text={agent.name}>
                {agent.name}
              </div>
              <div className="text-xs text-cyber-text-muted font-mono leading-tight z-10">
                {agent.description}
              </div>
              
              {/* Decorative scanline for active agents */}
              {isActive && (
                <motion.div
                  className={`absolute left-0 top-0 w-full h-px ${style.activeColor} opacity-50`}
                  animate={{ top: ["0%", "100%", "0%"] }}
                  transition={{ duration: 3, ease: "linear", repeat: Infinity }}
                />
              )}
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}
