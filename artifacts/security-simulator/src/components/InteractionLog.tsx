import { useEffect, useRef } from "react";
import { SimulationState, AgentMessage } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal } from "lucide-react";

export function InteractionLog({ state }: { state?: SimulationState }) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messages = state?.messages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const getMessageColor = (agentType: string, severity: string) => {
    if (severity === 'critical') return 'text-cyber-red border-cyber-red/30 bg-cyber-red/5';
    if (severity === 'success') return 'text-cyber-green border-cyber-green/30 bg-cyber-green/5';
    
    switch(agentType) {
      case 'red_team': return 'text-cyber-red border-cyber-border bg-cyber-bg';
      case 'blue_team': return 'text-cyber-blue border-cyber-border bg-cyber-bg';
      case 'referee': return 'text-cyber-yellow border-cyber-border bg-cyber-bg';
      default: return 'text-cyber-text border-cyber-border bg-cyber-bg';
    }
  };

  const getBadgeVariant = (eventType: string) => {
    switch(eventType) {
      case 'attack': return 'destructive';
      case 'detect': 
      case 'mitigate': return 'secondary';
      case 'evaluate': return 'warning';
      default: return 'outline';
    }
  };

  return (
    <Card className="h-[400px] flex flex-col">
      <CardHeader className="flex flex-row justify-between items-center py-3">
        <CardTitle className="text-sm flex items-center">
          <Terminal className="w-4 h-4 mr-2 text-cyber-blue" />
          Terminal output
        </CardTitle>
        <div className="flex space-x-2">
          <div className="w-2 h-2 rounded-full bg-cyber-red animate-pulse" />
          <div className="w-2 h-2 rounded-full bg-cyber-blue animate-pulse" style={{ animationDelay: '0.2s' }}/>
          <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" style={{ animationDelay: '0.4s' }}/>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-y-auto bg-black/40 font-mono text-xs custom-scrollbar">
        <div className="p-4 space-y-2">
          <AnimatePresence initial={false}>
            {messages.map((msg: AgentMessage) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-2 border-l-2 flex flex-col space-y-1 ${getMessageColor(msg.agentType, msg.severity)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-cyber-text-muted opacity-60">
                      [{new Date(msg.timestamp).toISOString().substring(11, 23)}]
                    </span>
                    <span className="font-bold">{msg.agentName}</span>
                    <Badge variant={getBadgeVariant(msg.eventType)} className="text-[9px] px-1 py-0 h-4">
                      {msg.eventType}
                    </Badge>
                  </div>
                  <span className="text-[10px] text-cyber-text-muted">R{msg.round}</span>
                </div>
                <div className="pl-2 text-white/90 break-words whitespace-pre-wrap">
                  {msg.message}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </CardContent>
    </Card>
  );
}
