import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/auth-context";
import { MatrixRain } from "@/components/MatrixRain";
import { Eye, EyeOff, Shield, Terminal, AlertTriangle, CheckCircle, User, Mail, Lock } from "lucide-react";

const BOOT_LINES = [
  { text: "[SYS] Booting SEC-SIM-OS v1.0.0...", color: "#00ff66", delay: 0 },
  { text: "[SYS] Loading threat intelligence database...", color: "#00f0ff", delay: 400, suffix: " OK", suffixColor: "#00ff66" },
  { text: "[SYS] Initializing Red Team simulation engine...", color: "#00f0ff", delay: 900, suffix: " OK", suffixColor: "#00ff66" },
  { text: "[SYS] Blue Team defense grid...", color: "#00f0ff", delay: 1400, suffix: " ONLINE", suffixColor: "#00ff66" },
  { text: "[SYS] Multi-agent coordination layer...", color: "#00f0ff", delay: 1900, suffix: " READY", suffixColor: "#00ff66" },
  { text: "[SYS] Intrusion detection system...", color: "#00f0ff", delay: 2400, suffix: " ARMED", suffixColor: "#ffe600" },
  { text: "[SYS] Attack pattern recognizer...", color: "#00f0ff", delay: 2900, suffix: " ACTIVE", suffixColor: "#00ff66" },
  { text: "[SYS] Network topology module...", color: "#00f0ff", delay: 3300, suffix: " LOADED", suffixColor: "#00ff66" },
  { text: "──────────────────────────────────────────", color: "#1a2235", delay: 3700 },
  { text: "[WARN] UNAUTHORIZED ACCESS DETECTED", color: "#ff003c", delay: 4000 },
  { text: "[WARN] Identity verification required", color: "#ff8800", delay: 4400 },
  { text: "[SYS] Clearance level 5 access required...", color: "#ffe600", delay: 4800 },
  { text: "[SYS] Awaiting operator authentication ■", color: "#00ff66", delay: 5200 },
];

function useTypewriter(text: string, speed = 18, startDelay = 0) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    setDisplayed("");
    const timer = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        if (i <= text.length) {
          setDisplayed(text.slice(0, i));
          i++;
        } else {
          clearInterval(interval);
        }
      }, speed);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timer);
  }, [text, speed, startDelay]);
  return displayed;
}

