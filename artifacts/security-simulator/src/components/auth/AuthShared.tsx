import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

export function GlitchTitle({ text }: { text: string }) {
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 150);
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative select-none">
      <h1
        className="text-4xl font-black tracking-[0.15em] uppercase"
        style={{
          color: "#00ff66",
          textShadow: glitch
            ? "2px 0 #ff003c, -2px 0 #00f0ff, 0 0 20px #00ff66"
            : "0 0 20px rgba(0,255,102,0.5), 0 0 40px rgba(0,255,102,0.2)",
          transform: glitch ? "skewX(-2deg)" : "none",
          transition: "transform 0.05s",
        }}
      >
        {text}
      </h1>
      {glitch && (
        <>
          <div className="absolute inset-0 text-4xl font-black tracking-[0.15em] uppercase" style={{ color: "#ff003c", opacity: 0.5, clipPath: "inset(20% 0 60% 0)", transform: "translate(3px,0)" }}>{text}</div>
          <div className="absolute inset-0 text-4xl font-black tracking-[0.15em] uppercase" style={{ color: "#00f0ff", opacity: 0.5, clipPath: "inset(60% 0 10% 0)", transform: "translate(-3px,0)" }}>{text}</div>
        </>
      )}
    </div>
  );
}

export function CyberInput({
  type, placeholder, value, onChange, icon: Icon, showToggle, onToggle, visible, accentColor = "#00f0ff",
}: {
  type: string; placeholder: string; value: string;
  onChange: (v: string) => void; icon: any;
  showToggle?: boolean; onToggle?: () => void; visible?: boolean;
  accentColor?: string;
}) {
  const [focused, setFocused] = useState(false);
  const inputType = showToggle ? (visible ? "text" : "password") : type;

  return (
    <div className="relative group">
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{
          boxShadow: focused ? `0 0 0 1px ${accentColor}, 0 0 12px ${accentColor}44` : "0 0 0 1px #1a2235",
          background: focused ? `${accentColor}06` : "rgba(10,12,20,0.8)",
        }}
      />
      <div className="relative flex items-center">
        <div className="absolute left-3 z-10" style={{ color: focused ? accentColor : "#64748b" }}>
          <Icon className="w-4 h-4 transition-colors duration-200" />
        </div>
        <input
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-transparent pl-10 pr-10 py-3 text-sm font-mono text-cyber-text placeholder-cyber-text-muted focus:outline-none"
          autoComplete="off"
          spellCheck={false}
        />
        {showToggle && (
          <button type="button" onClick={onToggle} className="absolute right-3 text-cyber-text-muted hover:text-cyber-blue transition-colors">
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      <motion.div
        className="absolute bottom-0 left-0 h-[2px]"
        style={{ backgroundColor: accentColor }}
        animate={{ width: focused ? "100%" : "0%" }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />
    </div>
  );
}

export function BootSequence({ lines }: { lines: { text: string; color: string; delay: number; suffix?: string; suffixColor?: string }[] }) {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleLines([]);
    const timers = lines.map((line, i) =>
      setTimeout(() => {
        setVisibleLines((prev) => [...prev, i]);
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, line.delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="font-mono text-[11px] leading-relaxed overflow-y-auto max-h-52 scrollbar-none">
      {lines.map((line, i) =>
        visibleLines.includes(i) ? (
          <motion.div key={i} initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="flex">
            <span style={{ color: line.color }}>{line.text}</span>
            {line.suffix && <span style={{ color: line.suffixColor }}>{line.suffix}</span>}
          </motion.div>
        ) : null
      )}
      <div ref={bottomRef} />
    </div>
  );
}
