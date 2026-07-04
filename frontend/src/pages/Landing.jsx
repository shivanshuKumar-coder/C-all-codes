import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, Fingerprint, Boxes, Vote, Lock, Sparkles, ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar";

const Feature = ({ icon: Icon, title, desc, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    className="glass rounded-3xl p-6 hover:-translate-y-1 hover:border-white/20 transition-all"
    data-testid={`feature-${title.toLowerCase().replace(/\s+/g, "-")}`}
  >
    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/30 to-purple-500/30 border border-white/10 flex items-center justify-center mb-4">
      <Icon size={22} className="text-cyan-300" />
    </div>
    <h3 className="font-heading font-semibold text-lg mb-2">{title}</h3>
    <p className="text-white/60 text-sm leading-relaxed">{desc}</p>
  </motion.div>
);

export default function Landing() {
  return (
    <div className="relative min-h-screen">
      <Navbar />

      {/* Glowing orbs */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
      <div className="absolute top-40 -right-40 w-[500px] h-[500px] rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />

      <section className="pt-40 pb-24 px-6 max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8">
            <Sparkles size={14} className="text-cyan-300" />
            <span className="text-xs text-white/70 tracking-wide">Blockchain • SHA-256 • Immutable</span>
          </div>
          <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.05] mb-6">
            Secure the vote.
            <br />
            <span className="text-gradient">Trust the chain.</span>
          </h1>
          <p className="text-white/70 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed mb-10">
            A transparent, tamper-evident e-voting demonstration built on a lightweight blockchain.
            Every ballot is cryptographically linked. Nothing can be altered without breaking the chain.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              to="/verify"
              data-testid="hero-cta-vote"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-medium bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(139,92,246,0.4)]"
            >
              Start Voting <ArrowRight size={16} />
            </Link>
            <Link
              to="/explorer"
              data-testid="hero-cta-explorer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-medium bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
            >
              Explore Chain
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="px-6 max-w-6xl mx-auto pb-24 relative z-10">
        <div className="grid md:grid-cols-3 gap-5">
          <Feature
            icon={ShieldCheck}
            title="Aadhaar Verified"
            desc="Simulated identity verification with SHA-256 hashing. Your Aadhaar is never stored raw."
            delay={0.05}
          />
          <Feature
            icon={Fingerprint}
            title="Biometric Simulation"
            desc="Animated fingerprint scan flow demonstrates a multi-factor voter authentication pattern."
            delay={0.15}
          />
          <Feature
            icon={Boxes}
            title="Immutable Blocks"
            desc="Each vote is a block linked to the previous by hash. Change one, break the chain."
            delay={0.25}
          />
          <Feature
            icon={Vote}
            title="One Voter, One Vote"
            desc="Chain-level detection of duplicate voter hashes prevents double voting cryptographically."
            delay={0.35}
          />
          <Feature
            icon={Lock}
            title="Chain Validation"
            desc="Any tampering is instantly detectable via full-chain SHA-256 revalidation."
            delay={0.45}
          />
          <Feature
            icon={Sparkles}
            title="Transparent Explorer"
            desc="Browse every single block, hash, and vote in real time — full public auditability."
            delay={0.55}
          />
        </div>
      </section>

      <section className="px-6 max-w-5xl mx-auto pb-32 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-strong rounded-3xl p-10 text-center"
        >
          <h2 className="font-heading font-semibold text-2xl md:text-3xl mb-4">
            How the blockchain works here
          </h2>
          <div className="grid md:grid-cols-4 gap-4 mt-8 text-left">
            {[
              { t: "Genesis Block", d: "The chain starts with a hard-coded root block." },
              { t: "Cast Vote", d: "A new block is created containing your vote." },
              { t: "SHA-256 Link", d: "Block's hash includes the previous block's hash." },
              { t: "Validate", d: "Recomputing hashes detects any tampering." },
            ].map((s, i) => (
              <div key={i} className="glass rounded-2xl p-5">
                <div className="text-xs text-cyan-300 font-mono mb-1">STEP {i + 1}</div>
                <div className="font-heading font-medium mb-1">{s.t}</div>
                <div className="text-white/60 text-sm">{s.d}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <footer className="px-6 pb-10 text-center text-white/40 text-sm">
        ChainVote © 2026 — College Final Year Project · Not for real elections
      </footer>
    </div>
  );
}
