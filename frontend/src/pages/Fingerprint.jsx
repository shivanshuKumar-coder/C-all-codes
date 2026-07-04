import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Fingerprint as FpIcon, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { useVoter } from "../context/VoterContext";

export default function Fingerprint() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  const { voter } = useVoter();

  useEffect(() => {
    if (!voter) {
      navigate("/verify");
      return;
    }
    const int = setInterval(() => {
      setPct((p) => {
        if (p >= 100) {
          clearInterval(int);
          setDone(true);
          setTimeout(() => navigate("/vote"), 900);
          return 100;
        }
        return p + 2;
      });
    }, 60);
    return () => clearInterval(int);
  }, [voter, navigate]);

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4">
      <Navbar />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-strong rounded-3xl p-10 w-full max-w-md relative z-10 text-center"
        data-testid="fingerprint-panel"
      >
        <div className="mb-6">
          <div className="font-heading font-bold text-2xl md:text-3xl mb-2">Biometric Scan</div>
          <p className="text-white/60 text-sm">Simulated fingerprint verification</p>
        </div>

        <div className="relative w-52 h-52 mx-auto mb-8 rounded-3xl overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center">
          <FpIcon size={140} className={`text-cyan-300 ${!done ? "pulse-glow" : ""}`} strokeWidth={1.2} />
          {!done && (
            <div
              className="absolute left-0 right-0 h-[3px] scanline"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(0,240,255,0.9), transparent)",
                boxShadow: "0 0 20px rgba(0,240,255,0.8)",
              }}
            />
          )}
          {done && (
            <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 size={90} className="text-emerald-400" />
            </div>
          )}
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-xs text-white/60 mb-2">
            <span>Scanning…</span>
            <span data-testid="fingerprint-percent" className="font-mono text-cyan-300">
              {pct}%
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"
              animate={{ width: `${pct}%` }}
              transition={{ ease: "linear", duration: 0.05 }}
            />
          </div>
        </div>

        <div className={`font-heading text-lg ${done ? "text-emerald-400" : "text-white/80"}`}>
          {done ? "Fingerprint Matched" : "Please hold still…"}
        </div>
      </motion.div>
    </div>
  );
}
