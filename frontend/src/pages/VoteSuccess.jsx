import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Boxes, ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar";
import { useVoter } from "../context/VoterContext";

export default function VoteSuccess() {
  const location = useLocation();
  const { block, candidate } = location.state || {};
  const { clearVoter } = useVoter();

  useEffect(() => {
    // Clear voter session after they've successfully landed on the success page
    clearVoter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 pt-24">
      <Navbar />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="glass-strong rounded-3xl p-10 max-w-xl w-full relative z-10 text-center"
        data-testid="vote-success-panel"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mb-6 glow-blue"
        >
          <CheckCircle2 size={48} className="text-white" />
        </motion.div>
        <h1 className="font-heading font-bold text-3xl md:text-4xl mb-3">Vote Successful</h1>
        <p className="text-white/60 mb-8">
          Your ballot has been sealed into the blockchain. Thank you for participating.
        </p>

        {block && (
          <div className="glass rounded-2xl p-5 text-left mb-6 font-mono text-xs">
            <div className="flex justify-between mb-2">
              <span className="text-white/50">Block #</span>
              <span className="text-cyan-300">{block.index}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-white/50">Candidate</span>
              <span className="text-white">{candidate?.name || block.candidate_id}</span>
            </div>
            <div className="mb-2">
              <div className="text-white/50 mb-1">Hash</div>
              <div className="text-emerald-300 break-all">{block.current_hash}</div>
            </div>
            <div>
              <div className="text-white/50 mb-1">Previous Hash</div>
              <div className="text-white/70 break-all">{block.previous_hash}</div>
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-center flex-wrap">
          <Link
            to="/explorer"
            data-testid="success-view-chain-btn"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all"
          >
            <Boxes size={16} /> View on Blockchain
          </Link>
          <Link
            to="/results"
            data-testid="success-view-results-btn"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
          >
            See Results <ArrowRight size={16} />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
