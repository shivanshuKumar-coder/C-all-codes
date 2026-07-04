import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ShieldCheck, IdCard, User, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { verifyAadhaar } from "../services/api";
import { useVoter } from "../context/VoterContext";

export default function AadhaarVerify() {
  const [name, setName] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const navigate = useNavigate();
  const { setVoter } = useVoter();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{12}$/.test(aadhaar)) {
      toast.error("Aadhaar must be exactly 12 digits");
      return;
    }
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    setLoading(true);
    try {
      const res = await verifyAadhaar(name.trim(), aadhaar);
      setVerified(true);
      setVoter({ name: res.name, aadhaar, voter_hash: res.voter_hash, already_voted: res.already_voted });
      toast.success("Identity Verified");
      setTimeout(() => navigate("/fingerprint"), 1400);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4">
      <Navbar />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-strong rounded-3xl p-10 w-full max-w-lg relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center glow-blue mb-4">
            <IdCard size={28} className="text-white" />
          </div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl mb-2">Aadhaar Verification</h1>
          <p className="text-white/60 text-sm text-center">
            Simulated identity check. Your Aadhaar is hashed with SHA-256 — never stored.
          </p>
        </div>

        {verified ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-3 py-8"
            data-testid="aadhaar-verified-panel"
          >
            <CheckCircle2 size={54} className="text-emerald-400 pulse-glow" />
            <div className="font-heading text-xl">Identity Verified</div>
            <div className="text-white/60 text-sm">Redirecting to biometric scan…</div>
          </motion.div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label className="text-xs uppercase tracking-widest text-white/50 mb-2 flex items-center gap-2">
                <User size={12} /> Full Name
              </label>
              <input
                data-testid="aadhaar-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-400/60 focus:bg-white/10 transition-all placeholder-white/30"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-white/50 mb-2 flex items-center gap-2">
                <ShieldCheck size={12} /> Aadhaar Number (12 digits)
              </label>
              <input
                data-testid="aadhaar-number-input"
                type="text"
                inputMode="numeric"
                maxLength={12}
                value={aadhaar}
                onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ""))}
                placeholder="123412341234"
                className="font-mono w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-400/60 focus:bg-white/10 transition-all placeholder-white/30 tracking-widest"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              data-testid="aadhaar-verify-btn"
              className="w-full py-3.5 rounded-xl font-medium bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all disabled:opacity-60"
            >
              {loading ? "Verifying…" : "Verify Identity"}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
