import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Boxes, ShieldCheck, ShieldAlert, RefreshCw, Beaker } from "lucide-react";
import Navbar from "../components/Navbar";
import { getBlockchain, validateChain, tamperDemo } from "../services/api";

export default function Explorer() {
  const [chain, setChain] = useState([]);
  const [validation, setValidation] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    getBlockchain().then((d) => setChain(d.chain || []));
  };

  useEffect(() => {
    load();
    validateChain().then(setValidation);
  }, []);

  const doValidate = async () => {
    setBusy(true);
    try {
      const r = await validateChain();
      setValidation(r);
      toast[r.valid ? "success" : "error"](r.valid ? "Blockchain Valid" : "Blockchain Tampered");
    } finally {
      setBusy(false);
    }
  };

  const doTamperDemo = async () => {
    setBusy(true);
    try {
      const r = await tamperDemo();
      if (r.tampered) {
        setValidation(r.validation);
        toast.error("Demo: tampered validation → " + r.validation.reason);
      } else {
        toast.info(r.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-16">
      <Navbar />
      <div className="absolute top-20 -right-40 w-[500px] h-[500px] rounded-full bg-purple-600/15 blur-3xl pointer-events-none" />

      <div className="pt-32 px-6 max-w-5xl mx-auto relative z-10">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-cyan-300 mb-2">Public Ledger</div>
            <h1 className="font-heading font-bold text-3xl md:text-5xl">Blockchain Explorer</h1>
            <p className="text-white/60 mt-2">Every vote sealed in a chain of SHA-256 hashes.</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={doValidate}
              disabled={busy}
              data-testid="validate-chain-btn"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60"
            >
              <ShieldCheck size={14} /> Validate Blockchain
            </button>
            <button
              onClick={doTamperDemo}
              disabled={busy}
              data-testid="tamper-demo-btn"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10"
              title="Simulate tampering (does NOT persist)"
            >
              <Beaker size={14} /> Tamper Demo
            </button>
            <button
              onClick={load}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10"
              data-testid="refresh-chain-btn"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {validation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass-strong rounded-2xl p-5 mb-8 flex items-center gap-3 ${
              validation.valid ? "border-emerald-400/30" : "border-rose-400/30"
            }`}
            data-testid="validation-status"
          >
            {validation.valid ? (
              <ShieldCheck size={22} className="text-emerald-400" />
            ) : (
              <ShieldAlert size={22} className="text-rose-400" />
            )}
            <div>
              <div className="font-heading font-medium">
                {validation.valid ? "Blockchain Valid" : "Blockchain Tampered"}
              </div>
              <div className="text-white/60 text-sm">{validation.reason}</div>
            </div>
          </motion.div>
        )}

        <div className="relative">
          {/* vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-blue-500/50 via-purple-500/50 to-transparent" />

          <div className="space-y-5">
            {chain.map((b, i) => (
              <motion.div
                key={b.index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="relative pl-16"
                data-testid={`block-${b.index}`}
              >
                <div className="absolute left-2 top-6 w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border-4 border-[#0B0C10]">
                  <Boxes size={16} />
                </div>
                <div className="glass rounded-2xl p-5">
                  <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
                    <div>
                      <div className="text-xs uppercase tracking-widest text-cyan-300">
                        Block #{b.index} {b.index === 0 && "· Genesis"}
                      </div>
                      <div className="font-heading text-lg mt-1">
                        {b.candidate_name} <span className="text-white/40 text-sm">· {b.candidate_party}</span>
                      </div>
                    </div>
                    <div className="text-xs text-white/50 font-mono">{new Date(b.timestamp).toLocaleString()}</div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-3 font-mono text-xs">
                    <div>
                      <div className="text-white/40 mb-1">Voter Hash</div>
                      <div className="text-white/80 break-all">{b.voter_hash}</div>
                    </div>
                    <div>
                      <div className="text-white/40 mb-1">Previous Hash</div>
                      <div className="text-white/70 break-all">{b.previous_hash}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-white/40 mb-1">Current Hash</div>
                      <div className="text-emerald-300 break-all">{b.current_hash}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
