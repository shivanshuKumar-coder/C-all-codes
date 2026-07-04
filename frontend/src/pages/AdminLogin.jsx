import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Lock, User, ArrowRight } from "lucide-react";
import { adminLogin } from "../services/api";
import { useVoter } from "../context/VoterContext";
import Navbar from "../components/Navbar";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { loginAdmin } = useVoter();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await adminLogin(username, password);
      loginAdmin(res.token);
      toast.success("Welcome back, admin");
      navigate("/admin/dashboard");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4">
      <Navbar />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full bg-purple-600/15 blur-3xl" />
      </div>

      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-10 w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center glow-purple mb-4">
            <Lock size={26} className="text-white" />
          </div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl">Admin Access</h1>
          <p className="text-white/60 text-sm mt-1">Restricted portal · authorized personnel only</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-widest text-white/50 flex items-center gap-2 mb-2">
              <User size={12} /> Username
            </label>
            <input
              data-testid="admin-username-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-400/60 focus:bg-white/10 transition-all placeholder-white/30"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-white/50 flex items-center gap-2 mb-2">
              <Lock size={12} /> Password
            </label>
            <input
              data-testid="admin-password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-400/60 focus:bg-white/10 transition-all placeholder-white/30"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            data-testid="admin-login-btn"
            className="w-full py-3.5 rounded-xl font-medium bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? "Signing in…" : "Sign in"} <ArrowRight size={16} />
          </button>
          <div className="text-center text-xs text-white/40 pt-2">
            Hint: <span className="font-mono">admin / admin123</span>
          </div>
        </div>
      </motion.form>
    </div>
  );
}