function BootSequence() {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timers = BOOT_LINES.map((line, i) =>
      setTimeout(() => {
        setVisibleLines((prev) => [...prev, i]);
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, line.delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="font-mono text-[11px] leading-relaxed overflow-y-auto max-h-52 scrollbar-none">
      {BOOT_LINES.map((line, i) =>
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

function GlitchTitle({ text }: { text: string }) {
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
          <div className="absolute inset-0 text-4xl font-black tracking-[0.15em] uppercase" style={{ color: "#ff003c", opacity: 0.5, clipPath: "inset(20% 0 60% 0)", transform: "translate(3px, 0)" }}>{text}</div>
          <div className="absolute inset-0 text-4xl font-black tracking-[0.15em] uppercase" style={{ color: "#00f0ff", opacity: 0.5, clipPath: "inset(60% 0 10% 0)", transform: "translate(-3px, 0)" }}>{text}</div>
        </>
      )}
    </div>
  );
}

function CyberInput({
  type, placeholder, value, onChange, icon: Icon, showToggle, onToggle, visible,
}: {
  type: string; placeholder: string; value: string;
  onChange: (v: string) => void; icon: any;
  showToggle?: boolean; onToggle?: () => void; visible?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const inputType = showToggle ? (visible ? "text" : "password") : type;

  return (
    <div className="relative group">
      {/* Animated border */}
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{
          boxShadow: focused ? "0 0 0 1px #00f0ff, 0 0 12px rgba(0,240,255,0.3)" : "0 0 0 1px #1a2235",
          background: focused ? "rgba(0,240,255,0.04)" : "rgba(10,12,20,0.8)",
        }}
      />
      <div className="relative flex items-center">
        <div className="absolute left-3 z-10" style={{ color: focused ? "#00f0ff" : "#64748b" }}>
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
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3 text-cyber-text-muted hover:text-cyber-blue transition-colors"
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {/* Bottom focus line */}
      <motion.div
        className="absolute bottom-0 left-0 h-[2px]"
        style={{ backgroundColor: "#00f0ff" }}
        animate={{ width: focused ? "100%" : "0%" }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />
    </div>
  );
}

type TabType = "login" | "register";

export default function Login() {
  const [tab, setTab] = useState<TabType>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [progress, setProgress] = useState(0);

  const { login, register } = useAuth();
  const [, navigate] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    await new Promise((r) => setTimeout(r, 800));

    try {
      if (tab === "login") {
        login(username, password);
      } else {
        if (password !== confirmPassword) throw new Error("Clearance codes do not match.");
        register(username, email, password);
      }
      setSuccess(true);
      let p = 0;
      const t = setInterval(() => {
        p += 4;
        setProgress(p);
        if (p >= 100) {
          clearInterval(t);
          setTimeout(() => navigate("/"), 300);
        }
      }, 30);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleTabSwitch = (newTab: TabType) => {
    setTab(newTab);
    setError("");
    setUsername("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="min-h-screen bg-cyber-bg flex relative overflow-hidden">
      <MatrixRain />
      <div className="scanlines fixed inset-0 pointer-events-none z-10" />
      <div className="fixed inset-0 pointer-events-none z-10" style={{ background: "radial-gradient(ellipse at 30% 50%, rgba(0,240,255,0.04) 0%, transparent 60%)" }} />

      {/* LEFT PANEL — branding & boot sequence */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-10 relative z-20 border-r border-cyber-border">
        {/* Top logo */}
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <Shield className="w-8 h-8 text-cyber-green" style={{ filter: "drop-shadow(0 0 8px #00ff66)" }} />
            <GlitchTitle text="SEC-SIM-OS" />
          </div>
          <div className="font-mono text-[10px] text-cyber-text-muted tracking-[0.3em] ml-11 mb-8">
            v1.0.0 // CLASSIFIED // BUILD-20260318
          </div>

          {/* Decorative horizontal line with label */}
          <div className="flex items-center space-x-3 mb-6">
            <div className="flex-1 h-px bg-cyber-border" />
            <span className="font-mono text-[9px] text-cyber-text-muted tracking-[0.2em]">SYSTEM INITIALIZATION</span>
            <div className="flex-1 h-px bg-cyber-border" />
          </div>

          <BootSequence />
        </div>

        {/* Bottom stats — fake system metrics */}
        <div className="space-y-3">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex-1 h-px bg-cyber-border" />
            <span className="font-mono text-[9px] text-cyber-text-muted tracking-[0.2em]">SYSTEM STATUS</span>
            <div className="flex-1 h-px bg-cyber-border" />
          </div>

          {[
            { label: "THREAT INTELLIGENCE DB", value: "ONLINE", color: "#00ff66" },
            { label: "RED TEAM ENGINE", value: "ARMED", color: "#ff003c" },
            { label: "BLUE TEAM DEFENSE", value: "ACTIVE", color: "#00f0ff" },
            { label: "SIMULATION CORE", value: "READY", color: "#ffe600" },
          ].map((s) => (
            <div key={s.label} className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-cyber-text-muted">{s.label}</span>
              <span className="flex items-center space-x-1.5">
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                  animate={{ opacity: [1, 0.3, 1], scale: [1, 0.8, 1] }}
                  transition={{ duration: 1.5 + Math.random(), repeat: Infinity }}
                />
                <span style={{ color: s.color }}>{s.value}</span>
              </span>
            </div>
          ))}

          <div className="mt-6 font-mono text-[9px] text-cyber-text-muted border border-cyber-border p-2 bg-cyber-panel">
            <span className="text-cyber-red">⚠ </span>
            Unauthorized access to this system is a federal offense under 18 U.S.C. § 1030. All sessions are monitored and logged.
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — auth form */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-20">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <Shield className="w-7 h-7 text-cyber-green" />
              <GlitchTitle text="SEC-SIM-OS" />
            </div>
            <div className="font-mono text-[10px] text-cyber-text-muted tracking-widest">SECURITY OPERATIONS SIMULATOR</div>
          </div>

          {/* Card with corner decorations */}
          <div className="relative border border-cyber-border bg-cyber-panel p-8" style={{ boxShadow: "0 0 40px rgba(0,240,255,0.08), 0 0 80px rgba(0,0,0,0.5)" }}>
            {/* Corners */}
            {[["top-0 left-0", "border-t-2 border-l-2"], ["top-0 right-0", "border-t-2 border-r-2"], ["bottom-0 left-0", "border-b-2 border-l-2"], ["bottom-0 right-0", "border-b-2 border-r-2"]].map(([pos, border]) => (
              <div key={pos} className={`absolute ${pos} w-4 h-4 border-cyber-blue ${border} -m-px`} />
            ))}

            {/* Header */}
            <div className="text-center mb-6">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Terminal className="w-5 h-5 text-cyber-blue" />
                <h2 className="font-mono text-sm font-bold tracking-[0.2em] text-cyber-blue uppercase">
                  Identity Verification
                </h2>
              </div>
              <p className="font-mono text-[10px] text-cyber-text-muted tracking-widest">
                CLEARANCE LEVEL 5 REQUIRED
              </p>
            </div>

            {/* Tab switcher */}
            <div className="grid grid-cols-2 mb-6 border border-cyber-border">
              {(["login", "register"] as TabType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => handleTabSwitch(t)}
                  className="relative py-2 font-mono text-xs font-bold tracking-widest uppercase transition-all duration-200"
                  style={{
                    color: tab === t ? "#00f0ff" : "#64748b",
                    backgroundColor: tab === t ? "rgba(0,240,255,0.08)" : "transparent",
                  }}
                >
                  {tab === t && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyber-blue"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                  {t === "login" ? "[ LOGIN ]" : "[ REGISTER ]"}
                </button>
              ))}
            </div>

            {/* Form */}
            <AnimatePresence mode="wait">
              {!success ? (
                <motion.form
                  key={tab}
                  initial={{ opacity: 0, x: tab === "login" ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: tab === "login" ? 20 : -20 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  <CyberInput
                    type="text" placeholder="OPERATOR_ID" value={username}
                    onChange={setUsername} icon={User}
                  />

                  {tab === "register" && (
                    <CyberInput
                      type="email" placeholder="operator@email.mil" value={email}
                      onChange={setEmail} icon={Mail}
                    />
                  )}

                  <CyberInput
                    type="password" placeholder="CLEARANCE_CODE" value={password}
                    onChange={setPassword} icon={Lock}
                    showToggle onToggle={() => setShowPw(!showPw)} visible={showPw}
                  />

                  {tab === "register" && (
                    <CyberInput
                      type="password" placeholder="CONFIRM_CODE" value={confirmPassword}
                      onChange={setConfirmPassword} icon={Lock}
                      showToggle onToggle={() => setShowPw(!showPw)} visible={showPw}
                    />
                  )}

                  {/* Error message */}
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: [0, -4, 4, -2, 2, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex items-center space-x-2 px-3 py-2 border border-cyber-red/40 bg-cyber-red/10 font-mono text-xs text-cyber-red"
                      >
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Submit button */}
                  <motion.button
                    type="submit"
                    disabled={loading}
                    className="w-full relative py-3 font-mono text-sm font-bold tracking-[0.2em] uppercase transition-all duration-200 overflow-hidden"
                    style={{
                      border: "1px solid #00ff66",
                      color: loading ? "#00ff6688" : "#00ff66",
                      backgroundColor: loading ? "rgba(0,255,102,0.05)" : "transparent",
                      boxShadow: "0 0 20px rgba(0,255,102,0.15)",
                    }}
                    whileHover={{ boxShadow: "0 0 30px rgba(0,255,102,0.3)", backgroundColor: "rgba(0,255,102,0.08)" }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center space-x-2">
                        <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.6, repeat: Infinity }}>
                          AUTHENTICATING...
                        </motion.span>
                      </span>
                    ) : (
                      tab === "login" ? "▶ AUTHENTICATE" : "▶ CREATE ACCOUNT"
                    )}
                  </motion.button>

                  {tab === "login" && (
                    <div className="text-center">
                      <button type="button" onClick={() => handleTabSwitch("register")} className="font-mono text-[10px] text-cyber-text-muted hover:text-cyber-blue transition-colors tracking-wider">
                        NO ACCOUNT? REQUEST CLEARANCE →
                      </button>
                    </div>
                  )}
                </motion.form>
              ) : (
                /* Success state */
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-6 space-y-4"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", bounce: 0.5 }}
                    className="flex justify-center"
                  >
                    <CheckCircle className="w-14 h-14 text-cyber-green" style={{ filter: "drop-shadow(0 0 12px #00ff66)" }} />
                  </motion.div>
                  <div>
                    <div className="font-mono text-cyber-green font-bold tracking-widest text-lg mb-1">
                      IDENTITY CONFIRMED
                    </div>
                    <div className="font-mono text-[10px] text-cyber-text-muted tracking-[0.3em]">
                      CLEARANCE LEVEL 5 GRANTED
                    </div>
                  </div>

                  {/* Loading bar */}
                  <div className="space-y-1">
                    <div className="h-2 bg-cyber-bg border border-cyber-border overflow-hidden">
                      <motion.div
                        className="h-full bg-cyber-green"
                        style={{ width: `${progress}%`, boxShadow: "0 0 8px #00ff66" }}
                      />
                    </div>
                    <div className="font-mono text-[9px] text-cyber-text-muted text-right">
                      LOADING DASHBOARD... {Math.round(progress)}%
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="text-center mt-4 font-mono text-[9px] text-cyber-text-muted tracking-widest">
            SEC-SIM-OS // ALL SESSIONS MONITORED // v1.0.0
          </div>
        </motion.div>
      </div>
    </div>
  );
}
