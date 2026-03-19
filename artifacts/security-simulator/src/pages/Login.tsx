import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/auth-context";
import { MatrixRain } from "@/components/MatrixRain";
import { GlitchTitle, CyberInput, BootSequence } from "@/components/auth/AuthShared";
import { Shield, Terminal, AlertTriangle, CheckCircle, User, Lock } from "lucide-react";

const LOGIN_BOOT_LINES = [
  { text: "[SYS] Booting SEC-SIM-OS v1.0.0...", color: "#00ff66", delay: 0 },
  { text: "[SYS] Loading threat intelligence database...", color: "#00f0ff", delay: 400, suffix: " OK", suffixColor: "#00ff66" },
  { text: "[SYS] Initializing Red Team simulation engine...", color: "#00f0ff", delay: 900, suffix: " OK", suffixColor: "#00ff66" },
  { text: "[SYS] Blue Team defense grid...", color: "#00f0ff", delay: 1400, suffix: " ONLINE", suffixColor: "#00ff66" },
  { text: "[SYS] Multi-agent coordination layer...", color: "#00f0ff", delay: 1900, suffix: " READY", suffixColor: "#00ff66" },
  { text: "[SYS] Intrusion detection system...", color: "#00f0ff", delay: 2400, suffix: " ARMED", suffixColor: "#ffe600" },
  { text: "[SYS] Network topology module...", color: "#00f0ff", delay: 2900, suffix: " LOADED", suffixColor: "#00ff66" },
  { text: "──────────────────────────────────────────", color: "#1a2235", delay: 3300 },
  { text: "[WARN] UNAUTHORIZED ACCESS DETECTED", color: "#ff003c", delay: 3600 },
  { text: "[WARN] Identity verification required", color: "#ff8800", delay: 4000 },
  { text: "[SYS] Awaiting operator authentication ■", color: "#00ff66", delay: 4400 },
];

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [progress, setProgress] = useState(0);
  const { login } = useAuth();
  const [, navigate] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    try {
      login(username, password);
      setSuccess(true);
      let p = 0;
      const t = setInterval(() => {
        p += 5;
        setProgress(p);
        if (p >= 100) { clearInterval(t); setTimeout(() => navigate("/"), 200); }
      }, 25);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-bg flex relative overflow-hidden">
      <MatrixRain />
      <div className="scanlines fixed inset-0 pointer-events-none z-10" />
      <div className="fixed inset-0 pointer-events-none z-10"
        style={{ background: "radial-gradient(ellipse at 30% 50%, rgba(0,255,102,0.03) 0%, transparent 60%)" }} />

      {/* LEFT PANEL */}
      <div className="hidden lg:flex lg:w-[55%] flex-col justify-between p-10 relative z-20 border-r border-cyber-border">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <Shield className="w-8 h-8 text-cyber-green" style={{ filter: "drop-shadow(0 0 8px #00ff66)" }} />
            <GlitchTitle text="SEC-SIM-OS" />
          </div>
          <div className="font-mono text-[10px] text-cyber-text-muted tracking-[0.3em] ml-11 mb-8">
            v1.0.0 // CLASSIFIED // IDENTITY VERIFICATION MODULE
          </div>

          <div className="flex items-center space-x-3 mb-5">
            <div className="flex-1 h-px bg-cyber-border" />
            <span className="font-mono text-[9px] text-cyber-text-muted tracking-[0.2em]">SYSTEM INITIALIZATION</span>
            <div className="flex-1 h-px bg-cyber-border" />
          </div>

          <BootSequence lines={LOGIN_BOOT_LINES} />
        </div>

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
                <motion.div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }}
                  animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
                <span style={{ color: s.color }}>{s.value}</span>
              </span>
            </div>
          ))}
          <div className="mt-4 font-mono text-[9px] text-cyber-text-muted border border-cyber-border p-2 bg-cyber-panel">
            <span className="text-cyber-red">⚠ </span>
            Unauthorized access is a federal offense under 18 U.S.C. § 1030. All sessions are monitored.
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — login form */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-20">
        <motion.div className="w-full max-w-sm"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>

          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <Shield className="w-7 h-7 text-cyber-green" />
              <GlitchTitle text="SEC-SIM-OS" />
            </div>
          </div>

          {/* Card */}
          <div className="relative border border-cyber-border bg-cyber-panel p-8"
            style={{ boxShadow: "0 0 50px rgba(0,255,102,0.07), 0 0 100px rgba(0,0,0,0.6)" }}>
            {/* Corner brackets */}
            {[["top-0 left-0","border-t-2 border-l-2"],["top-0 right-0","border-t-2 border-r-2"],
              ["bottom-0 left-0","border-b-2 border-l-2"],["bottom-0 right-0","border-b-2 border-r-2"]].map(([pos,border]) => (
              <div key={pos} className={`absolute ${pos} w-5 h-5 border-cyber-green ${border} -m-px`} />
            ))}

            <div className="text-center mb-7">
              <div className="flex items-center justify-center space-x-2 mb-1">
                <Terminal className="w-4 h-4 text-cyber-green" />
                <h2 className="font-mono text-sm font-bold tracking-[0.25em] text-cyber-green uppercase">
                  Operator Login
                </h2>
              </div>
              <p className="font-mono text-[10px] text-cyber-text-muted tracking-widest">
                CLEARANCE LEVEL 5 REQUIRED
              </p>
            </div>

            <AnimatePresence mode="wait">
              {!success ? (
                <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onSubmit={handleSubmit} className="space-y-4">
                  <CyberInput type="text" placeholder="OPERATOR_ID" value={username}
                    onChange={setUsername} icon={User} accentColor="#00ff66" />
                  <CyberInput type="password" placeholder="CLEARANCE_CODE" value={password}
                    onChange={setPassword} icon={Lock} showToggle onToggle={() => setShowPw(!showPw)}
                    visible={showPw} accentColor="#00ff66" />

                  <AnimatePresence>
                    {error && (
                      <motion.div initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: [0,-4,4,-2,2,0] }} exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex items-center space-x-2 px-3 py-2 border border-cyber-red/40 bg-cyber-red/10 font-mono text-xs text-cyber-red">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button type="submit" disabled={loading}
                    className="w-full py-3 font-mono text-sm font-bold tracking-[0.25em] uppercase transition-all duration-200"
                    style={{ border: "1px solid #00ff66", color: loading ? "#00ff6688" : "#00ff66",
                      backgroundColor: "transparent", boxShadow: "0 0 20px rgba(0,255,102,0.12)" }}
                    whileHover={{ boxShadow: "0 0 30px rgba(0,255,102,0.3)", backgroundColor: "rgba(0,255,102,0.07)" }}
                    whileTap={{ scale: 0.98 }}>
                    {loading ? (
                      <motion.span animate={{ opacity: [1,0.3,1] }} transition={{ duration: 0.6, repeat: Infinity }}>
                        AUTHENTICATING...
                      </motion.span>
                    ) : "▶ AUTHENTICATE"}
                  </motion.button>

                  <div className="text-center pt-2 space-y-2">
                    <p className="font-mono text-[10px] text-cyber-text-muted">NO ACCOUNT?</p>
                    <button type="button" onClick={() => navigate("/signup")}
                      className="w-full py-2.5 font-mono text-xs font-bold tracking-[0.2em] uppercase border border-cyber-blue/40 text-cyber-blue hover:bg-cyber-blue/10 hover:border-cyber-blue transition-all duration-200">
                      REQUEST CLEARANCE →
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-4 space-y-4">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}
                    className="flex justify-center">
                    <CheckCircle className="w-14 h-14 text-cyber-green" style={{ filter: "drop-shadow(0 0 12px #00ff66)" }} />
                  </motion.div>
                  <div>
                    <div className="font-mono text-cyber-green font-bold tracking-widest text-lg mb-1">IDENTITY CONFIRMED</div>
                    <div className="font-mono text-[10px] text-cyber-text-muted tracking-[0.3em]">CLEARANCE GRANTED — LOADING DASHBOARD</div>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 bg-cyber-bg border border-cyber-border overflow-hidden">
                      <motion.div className="h-full bg-cyber-green" style={{ width: `${progress}%`, boxShadow: "0 0 8px #00ff66" }} />
                    </div>
                    <div className="font-mono text-[9px] text-cyber-text-muted text-right">{Math.round(progress)}%</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="text-center mt-4 font-mono text-[9px] text-cyber-text-muted tracking-widest">
            SEC-SIM-OS // ALL SESSIONS MONITORED // v1.0.0
          </div>
        </motion.div>
      </div>
    </div>
  );
}
