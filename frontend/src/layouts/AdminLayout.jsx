import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Boxes, LogOut, ShieldCheck } from "lucide-react";
import { useVoter } from "../context/VoterContext";

const items = [
  { to: "/admin/dashboard", icon: LayoutDashboard, label: "Overview", testid: "sidebar-overview" },
  { to: "/admin/candidates", icon: Users, label: "Candidates", testid: "sidebar-candidates" },
  { to: "/admin/blockchain", icon: Boxes, label: "Blockchain", testid: "sidebar-blockchain" },
];

export default function AdminLayout({ children }) {
  const loc = useLocation();
  const nav = useNavigate();
  const { logoutAdmin } = useVoter();

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 p-5 hidden md:flex flex-col border-r border-white/5 bg-white/[0.02] backdrop-blur-xl">
        <div className="flex items-center gap-2 mb-10 px-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center glow-blue">
            <ShieldCheck size={18} />
          </div>
          <div>
            <div className="font-heading font-bold">ChainVote</div>
            <div className="text-xs text-white/40">Admin Console</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1">
          {items.map((it) => {
            const active = loc.pathname === it.to;
            const Icon = it.icon;
            return (
              <Link
                key={it.to}
                to={it.to}
                data-testid={it.testid}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm ${
                  active
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={16} /> {it.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={() => {
            logoutAdmin();
            nav("/admin");
          }}
          data-testid="admin-logout-btn"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/60 hover:bg-white/5 hover:text-rose-300 transition"
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>

      <main className="flex-1 p-6 md:p-10 relative">
        <div className="absolute -top-20 -right-20 w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />
        <div className="relative z-10">{children}</div>
      </main>
    </div>
  );
}
