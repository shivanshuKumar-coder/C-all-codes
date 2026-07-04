import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import { Crown, Download, ShieldCheck, ShieldAlert } from "lucide-react";
import Navbar from "../components/Navbar";
import { getResults } from "../services/api";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const CHART_COLORS = ["#3B82F6", "#8B5CF6", "#00F0FF", "#EC4899", "#F59E0B", "#10B981"];

const AnimatedNumber = ({ value }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    const dur = 900;
    const start = performance.now();
    let raf;
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.floor(p * value));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className="font-mono">{n.toLocaleString()}</span>;
};

export default function Results() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getResults().then(setData);
  }, []);

  const exportResults = () => {
    if (!data) return;
    const rows = [
      ["Rank", "Name", "Party", "Votes", "Percentage"],
      ...data.results.map((r, i) => [i + 1, r.name, r.party, r.votes, `${r.percentage}%`]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "election_results.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white/50">
        <Navbar /> Loading results…
      </div>
    );
  }

  const labels = data.results.map((r) => r.name);
  const votesArr = data.results.map((r) => r.votes);

  const doughnutData = {
    labels,
    datasets: [
      {
        data: votesArr,
        backgroundColor: CHART_COLORS,
        borderColor: "rgba(255,255,255,0.05)",
        borderWidth: 2,
      },
    ],
  };
  const barData = {
    labels,
    datasets: [
      {
        label: "Votes",
        data: votesArr,
        backgroundColor: CHART_COLORS,
        borderRadius: 10,
      },
    ],
  };
  const chartOpts = {
    plugins: {
      legend: { labels: { color: "#cbd5e1", font: { family: "Outfit" } } },
    },
    scales: {
      x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } },
    },
  };

  return (
    <div className="relative min-h-screen pb-16">
      <Navbar />
      <div className="absolute top-20 -left-40 w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />

      <div className="pt-32 px-6 max-w-6xl mx-auto relative z-10">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-cyan-300 mb-2">Live Results</div>
            <h1 className="font-heading font-bold text-3xl md:text-5xl">Election tally</h1>
          </div>
          <div className="flex gap-3">
            <div
              className={`glass rounded-full px-4 py-2 text-sm flex items-center gap-2 ${
                data.blockchain_valid ? "text-emerald-300" : "text-rose-300"
              }`}
              data-testid="chain-status-badge"
            >
              {data.blockchain_valid ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
              {data.blockchain_valid ? "Chain valid" : "Chain tampered"}
            </div>
            <button
              onClick={exportResults}
              data-testid="export-results-btn"
              className="glass rounded-full px-4 py-2 text-sm flex items-center gap-2 hover:bg-white/10 transition"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {/* Winner */}
        {data.winner ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-strong rounded-3xl p-8 mb-8 flex items-center gap-6 flex-wrap"
            data-testid="winner-panel"
          >
            <img
              src={data.winner.image_url}
              alt={data.winner.name}
              className="w-24 h-24 rounded-2xl object-cover border border-white/10"
            />
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center gap-2 text-amber-300 text-sm mb-1">
                <Crown size={16} /> Leading Candidate
              </div>
              <h2 className="font-heading font-bold text-2xl md:text-3xl">{data.winner.name}</h2>
              <div className="text-white/60">{data.winner.party} · Symbol: {data.winner.symbol}</div>
            </div>
            <div className="text-right">
              <div className="text-4xl md:text-5xl font-heading font-bold text-gradient">
                <AnimatedNumber value={data.winner.votes} />
              </div>
              <div className="text-white/60 text-sm">votes ({data.winner.percentage}%)</div>
            </div>
          </motion.div>
        ) : (
          <div className="glass rounded-3xl p-8 mb-8 text-center text-white/60">
            No votes have been cast yet.
          </div>
        )}

        {/* Overview + Charts */}
        <div className="grid md:grid-cols-3 gap-5 mb-8">
          <div className="glass rounded-3xl p-6">
            <div className="text-white/50 text-xs uppercase tracking-widest">Total Votes</div>
            <div className="font-heading text-4xl mt-2" data-testid="total-votes-stat">
              <AnimatedNumber value={data.total_votes} />
            </div>
          </div>
          <div className="glass rounded-3xl p-6">
            <div className="text-white/50 text-xs uppercase tracking-widest">Candidates</div>
            <div className="font-heading text-4xl mt-2">{data.results.length}</div>
          </div>
          <div className="glass rounded-3xl p-6">
            <div className="text-white/50 text-xs uppercase tracking-widest">Total Blocks</div>
            <div className="font-heading text-4xl mt-2">{data.total_blocks}</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="glass rounded-3xl p-6">
            <div className="font-heading text-lg mb-4">Share of votes</div>
            <div className="h-72 flex items-center justify-center">
              <Doughnut data={doughnutData} options={chartOpts} />
            </div>
          </div>
          <div className="glass rounded-3xl p-6">
            <div className="font-heading text-lg mb-4">Vote distribution</div>
            <div className="h-72">
              <Bar data={barData} options={chartOpts} />
            </div>
          </div>
        </div>

        {/* Ranking */}
        <div className="glass rounded-3xl p-6">
          <div className="font-heading text-lg mb-4">Ranking</div>
          <div className="space-y-3">
            {data.results.map((r, i) => (
              <div
                key={r.candidate_id}
                className="flex items-center gap-4 p-3 rounded-2xl bg-white/5 border border-white/5"
                data-testid={`ranking-row-${i}`}
              >
                <div className="font-heading text-2xl w-10 text-center text-white/40">{i + 1}</div>
                <img src={r.image_url} alt="" className="w-12 h-12 rounded-xl object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{r.name}</div>
                  <div className="text-white/50 text-sm">{r.party}</div>
                </div>
                <div className="w-32">
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${r.percentage}%`,
                        background: `linear-gradient(90deg, ${CHART_COLORS[i % CHART_COLORS.length]}, #8B5CF6)`,
                      }}
                    />
                  </div>
                </div>
                <div className="w-16 text-right font-mono">{r.votes}</div>
                <div className="w-16 text-right text-white/60 text-sm">{r.percentage}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
