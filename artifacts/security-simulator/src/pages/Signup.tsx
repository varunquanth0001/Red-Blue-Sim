import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/auth-context";
import { MatrixRain } from "@/components/MatrixRain";
import { GlitchTitle, CyberInput, BootSequence } from "@/components/auth/AuthShared";
import { Shield, ShieldPlus, AlertTriangle, CheckCircle, User, Mail, Lock, ArrowLeft } from "lucide-react";

const SIGNUP_BOOT_LINES = [
  { text: "[SYS] OPERATOR ENROLLMENT TERMINAL v1.0.0", color: "#00f0ff", delay: 0 },
  { text: "[SYS] Security clearance database...", color: "#64748b", delay: 400, suffix: " CONNECTED", suffixColor: "#00f0ff" },
  { text: "[SYS] RSA-4096 encryption module...", color: "#64748b", delay: 900, suffix: " LOADED", suffixColor: "#00f0ff" },
  { text: "[SYS] Identity verification protocols...", color: "#64748b", delay: 1400, suffix: " READY", suffixColor: "#00f0ff" },
  { text: "[SYS] Threat profile generator...", color: "#64748b", delay: 1900, suffix: " ARMED", suffixColor: "#ffe600" },
  { text: "[SYS] Clearance level 5 assignment...", color: "#64748b", delay: 2400, suffix: " STANDBY", suffixColor: "#00f0ff" },
  { text: "──────────────────────────────────────────", color: "#1a2235", delay: 2800 },
  { text: "[INFO] New operator registration requires:", color: "#ffe600", delay: 3100 },
  { text: "[INFO]  • Valid operator identifier", color: "#64748b", delay: 3400 },
  { text: "[INFO]  • Secure email address", color: "#64748b", delay: 3700 },
  { text: "[INFO]  • Clearance code (min. 6 chars)", color: "#64748b", delay: 4000 },
  { text: "──────────────────────────────────────────", color: "#1a2235", delay: 4300 },
  { text: "[WARN] All account activity is monitored", color: "#ff8800", delay: 4600 },
  { text: "[SYS] Enrollment portal... OPEN ■", color: "#00f0ff", delay: 5000 },
];

const STRENGTH_LEVELS = [
  { min: 0, label: "TOO SHORT", color: "#ff003c" },
  { min: 4, label: "WEAK", color: "#ff8800" },
  { min: 6, label: "MODERATE", color: "#ffe600" },
  { min: 8, label: "STRONG", color: "#00ff66" },
  { min: 12, label: "ELITE", color: "#00f0ff" },
];

function PasswordStrength({ password }: { password: string }) {
  const strength = STRENGTH_LEVELS.slice().reverse().find((l) => password.length >= l.min) ?? STRENGTH_LEVELS[0];
  const pct = Math.min(100, (password.length / 16) * 100);

  if (!password) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="space-y-1">
      <div className="h-1.5 bg-cyber-bg border border-cyber-border overflow-hidden">
        <motion.div className="h-full" style={{ backgroundColor: strength.color, boxShadow: `0 0 6px ${strength.color}` }}
          animate={{ width: `${pct}%` }} transition={{ duration: 0.3 }} />
      </div>
      <div className="flex justify-between font-mono text-[9px]">
        <span className="text-cyber-text-muted">CODE STRENGTH</span>
        <span style={{ color: strength.color }}>{strength.label}</span>
      </div>
    </motion.div>
  );
}

