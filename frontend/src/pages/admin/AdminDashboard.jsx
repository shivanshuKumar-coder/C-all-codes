import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Doughnut, Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import { Vote, Users, Boxes, ShieldCheck, ShieldAlert, TrendingUp } from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { getStats, getResults, getBlockchain } from "../../services/api";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const COLORS = ["#3B82F6", "#8B5CF6", "#00F0FF", "#EC4899", "#F59E0B", "#10B981"];

const StatCard = ({ icon: Icon, label, value, hint, tone = "blue", testid }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass rounded-3xl p-6"
    data-testid={testid}
  >
    <div className="flex items-center justify-between mb-4">
      <div className="text-white/50 text-xs uppercase tracking-widest">{label}</div>
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
          tone === "green"
            ? "bg-emerald-500/15 text-emerald-300"
            : tone === "red"
            ? "bg-rose-500/15 text-rose-300"
            : tone === "purple"
            ? "bg-purple-500/15 text-purple-300"
            : "bg-blue-500/15 text-blue-300"
        }`}
      >
        <Icon size={16} />
      </div>
    </div>
    <div className="font-heading text-3xl md:text-4xl">{value}</div>
    {hint && <div className="text-white/50 text-xs mt-2">{hint}</div>}
  </motion.div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [results, setResults] = useState(null);
  const [chain, setChain] = useState([]);

  useEffect(() => {
    getStats().then(setStats);
    getResults().then(setResults);
    getBlockchain().then((d) => setChain(d.chain || []));
  }, []);

  if (!stats || !results) {
    return (
      <AdminLayout>
        <div className="text-white/50">Loading dashboard…</div>
      </AdminLayout>
    );
  }

  const labels = results.results.map((r) => r.name);
  const votes = results.results.map((r) => r.votes);
  const chartOpts = {
    plugins: { legend: { labels: { color: "#cbd5e1", font: { family: "Outfit", size: 11 } } } },
    scales: {
      x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } },
    },
  };

  return (
    <AdminLayout>
      <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-cyan-300 mb-2">Admin Console</div>
          <h1 className="font-heading font-bold text-3xl md:text-4xl">Election Overview</h1>
        </div>
        <div className="text-white/50 text-sm">Live · updated in real time</div>
      </div>

      <div className="grid md:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Vote} label="Total Votes" value={stats.total_votes} testid="stat-total-votes" />
        <StatCard icon={Users} label="Candidates" value={stats.total_candidates} tone="purple" testid="stat-candidates" />
        <StatCard icon={Boxes} label="Blocks in Chain" value={stats.total_blocks} tone="purple" testid="stat-blocks" />
        <StatCard
          icon={stats.chain_valid ? ShieldCheck : ShieldAlert}
          label="Chain Status"
          value={stats.chain_valid ? "Valid" : "Tampered"}
          hint={stats.chain_validity_message}
          tone={stats.chain_valid ? "green" : "red"}
          testid="stat-chain-status"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="glass rounded-3xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="font-heading text-lg">Vote distribution</div>
            <TrendingUp size={16} className="text-white/40" />
          </div>
          <div className="h-72">
            <Bar
              data={{
                labels,
                datasets: [{ label: "Votes", data: votes, backgroundColor: COLORS, borderRadius: 8 }],
              }}
              options={chartOpts}
            />
          </div>
        </div>
        <div className="glass rounded-3xl p-6">
          <div className="font-heading text-lg mb-4">Percentage</div>
          <div className="h-72 flex items-center justify-center">
            <Doughnut
              data={{
                labels,
                datasets: [
                  {
                    data: votes,
                    backgroundColor: COLORS,
                    borderColor: "rgba(255,255,255,0.05)",
                    borderWidth: 2,
                  },
                ],
              }}
              options={{ plugins: chartOpts.plugins }}
            />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-3xl p-6">
          <div className="font-heading text-lg mb-4">Candidate Ranking</div>
          <div className="space-y-3">
            {results.results.map((r, i) => (
              <div key={r.candidate_id} className="flex items-center gap-3">
                <div className="text-white/40 font-mono w-6">{i + 1}</div>
                <img src={r.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{r.name}</div>
                  <div className="text-xs text-white/50">{r.party}</div>
                </div>
                <div className="text-sm font-mono">{r.votes}</div>
                <div className="text-xs text-white/50 w-14 text-right">{r.percentage}%</div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-3xl p-6">
          <div className="font-heading text-lg mb-4">Latest votes on chain</div>
          <div className="space-y-2 text-sm">
            {chain
              .slice()
              .reverse()
              .slice(0, 6)
              .map((b) => (
                <div key={b.index} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs">
                    #{b.index}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white/80 truncate">
                      {b.index === 0 ? "Genesis Block" : b.candidate_name}
                    </div>
                    <div className="text-xs text-white/40 font-mono truncate">{b.current_hash}</div>
                  </div>
                  <div className="text-xs text-white/40">
                    {new Date(b.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
