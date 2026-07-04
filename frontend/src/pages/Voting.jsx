import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Vote, Search, FileText, X } from "lucide-react";
import Navbar from "../components/Navbar";
import { getCandidates, castVote } from "../services/api";
import { useVoter } from "../context/VoterContext";

export default function Voting() {
  const [candidates, setCandidates] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [manifestoOpen, setManifestoOpen] = useState(null);
  const [loading, setLoading] = useState(false);
  const { voter, clearVoter } = useVoter();
  const navigate = useNavigate();

  useEffect(() => {
    if (!voter) {
      navigate("/verify");
      return;
    }
    getCandidates().then(setCandidates).catch(() => toast.error("Failed to load candidates"));
  }, [voter, navigate]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return candidates.filter(
      (c) => c.name.toLowerCase().includes(q) || c.party.toLowerCase().includes(q)
    );
  }, [candidates, query]);

  const confirmVote = async () => {
    if (!selected || !voter) return;
    setLoading(true);
    try {
      const res = await castVote(voter.aadhaar, selected.id);
      toast.success("Vote recorded on the blockchain");
      navigate("/vote-success", { state: { block: res.block, candidate: selected } });
      clearVoter();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Vote failed");
      if (err?.response?.status === 403) {
        setTimeout(() => navigate("/"), 1500);
      }
    } finally {
      setLoading(false);
      setSelected(null);
    }
  };

  return (
    <div className="relative min-h-screen pb-16">
      <Navbar />
      <div className="absolute top-20 -right-40 w-[500px] h-[500px] rounded-full bg-purple-600/15 blur-3xl pointer-events-none" />

      <div className="pt-32 px-6 max-w-6xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="text-xs uppercase tracking-widest text-cyan-300 mb-2">Step 3 of 3</div>
          <h1 className="font-heading font-bold text-3xl md:text-5xl">Cast your vote</h1>
          <p className="text-white/60 mt-2">
            Welcome, <span className="text-white">{voter?.name}</span>. Choose your candidate below. You can only vote once.
          </p>
        </motion.div>

        <div className="glass rounded-full flex items-center gap-3 px-5 py-3 mb-8 max-w-md">
          <Search size={16} className="text-white/50" />
          <input
            data-testid="candidate-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search candidate or party…"
            className="bg-transparent outline-none flex-1 text-sm placeholder-white/40"
          />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-3xl overflow-hidden group hover:border-white/20 hover:-translate-y-1 transition-all"
              data-testid={`candidate-card-${c.id}`}
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={c.image_url}
                  alt={c.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <div className="glass rounded-full px-3 py-1 text-xs">{c.symbol}</div>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-heading font-semibold text-lg">{c.name}</h3>
                <div className="text-cyan-300 text-sm mb-4">{c.party}</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setManifestoOpen(c)}
                    data-testid={`manifesto-btn-${c.id}`}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                  >
                    <FileText size={14} /> Manifesto
                  </button>
                  <button
                    onClick={() => setSelected(c)}
                    data-testid={`vote-btn-${c.id}`}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all"
                  >
                    <Vote size={14} /> Vote
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4"
            onClick={() => !loading && setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-3xl p-8 max-w-md w-full"
              data-testid="vote-confirm-modal"
            >
              <h3 className="font-heading font-bold text-2xl mb-2">Confirm your vote</h3>
              <p className="text-white/60 text-sm mb-6">
                You are about to vote for <span className="text-white font-medium">{selected.name}</span> ({selected.party}). This action is permanent and will be added to the blockchain.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelected(null)}
                  disabled={loading}
                  data-testid="vote-cancel-btn"
                  className="flex-1 px-4 py-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmVote}
                  disabled={loading}
                  data-testid="vote-confirm-btn"
                  className="flex-1 px-4 py-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all disabled:opacity-60"
                >
                  {loading ? "Submitting…" : "Confirm Vote"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manifesto Modal */}
      <AnimatePresence>
        {manifestoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4"
            onClick={() => setManifestoOpen(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-3xl p-8 max-w-lg w-full relative"
              data-testid="manifesto-modal"
            >
              <button
                onClick={() => setManifestoOpen(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center"
                data-testid="manifesto-close-btn"
              >
                <X size={16} />
              </button>
              <div className="text-cyan-300 text-xs uppercase tracking-widest mb-2">{manifestoOpen.party}</div>
              <h3 className="font-heading font-bold text-2xl mb-4">{manifestoOpen.name}</h3>
              <p className="text-white/70 leading-relaxed">{manifestoOpen.manifesto}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