export default function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const { register } = useAuth();
  const [, navigate] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) { setError("Clearance codes do not match."); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    try {
      register(username, email, password);
      setSuccess(true);
      let c = 3;
      const t = setInterval(() => {
        c -= 1;
        setCountdown(c);
        if (c <= 0) { clearInterval(t); navigate("/login"); }
      }, 1000);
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
        style={{ background: "radial-gradient(ellipse at 70% 50%, rgba(0,240,255,0.04) 0%, transparent 60%)" }} />

      {/* LEFT PANEL */}
      <div className="hidden lg:flex lg:w-[55%] flex-col justify-between p-10 relative z-20 border-r border-cyber-border"
        style={{ borderColor: "rgba(0,240,255,0.2)" }}>
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <ShieldPlus className="w-8 h-8 text-cyber-blue" style={{ filter: "drop-shadow(0 0 8px #00f0ff)" }} />
            <GlitchTitle text="SEC-SIM-OS" />
          </div>
          <div className="font-mono text-[10px] text-cyber-text-muted tracking-[0.3em] ml-11 mb-8">
            v1.0.0 // CLASSIFIED // OPERATOR ENROLLMENT SYSTEM
          </div>

          <div className="flex items-center space-x-3 mb-5">
            <div className="flex-1 h-px" style={{ backgroundColor: "rgba(0,240,255,0.2)" }} />
            <span className="font-mono text-[9px] text-cyber-blue/60 tracking-[0.2em]">ENROLLMENT TERMINAL</span>
            <div className="flex-1 h-px" style={{ backgroundColor: "rgba(0,240,255,0.2)" }} />
          </div>

          <BootSequence lines={SIGNUP_BOOT_LINES} />
        </div>

        <div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex-1 h-px" style={{ backgroundColor: "rgba(0,240,255,0.15)" }} />
            <span className="font-mono text-[9px] text-cyber-text-muted tracking-[0.2em]">CLEARANCE LEVELS</span>
            <div className="flex-1 h-px" style={{ backgroundColor: "rgba(0,240,255,0.15)" }} />
          </div>
          {[
            { level: "LEVEL 5", desc: "NEW OPERATOR", color: "#00f0ff", note: "Assigned on signup" },
            { level: "LEVEL 4", desc: "SECURITY ANALYST", color: "#00ff66", note: "10+ simulations" },
            { level: "LEVEL 3", desc: "THREAT HUNTER", color: "#ffe600", note: "50+ simulations" },
            { level: "LEVEL 2", desc: "CYBER SPECIALIST", color: "#ff8800", note: "100+ simulations" },
            { level: "LEVEL 1", desc: "ELITE OPERATOR", color: "#ff003c", note: "Admin only" },
          ].map((c) => (
            <div key={c.level} className="flex items-center justify-between font-mono text-[10px] mb-2">
              <span className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.color }} />
                <span style={{ color: c.color }} className="font-bold">{c.level}</span>
                <span className="text-cyber-text-muted">{c.desc}</span>
              </span>
              <span className="text-cyber-text-muted/60 text-[9px]">{c.note}</span>
            </div>
          ))}
          <div className="mt-3 font-mono text-[9px] text-cyber-text-muted border border-cyber-border p-2 bg-cyber-panel"
            style={{ borderColor: "rgba(0,240,255,0.15)" }}>
            <span className="text-cyber-blue">ℹ </span>
            New operators are assigned Clearance Level 5. Advancement is based on simulation performance.
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — signup form */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-20">
        <motion.div className="w-full max-w-sm"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>

          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <ShieldPlus className="w-7 h-7 text-cyber-blue" />
              <GlitchTitle text="SEC-SIM-OS" />
            </div>
          </div>

          {/* Card */}
          <div className="relative border bg-cyber-panel p-8"
            style={{ borderColor: "rgba(0,240,255,0.35)", boxShadow: "0 0 50px rgba(0,240,255,0.07), 0 0 100px rgba(0,0,0,0.6)" }}>
            {/* Cyan corner brackets */}
            {[["top-0 left-0","border-t-2 border-l-2"],["top-0 right-0","border-t-2 border-r-2"],
              ["bottom-0 left-0","border-b-2 border-l-2"],["bottom-0 right-0","border-b-2 border-r-2"]].map(([pos,border]) => (
              <div key={pos} className={`absolute ${pos} w-5 h-5 ${border} -m-px`}
                style={{ borderColor: "#00f0ff" }} />
            ))}

            <div className="text-center mb-6">
              <div className="flex items-center justify-center space-x-2 mb-1">
                <ShieldPlus className="w-4 h-4 text-cyber-blue" />
                <h2 className="font-mono text-sm font-bold tracking-[0.25em] text-cyber-blue uppercase">
                  Request Clearance
                </h2>
              </div>
              <p className="font-mono text-[10px] text-cyber-text-muted tracking-widest">
                OPERATOR ENROLLMENT // LEVEL 5 ACCESS
              </p>
            </div>

            <AnimatePresence mode="wait">
              {!success ? (
                <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onSubmit={handleSubmit} className="space-y-3">
                  <CyberInput type="text" placeholder="OPERATOR_ID" value={username}
                    onChange={setUsername} icon={User} accentColor="#00f0ff" />
                  <CyberInput type="email" placeholder="operator@email.mil" value={email}
                    onChange={setEmail} icon={Mail} accentColor="#00f0ff" />
                  <div className="space-y-1">
                    <CyberInput type="password" placeholder="CLEARANCE_CODE (6+ chars)" value={password}
                      onChange={setPassword} icon={Lock} showToggle onToggle={() => setShowPw(!showPw)}
                      visible={showPw} accentColor="#00f0ff" />
                    <PasswordStrength password={password} />
                  </div>
                  <CyberInput type="password" placeholder="CONFIRM_CODE" value={confirmPassword}
                    onChange={setConfirmPassword} icon={Lock} showToggle onToggle={() => setShowPw(!showPw)}
                    visible={showPw} accentColor="#00f0ff" />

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
                    style={{ border: "1px solid #00f0ff", color: loading ? "#00f0ff88" : "#00f0ff",
                      backgroundColor: "transparent", boxShadow: "0 0 20px rgba(0,240,255,0.1)" }}
                    whileHover={{ boxShadow: "0 0 30px rgba(0,240,255,0.25)", backgroundColor: "rgba(0,240,255,0.06)" }}
                    whileTap={{ scale: 0.98 }}>
                    {loading ? (
                      <motion.span animate={{ opacity: [1,0.3,1] }} transition={{ duration: 0.6, repeat: Infinity }}>
                        REGISTERING OPERATOR...
                      </motion.span>
                    ) : "▶ SUBMIT CLEARANCE REQUEST"}
                  </motion.button>

                  <div className="text-center pt-1 space-y-1">
                    <p className="font-mono text-[10px] text-cyber-text-muted">ALREADY REGISTERED?</p>
                    <button type="button" onClick={() => navigate("/login")}
                      className="w-full py-2.5 font-mono text-xs font-bold tracking-[0.2em] uppercase border border-cyber-green/40 text-cyber-green hover:bg-cyber-green/10 hover:border-cyber-green transition-all duration-200 flex items-center justify-center space-x-2">
                      <ArrowLeft className="w-3 h-3" />
                      <span>BACK TO LOGIN</span>
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-6 space-y-4">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}
                    className="flex justify-center">
                    <CheckCircle className="w-14 h-14 text-cyber-blue" style={{ filter: "drop-shadow(0 0 12px #00f0ff)" }} />
                  </motion.div>
                  <div>
                    <div className="font-mono text-cyber-blue font-bold tracking-widest text-lg mb-1">
                      CLEARANCE GRANTED
                    </div>
                    <div className="font-mono text-[10px] text-cyber-text-muted tracking-widest mb-3">
                      ACCOUNT CREATED SUCCESSFULLY
                    </div>
                    <div className="font-mono text-[10px] text-cyber-green">
                      OPERATOR: {username.toUpperCase()}
                    </div>
                    <div className="font-mono text-[10px] text-cyber-text-muted">
                      CLEARANCE LEVEL: 5 // ACCESS: FULL
                    </div>
                  </div>
                  <div className="border border-cyber-blue/30 bg-cyber-blue/05 p-3 space-y-2">
                    <div className="font-mono text-[10px] text-cyber-text-muted">REDIRECTING TO LOGIN IN</div>
                    <motion.div className="text-4xl font-black font-mono text-cyber-blue"
                      animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1, repeat: Infinity }}
                      style={{ textShadow: "0 0 20px #00f0ff" }}>
                      {countdown}
                    </motion.div>
                    <div className="font-mono text-[9px] text-cyber-text-muted">
                      USE YOUR NEW CREDENTIALS TO LOGIN
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="text-center mt-4 font-mono text-[9px] text-cyber-text-muted tracking-widest">
            SEC-SIM-OS // ALL REGISTRATIONS ARE LOGGED // v1.0.0
          </div>
        </motion.div>
      </div>
    </div>
  );
}
