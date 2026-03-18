import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SimulationState } from "@workspace/api-client-react";

interface Packet {
  id: string;
  type: "attack" | "detect" | "mitigate";
  label: string;
}

export function PacketVisualizer({ state }: { state?: SimulationState }) {
  const [packets, setPackets] = useState<Packet[]>([]);
  const prevMsgCount = useRef(0);

  useEffect(() => {
    const msgs = state?.messages ?? [];
    const newCount = msgs.length;
    if (newCount <= prevMsgCount.current) {
      prevMsgCount.current = newCount;
      return;
    }

    const newMsgs = msgs.slice(prevMsgCount.current);
    prevMsgCount.current = newCount;

    const newPackets: Packet[] = [];
    for (const msg of newMsgs) {
      if (msg.eventType === "attack" && msg.agentType === "red_team") {
        newPackets.push({ id: `${msg.id}-atk`, type: "attack", label: "PAYLOAD" });
      } else if (msg.eventType === "detect" && msg.agentType === "blue_team") {
        newPackets.push({ id: `${msg.id}-det`, type: "detect", label: "ALERT" });
      } else if (msg.eventType === "mitigate") {
        newPackets.push({ id: `${msg.id}-mit`, type: "mitigate", label: "BLOCK" });
      }
    }

    if (newPackets.length > 0) {
      setPackets((prev) => [...prev, ...newPackets]);
      const ids = newPackets.map((p) => p.id);
      setTimeout(() => {
        setPackets((prev) => prev.filter((p) => !ids.includes(p.id)));
      }, 1400);
    }
  }, [state?.messages]);

  const getColor = (type: Packet["type"]) => {
    if (type === "attack") return { bg: "bg-red-500", text: "text-white", shadow: "shadow-[0_0_12px_#ff003c]" };
    if (type === "detect") return { bg: "bg-cyan-400", text: "text-black", shadow: "shadow-[0_0_12px_#00f0ff]" };
    return { bg: "bg-green-400", text: "text-black", shadow: "shadow-[0_0_12px_#00ff66]" };
  };

  const getPath = (type: Packet["type"]) => {
    if (type === "attack") return { from: { left: "5%", top: "50%" }, to: { left: "95%", top: "50%" } };
    if (type === "detect") return { from: { left: "95%", top: "40%" }, to: { left: "5%", top: "40%" } };
    return { from: { left: "50%", top: "30%" }, to: { left: "50%", top: "80%" } };
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
      <AnimatePresence>
        {packets.map((packet) => {
          const color = getColor(packet.type);
          const path = getPath(packet.type);
          return (
            <motion.div
              key={packet.id}
              initial={{ left: path.from.left, top: path.from.top, opacity: 0, scale: 0.5 }}
              animate={{ left: path.to.left, top: path.to.top, opacity: [0, 1, 1, 0], scale: [0.5, 1, 1, 0.3] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              style={{ position: "absolute" }}
            >
              <div className={`px-2 py-0.5 rounded font-mono text-[9px] font-black ${color.bg} ${color.text} ${color.shadow} tracking-widest`}>
                {packet.label}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
