import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function Navbar() {
  const loc = useLocation();
  const link = (to, label, testid) => (
    <Link
      to={to}
      data-testid={testid}
      className={`px-4 py-2 rounded-full text-sm transition-all ${
        loc.pathname === to
          ? "bg-white/10 text-white"
          : "text-white/70 hover:text-white hover:bg-white/5"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-6xl">
      <div className="glass rounded-full px-4 py-2 flex items-center justify-between">
        <Link to="/" data-testid="nav-logo" className="flex items-center gap-2 px-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center glow-blue">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <span className="font-heading font-bold text-lg tracking-tight">ChainVote</span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {link("/", "Home", "nav-home")}
          {link("/results", "Results", "nav-results")}
          {link("/explorer", "Blockchain", "nav-explorer")}
          {link("/admin", "Admin", "nav-admin")}
        </div>
        <Link
          to="/verify"
          data-testid="nav-vote-cta"
          className="px-5 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all"
        >
          Vote Now
        </Link>
      </div>
    </nav>
  );
}
